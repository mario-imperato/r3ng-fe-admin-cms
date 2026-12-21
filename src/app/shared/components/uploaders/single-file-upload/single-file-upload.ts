import {
  Component, DestroyRef, ElementRef, computed, inject, input, output, signal, viewChild,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';

import { DropZone } from '../../../directives/dd/drop-zone';
import { LoaderService } from '../../../loader/services/loader.service';
import * as image_helpers from '../../../../shared/helpers/img.helpers';
import { UploadResponse } from '../upload-response';
import { UploadEndpoint } from '../upload.endpoint';
import { buildFileUploadFormData } from '../upload-form.helpers';
import {
  FileUploadConstraints,
  RejectedFile,
  constraintsHintText,
  rejectionReason,
} from '../upload-constraints.helpers';

// Re-exported for convenience; the canonical home is ../upload-constraints.helpers.
export type { FileUploadConstraints, RejectedFile } from '../upload-constraints.helpers';

/**
 * Single-file uploader: one file at a time via drag-drop OR click-to-browse (a native file
 * input). Dropping/picking a file REPLACES the current one (newest wins) and uploads it
 * immediately — there is no queue and no Upload button. This is the "pick one file" counterpart
 * to the multi-file `app-file-upload` (drop-only, queue-then-submit); both share the validation
 * helpers and the progress upload in UploadEndpoint.
 *
 * `constraints.maxFiles` is irrelevant here (the component is single by construction); only
 * `maxFileSize` and `accept` apply. The `accept` list also drives the native input's filter.
 */
@Component({
  selector: 'app-single-file-upload',
  imports: [DropZone, MatIcon, MatTooltip],
  templateUrl: './single-file-upload.html',
  styleUrl: './single-file-upload.scss',
})
export class SingleFileUpload {
  url = input.required<string>();
  // Optional size / type limits. `maxFiles` is ignored (always single). Defaults to {} => any file.
  constraints = input<FileUploadConstraints>({});
  // Optional image-scaling spec. When set and the chosen file is an image, it is fitted within the
  // spec's box (aspect ratio preserved, no crop) and uploaded with its variants; null => upload the
  // original bytes unchanged. Non-image files always upload unchanged.
  spec = input<image_helpers.ImageSpec | null>(null);
  // Emitted with the server's UploadResponse when the file finishes uploading.
  uploaded = output<UploadResponse>();
  // Emitted when a drop/pick is rejected by `constraints` (size/type, or extra files in one drop).
  rejected = output<RejectedFile[]>();

  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  private readonly destroyRef = inject(DestroyRef);
  private readonly loadingService = inject(LoaderService);
  private readonly uploadEndpoint = inject(UploadEndpoint);

  // The current file (null until one is chosen), its upload progress 0..100, and error state.
  protected readonly file = signal<File | null>(null);
  protected readonly progress = signal<number>(0);
  protected readonly errorMessage = signal<string | null>(null);
  // The most recent rejection(s), shown inline. Replaced on each drop/pick.
  protected readonly rejectedFiles = signal<RejectedFile[]>([]);
  protected isUploading = false;

  // One-line summary of the active constraints for the drop-zone hint ('' when unconstrained).
  protected readonly constraintsHint = computed<string>(() => constraintsHintText(this.constraints()));

  // The native input's `accept` attribute, built from the constraint tokens (null => accept all).
  protected readonly acceptAttr = computed<string | null>(() => {
    const accept = this.constraints().accept ?? [];
    return accept.length > 0 ? accept.join(',') : null;
  });

  // Status for the inline icon: which upload phase the current file is in.
  protected readonly status = computed<'idle' | 'uploading' | 'done' | 'error'>(() => {
    if (this.errorMessage()) {
      return 'error';
    }
    if (!this.file()) {
      return 'idle';
    }
    return this.progress() >= 100 ? 'done' : 'uploading';
  });

  // Click (or keyboard-activate) on the drop zone opens the native file picker.
  protected openPicker(): void {
    this.fileInput().nativeElement.click();
  }

  // Native input change -> same path as a drop. Reset value so re-picking the same file re-fires.
  protected onPick(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = input.files ? Array.from(input.files) : [];
    input.value = '';
    this.handleFiles(files);
  }

  protected onDrop(files: File[]): void {
    this.handleFiles(files);
  }

  // Validate the incoming files, keep the first that passes (newest wins), reject the rest, then
  // replace the current selection and upload it immediately.
  private handleFiles(files: File[]): void {
    const rejections: RejectedFile[] = [];
    const accepted: File[] = [];
    for (const file of files) {
      const reason = rejectionReason(this.constraints(), file);
      if (reason) {
        rejections.push({ file, reason });
      } else {
        accepted.push(file);
      }
    }
    // Only one file is allowed; any extras in the same drop/pick are rejected.
    for (const file of accepted.slice(1)) {
      rejections.push({ file, reason: 'è consentito un solo file' });
    }

    this.rejectedFiles.set(rejections);
    if (rejections.length > 0) {
      this.rejected.emit(rejections);
    }

    const chosen = accepted[0];
    if (!chosen) {
      return; // nothing valid; keep the current selection as-is
    }
    this.replaceAndUpload(chosen);
  }

  // Replace the current file + state with `chosen`, capture its image info, then upload.
  // Note: no request cancellation exists, so replacing while a previous upload is still in flight
  // starts a new upload without cancelling the old one; the stale one may still complete and emit.
  private replaceAndUpload(chosen: File): void {
    this.file.set(chosen);
    this.progress.set(0);
    this.errorMessage.set(null);

    image_helpers.fileToImageInfo(chosen)
      .then((info) => this.doUpload(chosen, info))
      .catch((err) => {
        console.error('single-file-upload::fileToImageInfo failed', err);
        this.doUpload(chosen, undefined); // upload anyway; file-info falls back to blob/-1 dims
      });
  }

  private doUpload(file: File, info: image_helpers.ImageInfo | undefined): void {
    const semLogContext = 'single-file-upload::do-upload';
    this.isUploading = true;
    this.loadingService.setDisabled(true);
    // Build the body (scaling the image into main + variants when a spec is set and the file is an
    // image; otherwise the original bytes). The file is uploaded directly, so it is both the named
    // file and the blob.
    buildFileUploadFormData(file, file, info, this.spec())
      .then((formData) => this.uploadEndpoint
      .postFileWithProgress(this.destroyRef, this.url(), formData)
      .subscribe({
        next: (evt) => {
          if (evt.kind === 'progress') {
            this.progress.set(evt.percent);
          } else {
            this.progress.set(100);
            this.uploaded.emit(evt.response);
          }
        },
        error: (err: HttpErrorResponse) => {
          console.error(semLogContext, err.status, err.error);
          this.errorMessage.set(typeof err.error === 'string' ? err.error : 'Caricamento non riuscito.');
          this.isUploading = false;
          this.loadingService.setDisabled(false);
        },
        complete: () => {
          this.isUploading = false;
          this.loadingService.setDisabled(false);
        },
      }));
  }
}
