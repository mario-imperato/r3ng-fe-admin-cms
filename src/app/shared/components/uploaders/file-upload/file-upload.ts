import {Component, DestroyRef, computed, inject, input, output, signal, Signal, ChangeDetectionStrategy} from '@angular/core';
import {DropZone} from '../../../directives/dd/drop-zone'
import {MatIcon} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import * as string_helpers from '../../../../shared/helpers/string.helpers';
import * as app_globals from '../../../../app.globals';
import {HttpErrorResponse} from '@angular/common/http';
import {LoaderService} from '../../../loader/services/loader.service';
import {MatButton} from '@angular/material/button';
import * as image_helpers from '../../../../shared/helpers/img.helpers'
import {UploadResponse} from '../upload-response';
import {UploadEndpoint} from '../upload.endpoint';
import {buildFileUploadFormData} from '../upload-form.helpers';
import {
  FileUploadConstraints,
  RejectedFile,
  constraintsHintText,
  rejectionReason,
} from '../upload-constraints.helpers';

// Re-exported so existing consumers can keep importing these from the component. The canonical
// home is ../upload-constraints.helpers (shared with the other uploader components).
export type { FileUploadConstraints, RejectedFile } from '../upload-constraints.helpers';

class ProgressInfo {
  value : number = 0
  message : string = ""
  isError : boolean = false
}

@Component({
  selector: 'app-file-upload',
  imports: [
    DropZone,
    MatIcon,
    MatTooltip,
    MatButton,
  ],
  templateUrl: './file-upload.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './file-upload.scss',
})
export class FileUpload {

  url = input.required<string>()
  // Optional size / type limits applied on drop. Defaults to {} => every file accepted.
  constraints = input<FileUploadConstraints>({})
  // Optional image-scaling spec. When set and a dropped file is an image, it is fitted within the
  // spec's box (aspect ratio preserved, no crop) and uploaded with its variants; null => upload
  // the original bytes unchanged. Non-image files always upload unchanged.
  spec = input<image_helpers.ImageSpec | null>(null)
  // Emitted with the server's UploadResponse for each file that finishes uploading.
  uploaded = output<UploadResponse>()
  // Emitted (once per drop) with the files rejected by `constraints`, if any.
  rejected = output<RejectedFile[]>()

  // Files rejected on the most recent drop, shown inline so the user sees why. Replaced on
  // each drop (so a clean drop clears stale messages).
  rejectedFiles = signal<RejectedFile[]>([])

  // One-line summary of the active constraints for the drop-zone hint ('' when unconstrained).
  constraintsHint = computed<string>(() => constraintsHintText(this.constraints()))

  droppedFiles = signal<File[]>([])
  uploadProgress = signal(new Map<string, ProgressInfo>());
  // Per-file image info captured on drop, used for the `file-info` part at upload time.
  private fileInfos = new Map<string, image_helpers.ImageInfo>()
  isUploading = false

  getUploadProgress(fn: string) : number {
    let p = this.uploadProgress().get(fn)
    console.log(fn, "---", p);
    if (!p) {
      return 0
    }

    return p.value;
  }

  isUploadError(fn: string) : boolean {
    let p = this.uploadProgress().get(fn)
    console.log(fn, "---", p);
    if (!p) {
      return false
    }

    return p.isError;
  }

  getUploadStatus(fn: string) : string {
    let p = this.uploadProgress().get(fn)
    console.log(fn, "---", p);
    if (!p) {
      return ""
    }

    return " - " + p.message;
  }

  isUploadButtonDisabled() : boolean {

    if (this.droppedFiles().length == 0 || this.isUploading) {
      return true
    }

    for (const droppedFile of this.droppedFiles()) {
      if (this.getUploadProgress(droppedFile.name) == 0) {
        return false
      }
    }

    return true
  }

  setProgress(fn : string, v: number, isError: boolean, msg : string) : void {
    console.log('set-progress', v)

    const p = {value: v, message: msg, isError: isError};

    this.uploadProgress().set(fn,   p);
    this.uploadProgress.update((aMap) => new Map(aMap))
  }

  onDrop(files : File[]) {
    // Enforce the configured constraints first: accepted files continue through the existing
    // read/queue flow; rejected files are reported (inline + via the `rejected` output) and
    // never queued. With no constraints configured, rejectionReason() is null for all, so
    // `accepted` === `files` and behaviour is unchanged.
    const rejections : RejectedFile[] = []
    let accepted : File[] = []
    for (const file of files) {
      const reason = rejectionReason(this.constraints(), file)
      if (reason) {
        rejections.push({ file, reason })
      } else {
        accepted.push(file)
      }
    }

    // Enforce the max-file count across what is already queued + this drop. A per-file check
    // can't do this (it has no count/order), so it runs here. Duplicates of files already
    // queued are dropped first (the queue loop skips them anyway) so they don't consume a slot.
    // maxFiles <= 0 => unlimited.
    const maxFiles = this.constraints().maxFiles ?? 0
    if (maxFiles > 0) {
      const queuedNames = new Set(this.droppedFiles().map((f) => f.name))
      accepted = accepted.filter((f) => !queuedNames.has(f.name))
      const remaining = Math.max(0, maxFiles - this.droppedFiles().length)
      if (accepted.length > remaining) {
        const overflow = accepted.slice(remaining)
        accepted = accepted.slice(0, remaining)
        const reason =
          maxFiles === 1 ? 'è consentito un solo file' : `numero massimo di file consentiti: ${maxFiles}`
        for (const file of overflow) {
          rejections.push({ file, reason })
        }
      }
    }

    this.rejectedFiles.set(rejections)
    if (rejections.length > 0) {
      this.rejected.emit(rejections)
    }

    let result : File[] = []
    let dones : number = 0

    const progressInterval = setInterval(() => {
         if (dones == accepted.length) {
           clearInterval(progressInterval);
           console.log("result", result)
           this.droppedFiles.update((files : File[]) => { result.push(...files); return new Array(...result)} )
         }
        }, 100);

    for (const file of accepted) {

      let alreadyThere = false
      for (const droppedFile of this.droppedFiles()) {
        if (file.name === droppedFile.name) {
          alreadyThere = true
          break
        }
      }

      if (alreadyThere) {
        dones++
        continue
      }

      // No scaleTo: capture the ORIGINAL (integer) dimensions for `file-info`, not a
      // 300px-scaled preview (which was also fractional).
      image_helpers.fileToImageInfo(file).then((info) => {
        this.fileInfos.set(file.name, info)
      })

      const reader = new FileReader();
      reader.readAsArrayBuffer(file);
      reader.onerror = (err) => {
        console.error(err)
        dones++
      }

      reader.onload = () => {
        console.log("file-upload::on-drop - loaded file", file);
        dones++
        result.push(file);
      };
    }
  }

  deleteFile(file: File) {
    const index = this.droppedFiles().indexOf(file);
    if (index !== -1) {
      this.droppedFiles().splice(index, 1);
      this.uploadProgress().delete(file.name)
      this.uploadProgress.update((aMap) => new Map(aMap))
    }
  }

  // uploadFile3(fileNumber : number) {
  //   console.log(fileNumber);
  //   if (this.droppedFiles.length <= fileNumber) {
  //     return
  //   }
  //
  //   const fn = this.droppedFiles[fileNumber].name
  //   if (this.uploadProgress().get(fn)) {
  //     this.uploadFile(fileNumber+1)
  //   }
  //
  //   const progressInterval = setInterval(() => {
  //     let v = this.uploadProgress().get(fn)
  //     if (!v) {
  //       v = 0
  //     }
  //
  //     console.log(fn, "---", v);
  //
  //     if (v < 100) {
  //       v += 10
  //       this.uploadProgress().set(fn,   v);
  //       this.uploadProgress.update((aMap) => new Map(aMap))
  //     } else {
  //       clearInterval(progressInterval);
  //       this.uploadFile(fileNumber+1)
  //     }
  //   }, 1000);
  // }

  uploadFiles() {
    if (this.droppedFiles().length > 0) {
      this.isUploading = true
      this.uploadFile(0)
    }
  }

  reqName = "upload-file";
  destroyRef = inject(DestroyRef);
  loadingService = inject(LoaderService)

  urlSiteInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage)
  uploadEndpoint = inject(UploadEndpoint)

  uploadFile(fileNumber : number): void {
    if (this.droppedFiles().length <= fileNumber) {
      this.isUploading = false
      return
    }

    const fn = this.droppedFiles()[fileNumber].name
    if (this.uploadProgress().get(fn)) {
      this.uploadFile(fileNumber+1)
      return
    }

    const semLogContext = "file-upload::upload-file"
    console.log(semLogContext, fn);
    if (this.droppedFiles()[fileNumber]) {
      // @tpm-schematics:start-region("form-section-do-submit-region")
      const reader = new FileReader();
      reader.readAsArrayBuffer(this.droppedFiles()[fileNumber]);
      reader.onerror = (err) => {
        console.error(err)
      }

      reader.onload = () => {
        const blob = new Blob([reader.result!], {type: this.droppedFiles()[fileNumber]!.type});
        this.doUpload(fileNumber, fn, blob);
      };
    }
  }

  doUpload(fileNumber : number, fn : string, blob: Blob): void {
    const semLogContext = "file-upload::do-upload"
    this.loadingService.setDisabled(true)
    // Build the body (scaling the image into main + variants when a spec is set and the file is an
    // image; otherwise the original bytes as one part), then POST it. The POST + progress plumbing
    // lives in UploadEndpoint (shared with image-crop-upload); this component only translates its
    // events into the per-file progress map and the `uploaded` output.
    buildFileUploadFormData(this.droppedFiles()[fileNumber], blob, this.fileInfos.get(fn), this.spec())
      .then((formData) => this.uploadEndpoint
      .postFileWithProgress(this.destroyRef, this.url(), formData)
      .subscribe({
        next: (evt) => {
          if (evt.kind === 'progress') {
            this.setProgress(fn, evt.percent, false, "")
          } else {
            this.setProgress(fn, 100, false, "") // Ensure progress reaches 100%
            this.uploaded.emit(evt.response)
            setTimeout(() => {
              this.isUploading = false; // Stop the progress indicator after a delay
            }, 1000); // Optional delay for smoother UX
          }
        },
        error: (err: HttpErrorResponse) => {
          console.log(semLogContext, "error response: ", err.status, err.error);
          this.setProgress(fn, 100, true, err.error)
          setTimeout(() => {
            this.isUploading = false; // Stop the progress indicator after a delay
          }, 1000); // Optional delay for smoother UX
          this.loadingService.setDisabled(false)
        },
        complete: () => {
          this.loadingService.setDisabled(false)
          this.uploadFile(fileNumber+1)
        }
      }));
  }

}
