import {DestroyRef, Injectable} from '@angular/core';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {Observable, take, throwError} from 'rxjs';
import {map, catchError} from 'rxjs/operators';
import {takeUntilDestroyed} from "@angular/core/rxjs-interop";

import { Card, CardEndpointConfig, CardDSQueryResponse } from "./card";

// Prereq environment imports
import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"
import {HttpParamsBuilder} from '../../shared/helpers/http.helpers';
import {DataSourceQuery} from '../../shared/data-source/data-source';


@Injectable({ providedIn: 'root'})
export class CardEndpoint {
  constructor(private http: HttpClient, private urlSiteInfo: app_globals.BaseHrefDomainSiteIdAndLanguage) {}

  // @tpm-schematics:start-region("endpoint-body-section")

  query(
    destroyRef: DestroyRef | undefined,
    query : DataSourceQuery,
    // ...params: any[]
  ): Observable<CardDSQueryResponse> {
    let u = string_helpers.format(
      CardEndpointConfig.query,
      this.urlSiteInfo.domain, this.urlSiteInfo.site, this.urlSiteInfo.siteScope, this.urlSiteInfo.language
    );
    const q = HttpParamsBuilder.BuildParametersFromSearch(query.filters, query.findOptions).toString();
    u = u + ((q && q.length ? '?' : '') + q);
    const headers = { accept: 'application/json' };
    return this.http
      .get<CardDSQueryResponse>(u, { responseType: 'json', withCredentials: true, headers: headers })
      .pipe(
        map((response) => { return response; }),
        // take(1),
        takeUntilDestroyed(destroyRef),
        catchError((error: HttpErrorResponse) => {
          return throwError(() => error);
        })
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
