import {DestroyRef, Injectable} from '@angular/core';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import { firstValueFrom, Observable, take, throwError } from 'rxjs';
import {map, catchError} from 'rxjs/operators';
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";

import { Card, CardEndpointConfig, CardDSQueryResponse, CardFormResponse, HrefsFormResponse, AttachmentsFormResponse, YtVideosFormResponse, ContactsFormResponse, PointsOfInterestFormResponse } from './card';
import { Href } from '../commons/href';
import { Contact } from '../commons/contact';
import { Poi } from '../commons/poi';

// Prereq environment imports
import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"
import {HttpParamsBuilder} from '../../shared/helpers/http.helpers';
import {DataSourceQuery} from '../../shared/data-source/data-source';
import { FileRef } from '../commons/file-ref';
import { UserEndpointConfig, UserFormResponse } from '../system/user';
import * as stringHelpers from '../../shared/helpers/string.helpers';
import { FormResponse } from '../../shared/helpers/form.helpers';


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

  // DELETE .../cards/{bid}/attachments/{fileSetId}. The backend removes the attachment and
  // echoes the full, updated attachments array (AttachmentsFormResponse), which the caller uses
  // to re-render the table. Non-2xx surfaces as a rejected promise.
  deleteAttachment(
    destroyRef: DestroyRef | undefined,
    bid: string,
    fileSetId: string,
  ): Promise<AttachmentsFormResponse> {
    const semLogContext = 'card-endpoint::delete-attachment';
    const u = stringHelpers.format(
      CardEndpointConfig.deleteAttachment,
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
        .delete<AttachmentsFormResponse>(u, {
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

  // DELETE .../cards/{bid}/attachments (no file_set_id) — removes ALL attachments of the card.
  // Same contract as deleteAttachment: the backend echoes the full (now empty) attachments array,
  // which the caller uses to re-render the table. Non-2xx rejects.
  deleteAllAttachments(
    destroyRef: DestroyRef | undefined,
    bid: string,
  ): Promise<AttachmentsFormResponse> {
    const semLogContext = 'card-endpoint::delete-all-attachments';
    const u = stringHelpers.format(
      CardEndpointConfig.deleteAllAttachments,
      this.urlSiteInfo.domain,
      this.urlSiteInfo.site,
      this.urlSiteInfo.siteScope,
      this.urlSiteInfo.language,
      bid,
    );
    const headers = { accept: 'application/json' };
    return firstValueFrom(
      this.http
        .delete<AttachmentsFormResponse>(u, {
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

  // POST .../cards/{bid}/see-also with the FULL see_also array as the body. Used for the
  // table-level mutations that aren't a single-item edit — delete and reorder — where the
  // simplest, race-free contract is to send the whole desired list. The backend replaces
  // the card's see_also with this array and echoes the stored result (HrefsFormResponse),
  // which the caller uses to re-render the table.
  replaceSeeAlso(
    destroyRef: DestroyRef | undefined,
    bid: string,
    items: Href[],
  ): Promise<HrefsFormResponse> {
    const semLogContext = 'card-endpoint::replace-see-also';
    const u = stringHelpers.format(
      CardEndpointConfig.replaceSeeAlso,
      this.urlSiteInfo.domain,
      this.urlSiteInfo.site,
      this.urlSiteInfo.siteScope,
      this.urlSiteInfo.language,
      bid,
    );
    const headers = { accept: 'application/json', 'Content-type': 'application/json' };
    const json = JSON.stringify(items);
    return firstValueFrom(
      this.http
        .post<HrefsFormResponse>(u, json, {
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

  // PUT .../cards/{bid}/yt-videos with the FULL yt_videos array (string[] of YouTube ids) as the
  // body — used for every mutation (add / delete / reorder), exactly like replaceSeeAlso. The
  // backend replaces the card's yt_videos with this array and echoes the stored result
  // (YtVideosFormResponse), which the caller uses to re-render the list.
  replaceYtVideos(
    destroyRef: DestroyRef | undefined,
    bid: string,
    ids: string[],
  ): Promise<YtVideosFormResponse> {
    const semLogContext = 'card-endpoint::replace-yt-videos';
    const u = stringHelpers.format(
      CardEndpointConfig.putYtVideos,
      this.urlSiteInfo.domain,
      this.urlSiteInfo.site,
      this.urlSiteInfo.siteScope,
      this.urlSiteInfo.language,
      bid,
    );
    const headers = { accept: 'application/json', 'Content-type': 'application/json' };
    const json = JSON.stringify(ids);
    return firstValueFrom(
      this.http
        .put<YtVideosFormResponse>(u, json, {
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

  // POST .../cards/{bid}/org-info/contacts?op=replace with the FULL contacts array as the body.
  // Used for the table-level mutations that aren't a single-item edit — delete and reorder — where
  // the simplest, race-free contract is to send the whole desired list. The backend replaces the
  // card's org_info.contacts with this array and echoes the stored result (ContactsFormResponse),
  // which the caller uses to re-render the table. Mirrors replaceSeeAlso.
  replaceContacts(
    destroyRef: DestroyRef | undefined,
    bid: string,
    items: Contact[],
  ): Promise<ContactsFormResponse> {
    const semLogContext = 'card-endpoint::replace-contacts';
    const u = stringHelpers.format(
      CardEndpointConfig.replaceContacts,
      this.urlSiteInfo.domain,
      this.urlSiteInfo.site,
      this.urlSiteInfo.siteScope,
      this.urlSiteInfo.language,
      bid,
    );
    const headers = { accept: 'application/json', 'Content-type': 'application/json' };
    const json = JSON.stringify(items);
    return firstValueFrom(
      this.http
        .post<ContactsFormResponse>(u, json, {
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

  // POST .../cards/{bid}/org-info/points-of-interest?op=replace with the FULL array as the body.
  // Used for delete and reorder. The backend replaces org_info.points_of_interest with this array
  // and echoes the stored result (PointsOfInterestFormResponse). Mirrors replaceContacts.
  replacePois(
    destroyRef: DestroyRef | undefined,
    bid: string,
    items: Poi[],
  ): Promise<PointsOfInterestFormResponse> {
    const semLogContext = 'card-endpoint::replace-pois';
    const u = stringHelpers.format(
      CardEndpointConfig.replacePois,
      this.urlSiteInfo.domain,
      this.urlSiteInfo.site,
      this.urlSiteInfo.siteScope,
      this.urlSiteInfo.language,
      bid,
    );
    const headers = { accept: 'application/json', 'Content-type': 'application/json' };
    const json = JSON.stringify(items);
    return firstValueFrom(
      this.http
        .post<PointsOfInterestFormResponse>(u, json, {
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

  // DELETE .../cards/{bid} — removes the whole card. The backend echoes a FormResponse
  // (status/message); the caller uses the resolved value only to decide success. A non-2xx
  // surfaces as a rejected promise.
  deleteCard(
    destroyRef: DestroyRef | undefined,
    bid: string,
  ): Promise<FormResponse> {
    const semLogContext = 'card-endpoint::delete-card';
    const u = stringHelpers.format(
      CardEndpointConfig.deleteCard,
      this.urlSiteInfo.domain,
      this.urlSiteInfo.site,
      this.urlSiteInfo.siteScope,
      this.urlSiteInfo.language,
      bid,
    );
    const headers = { accept: 'application/json' };
    return firstValueFrom(
      this.http
        .delete<FormResponse>(u, {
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
  // @tpm-schematics:end-region("endpoint-body-section")
}
