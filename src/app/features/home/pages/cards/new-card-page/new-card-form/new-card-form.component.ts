

import {Component, computed, DestroyRef, EventEmitter, inject, Input, input, OnInit, Output, resource, signal} from '@angular/core';
import {CommonModule,Location} from '@angular/common';

import {MatButton} from "@angular/material/button";

import {HttpClient, HttpErrorResponse} from "@angular/common/http";
import {ApiMessageComponent} from "../../../../../../shared/components/api-message/api-message.component";

import * as dictionary from "./new-card-form.dictionary";

import * as app_globals from "../../../../../../app.globals";
import * as string_helpers from "../../../../../../shared/helpers/string.helpers";
import * as form_helpers from "../../../../../../shared/helpers/form.helpers";

import * as form_definition from "./new-card-form.model";
import {FieldTree, FormField, FieldState, form, WithFieldTree, ValidationError} from "@angular/forms/signals";

// @tpm-schematics:start-region("import-section-region")
/* TODO: organize imports. Extra imports go here. */
import {CacheKVPService} from "../../../../../../store/system/key-value-cache";
import * as key_value_store from "../../../../../../store/system/key-value";

import {MatError, MatFormField, MatInput, MatLabel} from "@angular/material/input";

import { MatOption, MatSelect } from '@angular/material/select';
import { UpperCaseDirective } from '../../../../../../shared/directives/forms/upper-case.directive';
import { CardEndpointConfig } from '../../../../../../store/cms/card';
import { Router } from '@angular/router';
import { CARDS_LIST_NAV } from '../../cards.nav';
// @tpm-schematics:end-region("import-section-region")

@Component({
  selector: 'app-new-card-form',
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
    MatSelect,
    MatOption,
    UpperCaseDirective,
    // @tpm-schematics:end-region("component-import-section-region")
  ],
  templateUrl: './new-card-form.component.html',
  styleUrls: ['./new-card-form.component.scss'],
})
export class NewCardFormComponent implements OnInit {
  public componentAppStatus: {
    status: 'success' | 'error' | 'none' | 'warn';
    description: string;
  } = { status: 'none', description: '' };

  // @tpm-schematics:start-region("class-body-head-section-region")
  // @tpm-schematics:end-region("class-body-head-section-region")

  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  #location = inject(Location);
  #router = inject(Router);
  kvCache = inject(CacheKVPService)
  private destroyRef = inject(DestroyRef);

  protected readonly newCardFormModel = signal<form_definition.NewCardFormFormData>(
    form_definition.NewCardFormFormDataInitialState,
  );
  protected readonly newCardForm = form(
    this.newCardFormModel,
    form_definition.NewCardFormFormSchema,
  );

  // pwdCrossValidationMatcher = new FormValidatorsHelpers.CrossFieldErrorStateMatcher('passwordMismatch')

  constructor() {}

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

  // @tpm-schematics:start-region("form-field-profile-region")
  // @tpm-schematics:end-region("form-field-profile-region")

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
    this.newCardFormModel.set(form_definition.NewCardFormFormDataInitialState);
    this.newCardForm().reset(form_definition.NewCardFormFormDataInitialState);
  }

  private http = inject(HttpClient);

  doSubmit(): void {
    const semLogContext = 'new-card-form::do-submit';
    const jf = JSON.stringify(this.newCardForm().value());
    console.log(semLogContext, jf);

    // @tpm-schematics:start-region("form-section-do-submit-region")

    const u = string_helpers.format(
      CardEndpointConfig.newCard,
      this.baseHrefInfo.domain,
      this.baseHrefInfo.site,
      this.baseHrefInfo.siteScope,
      this.baseHrefInfo.language, // this.entity()._id, ...
    );

    form_helpers.submitForm(
      this.http,
      'POST',
      u,
      this.newCardForm,
      {
        onResponse: (
          response: form_helpers.FormResponse,
          f?: FieldTree<form_definition.NewCardFormFormData>,
        ): WithFieldTree<ValidationError>[] | undefined => {
          if (response.status == 200) {
            this.componentAppStatus.status = 'success';
            this.componentAppStatus.description = dictionary.GetMessageFor(200);
            this.onResetAction();
            // On successful create, leave the form and go to the cards list.
            this.#router.navigate([CARDS_LIST_NAV.path], { queryParams: CARDS_LIST_NAV.queryParams });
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
    for (var fdef of form_definition.NewCardFormFieldOptions) {
      if (fdef.field == ctrlName) {
        return fdef.selectOptions || [];
      }
    }

    return [];
  }

  selectKVLUT(pkgName :string) : key_value_store.KeyValue[] {
    const kvp = this.kvCache.getPackage(pkgName)
    if (kvp) {
      return kvp.properties
    }

    return []
  }

  protected formError(fieldState: FieldState<string, string>): string[] {
    return form_helpers.formError(fieldState);
  }

  protected formDateError(fieldState: FieldState<Date, string>): string[] {
    return form_helpers.formDateError(fieldState);
  }

  // @tpm-schematics:start-region("class-body-tail-section-region")
  // @tpm-schematics:end-region("class-body-tail-section-region")
}
