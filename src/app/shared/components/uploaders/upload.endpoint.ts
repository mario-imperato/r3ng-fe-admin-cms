import { DestroyRef, inject, Service } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom, throwError, take } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { UploadResponse } from './upload-response';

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
          map((response) => response),
          takeUntilDestroyed(destroyRef),
          take(1),
          catchError((error: HttpErrorResponse) => {
            console.error(semLogContext, error);
            return throwError(() => error);
          }),
        ),
    );
  }
}
