import {DestroyRef, Injectable} from '@angular/core';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import { firstValueFrom, Observable, take, throwError } from 'rxjs';
import {map, catchError} from 'rxjs/operators';
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";

import { FileSet, FileSetEndpointConfig, FileSetDSQueryResponse } from "./file-set";

// Prereq environment imports
import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"
import {HttpParamsBuilder} from '../../shared/helpers/http.helpers';
import {DataSourceQuery} from '../../shared/data-source/data-source';
import { FileRef } from '../commons/file-ref';


@Injectable({ providedIn: 'root' })
export class FileSetEndpoint {
  constructor(
    private http: HttpClient,
    private urlSiteInfo: app_globals.BaseHrefDomainSiteIdAndLanguage,
  ) {}

  // @tpm-schematics:start-region("endpoint-body-section")

  query(
    destroyRef: DestroyRef | undefined,
    query: DataSourceQuery,
    // ...params: any[]
  ): Observable<FileSetDSQueryResponse> {
    let u = string_helpers.format(
      FileSetEndpointConfig.query,
      this.urlSiteInfo.domain,
      this.urlSiteInfo.site,
      this.urlSiteInfo.siteScope,
      this.urlSiteInfo.language,
    );
    const q = HttpParamsBuilder.BuildParametersFromSearch(
      query.filters,
      query.findOptions,
    ).toString();
    u = u + ((q && q.length ? '?' : '') + q);
    const headers = { accept: 'application/json' };
    return this.http
      .get<FileSetDSQueryResponse>(u, {
        responseType: 'json',
        withCredentials: true,
        headers: headers,
      })
      .pipe(
        map((response) => {
          return response;
        }),
        // take(1),
        takeUntilDestroyed(destroyRef),
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        }),
      );
  }

  postFileByCategory(
    destroyRef: DestroyRef | undefined,
    category: string,
    bid: string,
    blob: FormData,
    ...params: string[]
  ): Promise<FileRef> {
    const semLogContext = 'file-endpoint::post';
    const u = string_helpers.format(
      FileSetEndpointConfig.postByCategory,
      this.urlSiteInfo.domain,
      this.urlSiteInfo.site,
      this.urlSiteInfo.siteScope,
      this.urlSiteInfo.language,
      category,
      bid,
    );
    const headers = { accept: 'application/json' /*, 'Content-type': 'multipart/form-data' */ };
    return firstValueFrom(
      this.http
        .post<FileRef>(u, blob, {
          responseType: 'json',
          withCredentials: true,
          headers: headers,
        })
        .pipe(
          map((response) => {
            return response;
          }),
          takeUntilDestroyed(destroyRef),
          take(1),
          catchError((error: HttpErrorResponse) => {
            console.error(semLogContext, error);
            return throwError(() => error);
          }),
        ),
    );
  }

  // @tpm-schematics:end-region("endpoint-body-section")
}
