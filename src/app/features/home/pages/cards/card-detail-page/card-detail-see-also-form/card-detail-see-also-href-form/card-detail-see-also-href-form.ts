

import {Component, DestroyRef, inject, input, output, signal, effect} from '@angular/core';
import {Location} from '@angular/common';

import {MatButton} from "@angular/material/button";

import {HttpClient, HttpErrorResponse} from "@angular/common/http";
import {ApiMessageComponent} from "../../../../../../../shared/components/api-message/api-message.component";
import {CardEndpointConfig, HrefsFormResponse} from "../../../../../../../store/cms/card";

import * as dictionary from "./card-detail-see-also-href-form.dictionary";

import * as app_globals from "../../../../../../../app.globals";
import * as string_helpers from "../../../../../../../shared/helpers/string.helpers";
import * as form_helpers from "../../../../../../../shared/helpers/form.helpers";

import * as form_definition from "./card-detail-see-also-href-form.model";
// import { SubBarCommand } from "../../../../../../../shared/components/page-bars/page-bar-action";
import {FieldTree, FormField, FieldState, form, WithFieldTree, ValidationError} from "@angular/forms/signals";

// @tpm-schematics:start-region("import-section-region")
/* TODO: organize imports. Extra imports go here.
import {CacheKVPService} from "../../../../../../../store/system/key-value-cache";
import * as key_value_store from "../../../../../../../store/system/key-value";
*/
import {MatError, MatFormField, MatInput, MatLabel} from "@angular/material/input";
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from "@angular/material/datepicker";
import {MatRadioButton, MatRadioGroup} from "@angular/material/radio";
import { Href } from '../../../../../../../store/commons/href';
import { MatOption, MatSelect } from '@angular/material/select';
// @tpm-schematics:end-region("import-section-region")

@Component({
  selector: 'app-card-detail-see-also-href-form',
  imports: [
    ApiMessageComponent,
    MatButton,

    // @tpm-schematics:start-region("component-import-section-region")
    // TODO: Uncomment and add
    FormField,
    MatFormField,
    MatLabel,
    MatError,
    MatInput,
    MatRadioGroup,
    MatRadioButton,
    MatSelect,
    MatOption,
    // @tpm-schematics:end-region("component-import-section-region")
  ],
  templateUrl: './card-detail-see-also-href-form.html',
  styleUrls: ['./card-detail-see-also-href-form.scss'],
})
export class CardDetailSeeAlsoHrefForm {
  // @tpm-schematics:start-region("class-body-head-section-region")
  // @tpm-schematics:end-region("class-body-head-section-region")

  public componentAppStatus: {
    status: 'success' | 'error' | 'none' | 'warn';
    description: string;
  } = { status: 'none', description: '' };

  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  #location = inject(Location);
  // kvCache = inject(CacheKVPService)
  private destroyRef = inject(DestroyRef);

  protected readonly cardDetailSeeAlsoHrefFormModel =
    signal<form_definition.CardDetailSeeAlsoHrefFormFormData>(
      form_definition.CardDetailSeeAlsoHrefFormFormDataInitialState,
    );
  protected readonly cardDetailSeeAlsoHrefForm = form(
    this.cardDetailSeeAlsoHrefFormModel,
    form_definition.CardDetailSeeAlsoHrefFormFormSchema,
  );
  // The link being edited, or null for a brand-new link (the "Nuovo Link" flow). Optional so
  // the same form serves both add and edit; when null the form starts from its empty state.
  entity = input<Href | null>(null);
  // 0-based ordinal of `entity` inside the card's see_also array. null for a new link.
  // Decides POST (append) vs PUT-by-ordinal (update) in doSubmit, and is the {5} path param.
  index = input<number | null>(null);
  // The owning card's business id (_bid), needed to build the see-also endpoint URL.
  cardBid = input.required<string>();
  // Emitted after a successful save with the FULL, server-returned see_also array. The parent
  // see-also form intercepts this to re-render its table (no card reload needed).
  seeAlsoSaved = output<Href[]>();

  // If this form is shown in a detail page with a secondary action bar (sub-bar), the page relays
  // each sub-bar click here. To use it: uncomment this input and the effect in the constructor,
  // add `effect` to the @angular/core import, and import SubBarCommand (see import region).
  // Child forms have no sub-bar, so they don't need this.
  // command = input<SubBarCommand | null>(null);

  // pwdCrossValidationMatcher = new FormValidatorsHelpers.CrossFieldErrorStateMatcher('passwordMismatch')

  constructor() {
    // @tpm-schematics:start-region("constructor-region")
    // Re-seed the form from the `entity` input whenever it changes. The parent reuses a single
    // inline form instance for both "add" (entity = null) and "edit" (entity = a row), so an
    // input change must reset the fields; an effect handles that without re-creating the form.
    effect(() => {
      this.initForm(this.entity());
    });
    // @tpm-schematics:end-region("constructor-region")
  }

  // @tpm-schematics:start-region("init-form-region")
  initForm(bean: Href | null) {
    this.cardDetailSeeAlsoHrefForm.caption().value.set(bean?.caption || '');
    // Default the link type to 'external' for a new item (and as a fallback for a link with no
    // stored mode); an existing item keeps its own mode.
    this.cardDetailSeeAlsoHrefForm.mode().value.set(bean?.mode || 'external');
    this.cardDetailSeeAlsoHrefForm.url().value.set(bean?.url || '');
    this.cardDetailSeeAlsoHrefForm.page_bid().value.set(bean?.page_bid || '');
  }
  // @tpm-schematics:end-region("init-form-region")

  // @tpm-schematics:start-region("class-body-middle-section-region")
  // @tpm-schematics:end-region("class-body-middle-section-region")

  /*
   * field methods ----------------------------------------------------------
   */
  // @tpm-schematics:start-region("form-field-caption-region")
  // @tpm-schematics:end-region("form-field-caption-region")

  // @tpm-schematics:start-region("form-field-mode-region")
  onModeChange(evt: any) {
    console.log('on change', JSON.stringify(evt.value));
    // TODO: onModeChange
  }
  // @tpm-schematics:end-region("form-field-mode-region")

  // @tpm-schematics:start-region("form-field-url-region")
  // @tpm-schematics:end-region("form-field-url-region")

  // @tpm-schematics:start-region("form-field-page-bid-region")
  // @tpm-schematics:end-region("form-field-page-bid-region")

  /*
   * form methods ----------------------------------------------------------
   */

  onSubmitAction(evt: any): void {
    evt.preventDefault();
    this.doSubmit();
  }

  onClearAction(): void {
    this.onResetAction();
  }

  onResetAction(): void {
    this.cardDetailSeeAlsoHrefFormModel.set(
      form_definition.CardDetailSeeAlsoHrefFormFormDataInitialState,
    );
    this.cardDetailSeeAlsoHrefForm().reset(
      form_definition.CardDetailSeeAlsoHrefFormFormDataInitialState,
    );
  }

  private http = inject(HttpClient);

  doSubmit(): void {
    const semLogContext = 'card-detail-see-also-href-form::do-submit';
    const jf = JSON.stringify(this.cardDetailSeeAlsoHrefForm().value());
    console.log(semLogContext, jf);

    // @tpm-schematics:start-region("form-section-do-submit-region")
    // Edit vs add is decided by `index`: a non-null ordinal means we PUT that existing element
    // by its position; null means we POST a new element to be appended.
    const ordinal = this.index();
    const isEdit = ordinal != null;

    const u = isEdit
      ? string_helpers.format(
          CardEndpointConfig.putSeeAlso,
          this.baseHrefInfo.domain,
          this.baseHrefInfo.site,
          this.baseHrefInfo.siteScope,
          this.baseHrefInfo.language,
          this.cardBid(),
          ordinal,
        )
      : string_helpers.format(
          CardEndpointConfig.postSeeAlso,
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
      this.cardDetailSeeAlsoHrefForm,
      {
        onResponse: (
          response: form_helpers.FormResponse,
          f?: FieldTree<form_definition.CardDetailSeeAlsoHrefFormFormData>,
        ): WithFieldTree<ValidationError>[] | undefined => {
          if (response.status == 200) {
            this.componentAppStatus.status = 'success';
            this.componentAppStatus.description = dictionary.GetMessageFor(200);
            // The body of a see_also mutation carries the full, updated array; hand it to the
            // parent so it re-renders the table without a card reload.
            const seeAlso = (response as HrefsFormResponse).see_also ?? [];
            this.onResetAction();
            this.seeAlsoSaved.emit(seeAlso);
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
    );
    // @tpm-schematics:end-region("form-section-do-submit-region")
  }

  /*
   * Convenience methods ----------------------------------------------------------
   */

  selectStaticLUT(ctrlName: string): form_definition.FieldDefinitionSelectOption[] {
    for (var fdef of form_definition.CardDetailSeeAlsoHrefFormFieldOptions) {
      if (fdef.field == ctrlName) {
        return fdef.selectOptions || [];
      }
    }

    return [];
  }

  /*
  selectKVLUT(pkgName :string) : key_value_store.KeyValue[] {
    const kvp = this.kvCache.getPackage(pkgName)
    if (kvp) {
      return kvp.properties
    }

    return []
  }
  */

  protected formError(fieldState: FieldState<string, string>): string[] {
    return form_helpers.formError(fieldState);
  }

  protected formDateError(fieldState: FieldState<Date, string>): string[] {
    return form_helpers.formDateError(fieldState);
  }

  // @tpm-schematics:start-region("class-body-tail-section-region")
  // @tpm-schematics:end-region("class-body-tail-section-region")
}
