

import {Component, computed, DestroyRef, EventEmitter, inject, Input, input, OnInit, Output, resource, signal, effect} from '@angular/core';
import {CommonModule,Location} from '@angular/common';

import {MatButton} from "@angular/material/button";

import {HttpClient, HttpErrorResponse} from "@angular/common/http";
import {ApiMessageComponent} from "../../../../../../shared/components/api-message/api-message.component";
import {Page,PageEndpointConfig} from "../../../../../../store/cms/page";

import * as dictionary from "./page-detail-general-form.dictionary";

import * as app_globals from "../../../../../../app.globals";
import * as string_helpers from "../../../../../../shared/helpers/string.helpers";
import * as form_helpers from "../../../../../../shared/helpers/form.helpers";

import * as form_definition from "./page-detail-general-form.model";
// import { SubBarCommand } from "../../../../../../shared/components/page-bars/page-bar-action";
import {FieldTree, FormField, FieldState, form, WithFieldTree, ValidationError} from "@angular/forms/signals";

// @tpm-schematics:start-region("import-section-region")

import {CacheKVPService} from "../../../../../../store/system/key-value-cache";
import * as key_value_store from "../../../../../../store/system/key-value";

import {MatError, MatFormField, MatInput, MatLabel} from "@angular/material/input";
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from "@angular/material/datepicker";
import {MatRadioButton, MatRadioGroup} from "@angular/material/radio";
import {MatSlideToggle} from "@angular/material/slide-toggle";
import { MatOption } from '@angular/material/core';
import { MatSelect } from '@angular/material/select';
import { MatDivider } from '@angular/material/list';
import { LowerCaseDirective } from '../../../../../../shared/directives/forms/lower-case.directive';

// @tpm-schematics:end-region("import-section-region")

@Component({
  selector: 'app-page-detail-general-form',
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
    MatSlideToggle,
    MatOption,
    MatSelect,
    LowerCaseDirective,
    // @tpm-schematics:end-region("component-import-section-region")
  ],
  templateUrl: './page-detail-general-form.html',
  styleUrls: ['./page-detail-general-form.scss'],
})
export class PageDetailGeneralForm implements OnInit {
  // @tpm-schematics:start-region("class-body-head-section-region")
  // @tpm-schematics:end-region("class-body-head-section-region")

  public componentAppStatus: {
    status: 'success' | 'error' | 'none' | 'warn';
    description: string;
  } = { status: 'none', description: '' };

  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  #location = inject(Location);
  kvCache = inject(CacheKVPService)
  private destroyRef = inject(DestroyRef);

  protected readonly pageDetailGeneralFormModel =
    signal<form_definition.PageDetailGeneralFormFormData>(
      form_definition.PageDetailGeneralFormFormDataInitialState,
    );
  protected readonly pageDetailGeneralForm = form(
    this.pageDetailGeneralFormModel,
    form_definition.PageDetailGeneralFormFormSchema,
  );
  entity = input.required<Page>();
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
  initForm(bean: Page) {
    this.pageDetailGeneralForm.sys_info_status().value.set(bean.sys_info.status === 'enabled');
    this.pageDetailGeneralForm._bid().value.set(bean._bid || '');
    this.pageDetailGeneralForm.sys_title().value.set(bean.sys_title || '');
    this.pageDetailGeneralForm.link_mode().value.set(bean.link.mode || '');
    this.pageDetailGeneralForm.link_route().value.set(bean.link?.route || '');
    this.pageDetailGeneralForm.link_url().value.set(bean.link.url || '');
    // filter_group is persisted inside the link's query_params as the pair named 'group'.
    const group = bean.link?.query_params?.find((p) => p.name === 'group')?.value;
    this.pageDetailGeneralForm.filter_group().value.set(group || '');
  }
  // @tpm-schematics:end-region("init-form-region")

  // @tpm-schematics:start-region("class-body-middle-section-region")
  // @tpm-schematics:end-region("class-body-middle-section-region")

  /*
   * field methods ----------------------------------------------------------
   */
  // @tpm-schematics:start-region("form-field-status-flags-region")
  // @tpm-schematics:end-region("form-field-status-flags-region")

  // @tpm-schematics:start-region("form-field--bid-region")
  // @tpm-schematics:end-region("form-field--bid-region")

  // @tpm-schematics:start-region("form-field-sys-title-region")
  // @tpm-schematics:end-region("form-field-sys-title-region")

  // @tpm-schematics:start-region("form-field-link-mode-region")
  onLinkModeChange(evt: any) {
    console.log('on change', JSON.stringify(evt.value));
    // TODO: onLinkModeChange
  }
  // @tpm-schematics:end-region("form-field-link-mode-region")

  // @tpm-schematics:start-region("form-field-link-route-region")
  // @tpm-schematics:end-region("form-field-link-route-region")

  // @tpm-schematics:start-region("form-field-link-url-region")
  // @tpm-schematics:end-region("form-field-link-url-region")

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
    this.pageDetailGeneralFormModel.set(form_definition.PageDetailGeneralFormFormDataInitialState);
    this.pageDetailGeneralForm().reset(form_definition.PageDetailGeneralFormFormDataInitialState);
  }

  private http = inject(HttpClient);

  doSubmit(): void {
    const semLogContext = 'page-detail-general-form::do-submit';
    const jf = JSON.stringify(this.pageDetailGeneralForm().value());
    console.log(semLogContext, jf);

    // @tpm-schematics:start-region("form-section-do-submit-region")

    const u = string_helpers.format(
      PageEndpointConfig.putPageInfoGenerali,
      this.baseHrefInfo.domain,
      this.baseHrefInfo.site,
      this.baseHrefInfo.siteScope,
      this.baseHrefInfo.language,
      this.entity()._bid,
    );

    form_helpers.submitForm(
      this.http,
      'PUT',
      u,
      this.pageDetailGeneralForm,
      {
        onResponse: (
          response: form_helpers.FormResponse,
          f?: FieldTree<form_definition.PageDetailGeneralFormFormData>,
        ): WithFieldTree<ValidationError>[] | undefined => {
          if (response.status == 200) {
            this.componentAppStatus.status = 'success';
            this.componentAppStatus.description = dictionary.GetMessageFor(200);
            this.entityModified.emit(true);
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
    for (var fdef of form_definition.PageDetailGeneralFormFieldOptions) {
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
