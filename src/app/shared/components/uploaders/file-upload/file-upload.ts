import {Component, DestroyRef, inject, input, output, signal, Signal, ChangeDetectionStrategy} from '@angular/core';
import {DropZone} from '../../../directives/dd/drop-zone'
import {MatIcon} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import * as string_helpers from '../../../../shared/helpers/string.helpers';
import * as app_globals from '../../../../app.globals';
import {
  HttpClient,
  HttpDownloadProgressEvent,
  HttpErrorResponse,
  HttpEvent,
  HttpEventType,
  HttpHeaderResponse, HttpResponse, HttpUploadProgressEvent
} from '@angular/common/http';
import {LoaderService} from '../../../loader/services/loader.service';
import {MatButton} from '@angular/material/button';
import * as image_helpers from '../../../../shared/helpers/img.helpers'
import {UploadResponse} from '../upload-response';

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
  // Emitted with the server's UploadResponse for each file that finishes uploading.
  uploaded = output<UploadResponse>()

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
    let result : File[] = []
    let dones : number = 0

    const progressInterval = setInterval(() => {
         if (dones == files.length) {
           clearInterval(progressInterval);
           console.log("result", result)
           this.droppedFiles.update((files : File[]) => { result.push(...files); return new Array(...result)} )
         }
        }, 100);

    for (const file of files) {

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
  httpClient = inject(HttpClient)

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
    const info = this.fileInfos.get(fn)
    const formData = new FormData();
    // Align with the postByCategory server machinery (same shape image-crop-upload sends):
    // the `file` part + its `file-info`, and a `file-parts` CSV naming the parts.
    formData.append('file', blob, fn);
    formData.append('file-info', JSON.stringify({
      contentType: info?.contentType || blob.type || 'application/octet-stream',
      width: Math.round(info?.width ?? 0) || -1,
      height: Math.round(info?.height ?? 0) || -1,
    }))
    formData.append('file-parts', 'file')

    const headers = { accept: 'application/json' };

    this.loadingService.setDisabled(true)
    // this.post(NullStoreRequestStateUpdater, this.destroyRef, formData)
    this.httpClient
      .post<UploadResponse>(this.url(), formData, {
        responseType: 'json',
        withCredentials: true,
        headers: headers,
        reportProgress: true,
        observe: 'events',
      })
      .subscribe({
        next: (evt) => {
          switch (evt.type) {
            case HttpEventType.UploadProgress:
              const evtUploadProgress = evt as HttpUploadProgressEvent;
              console.log("uploadProgress",evtUploadProgress)
              if (evtUploadProgress.total) {
                this.setProgress(fn, Math.round((100 * evtUploadProgress.loaded) / evtUploadProgress.total), false,"");
              }
              break;
            case HttpEventType.Response:
              console.log('Upload complete:', evt);
              this.setProgress(fn,  100, false, "") // Ensure progress reaches 100%
              this.uploaded.emit((evt as HttpResponse<UploadResponse>).body!)
              setTimeout(() => {
                this.isUploading = false; // Stop the progress indicator after a delay
                // this.uploadProgress = 0; // Reset for the next upload
              }, 1000); // Optional delay for smoother UX
              break;
            case HttpEventType.ResponseHeader:
              const evtHeaderResponse = evt as HttpHeaderResponse
              console.log('header response:', evtHeaderResponse.status, evtHeaderResponse);
              break;
            case HttpEventType.DownloadProgress:
              const evtDownloadProgress = evt as HttpDownloadProgressEvent
              console.log('download progress:', evtDownloadProgress);
              break;
            default:
              console.log('default branch:', evt);
          }
        },
        error: (err) => {
          const evtError = err as HttpErrorResponse;
          console.log("error response: ", evtError.status, evtError.error);
          this.setProgress(fn,  100, true, evtError.error)
          setTimeout(() => {
            this.isUploading = false; // Stop the progress indicator after a delay
            // this.uploadProgress = 0; // Reset for the next upload
          }, 1000); // Optional delay for smoother UX
          this.loadingService.setDisabled(false)
        },
        complete: () => {
          console.log("---", "complete")
          this.loadingService.setDisabled(false)
          this.uploadFile(fileNumber+1)
        }
      });
  }

}
