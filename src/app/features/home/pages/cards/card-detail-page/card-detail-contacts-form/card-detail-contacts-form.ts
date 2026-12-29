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
import { Contact } from '../../../../../../store/commons/contact';
import { SubBarCommand } from '../../../../../../shared/components/page-bars/page-bar-action';
import { CardDetailContactForm } from './card-detail-contact-form/card-detail-contact-form';
import {
  contactTypeIcon,
  contactTypeLabel,
} from '../../../../../../store/commons/contact-type.catalog';

// The inline editor's mode: adding a new contact, or editing an existing one at `index`.
interface EditorState {
  mode: 'add' | 'edit';
  item: Contact | null;
  index: number | null;
}

// org_info.contacts table. Same shape and flow as the see-also form: an inline add/edit
// editor (the Contact child form) above a table; delete and reorder POST the full array
// (replaceContacts) and re-render from the returned array.
@Component({
  selector: 'app-card-detail-contacts-form',
  imports: [CardDetailContactForm, MatIcon, MatIconButton, MatTooltip, MatTableModule],
  templateUrl: './card-detail-contacts-form.html',
  styleUrl: './card-detail-contacts-form.scss',
})
export class CardDetailContactsForm {
  // The card to edit, passed by card-detail-page (same pattern as the sibling forms).
  entity = input.required<Card>();
  // Emitted on save so card-detail-page can react. As with see-also we do NOT emit it on
  // contacts mutations: the table re-renders from each endpoint's returned array, so a card
  // reload (which the page does on this event) is unnecessary and would reset the editor.
  entityModified = output<boolean>();
  // Sub-bar command relayed from the page. Each distinct `seq` is a fresh click.
  command = input<SubBarCommand | null>(null);

  private readonly cardEndpoint = inject(CardEndpoint);
  private readonly destroyRef = inject(DestroyRef);

  // The contacts rows. Seeded from the card input and re-seeded whenever the card reloads, while
  // still allowing local updates: every mutation replaces this from the server-returned array.
  protected readonly items = linkedSignal<Contact[]>(() => this.entity().org_info?.contacts ?? []);

  // The inline add/edit editor, or null when closed.
  protected readonly editor = signal<EditorState | null>(null);

  // Columns for the contacts table. `notes` is intentionally omitted: it is rich text (HTML)
  // that doesn't render meaningfully in a single table row; it stays in the editor only.
  protected readonly displayedColumns = ['num', 'type', 'info', 'actions'];

  // Index of the row awaiting delete confirmation (inline Confirm/Cancel), or null.
  protected readonly pendingDeleteIndex = signal<number | null>(null);

  // True while a full-array mutation (delete or reorder) is in flight.
  protected readonly busy = signal<boolean>(false);

  // Set when a delete/reorder request fails, so the table can show an inline error.
  protected readonly actionError = signal<string | null>(null);

  constructor() {
    // React to sub-bar commands from the page's secondary action bar. Depends ONLY on command()
    // (each distinct `seq` is one click); the handler runs untracked so the effect never acquires
    // an unintended dependency. Matches the see-also/gallery/attachments forms.
    effect(() => {
      const c = this.command();
      untracked(() => {
        if (c?.cmd === 'new-contact') {
          this.openAdd();
        }
      });
    });
  }

  protected readonly trackByIndex = (index: number): number => index;

  // Human label for a contact type, from the shared catalog.
  protected typeLabel(item: Contact): string {
    return contactTypeLabel(item.type) || '—';
  }

  // Material Icons ligature for a contact type, from the shared catalog.
  protected typeIcon(item: Contact): string {
    return contactTypeIcon(item.type);
  }

  protected openAdd(): void {
    this.actionError.set(null);
    this.pendingDeleteIndex.set(null);
    this.editor.set({ mode: 'add', item: null, index: null });
  }

  protected openEdit(item: Contact, index: number): void {
    this.actionError.set(null);
    this.pendingDeleteIndex.set(null);
    this.editor.set({ mode: 'edit', item, index });
  }

  protected closeEditor(): void {
    this.editor.set(null);
  }

  // The child form saved one contact and handed back the full, updated array. Re-render from it.
  protected onSaved(contacts: Contact[]): void {
    this.items.set(contacts);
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

  // Delete a row by removing it from the array and POSTing the full remaining list.
  protected confirmDelete(index: number): void {
    const next = this.items().filter((_, i) => i !== index);
    this.replace(next);
  }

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
  private replace(next: Contact[]): void {
    if (this.busy()) {
      return;
    }
    this.actionError.set(null);
    this.busy.set(true);
    this.closeEditor();
    this.cardEndpoint
      .replaceContacts(this.destroyRef, this.entity()._bid, next)
      .then((response) => {
        this.items.set(response.contacts ?? next);
        this.pendingDeleteIndex.set(null);
        this.busy.set(false);
      })
      .catch((error: HttpErrorResponse) => {
        console.error('card-detail-contacts-form::replace', error);
        this.busy.set(false);
        this.actionError.set('Operazione non riuscita. Riprova.');
      });
  }
}
