import { Component, DestroyRef, effect, inject, input, output, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatHint, MatInput, MatLabel } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import {
  FieldState,
  FieldTree,
  form,
  FormField,
  ValidationError,
  WithFieldTree,
} from '@angular/forms/signals';

import { ApiMessageComponent } from '../../../../../../../shared/components/api-message/api-message.component';
import { CardEndpointConfig, PointsOfInterestFormResponse } from '../../../../../../../store/cms/card';
import { Poi } from '../../../../../../../store/commons/poi';
import { formatLonLatAsLatLong, parseLatLongToLonLat } from '../../../../../../../store/commons/geo-json';

import * as app_globals from '../../../../../../../app.globals';
import * as string_helpers from '../../../../../../../shared/helpers/string.helpers';
import * as form_helpers from '../../../../../../../shared/helpers/form.helpers';

import * as dictionary from './card-detail-poi-form.dictionary';
import * as form_definition from './card-detail-poi-form.model';

// @tpm-schematics:start-region("import-section-region")
// @tpm-schematics:end-region("import-section-region")

// Inline add/edit editor for a single org_info.points_of_interest entry. Maps the flat form
// to/from the nested Poi (BidTextPair townhall/county, GeoPoint location). First shot: plain
// text fields, no lookups. POST/PUT echo the full array, handed to the parent table.
@Component({
  selector: 'app-card-detail-poi-form',
  imports: [
    ApiMessageComponent,
    MatButton,
    FormField,
    MatFormField,
    MatLabel,
    MatError,
    MatHint,
    MatInput,
    MatSelect,
    MatOption,
    // @tpm-schematics:start-region("component-import-section-region")
    // @tpm-schematics:end-region("component-import-section-region")
  ],
  templateUrl: './card-detail-poi-form.html',
  styleUrl: './card-detail-poi-form.scss',
})
export class CardDetailPoiForm {
  public componentAppStatus: {
    status: 'success' | 'error' | 'none' | 'warn';
    description: string;
  } = { status: 'none', description: '' };

  private readonly baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  private readonly destroyRef = inject(DestroyRef);
  private readonly http = inject(HttpClient);

  protected readonly poiFormModel = signal<form_definition.CardDetailPoiFormFormData>(
    form_definition.CardDetailPoiFormFormDataInitialState,
  );
  protected readonly poiForm = form(
    this.poiFormModel,
    form_definition.CardDetailPoiFormFormSchema,
  );

  // The POI being edited, or null for a brand-new one (the "Nuovo luogo" flow).
  entity = input<Poi | null>(null);
  // 0-based ordinal of `entity` inside org_info.points_of_interest. null for a new POI.
  index = input<number | null>(null);
  // The owning card's business id (_bid), needed to build the endpoint URL.
  cardBid = input.required<string>();
  // Emitted after a successful save with the FULL, server-returned array. The parent table
  // intercepts this to re-render (no card reload needed).
  poisSaved = output<Poi[]>();

  constructor() {
    // Re-seed the form from the `entity` input whenever it changes: the parent reuses one inline
    // form instance for both "add" (entity = null) and "edit" (entity = a row).
    effect(() => {
      this.initForm(this.entity());
    });
  }

  private initForm(bean: Poi | null): void {
    // Default a new POI to the 'address' kind.
    this.poiForm.type().value.set(bean?.type || 'address');
    this.poiForm.townhall().value.set(bean?.townhall?.text || '');
    this.poiForm.county().value.set(bean?.county?.text || '');
    this.poiForm.address().value.set(bean?.address || '');
    this.poiForm.zip_code().value.set(bean?.zip_code || '');
    // Rebuild the "lat, long" input from the stored GeoJSON coordinates ([long, lat]), not from
    // as_lat_long (which the backend may return in degree notation the editor can't validate).
    this.poiForm.geo_ref().value.set(formatLonLatAsLatLong(bean?.location?.coordinates));
  }

  onSubmitAction(evt: Event): void {
    evt.preventDefault();
    this.doSubmit();
  }

  onResetAction(): void {
    this.poiFormModel.set(form_definition.CardDetailPoiFormFormDataInitialState);
    this.poiForm().reset(form_definition.CardDetailPoiFormFormDataInitialState);
  }

  private doSubmit(): void {
    const ordinal = this.index();
    const isEdit = ordinal != null;
    // Preserve the parts we don't edit (country, the bid halves of comune/provincia), so saving a
    // POI doesn't wipe them. The visible text fields (and, for a location, the parsed coordinates)
    // are merged on top.
    const original = this.entity();

    const u = isEdit
      ? string_helpers.format(
          CardEndpointConfig.putPoi,
          this.baseHrefInfo.domain,
          this.baseHrefInfo.site,
          this.baseHrefInfo.siteScope,
          this.baseHrefInfo.language,
          this.cardBid(),
          ordinal,
        )
      : string_helpers.format(
          CardEndpointConfig.postPoi,
          this.baseHrefInfo.domain,
          this.baseHrefInfo.site,
          this.baseHrefInfo.siteScope,
          this.baseHrefInfo.language,
          this.cardBid(),
        );

    form_helpers.submitForm(
      this.http,
      isEdit ? 'PUT' : 'POST',
      u,
      this.poiForm,
      {
        onResponse: (
          response: form_helpers.FormResponse,
          f?: FieldTree<form_definition.CardDetailPoiFormFormData>,
        ): WithFieldTree<ValidationError>[] | undefined => {
          if (response.status == 200) {
            this.componentAppStatus.status = 'success';
            this.componentAppStatus.description = dictionary.GetMessageFor(200);
            const pois = (response as PointsOfInterestFormResponse).points_of_interest ?? [];
            this.onResetAction();
            this.poisSaved.emit(pois);
          } else {
            this.componentAppStatus.status = 'none';
            return form_definition.mapFieldErrors2FieldTree(response, f);
          }

          return undefined;
        },
        onHttpError: (error: HttpErrorResponse): void => {
          this.componentAppStatus.status = 'error';
          this.componentAppStatus.description = dictionary.GetMessageFor(error.status);
        },
      },
      this.destroyRef,
      // Reshape the flat form into the nested Poi. The two kinds use different subsets, so the
      // unused side is sent empty; country/bids/coordinates are carried over from the original.
      (v): Poi => {
        const isAddress = v.type === 'address';
        // For a 'location' POI, parse the validated "lat, long" input into GeoJSON coordinates
        // [long, lat] (the swap the backend expects). Validation guarantees the format, so the
        // parse succeeds; fall back to the original coordinates defensively. An 'address' POI keeps
        // whatever coordinates it already had.
        const coordinates = isAddress
          ? original?.location?.coordinates ?? []
          : parseLatLongToLonLat(v.geo_ref) ?? original?.location?.coordinates ?? [];
        return {
          type: v.type,
          country: original?.country ?? { bid: '', et: '', text: '' },
          zip_code: isAddress ? v.zip_code : '',
          townhall: { bid: original?.townhall?.bid ?? '', et: original?.townhall?.et ?? '', text: isAddress ? v.townhall : '' },
          county: { bid: original?.county?.bid ?? '', et: original?.county?.et ?? '', text: isAddress ? v.county : '' },
          address: v.address,
          location: {
            type: original?.location?.type || 'Point',
            coordinates,
            // The raw "lat, long" the user typed, kept as-is. Empty for the 'address' kind.
            as_lat_long: isAddress ? '' : v.geo_ref,
          },
        };
      },
    );
  }

  protected selectStaticLUT(ctrlName: string): form_definition.FieldDefinitionSelectOption[] {
    for (const fdef of form_definition.CardDetailPoiFormFieldOptions) {
      if (fdef.field == ctrlName) {
        return fdef.selectOptions || [];
      }
    }

    return [];
  }

  protected formError(fieldState: FieldState<string, string>): string[] {
    return form_helpers.formError(fieldState);
  }
}
