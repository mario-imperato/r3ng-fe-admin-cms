// Angular / framework
import {
  Component, DestroyRef, effect, inject, input, linkedSignal, output, signal,
  TemplateRef, untracked, ViewContainerRef, viewChild,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { MatIcon } from '@angular/material/icon';
import { MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';

// App-internal
import { Card, CardEndpointConfig } from '../../../../../../store/cms/card';
import { CardEndpoint } from '../../../../../../store/cms/card.endpoint';
import { FileRef } from '../../../../../../store/commons/file-ref';
import { SubBarCommand } from '../../../../../../shared/components/page-bars/page-bar-action';
import { PickerPanel } from '../../../../../../shared/components/picker-panel/picker-panel';
import { CopyField } from '../../../../../../shared/components/copy-field/copy-field';
import { OverlayPanelService } from '../../../../../../shared/components/overlay-panel/overlay-panel.service';
import { OverlayPanelRef } from '../../../../../../shared/components/overlay-panel/overlay-panel-ref';
import { FileUpload, FileUploadConstraints } from '../../../../../../shared/components/uploaders/file-upload/file-upload';
import { ConfirmDialog, ConfirmDialogData } from '../../../../../../shared/components/confirm-dialog/confirm-dialog';
import { IMAGE_CATEGORIES } from '../../../../../../shared/helpers/img.helpers';
import * as string_helpers from '../../../../../../shared/helpers/string.helpers';
import * as app_globals from '../../../../../../app.globals';

@Component({
  selector: 'app-card-detail-gallery-form',
  imports: [PickerPanel, CopyField, FileUpload, MatIcon, MatIconButton, MatTooltip, CdkTrapFocus, MatTableModule, MatPaginatorModule],
  templateUrl: './card-detail-gallery-form.component.html',
  styleUrl: './card-detail-gallery-form.component.scss',
})
export class CardDetailGalleryFormComponent {
  // The card to edit, passed by card-detail-page (same pattern as the sibling forms).
  entity = input.required<Card>();
  // Emitted on a successful save so card-detail-page reloads the card.
  entityModified = output<boolean>();
  // Sub-bar command relayed from the page. Each distinct `seq` is a fresh click.
  command = input<SubBarCommand | null>(null);

  urlSiteInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);

  // The upload surface, declared in the template but rendered only when attached to the overlay.
  private readonly uploadPanel = viewChild.required<TemplateRef<unknown>>('uploadPanel');

  private readonly cardEndpoint = inject(CardEndpoint);
  private readonly dialog = inject(MatDialog);
  private readonly overlayPanel = inject(OverlayPanelService);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);
  // Handle to the open upload panel, or undefined when closed.
  private panelRef?: OverlayPanelRef;

  // mat-table data source + client-side paginator. Galleries can be large.
  protected readonly dataSource = new MatTableDataSource<FileRef>([]);
  protected readonly displayedColumns = ['num', 'caption', 'ct', 'dim', 'variants', 'fileSetId', 'actions'];
  private readonly paginator = viewChild(MatPaginator);

  constructor() {
    // React to sub-bar commands from the page's secondary action bar. The effect must depend ONLY
    // on command() — each distinct `seq` is one click, so it should fire once per click. The
    // handlers read other signals (askDeleteAll reads galleryItems()/deletingAll()); running them
    // in untracked() keeps those out of the effect's dependencies, so a later change to that state
    // (e.g. deletingAll toggling back on the delete-all catch path) can't re-run the effect and
    // re-open the dialog for the same command.
    effect(() => {
      const c = this.command();
      untracked(() => {
        if (c?.cmd === 'upload') {
          this.openUpload();
        } else if (c?.cmd === 'delete-all-gallery') {
          this.askDeleteAll();
        }
      });
    });
    // Keep the table's data source in sync with the gallery signal.
    effect(() => {
      this.dataSource.data = this.galleryItems();
    });
    // Wire the paginator once the view provides it (the table lives behind an @if).
    effect(() => {
      this.dataSource.paginator = this.paginator() ?? null;
    });
    // Disposal if the form is destroyed while the panel is open is handled by the overlay
    // panel service (see openUpload's `destroyRef` option), so no manual onDestroy here.
  }

  // The gallery rows: the card's gallery entries with role 'primary' only. Seeded from the
  // card input and re-seeded whenever the card reloads, while still allowing optimistic
  // local edits (e.g. the delete stub and the upload append).
  protected readonly galleryItems = linkedSignal<FileRef[]>(
    () => (this.entity().gallery ?? []).filter((f) => f.role === 'primary'),
  );

  // The gallery item currently shown in the read-only preview panel, or null when closed.
  // The image is created only while a preview is open, so pictures are fetched on demand.
  protected readonly previewItem = signal<FileRef | null>(null);

  // file_set_id of the item awaiting delete confirmation (inline Confirm/Cancel), or null.
  // Keyed by id, not row index, so it survives pagination/ordering.
  protected readonly pendingDeleteId = signal<string | null>(null);

  // file_set_id of the item whose DELETE request is in flight, or null. Guards against a
  // double-click on Confirm and drives the disabled/busy state of the confirm button.
  protected readonly deletingId = signal<string | null>(null);

  // Set when a delete request fails, so the table can show an inline error; cleared when a
  // new delete is started or asked for. Shared by single-item and delete-all.
  protected readonly deleteError = signal<string | null>(null);

  // True while the "delete all" request is in flight (after the confirm dialog is accepted).
  protected readonly deletingAll = signal<boolean>(false);

  // Constraints for the gallery upload surface: images only, with a generous per-file cap.
  // Tune here if the gallery should accept other types or a different size.
  protected readonly uploadConstraints: FileUploadConstraints = {
    accept: ['image/*'],
    maxFileSize: 5 * 1024 * 1024, // 20 MB
    maxFiles: 10,
  };

  // Scaling spec for gallery uploads: fit the whole image into a 1600 square box (no crop,
  // aspect ratio preserved) and produce the 800/400 variants. See IMAGE_CATEGORIES.gallery.
  protected readonly uploadSpec = IMAGE_CATEGORIES.gallery;

  // Stable identity for the table + the displayed row number ("#"), from file_set_id.
  protected readonly trackByFileSetId = (_: number, item: FileRef): string => item.file_set_id;

  protected rowNumber(item: FileRef): number {
    return this.galleryItems().findIndex((i) => i.file_set_id === item.file_set_id) + 1;
  }

  protected openPreview(item: FileRef): void {
    this.previewItem.set(item);
  }

  protected closePreview(): void {
    this.previewItem.set(null);
  }

  // Subtitle for the preview panel: content type + source dimensions + file_set_id. The id is shown
  // here unconditionally so it stays reachable even on narrow screens, where its table column is
  // dropped (see the table's responsive styles).
  protected previewSummary(item: FileRef): string {
    return [item.ct, item.wd && item.ht ? `${item.wd}×${item.ht}` : null, item.file_set_id || null]
      .filter(Boolean)
      .join(' · ');
  }

  protected isPendingDelete(item: FileRef): boolean {
    return this.pendingDeleteId() === item.file_set_id;
  }

  protected isDeleting(item: FileRef): boolean {
    return this.deletingId() === item.file_set_id;
  }

  protected askDelete(item: FileRef): void {
    this.deleteError.set(null);
    this.pendingDeleteId.set(item.file_set_id);
  }

  protected cancelDelete(): void {
    this.pendingDeleteId.set(null);
  }

  // Persist the deletion via DELETE .../gallery-picture/{file_set_id}. On success remove the
  // row from the local view. We deliberately do NOT reload the card (same reasoning as
  // onUploaded): a reload re-seeds galleryItems from entity().gallery and would wipe any
  // uploads appended in this session that the backend has not yet linked into the gallery.
  protected confirmDelete(item: FileRef): void {
    if (this.deletingId()) {
      return; // a delete is already in flight; ignore the repeated click
    }
    this.deleteError.set(null);
    this.deletingId.set(item.file_set_id);
    this.cardEndpoint
      .deleteGalleryPicture(this.destroyRef, this.entity()._bid, item.file_set_id)
      .then(() => {
        this.galleryItems.update((items) =>
          items.filter((i) => i.file_set_id !== item.file_set_id),
        );
        // If the removed item was being previewed, close the panel.
        if (this.previewItem()?.file_set_id === item.file_set_id) {
          this.previewItem.set(null);
        }
        this.pendingDeleteId.set(null);
        this.deletingId.set(null);
      })
      .catch((error: HttpErrorResponse) => {
        console.error('card-detail-gallery-form::confirm-delete', error);
        // Keep the row and the inline Confirm/Cancel so the user can retry, and surface why.
        this.deletingId.set(null);
        this.deleteError.set("Eliminazione non riuscita. Riprova.");
      });
  }

  // Ask to delete the whole gallery (from the sub-bar 'delete-all-gallery' command): open a modal
  // confirm dialog, and only delete if the user accepts. No-op when the gallery is already empty or
  // a delete is already running.
  protected askDeleteAll(): void {
    if (this.galleryItems().length === 0 || this.deletingAll()) {
      return;
    }
    this.deleteError.set(null);
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
      data: {
        title: 'Elimina tutto',
        message: 'Eliminare tutte le immagini della galleria? L’operazione non è reversibile.',
        confirmText: 'Elimina tutto',
        cancelText: 'Annulla',
      },
    });
    ref.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.performDeleteAll();
      }
    });
  }

  // Persist the bulk deletion via DELETE .../gallery-picture (no file_set_id). On success clear
  // the local view. Same no-reload reasoning as confirmDelete/onUploaded.
  private performDeleteAll(): void {
    this.deletingAll.set(true);
    this.cardEndpoint
      .deleteAllGalleryPictures(this.destroyRef, this.entity()._bid)
      .then(() => {
        this.galleryItems.set([]);
        this.previewItem.set(null);
        this.pendingDeleteId.set(null);
        this.deletingAll.set(false);
      })
      .catch((error: HttpErrorResponse) => {
        console.error('card-detail-gallery-form::delete-all', error);
        this.deletingAll.set(false);
        this.deleteError.set('Eliminazione della galleria non riuscita. Riprova.');
      });
  }

  // Open the upload surface as a full-window overlay panel. The overlay mechanics (create,
  // Escape handling, scroll-block, destroy cleanup, portal attach) live in OverlayPanelService;
  // the full-window defaults match what this form needs, so only the destroyRef is passed.
  protected openUpload(): void {
    if (this.panelRef?.open()) {
      return; // already open
    }
    this.pendingDeleteId.set(null);
    this.previewItem.set(null); // close any open preview so closing upload returns to the table
    this.panelRef = this.overlayPanel.open(this.uploadPanel(), this.viewContainerRef, {
      destroyRef: this.destroyRef,
    });
  }

  // Each file that finishes uploading emits its server FileRef (the authoritative record);
  // append it so the table shows the new item. We deliberately do NOT reload the card on
  // close: the reload re-seeds galleryItems from entity().gallery, which would wipe these
  // appends whenever the backend hasn't (yet) linked the upload into the card's gallery array.
  protected onUploaded(fileRef: FileRef): void {
    // Enforce the same 'primary'-role filter the table uses (the server returns primary,
    // but keep the append consistent with the source filter).
    if (!fileRef || fileRef.role !== 'primary') {
      return;
    }
    this.galleryItems.update((items) => [...items, fileRef]);
  }

  protected closeUpload(): void {
    this.panelRef?.close();
    this.panelRef = undefined;
  }

  // Upload target: the card gallery-picture route (POST .../cards/{bid}/gallery-picture).
  protected galleryUploadUrl(): string {
    return string_helpers.format(
      CardEndpointConfig.postGalleryPicture,
      this.urlSiteInfo.domain,
      this.urlSiteInfo.site,
      this.urlSiteInfo.siteScope,
      this.urlSiteInfo.language,
      this.entity()._bid,
    );
  }
}
