// Angular / framework
import { Component, DestroyRef, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatIcon } from '@angular/material/icon';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { MatTableModule } from '@angular/material/table';
import { YouTubePlayer } from '@angular/youtube-player';

// App-internal
import { Card } from '../../../../../../store/cms/card';
import { CardEndpoint } from '../../../../../../store/cms/card.endpoint';
import { PickerPanel } from '../../../../../../shared/components/picker-panel/picker-panel';
import * as yt_helpers from '../../../../../../shared/helpers/youtube.helpers';

@Component({
  selector: 'app-card-detail-yt-videos-form',
  imports: [YouTubePlayer, PickerPanel, MatIcon, MatButton, MatIconButton, MatTooltip, MatTableModule],
  templateUrl: './card-detail-yt-videos-form.html',
  styleUrl: './card-detail-yt-videos-form.scss',
})
export class CardDetailYtVideosForm {
  // The card to edit, passed by card-detail-page (same pattern as the sibling forms).
  entity = input.required<Card>();
  // Emitted on a successful save so card-detail-page can react. As with see-also, we do NOT emit on
  // yt_videos mutations: the list re-renders from each endpoint's returned array, so a card reload
  // is unnecessary and would reset the add field and any open preview.
  entityModified = output<boolean>();

  private readonly cardEndpoint = inject(CardEndpoint);
  private readonly destroyRef = inject(DestroyRef);

  // The yt_videos rows (ordered YouTube ids). Seeded from the card input and re-seeded whenever the
  // card reloads, while still allowing local updates: every mutation replaces this from the
  // server-returned array.
  protected readonly items = linkedSignal<string[]>(() => this.entity().yt_videos ?? []);

  // The add field's raw text (a bare id or a pasted URL) and the id parsed from it (null when the
  // current text isn't a valid id/URL). The parsed id drives the live preview below the field.
  protected readonly newInput = signal<string>('');
  protected readonly previewId = computed<string | null>(() => yt_helpers.parseVideoId(this.newInput()));

  // Validation message for the add field (invalid id/URL, or duplicate), or null.
  protected readonly addError = signal<string | null>(null);

  // The id currently open in the on-demand row preview overlay, or null when closed. Only one
  // <youtube-player> is ever mounted for the list, so a long list stays light.
  protected readonly rowPreviewId = signal<string | null>(null);

  // Index of the row awaiting delete confirmation (inline Confirm/Cancel), or null.
  protected readonly pendingDeleteIndex = signal<number | null>(null);

  // True while a whole-array mutation (add / delete / reorder) is in flight. Guards against
  // double-clicks and drives the disabled/busy state of the controls.
  protected readonly busy = signal<boolean>(false);

  // Set when a mutation fails, so the list can show an inline error.
  protected readonly actionError = signal<string | null>(null);

  // Columns for the videos table.
  protected readonly displayedColumns = ['num', 'thumb', 'id', 'actions'];

  // Stable identity for the table (ids are unique, but index matches the see-also pattern and the
  // reorder/delete-by-index handlers).
  protected readonly trackByIndex = (index: number): number => index;

  protected thumbnailUrl(id: string): string {
    return yt_helpers.thumbnailUrl(id);
  }

  protected onNewInput(event: Event): void {
    this.addError.set(null);
    this.newInput.set((event.target as HTMLInputElement).value);
  }

  // Add the id/URL in the field: parse it, reject an invalid or duplicate value with an inline
  // message, otherwise append it and persist the whole array. Clear the field on success.
  protected add(): void {
    if (this.busy()) {
      return;
    }
    const id = yt_helpers.parseVideoId(this.newInput());
    if (!id) {
      this.addError.set('Inserisci un ID o un URL YouTube valido.');
      return;
    }
    if (this.items().includes(id)) {
      this.addError.set('Questo video è già presente.');
      return;
    }
    this.addError.set(null);
    this.replace([...this.items(), id]).then((ok) => {
      if (ok) {
        this.newInput.set('');
      }
    });
  }

  protected openRowPreview(id: string): void {
    this.pendingDeleteIndex.set(null);
    this.rowPreviewId.set(id);
  }

  protected closeRowPreview(): void {
    this.rowPreviewId.set(null);
  }

  protected isPendingDelete(index: number): boolean {
    return this.pendingDeleteIndex() === index;
  }

  protected askDelete(index: number): void {
    this.actionError.set(null);
    this.pendingDeleteIndex.set(index);
  }

  protected cancelDelete(): void {
    this.pendingDeleteIndex.set(null);
  }

  // Delete a row by removing it from the array and PUTting the full remaining list.
  protected confirmDelete(index: number): void {
    this.replace(this.items().filter((_, i) => i !== index));
  }

  // Reorder: move a row up/down and PUT the full reordered array.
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

  // Shared tail for add/delete/reorder: PUT the full array, then re-render from the response.
  // Resolves true on success, false on failure, so add() can clear its field only when it worked.
  private replace(next: string[]): Promise<boolean> {
    if (this.busy()) {
      return Promise.resolve(false);
    }
    this.actionError.set(null);
    this.busy.set(true);
    return this.cardEndpoint
      .replaceYtVideos(this.destroyRef, this.entity()._bid, next)
      .then((response) => {
        this.items.set(response.yt_videos ?? next);
        this.pendingDeleteIndex.set(null);
        this.busy.set(false);
        return true;
      })
      .catch((error: HttpErrorResponse) => {
        console.error('card-detail-yt-videos-form::replace', error);
        this.busy.set(false);
        this.actionError.set('Operazione non riuscita. Riprova.');
        return false;
      });
  }
}
