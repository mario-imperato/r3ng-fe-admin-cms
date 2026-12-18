// Angular / framework
import {
  Component, DestroyRef, effect, inject, input, linkedSignal, output, signal,
  TemplateRef, ViewContainerRef, viewChild,
} from '@angular/core';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { MatIcon } from '@angular/material/icon';
import { MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';

// App-internal
import { Card, CardEndpointConfig } from '../../../../../../store/cms/card';
import { FileRef } from '../../../../../../store/commons/file-ref';
import { SubBarCommand } from '../../../../../../shared/components/page-bars/page-bar-action';
import { PickerPanel } from '../../../../../../shared/components/picker-panel/picker-panel';
import { FileUpload } from '../../../../../../shared/components/uploaders/file-upload/file-upload';
import * as string_helpers from '../../../../../../shared/helpers/string.helpers';
import * as app_globals from '../../../../../../app.globals';

@Component({
  selector: 'app-card-detail-gallery-form',
  imports: [PickerPanel, FileUpload, MatIcon, MatIconButton, MatTooltip, CdkTrapFocus, MatTableModule, MatPaginatorModule],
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

  private readonly overlay = inject(Overlay);
  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);
  private overlayRef?: OverlayRef;

  // mat-table data source + client-side paginator. Galleries can be large.
  protected readonly dataSource = new MatTableDataSource<FileRef>([]);
  protected readonly displayedColumns = ['num', 'caption', 'ct', 'dim', 'variants', 'fileSetId', 'actions'];
  private readonly paginator = viewChild(MatPaginator);

  constructor() {
    // React to sub-bar commands from the page's secondary action bar.
    effect(() => {
      const c = this.command();
      if (c?.cmd === 'upload') {
        this.openUpload();
      }
    });
    // Keep the table's data source in sync with the gallery signal.
    effect(() => {
      this.dataSource.data = this.galleryItems();
    });
    // Wire the paginator once the view provides it (the table lives behind an @if).
    effect(() => {
      this.dataSource.paginator = this.paginator() ?? null;
    });
    // Don't leak the overlay if the form is destroyed while the upload surface is open.
    this.destroyRef.onDestroy(() => this.overlayRef?.dispose());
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

  // Subtitle for the preview panel: content type + source dimensions.
  protected previewSummary(item: FileRef): string {
    return [item.ct, item.wd && item.ht ? `${item.wd}×${item.ht}` : null]
      .filter(Boolean)
      .join(' · ');
  }

  protected isPendingDelete(item: FileRef): boolean {
    return this.pendingDeleteId() === item.file_set_id;
  }

  protected askDelete(item: FileRef): void {
    this.pendingDeleteId.set(item.file_set_id);
  }

  protected cancelDelete(): void {
    this.pendingDeleteId.set(null);
  }

  protected confirmDelete(item: FileRef): void {
    // TODO: no gallery-item DELETE endpoint exists yet (CardEndpointConfig has none and
    // CardEndpoint.delete is commented out). For now this only removes the row from the
    // local view — nothing is persisted. Once the backend route exists, call it here and,
    // on success, emit entityModified(true) so the card reloads instead of editing locally.
    this.galleryItems.update((items) => items.filter((i) => i.file_set_id !== item.file_set_id));
    // If the removed item was being previewed, close the panel.
    if (this.previewItem()?.file_set_id === item.file_set_id) {
      this.previewItem.set(null);
    }
    this.pendingDeleteId.set(null);
  }

  // Open the upload surface as a full-window CDK overlay. CDK (not a native popover) so it
  // shares one stacking system with the global loader and every Material popup (mat-select,
  // datepicker, …): those compose above the panel, and the html-rooted theme tokens apply.
  protected openUpload(): void {
    if (this.overlayRef) {
      return; // already open
    }
    this.pendingDeleteId.set(null);
    this.previewItem.set(null); // close any open preview so closing upload returns to the table
    this.overlayRef = this.overlay.create({
      hasBackdrop: false, // no dim layer — the opaque panel itself covers toolbar + sidebar
      width: '100%',
      height: '100%',
      positionStrategy: this.overlay.position().global().top('0').left('0'),
      scrollStrategy: this.overlay.scrollStrategies.block(), // lock the page behind
      panelClass: 'picker-overlay-surface', // opaque full-viewport background (global style)
    });
    this.overlayRef.keydownEvents().subscribe((e) => {
      if (e.key === 'Escape') {
        this.closeUpload();
      }
    });
    this.overlayRef.attach(new TemplatePortal(this.uploadPanel(), this.viewContainerRef));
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
    this.overlayRef?.dispose();
    this.overlayRef = undefined;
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
