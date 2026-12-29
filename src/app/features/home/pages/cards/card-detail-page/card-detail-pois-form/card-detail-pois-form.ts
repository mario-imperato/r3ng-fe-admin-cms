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
import { Poi } from '../../../../../../store/commons/poi';
import { SubBarCommand } from '../../../../../../shared/components/page-bars/page-bar-action';
import { CardDetailPoiForm } from './card-detail-poi-form/card-detail-poi-form';
import { poiTypeIcon, poiTypeLabel } from '../../../../../../store/commons/poi-type.catalog';

// The inline editor's mode: adding a new POI, or editing an existing one at `index`.
interface EditorState {
  mode: 'add' | 'edit';
  item: Poi | null;
  index: number | null;
}

// org_info.points_of_interest table. Same shape and flow as the contacts/see-also forms: an
// inline add/edit editor (the Poi child form) above a table; delete and reorder POST the full
// array (replacePois) and re-render from the returned array.
@Component({
  selector: 'app-card-detail-pois-form',
  imports: [CardDetailPoiForm, MatIcon, MatIconButton, MatTooltip, MatTableModule],
  templateUrl: './card-detail-pois-form.html',
  styleUrl: './card-detail-pois-form.scss',
})
export class CardDetailPoisForm {
  entity = input.required<Card>();
  // Not emitted on POI mutations (the table re-renders from each endpoint's returned array);
  // kept for parity with the sibling forms and the page's (entityModified) binding.
  entityModified = output<boolean>();
  command = input<SubBarCommand | null>(null);

  private readonly cardEndpoint = inject(CardEndpoint);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly items = linkedSignal<Poi[]>(
    () => this.entity().org_info?.points_of_interest ?? [],
  );

  protected readonly editor = signal<EditorState | null>(null);
  protected readonly displayedColumns = ['num', 'type', 'address', 'detail', 'actions'];
  protected readonly pendingDeleteIndex = signal<number | null>(null);
  protected readonly busy = signal<boolean>(false);
  protected readonly actionError = signal<string | null>(null);

  constructor() {
    // React to the 'new-poi' sub-bar command (see the see-also/contacts forms for the pattern).
    effect(() => {
      const c = this.command();
      untracked(() => {
        if (c?.cmd === 'new-poi') {
          this.openAdd();
        }
      });
    });
  }

  protected readonly trackByIndex = (index: number): number => index;

  // Human label for a POI type, from the shared catalog.
  protected typeLabel(item: Poi): string {
    return poiTypeLabel(item.type) || '—';
  }

  // Material Icons ligature for a POI type, from the shared catalog.
  protected typeIcon(item: Poi): string {
    return poiTypeIcon(item.type);
  }

  // Secondary cell: for an address POI the comune/provincia/CAP; for a location the Google reference.
  protected detailLabel(item: Poi): string {
    if (item.type === 'location') {
      return item.location?.as_lat_long || '—';
    }
    const comune = item.townhall?.text ?? '';
    const prov = item.county?.text ? `(${item.county.text})` : '';
    const cap = item.zip_code ?? '';
    const parts = [comune, prov, cap].filter((p) => p.length > 0);
    return parts.length ? parts.join(' ') : '—';
  }

  protected openAdd(): void {
    this.actionError.set(null);
    this.pendingDeleteIndex.set(null);
    this.editor.set({ mode: 'add', item: null, index: null });
  }

  protected openEdit(item: Poi, index: number): void {
    this.actionError.set(null);
    this.pendingDeleteIndex.set(null);
    this.editor.set({ mode: 'edit', item, index });
  }

  protected closeEditor(): void {
    this.editor.set(null);
  }

  protected onSaved(pois: Poi[]): void {
    this.items.set(pois);
    this.editor.set(null);
  }

  protected isPendingDelete(index: number): boolean {
    return this.pendingDeleteIndex() === index;
  }

  protected askDelete(index: number): void {
    this.actionError.set(null);
    this.closeEditor();
    this.pendingDeleteIndex.set(index);
  }

  protected cancelDelete(): void {
    this.pendingDeleteIndex.set(null);
  }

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

  private replace(next: Poi[]): void {
    if (this.busy()) {
      return;
    }
    this.actionError.set(null);
    this.busy.set(true);
    this.closeEditor();
    this.cardEndpoint
      .replacePois(this.destroyRef, this.entity()._bid, next)
      .then((response) => {
        this.items.set(response.points_of_interest ?? next);
        this.pendingDeleteIndex.set(null);
        this.busy.set(false);
      })
      .catch((error: HttpErrorResponse) => {
        console.error('card-detail-pois-form::replace', error);
        this.busy.set(false);
        this.actionError.set('Operazione non riuscita. Riprova.');
      });
  }
}
