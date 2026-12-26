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
import { OverlayPanelService } from '../../../../../../shared/components/overlay-panel/overlay-panel.service';
import { OverlayPanelRef } from '../../../../../../shared/components/overlay-panel/overlay-panel-ref';
import { FileUpload, FileUploadConstraints } from '../../../../../../shared/components/uploaders/file-upload/file-upload';
import { ConfirmDialog, ConfirmDialogData } from '../../../../../../shared/components/confirm-dialog/confirm-dialog';
import { CardDetailAttachmentsFilerefForm } from './card-detail-attachments-fileref-form/card-detail-attachments-fileref-form';
import { TruncateStartPipe } from '../../../../../../shared/pipes/truncate-start.pipe';
import * as string_helpers from '../../../../../../shared/helpers/string.helpers';
import * as download_helpers from '../../../../../../shared/helpers/download.helpers';
import * as app_globals from '../../../../../../app.globals';

@Component({
  selector: 'app-card-detail-attachments-form',
  imports: [PickerPanel, FileUpload, MatIcon, MatIconButton, MatTooltip, CdkTrapFocus, MatTableModule, MatPaginatorModule, CardDetailAttachmentsFilerefForm, TruncateStartPipe],
  templateUrl: './card-detail-attachments-form.component.html',
  styleUrl: './card-detail-attachments-form.component.scss',
})
export class CardDetailAttachmentsFormComponent {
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

  // mat-table data source + client-side paginator. Attachment lists can be large.
  protected readonly dataSource = new MatTableDataSource<FileRef>([]);
  // 'dim' is intentionally omitted: attachments are rarely images (images belong in the gallery),
  // so the dimensions column is almost always empty here.
  protected readonly displayedColumns = ['num', 'caption', 'ct', 'variants', 'fileSetId', 'actions'];
  private readonly paginator = viewChild(MatPaginator);

  constructor() {
    // React to sub-bar commands from the page's secondary action bar. The effect must depend ONLY
    // on command() — each distinct `seq` is one click, so it should fire once per click. The
    // handlers read other signals (askDeleteAll reads attachmentItems()/deletingAll()); running
    // them in untracked() keeps those out of the effect's dependencies, so a later change to that
    // state (e.g. deletingAll toggling back on the delete-all catch path) can't re-run the effect
    // and re-open the dialog for the same command.
    effect(() => {
      const c = this.command();
      untracked(() => {
        if (c?.cmd === 'upload') {
          this.openUpload();
        } else if (c?.cmd === 'delete-all-attachments') {
          this.askDeleteAll();
        }
      });
    });
    // Keep the table's data source in sync with the attachments signal.
    effect(() => {
      this.dataSource.data = this.attachmentItems();
    });
    // Wire the paginator once the view provides it (the table lives behind an @if).
    effect(() => {
      this.dataSource.paginator = this.paginator() ?? null;
    });
    // Disposal if the form is destroyed while the panel is open is handled by the overlay
    // panel service (see openUpload's `destroyRef` option), so no manual onDestroy here.
  }

  // The attachment rows: the card's attachment entries with role 'primary' only. Seeded from the
  // card input and re-seeded whenever the card reloads, while still allowing optimistic
  // local edits (e.g. the delete stub and the upload append).
  protected readonly attachmentItems = linkedSignal<FileRef[]>(
    () => (this.entity().attachments ?? []).filter((f) => f.role === 'primary'),
  );

  // The attachment currently open in the inline metadata editor (caption/info), or null when the
  // editor is closed. Edit-only: new attachments are added through the upload component.
  protected readonly editItem = signal<FileRef | null>(null);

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

  // Constraints for the attachment upload surface: any file type (documents, images, …) up to the
  // per-file size cap. No `accept` restriction, so every document type is allowed.
  protected readonly uploadConstraints: FileUploadConstraints = {
    maxFileSize: 5 * 1024 * 1024, // 5 MB
    maxFiles: 10,
  };

  // No image-scaling spec: attachments are uploaded as their original bytes. In particular images
  // are NOT scaled down or turned into thumbnail variants (FileUpload's `spec` defaults to null).

  // Stable identity for the table + the displayed row number ("#"), from file_set_id.
  protected readonly trackByFileSetId = (_: number, item: FileRef): string => item.file_set_id;

  protected rowNumber(item: FileRef): number {
    return this.attachmentItems().findIndex((i) => i.file_set_id === item.file_set_id) + 1;
  }

  // Download one attachment straight from its stored URL (external object storage). The anchor
  // mechanics, the content-type → new-tab decision, the save name (defaulted from the URL's last
  // path segment), and why this isn't an HttpClient fetch all live in download.helpers.
  protected downloadAttachment(item: FileRef): void {
    download_helpers.downloadUrl(item.url, { contentType: item.ct });
  }

  // Open the inline metadata editor for a row. Closes any pending delete so only one inline
  // surface is active at a time.
  protected openEdit(item: FileRef): void {
    this.deleteError.set(null);
    this.pendingDeleteId.set(null);
    this.editItem.set(item);
  }

  protected closeEdit(): void {
    this.editItem.set(null);
  }

  // The child form saved one attachment and handed back the full, updated attachments array
  // (mirroring the see-also form). Re-render the table from it — applying the same 'primary'-role
  // filter the table source uses — and close the editor.
  protected onSaved(attachments: FileRef[]): void {
    this.attachmentItems.set(attachments.filter((f) => f.role === 'primary'));
    this.editItem.set(null);
  }

  protected isPendingDelete(item: FileRef): boolean {
    return this.pendingDeleteId() === item.file_set_id;
  }

  protected isDeleting(item: FileRef): boolean {
    return this.deletingId() === item.file_set_id;
  }

  protected askDelete(item: FileRef): void {
    this.deleteError.set(null);
    this.editItem.set(null); // close the editor; the row may be about to go away
    this.pendingDeleteId.set(item.file_set_id);
  }

  protected cancelDelete(): void {
    this.pendingDeleteId.set(null);
  }

  // Persist the deletion via DELETE .../attachments/{file_set_id}. The endpoint returns the full,
  // updated attachments array; re-render the table from it (same 'primary'-role filter the table
  // source uses), exactly like edit.
  protected confirmDelete(item: FileRef): void {
    if (this.deletingId()) {
      return; // a delete is already in flight; ignore the repeated click
    }
    this.deleteError.set(null);
    this.deletingId.set(item.file_set_id);
    this.cardEndpoint
      .deleteAttachment(this.destroyRef, this.entity()._bid, item.file_set_id)
      .then((response) => {
        this.attachmentItems.set((response?.attachments ?? []).filter((f) => f.role === 'primary'));
        this.pendingDeleteId.set(null);
        this.deletingId.set(null);
      })
      .catch((error: HttpErrorResponse) => {
        console.error('card-detail-attachments-form::confirm-delete', error);
        // Keep the row and the inline Confirm/Cancel so the user can retry, and surface why.
        this.deletingId.set(null);
        this.deleteError.set("Eliminazione non riuscita. Riprova.");
      });
  }

  // Ask to delete all attachments (from the sub-bar 'delete-all-attachments' command): open a modal
  // confirm dialog, and only delete if the user accepts. No-op when the list is already empty or
  // a delete is already running.
  protected askDeleteAll(): void {
    if (this.attachmentItems().length === 0 || this.deletingAll()) {
      return;
    }
    this.deleteError.set(null);
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
      data: {
        title: 'Elimina tutto',
        message: 'Eliminare tutti gli allegati? L’operazione non è reversibile.',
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

  // Persist the bulk deletion via DELETE .../attachments (no file_set_id). The endpoint returns
  // the full (now empty) attachments array; re-render the table from it, exactly like confirmDelete.
  private performDeleteAll(): void {
    this.deletingAll.set(true);
    this.cardEndpoint
      .deleteAllAttachments(this.destroyRef, this.entity()._bid)
      .then((response) => {
        this.attachmentItems.set((response?.attachments ?? []).filter((f) => f.role === 'primary'));
        this.pendingDeleteId.set(null);
        this.deletingAll.set(false);
      })
      .catch((error: HttpErrorResponse) => {
        console.error('card-detail-attachments-form::delete-all', error);
        this.deletingAll.set(false);
        this.deleteError.set('Eliminazione degli allegati non riuscita. Riprova.');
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
    this.editItem.set(null); // close the editor so closing upload returns to the table
    this.panelRef = this.overlayPanel.open(this.uploadPanel(), this.viewContainerRef, {
      destroyRef: this.destroyRef,
    });
  }

  // Each file that finishes uploading emits its server FileRef (the authoritative record);
  // append it so the table shows the new item. We deliberately do NOT reload the card on close:
  // reloading replaces the entity input, which makes the attachmentItems linkedSignal recompute
  // from entity().attachments and discard these local appends.
  protected onUploaded(fileRef: FileRef): void {
    // Enforce the same 'primary'-role filter the table uses (the server returns primary,
    // but keep the append consistent with the source filter).
    if (!fileRef || fileRef.role !== 'primary') {
      return;
    }
    this.attachmentItems.update((items) => [...items, fileRef]);
  }

  protected closeUpload(): void {
    this.panelRef?.close();
    this.panelRef = undefined;
  }

  // Upload target: the card attachments route (POST .../cards/{bid}/attachments).
  protected attachmentUploadUrl(): string {
    return string_helpers.format(
      CardEndpointConfig.postAttachment,
      this.urlSiteInfo.domain,
      this.urlSiteInfo.site,
      this.urlSiteInfo.siteScope,
      this.urlSiteInfo.language,
      this.entity()._bid,
    );
  }
}
