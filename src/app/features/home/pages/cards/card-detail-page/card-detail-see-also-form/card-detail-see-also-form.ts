

import {Component, computed, DestroyRef, EventEmitter, inject, Input, input, OnInit, Output, resource, signal, effect} from '@angular/core';
import {CommonModule,Location} from '@angular/common';

import {MatButton} from "@angular/material/button";

import {HttpClient, HttpErrorResponse} from "@angular/common/http";
import {ApiMessageComponent} from "../../../../../../shared/components/api-message/api-message.component";
import {Card,CardEndpointConfig} from "../../../../../../store/cms/card";

import * as dictionary from "./card-detail-see-also-form.dictionary";

import * as app_globals from "../../../../../../app.globals";
import * as string_helpers from "../../../../../../shared/helpers/string.helpers";
import * as form_helpers from "../../../../../../shared/helpers/form.helpers";

import * as form_definition from "./card-detail-see-also-form.model";
// import { SubBarCommand } from "../../../../../../shared/components/page-bars/page-bar-action";
import {FieldTree, FormField, FieldState, form, WithFieldTree, ValidationError} from "@angular/forms/signals";

// @tpm-schematics:start-region("import-section-region")
/* TODO: organize imports. Extra imports go here.
import {CacheKVPService} from "../../../../../../store/system/key-value-cache";
import * as key_value_store from "../../../../../../store/system/key-value";
*/
import {MatError, MatFormField, MatInput, MatLabel} from "@angular/material/input";
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from "@angular/material/datepicker";
import {MatRadioButton, MatRadioGroup} from "@angular/material/radio";
import { MatOption, MatSelect } from '@angular/material/select';
// @tpm-schematics:end-region("import-section-region")

@Component({
  selector: 'app-card-detail-see-also-form',
  standalone: true,
  imports: [
    CommonModule,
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
  templateUrl: './card-detail-see-also-form.html',
  styleUrls: ['./card-detail-see-also-form.scss'],
})
export class CardDetailSeeAlsoForm implements OnInit {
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

  protected readonly cardDetailSeeAlsoFormModel =
    signal<form_definition.CardDetailSeeAlsoFormFormData>(
      form_definition.CardDetailSeeAlsoFormFormDataInitialState,
    );
  protected readonly cardDetailSeeAlsoForm = form(
    this.cardDetailSeeAlsoFormModel,
    form_definition.CardDetailSeeAlsoFormFormSchema,
  );
  entity = input.required<Card>();
  @Output() entityModified = new EventEmitter<boolean>();

  // If this form is shown in a detail page with a secondary action bar (sub-bar), the page relays
  // each sub-bar click here. To use it: uncomment this input and the effect in the constructor,
  // add `effect` to the @angular/core import, and import SubBarCommand (see import region).
  // Child forms have no sub-bar, so they don't need this.
  // command = input<SubBarCommand | null>(null);

  // pwdCrossValidationMatcher = new FormValidatorsHelpers.CrossFieldErrorStateMatcher('passwordMismatch')

  constructor() {
    // @tpm-schematics:start-region("constructor-region")
    // Sub-bar relay (pairs with the `command` input above): react to the page's secondary
    // action-bar clicks without re-creating the form.
    // effect(() => {
    //   const c = this.command();
    //   if (c?.cmd === 'your-command') { /* e.g. open an overlay, switch a view */ }
    // });
    // @tpm-schematics:end-region("constructor-region")
  }

  ngOnInit(): void {
    // @tpm-schematics:start-region("ng-on-init-section-region")
    const formBean = this.entity();
    this.initForm(formBean);
    // @tpm-schematics:end-region("ng-on-init-section-region")
  }
  // @tpm-schematics:start-region("init-form-region")
  initForm(bean: Card) {
    /*
    this.cardDetailSeeAlsoForm.caption().value.set(bean.caption || "")
    this.cardDetailSeeAlsoForm.mode().value.set(bean.mode || "")
    this.cardDetailSeeAlsoForm.url().value.set(bean.url || "")
    this.cardDetailSeeAlsoForm.page_bid().value.set(bean.page_bid || "")
     */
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
    this.cardDetailSeeAlsoFormModel.set(form_definition.CardDetailSeeAlsoFormFormDataInitialState);
    this.cardDetailSeeAlsoForm().reset(form_definition.CardDetailSeeAlsoFormFormDataInitialState);
  }

  private http = inject(HttpClient);

  doSubmit(): void {
    const semLogContext = 'card-detail-see-also-form::do-submit';
    const jf = JSON.stringify(this.cardDetailSeeAlsoForm().value());
    console.log(semLogContext, jf);

    // @tpm-schematics:start-region("form-section-do-submit-region")
    /* Sample Snippet
    const u = string_helpers.format(
            CardEndpointConfig.post,
            this.baseHrefInfo.domain, this.baseHrefInfo.site, this.baseHrefInfo.siteScope, this.baseHrefInfo.language, // this.entity()._id, ...
    );

    form_helpers.submitForm(
        this.http,
        "POST",
        u,
        this.cardDetailSeeAlsoForm,
        {
          onResponse: (response: form_helpers.FormResponse, f?:FieldTree<form_definition.CardDetailSeeAlsoFormFormData>) : WithFieldTree<ValidationError>[] | undefined => {
            if (response.status == 200) {
              this.componentAppStatus.status = 'success';
              this.componentAppStatus.description = dictionary.GetMessageFor(200)
              this.onResetAction()
              this.entityModified.emit(true)
            } else {
              this.componentAppStatus.status = 'none';
              return form_definition.mapFieldErrors2FieldTree(response,f)
            }

            return undefined
          },
          onHttpError: (error: HttpErrorResponse) : void => {
            this.componentAppStatus.status = 'error';
            this.componentAppStatus.description = dictionary.GetMessageFor(error.status)
          },

        },
        this.destroyRef)

    */
    // @tpm-schematics:end-region("form-section-do-submit-region")
  }

  /*
   * Convenience methods ----------------------------------------------------------
   */

  selectStaticLUT(ctrlName: string): form_definition.FieldDefinitionSelectOption[] {
    for (var fdef of form_definition.CardDetailSeeAlsoFormFieldOptions) {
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
