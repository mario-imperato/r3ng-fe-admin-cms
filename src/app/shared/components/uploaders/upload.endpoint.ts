import { DestroyRef, inject, Service } from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse,
  HttpEventType,
  HttpResponse,
} from '@angular/common/http';
import { firstValueFrom, Observable, throwError } from 'rxjs';
import { catchError, filter, map } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { UploadResponse } from './upload-response';

/**
 * Progress-aware upload event: either an upload-progress percentage (0..100) or the final
 * server response. Emitted by {@link UploadEndpoint.postFileWithProgress}.
 */
export type UploadProgressEvent =
  | { kind: 'progress'; percent: number }
  | { kind: 'done'; response: UploadResponse };

// Upload-only endpoint for the reusable uploader components. It carries a single
// responsibility — POST a FormData to an already-built URL and return the server's
// UploadResponse. Decoupled from the persistence layer's FileSetEndpoint (which also
// does list/query work tied to the store model); building the URL is the caller's job.
@Service()
export class UploadEndpoint {
  private http = inject(HttpClient);

  // POST `blob` (a FormData with the file parts) to `url`, resolving with the created
  // UploadResponse. `destroyRef` cancels the request if the caller is destroyed first.
  postFile(
    destroyRef: DestroyRef | undefined,
    url: string,
    blob: FormData,
  ): Promise<UploadResponse> {
    const semLogContext = 'upload-endpoint::post-file';
    const headers = { accept: 'application/json' };
    return firstValueFrom(
      this.http
        .post<UploadResponse>(url, blob, {
          responseType: 'json',
          withCredentials: true,
          headers: headers,
        })
        .pipe(
          takeUntilDestroyed(destroyRef),
          catchError((error: HttpErrorResponse) => {
            console.error(semLogContext, error);
            return throwError(() => error);
          }),
        ),
    );
  }

  // POST `blob` (a FormData with the file parts) to `url` with upload-progress reporting: the
  // returned observable emits `{kind:'progress', percent}` during the upload and a final
  // `{kind:'done', response}` with the created UploadResponse, then completes. Errors propagate
  // as the observable's error (an HttpErrorResponse). `destroyRef` cancels the request if the
  // caller is destroyed first. This is the streaming counterpart to `postFile` (used where a
  // progress bar is needed, e.g. the drag-drop file-upload component).
  postFileWithProgress(
    destroyRef: DestroyRef | undefined,
    url: string,
    blob: FormData,
  ): Observable<UploadProgressEvent> {
    const semLogContext = 'upload-endpoint::post-file-with-progress';
    const headers = { accept: 'application/json' };
    return this.http
      .post<UploadResponse>(url, blob, {
        responseType: 'json',
        withCredentials: true,
        headers: headers,
        reportProgress: true,
        observe: 'events',
      })
      .pipe(
        map((evt): UploadProgressEvent | null => {
          switch (evt.type) {
            case HttpEventType.UploadProgress:
              return {
                kind: 'progress',
                percent: evt.total ? Math.round((100 * evt.loaded) / evt.total) : 0,
              };
            case HttpEventType.Response:
              return { kind: 'done', response: (evt as HttpResponse<UploadResponse>).body! };
            default:
              return null; // ResponseHeader / DownloadProgress / Sent: not surfaced
          }
        }),
        filter((e): e is UploadProgressEvent => e !== null),
        takeUntilDestroyed(destroyRef),
        catchError((error: HttpErrorResponse) => {
          console.error(semLogContext, error);
          return throwError(() => error);
        }),
      );
  }
}
