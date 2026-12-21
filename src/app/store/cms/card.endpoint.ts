import {DestroyRef, Injectable} from '@angular/core';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import { firstValueFrom, Observable, take, throwError } from 'rxjs';
import {map, catchError} from 'rxjs/operators';
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";

import { Card, CardEndpointConfig, CardDSQueryResponse, CardFormResponse } from './card';

// Prereq environment imports
import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"
import {HttpParamsBuilder} from '../../shared/helpers/http.helpers';
import {DataSourceQuery} from '../../shared/data-source/data-source';
import { FileRef } from '../commons/file-ref';
import { UserEndpointConfig, UserFormResponse } from '../system/user';
import * as stringHelpers from '../../shared/helpers/string.helpers';


@Injectable({ providedIn: 'root' })
export class CardEndpoint {
  constructor(
    private http: HttpClient,
    private urlSiteInfo: app_globals.BaseHrefDomainSiteIdAndLanguage,
  ) {}

  // @tpm-schematics:start-region("endpoint-body-section")

  query(
    destroyRef: DestroyRef | undefined,
    query: DataSourceQuery,
    // ...params: any[]
  ): Observable<CardDSQueryResponse> {
    let u = string_helpers.format(
      CardEndpointConfig.query,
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
      .get<CardDSQueryResponse>(u, {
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

  putCardPicture(
    destroyRef: DestroyRef | undefined,
    bid: string,
    fl: FileRef,
  ): Promise<CardFormResponse> {
    const semLogContext = 'user-endpoint::put-card-picture';
    const u = stringHelpers.format(
      CardEndpointConfig.putCardPicture,
      this.urlSiteInfo.domain,
      this.urlSiteInfo.site,
      this.urlSiteInfo.siteScope,
      this.urlSiteInfo.language,
      bid,
      "primary"
    );
    const headers = { accept: 'application/json', 'Content-type': 'application/json' };
    let json = JSON.stringify(fl);
    return firstValueFrom(
      this.http
        .put<CardFormResponse>(u, json, {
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

  // DELETE .../cards/{bid}/gallery-picture/{fileSetId}. The backend returns a plain-text
  // body on success (a string with no meaningful content), so the response is read as text
  // and the resolved value is ignored by callers; a non-2xx surfaces as a rejected promise.
  deleteGalleryPicture(
    destroyRef: DestroyRef | undefined,
    bid: string,
    fileSetId: string,
  ): Promise<string> {
    const semLogContext = 'card-endpoint::delete-gallery-picture';
    const u = stringHelpers.format(
      CardEndpointConfig.deleteGalleryPicture,
      this.urlSiteInfo.domain,
      this.urlSiteInfo.site,
      this.urlSiteInfo.siteScope,
      this.urlSiteInfo.language,
      bid,
      fileSetId,
    );
    const headers = { accept: 'application/json' };
    return firstValueFrom(
      this.http
        .delete(u, {
          responseType: 'text',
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

  // DELETE .../cards/{bid}/gallery-picture (no file_set_id) — removes ALL gallery pictures of the
  // card. Same contract as deleteGalleryPicture: plain-text body on success (ignored), non-2xx rejects.
  deleteAllGalleryPictures(
    destroyRef: DestroyRef | undefined,
    bid: string,
  ): Promise<string> {
    const semLogContext = 'card-endpoint::delete-all-gallery-pictures';
    const u = stringHelpers.format(
      CardEndpointConfig.deleteAllGalleryPictures,
      this.urlSiteInfo.domain,
      this.urlSiteInfo.site,
      this.urlSiteInfo.siteScope,
      this.urlSiteInfo.language,
      bid,
    );
    const headers = { accept: 'application/json' };
    return firstValueFrom(
      this.http
        .delete(u, {
          responseType: 'text',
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

  // delete(
  //     destroyRef: DestroyRef | undefined,
  //     // ...params: any[]
  // ): Promise<form_helpers.FormResponse> {
  //   let u = string_helpers.format(
  //       CardEndpointConfig.delete,
  //       this.urlSiteInfo.domain, this.urlSiteInfo.site, this.urlSiteInfo.siteScope, this.urlSiteInfo.language, ...params
  //   );
  //   const headers = { accept: 'application/json' };
  //   return firstValueFrom(this.http
  //       .delete<form_helpers.FormResponse>(u, { responseType: 'json', withCredentials: true, headers: headers })
  //       .pipe(
  //           map((response) => { return response; }),
  //           // take(1),
  //           takeUntilDestroyed(destroyRef),
  //           catchError((error: HttpErrorResponse) => {
  //             return throwError(() => error);
  //           })
  //       ));
  // }
  // @tpm-schematics:end-region("endpoint-body-section")
}
