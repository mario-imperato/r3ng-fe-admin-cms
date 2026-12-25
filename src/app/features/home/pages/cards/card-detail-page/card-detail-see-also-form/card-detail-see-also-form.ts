// Angular / framework
import { Component, DestroyRef, effect, inject, input, linkedSignal, output, signal, untracked } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatIcon } from '@angular/material/icon';
import { MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { MatTableModule } from '@angular/material/table';

// App-internal
import { Card } from '../../../../../../store/cms/card';
import { CardEndpoint } from '../../../../../../store/cms/card.endpoint';
import { Href } from '../../../../../../store/commons/href';
import { SubBarCommand } from '../../../../../../shared/components/page-bars/page-bar-action';
import { CardDetailSeeAlsoHrefForm } from './card-detail-see-also-href-form/card-detail-see-also-href-form';

// The inline editor's mode: adding a new link, or editing an existing one at `index`.
interface EditorState {
  mode: 'add' | 'edit';
  item: Href | null;
  index: number | null;
}

@Component({
  selector: 'app-card-detail-see-also-form',
  imports: [CardDetailSeeAlsoHrefForm, MatIcon, MatIconButton, MatTooltip, MatTableModule],
  templateUrl: './card-detail-see-also-form.html',
  styleUrl: './card-detail-see-also-form.scss',
})
export class CardDetailSeeAlsoForm {
  // The card to edit, passed by card-detail-page (same pattern as the sibling forms).
  entity = input.required<Card>();
  // Emitted on a successful save so card-detail-page can react. We deliberately do NOT emit it
  // on see_also mutations: the table re-renders from each endpoint's returned array, so a card
  // reload (which the page does on this event) is unnecessary and would reset the inline editor.
  entityModified = output<boolean>();
  // Sub-bar command relayed from the page. Each distinct `seq` is a fresh click.
  command = input<SubBarCommand | null>(null);

  private readonly cardEndpoint = inject(CardEndpoint);
  private readonly destroyRef = inject(DestroyRef);

  // The see_also rows. Seeded from the card input and re-seeded whenever the card reloads, while
  // still allowing local updates: every mutation replaces this from the server-returned array.
  protected readonly items = linkedSignal<Href[]>(() => this.entity().see_also ?? []);

  // The inline add/edit editor, or null when closed.
  protected readonly editor = signal<EditorState | null>(null);

  // Columns for the see_also table.
  protected readonly displayedColumns = ['num', 'caption', 'mode', 'target', 'actions'];

  // Index of the row awaiting delete confirmation (inline Confirm/Cancel), or null.
  protected readonly pendingDeleteIndex = signal<number | null>(null);

  // True while a full-array mutation (delete or reorder) is in flight. Guards against
  // double-clicks and drives the disabled/busy state of the row buttons.
  protected readonly busy = signal<boolean>(false);

  // Set when a delete/reorder request fails, so the table can show an inline error.
  protected readonly actionError = signal<string | null>(null);

  constructor() {
    // React to sub-bar commands from the page's secondary action bar. The effect must depend ONLY
    // on command() — each distinct `seq` is one click. openAdd() reads no signals today, so this is
    // not strictly required now, but running the handler in untracked() keeps the effect from ever
    // acquiring an unintended dependency (and re-firing for the same command) if a tracked read is
    // later added to the handler. Matches the gallery/attachments forms.
    effect(() => {
      const c = this.command();
      untracked(() => {
        if (c?.cmd === 'new-link') {
          this.openAdd();
        }
      });
    });
  }

  // Stable identity + displayed row number for the table.
  protected readonly trackByIndex = (index: number): number => index;

  // Human label for the link mode.
  protected modeLabel(item: Href): string {
    switch (item.mode) {
      case 'internal':
        return 'Interno';
      case 'external':
        return 'Esterno';
      default:
        return item.mode || '—';
    }
  }

  protected openAdd(): void {
    this.actionError.set(null);
    this.pendingDeleteIndex.set(null);
    this.editor.set({ mode: 'add', item: null, index: null });
  }

  protected openEdit(item: Href, index: number): void {
    this.actionError.set(null);
    this.pendingDeleteIndex.set(null);
    this.editor.set({ mode: 'edit', item, index });
  }

  protected closeEditor(): void {
    this.editor.set(null);
  }

  // The child form saved one link and handed back the full, updated see_also array. Re-render
  // the table from it and close the editor.
  protected onSaved(seeAlso: Href[]): void {
    this.items.set(seeAlso);
    this.editor.set(null);
  }

  protected isPendingDelete(index: number): boolean {
    return this.pendingDeleteIndex() === index;
  }

  protected askDelete(index: number): void {
    this.actionError.set(null);
    this.closeEditor(); // indices shift on delete; don't leave a stale editor open
    this.pendingDeleteIndex.set(index);
  }

  protected cancelDelete(): void {
    this.pendingDeleteIndex.set(null);
  }

  // Delete a row by removing it from the array and POSTing the full remaining list
  // (replaceSeeAlso). On success re-render from the server's returned array.
  protected confirmDelete(index: number): void {
    const next = this.items().filter((_, i) => i !== index);
    this.replace(next);
  }

  // Reorder: move a row up/down and POST the full reordered array (replaceSeeAlso).
  protected moveUp(index: number): void {
    if (index <= 0) {
      return;
    }
    this.swapAndReplace(index, index - 1);
  }

  protected moveDown(index: number): void {
    if (index >= this.items().length - 1) {
      return;
    }
    this.swapAndReplace(index, index + 1);
  }

  private swapAndReplace(a: number, b: number): void {
    const next = [...this.items()];
    [next[a], next[b]] = [next[b], next[a]];
    this.replace(next);
  }

  // Shared tail for delete/reorder: POST the full array, then re-render from the response.
  private replace(next: Href[]): void {
    if (this.busy()) {
      return;
    }
    this.actionError.set(null);
    this.busy.set(true);
    this.closeEditor();
    this.cardEndpoint
      .replaceSeeAlso(this.destroyRef, this.entity()._bid, next)
      .then((response) => {
        this.items.set(response.see_also ?? next);
        this.pendingDeleteIndex.set(null);
        this.busy.set(false);
      })
      .catch((error: HttpErrorResponse) => {
        console.error('card-detail-see-also-form::replace', error);
        this.busy.set(false);
        this.actionError.set('Operazione non riuscita. Riprova.');
      });
  }
}
