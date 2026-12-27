

import {Component, computed, DestroyRef, EventEmitter, inject, Input, input, OnInit, Output, resource, signal, effect} from '@angular/core';
import {CommonModule,Location} from '@angular/common';

import {MatButton} from "@angular/material/button";

import {HttpClient, HttpErrorResponse} from "@angular/common/http";
import {ApiMessageComponent} from "../../../../../../shared/components/api-message/api-message.component";

import * as dictionary from "./new-page-form.dictionary";

import * as app_globals from "../../../../../../app.globals";
import * as string_helpers from "../../../../../../shared/helpers/string.helpers";
import * as form_helpers from "../../../../../../shared/helpers/form.helpers";

import * as form_definition from "./new-page-form.model";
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
import { PageEndpointConfig } from '../../../../../../store/cms/page';
import { Router } from '@angular/router';
import { PAGES_LIST_NAV } from '../../pages.nav';
import { UpperCaseDirective } from '../../../../../../shared/directives/forms/upper-case.directive';
import { LowerCaseDirective } from '../../../../../../shared/directives/forms/lower-case.directive';
// @tpm-schematics:end-region("import-section-region")

@Component({
  selector: 'app-new-page-form',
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
    LowerCaseDirective,
    // @tpm-schematics:end-region("component-import-section-region")
  ],
  templateUrl: './new-page-form.html',
  styleUrls: ['./new-page-form.scss'],
})
export class NewPageForm implements OnInit {
  // @tpm-schematics:start-region("class-body-head-section-region")
  // @tpm-schematics:end-region("class-body-head-section-region")

  public componentAppStatus: {
    status: 'success' | 'error' | 'none' | 'warn';
    description: string;
  } = { status: 'none', description: '' };

  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  #location = inject(Location);
  #router = inject(Router);
  // kvCache = inject(CacheKVPService)
  private destroyRef = inject(DestroyRef);

  protected readonly newPageFormModel = signal<form_definition.NewPageFormFormData>(
    form_definition.NewPageFormFormDataInitialState,
  );
  protected readonly newPageForm = form(
    this.newPageFormModel,
    form_definition.NewPageFormFormSchema,
  );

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
    const formBean = undefined;
    // @tpm-schematics:end-region("ng-on-init-section-region")
  }

  // @tpm-schematics:start-region("class-body-middle-section-region")
  // @tpm-schematics:end-region("class-body-middle-section-region")

  /*
   * field methods ----------------------------------------------------------
   */
  // @tpm-schematics:start-region("form-field--bid-region")
  // @tpm-schematics:end-region("form-field--bid-region")

  // @tpm-schematics:start-region("form-field-sys-title-region")
  // @tpm-schematics:end-region("form-field-sys-title-region")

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
    this.newPageFormModel.set(form_definition.NewPageFormFormDataInitialState);
    this.newPageForm().reset(form_definition.NewPageFormFormDataInitialState);
  }

  private http = inject(HttpClient);

  doSubmit(): void {
    const semLogContext = 'new-page-form::do-submit';
    const jf = JSON.stringify(this.newPageForm().value());
    console.log(semLogContext, jf);

    // @tpm-schematics:start-region("form-section-do-submit-region")

    const u = string_helpers.format(
      PageEndpointConfig.newPage,
      this.baseHrefInfo.domain,
      this.baseHrefInfo.site,
      this.baseHrefInfo.siteScope,
      this.baseHrefInfo.language,
    );

    form_helpers.submitForm(
      this.http,
      'POST',
      u,
      this.newPageForm,
      {
        onResponse: (
          response: form_helpers.FormResponse,
          f?: FieldTree<form_definition.NewPageFormFormData>,
        ): WithFieldTree<ValidationError>[] | undefined => {
          if (response.status == 200) {
            this.componentAppStatus.status = 'success';
            this.componentAppStatus.description = dictionary.GetMessageFor(200);
            this.onResetAction();
            // On successful create, leave the form and go to the pages list.
            this.#router.navigate([PAGES_LIST_NAV.path], { queryParams: PAGES_LIST_NAV.queryParams });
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

  /*
  selectStaticLUT(ctrlName :string) : form_definition.FieldDefinitionSelectOption[] {
      for (var fdef of form_definition.NewPageFormFieldOptions) {
          if (fdef.field == ctrlName) {
              return fdef.selectOptions || []
          }
      }

      return []
  }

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
