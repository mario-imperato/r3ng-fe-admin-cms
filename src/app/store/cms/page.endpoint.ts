import { DestroyRef, inject, Service } from '@angular/core';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {firstValueFrom, Observable, take, throwError} from 'rxjs';
import {map, catchError} from 'rxjs/operators';
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";

import { Page, PageEndpointConfig, PageDSQueryResponse } from "./page";
import { FormResponse } from '../../shared/helpers/form.helpers';

// Prereq environment imports
import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"
import {HttpParamsBuilder} from '../../shared/helpers/http.helpers';
import {DataSourceQuery} from '../../shared/data-source/data-source';


@Service()
export class PageEndpoint {

  private http = inject(HttpClient)
  private urlSiteInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage)

  // @tpm-schematics:start-region("endpoint-body-section")

  query(
    destroyRef: DestroyRef | undefined,
    query : DataSourceQuery,
    // ...params: any[]
  ): Observable<PageDSQueryResponse> {
    let u = string_helpers.format(
      PageEndpointConfig.query,
      this.urlSiteInfo.domain, this.urlSiteInfo.site, this.urlSiteInfo.siteScope, this.urlSiteInfo.language
    );
    const q = HttpParamsBuilder.BuildParametersFromSearch(query.filters, query.findOptions).toString();
    u = u + ((q && q.length ? '?' : '') + q);
    const headers = { accept: 'application/json' };
    return this.http
      .get<PageDSQueryResponse>(u, { responseType: 'json', withCredentials: true, headers: headers })
      .pipe(
        map((response) => { return response; }),
        // take(1),
        takeUntilDestroyed(destroyRef),
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
      );
  }

  // DELETE .../pages/{bid} — removes the whole page. The backend echoes a FormResponse
  // (status/message); the caller uses the resolved value only to decide success. A non-2xx
  // surfaces as a rejected promise. Mirrors CardEndpoint.deleteCard.
  deletePage(
    destroyRef: DestroyRef | undefined,
    bid: string,
  ): Promise<FormResponse> {
    const semLogContext = 'page-endpoint::delete-page';
    const u = string_helpers.format(
      PageEndpointConfig.deletePage,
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

  // delete(
  //     destroyRef: DestroyRef | undefined,
  //     // ...params: any[]
  // ): Promise<form_helpers.FormResponse> {
  //   let u = string_helpers.format(
  //       PageEndpointConfig.delete,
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
