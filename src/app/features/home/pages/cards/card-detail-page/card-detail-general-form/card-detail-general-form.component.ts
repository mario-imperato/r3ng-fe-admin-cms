

import {Component, computed, DestroyRef, EventEmitter, inject, Input, input, OnInit, Output, resource, signal} from '@angular/core';
import {CommonModule,Location} from '@angular/common';

import {MatButton} from "@angular/material/button";

import {HttpClient, HttpErrorResponse, httpResource} from "@angular/common/http";
import {ApiMessageComponent} from "../../../../../../shared/components/api-message/api-message.component";
import {Card,CardEndpointConfig} from "../../../../../../store/cms/card";

import * as dictionary from "./card-detail-general-form.dictionary";

import * as app_globals from "../../../../../../app.globals";
import * as string_helpers from "../../../../../../shared/helpers/string.helpers";
import * as form_helpers from "../../../../../../shared/helpers/form.helpers";

import * as form_definition from "./card-detail-general-form.model";
import {FieldTree, FormField, FieldState, form, WithFieldTree, ValidationError} from "@angular/forms/signals";

// @tpm-schematics:start-region("import-section-region")

import {CacheKVPService} from "../../../../../../store/system/key-value-cache";
import * as key_value_store from "../../../../../../store/system/key-value";
import {PageEndpointConfig, PageDSQueryResponse} from "../../../../../../store/cms/page";

import {MatError, MatFormField, MatHint, MatInput, MatLabel, MatSuffix} from "@angular/material/input";
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from "@angular/material/datepicker";
import { MatOption } from '@angular/material/core';
import { MatSelect } from '@angular/material/select';
import { UpperCaseDirective } from '../../../../../../shared/directives/forms/upper-case.directive';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { format, parseISO } from 'date-fns';
import { MatSlideToggle, MatSlideToggleChange } from '@angular/material/slide-toggle';
// @tpm-schematics:end-region("import-section-region")

@Component({
  selector: 'app-card-detail-general-form',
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
    MatOption,
    MatSelect,
    UpperCaseDirective,
    MatRadioGroup,
    MatRadioButton,
    MatSlideToggle,
    MatDatepickerInput,
    MatDatepickerToggle,
    MatDatepicker,
    MatHint,
    MatSuffix,
    // @tpm-schematics:end-region("component-import-section-region")
  ],
  templateUrl: './card-detail-general-form.component.html',
  styleUrls: ['./card-detail-general-form.component.scss'],
})
export class CardDetailGeneralFormComponent implements OnInit {
  public componentAppStatus: {
    status: 'success' | 'error' | 'none' | 'warn';
    description: string;
  } = { status: 'none', description: '' };

  // @tpm-schematics:start-region("class-body-head-section-region")
  // Pages available as internal link targets for link_route. httpResource runs on HttpClient, so
  // the request goes through the app's interceptors and exposes value()/isLoading()/error(). The
  // URL is built from the current site coordinates (the same ones the card/page loaders use).
  protected readonly linkRoutePagesResource = httpResource<PageDSQueryResponse>(() =>
    string_helpers.format(
      PageEndpointConfig.getPages,
      this.baseHrefInfo.domain,
      this.baseHrefInfo.site,
      this.baseHrefInfo.siteScope,
      this.baseHrefInfo.language,
    ),
  );

  // Select options for link_route derived from the fetched pages: value = page _bid, label =
  // sys_title (falling back to _bid). Empty while loading or on error.
  protected readonly linkRoutePageOptions = computed(
    (): form_definition.FieldDefinitionSelectOption[] =>
      (this.linkRoutePagesResource.value()?.data ?? []).map((p) => ({
        value: p._bid,
        text: p.sys_title || p._bid,
      })),
  );
  // @tpm-schematics:end-region("class-body-head-section-region")

  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  #location = inject(Location);
  kvCache = inject(CacheKVPService);
  private destroyRef = inject(DestroyRef);

  protected readonly cardDetailGeneralFormModel =
    signal<form_definition.CardDetailGeneralFormFormData>(
      form_definition.CardDetailGeneralFormFormDataInitialState,
    );
  protected readonly cardDetailGeneralForm = form(
    this.cardDetailGeneralFormModel,
    form_definition.CardDetailGeneralFormFormSchema,
  );
  entity = input.required<Card>();
  @Output() entityModified = new EventEmitter<boolean>();

  // pwdCrossValidationMatcher = new FormValidatorsHelpers.CrossFieldErrorStateMatcher('passwordMismatch')

  constructor() {}

  ngOnInit(): void {
    // @tpm-schematics:start-region("ng-on-init-section-region")
    const formBean = this.entity();
    this.initForm(formBean);

    // @tpm-schematics:end-region("ng-on-init-section-region")
  }
  // @tpm-schematics:start-region("init-form-region")
  initForm(bean: Card) {
    this.cardDetailGeneralForm._bid().value.set(bean._bid || '');
    this.cardDetailGeneralForm.profile().value.set(bean.profile || '');
    this.cardDetailGeneralForm.sys_title().value.set(bean.sys_title || '');
    // sys_info.status arrives as the "enabled"/"disabled" string; the toggle
    // holds it as a boolean. (The backend accepts a boolean back on submit, so
    // there is no reverse mapping in doSubmit.)
    this.cardDetailGeneralForm.sys_info_status().value.set(bean.sys_info.status === 'enabled');
    this.cardDetailGeneralForm.groups().value.set(bean.groups || []);
    this.cardDetailGeneralForm.tag().value.set(bean.tag || '');
    this.cardDetailGeneralForm.with_link_card().value.set(bean.with_link_card || false);
    // ref_date arrives from the backend as a `yyyy-MM-dd` string; the datepicker
    // binds to a Date, so parse it as a local calendar date (no UTC day-shift).
    if (bean.ref_date) {
      this.cardDetailGeneralForm.ref_date().value.set(parseISO(bean.ref_date));
    }

    this.cardDetailGeneralForm.link_mode().value.set(bean.link?.mode || '');
    this.cardDetailGeneralForm.link_route().value.set(bean.link?.route || '');
    this.cardDetailGeneralForm.link_url().value.set(bean.link?.url || '');
  }
  // @tpm-schematics:end-region("init-form-region")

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

  // @tpm-schematics:start-region("form-field-sys-info-status-region")
  onSysInfoStatusChange(evt: MatSlideToggleChange) {
    // mat-slide-toggle emits { checked } (the new on/off state).
    console.log('on change', evt.checked);
    // TODO: onSysInfoStatusChange
  }
  // @tpm-schematics:end-region("form-field-sys-info-status-region")

  // @tpm-schematics:start-region("form-field-link-mode-region")
  onLinkModeChange(evt: any) {
    console.log('on change', JSON.stringify(evt.value));
    // TODO: onLinkModeChange
  }
  // @tpm-schematics:end-region("form-field-link-mode-region")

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
    this.cardDetailGeneralFormModel.set(form_definition.CardDetailGeneralFormFormDataInitialState);
    this.cardDetailGeneralForm().reset(form_definition.CardDetailGeneralFormFormDataInitialState);
  }

  private http = inject(HttpClient);

  doSubmit(): void {
    const semLogContext = 'card-detail-general-form::do-submit';
    const jf = JSON.stringify(this.cardDetailGeneralForm().value());
    console.log(semLogContext, jf);

    // @tpm-schematics:start-region("form-section-do-submit-region")

    const u = string_helpers.format(
      CardEndpointConfig.putCardInfoGenerali,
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
      this.cardDetailGeneralForm,
      {
        onResponse: (
          response: form_helpers.FormResponse,
          f?: FieldTree<form_definition.CardDetailGeneralFormFormData>,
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
      // Emit the calendar-date field as a plain `yyyy-MM-dd` string using the
      // local calendar date, so it round-trips without a UTC day-shift.
      (v) => ({ ...v, ref_date: v.ref_date ? format(v.ref_date, 'yyyy-MM-dd') : null }),
    );

    // @tpm-schematics:end-region("form-section-do-submit-region")
  }

  /*
   * Convenience methods ----------------------------------------------------------
   */

  profileLabel = computed((): string => {
    const code = this.cardDetailGeneralForm.profile().value();
    return this.selectStaticLUT('profile').find((o) => o.value === code)?.text ?? code;
  });

  selectStaticLUT(ctrlName: string): form_definition.FieldDefinitionSelectOption[] {
    for (var fdef of form_definition.CardDetailGeneralFormFieldOptions) {
      if (fdef.field == ctrlName) {
        return fdef.selectOptions || [];
      }
    }

    return [];
  }

  selectKVLUT(pkgName: string): key_value_store.KeyValue[] {
    const kvp = this.kvCache.getPackage(pkgName);
    if (kvp) {
      return kvp.properties;
    }

    return [];
  }

  protected formError<T>(fieldState: FieldState<T, string>): string[] {
    return form_helpers.formError(fieldState as FieldState<string, string>);
  }

  protected formDateError(fieldState: FieldState<Date, string>): string[] {
    return form_helpers.formDateError(fieldState);
  }

  // @tpm-schematics:start-region("class-body-tail-section-region")
  // @tpm-schematics:end-region("class-body-tail-section-region")
}
