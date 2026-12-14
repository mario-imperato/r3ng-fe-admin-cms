

import {Component, computed, DestroyRef, EventEmitter, inject, Input, input, OnInit, Output, resource, signal} from '@angular/core';
import {CommonModule,Location} from '@angular/common';

import {MatButton} from "@angular/material/button";

import {HttpClient, HttpErrorResponse} from "@angular/common/http";
import {ApiMessageComponent} from "../../../../../../shared/components/api-message/api-message.component";
import {User,UserEndpointConfig} from "../../../../../../store/system/user";

import * as dictionary from "./my-profile-general-form.dictionary";

import * as app_globals from "../../../../../../app.globals";
import * as string_helpers from "../../../../../../shared/helpers/string.helpers";
import * as form_helpers from "../../../../../../shared/helpers/form.helpers";

import * as form_definition from "./my-profile-general-form.model";
import {FieldTree, FormField, FieldState, form, WithFieldTree, ValidationError} from "@angular/forms/signals";

// @tpm-schematics:start-region("import-section-region")
/* TODO: organize imports. Extra imports go here.
import {CacheKVPService} from "../../../../../../store/system/key-value-cache";
import * as key_value_store from "../../../../../../store/system/key-value";
*/
import {MatError, MatFormField, MatInput, MatLabel} from "@angular/material/input";
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from "@angular/material/datepicker";
import * as app_store from '../../../../../../ng-store/app-store/signal-app-store';
import * as store_user from '../../../../../../store/system/user';
// @tpm-schematics:end-region("import-section-region")

@Component({
  selector: 'app-my-profile-general-form',
  standalone: true,
  imports: [
       CommonModule, ApiMessageComponent, MatButton,

       // @tpm-schematics:start-region("component-import-section-region")
    // TODO: Uncomment and add
    FormField,
    MatFormField,
    MatLabel,
    MatError,
    MatInput,
       // @tpm-schematics:end-region("component-import-section-region")

  ],
  templateUrl: './my-profile-general-form.component.html',
  styleUrls: ['./my-profile-general-form.component.scss'],
})
export class MyProfileGeneralFormComponent implements OnInit {
  public componentAppStatus : {status: 'success' | 'error' | 'none' | 'warn', description: string} = { status: 'none', description: '' };

  // @tpm-schematics:start-region("class-body-head-section-region")
  appStore = inject(app_store.AppStore);
  // @tpm-schematics:end-region("class-body-head-section-region")

  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage)
  #location= inject(Location)
  // kvCache = inject(CacheKVPService)
  private destroyRef = inject(DestroyRef);

  protected readonly myProfileGeneralFormModel = signal<form_definition.MyProfileGeneralFormFormData>(form_definition.MyProfileGeneralFormFormDataInitialState);
  protected readonly myProfileGeneralForm = form(this.myProfileGeneralFormModel, form_definition.MyProfileGeneralFormFormSchema);
  entity = this.appStore.user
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
  initForm(bean: Partial<User>) {
    this.myProfileGeneralForm.nickname().value.set(bean.nickname || '');
    this.myProfileGeneralForm.firstname().value.set(bean.firstname || '');
    this.myProfileGeneralForm.lastname().value.set(bean.lastname || '');
    this.myProfileGeneralForm.email().value.set(bean.email || '');
  }
  // @tpm-schematics:end-region("init-form-region")

  // @tpm-schematics:start-region("class-body-middle-section-region")
  // @tpm-schematics:end-region("class-body-middle-section-region")

  /*
   * field methods ----------------------------------------------------------
   */
  // @tpm-schematics:start-region("form-field-nickname-region")
  // @tpm-schematics:end-region("form-field-nickname-region")


  // @tpm-schematics:start-region("form-field-firstname-region")
  // @tpm-schematics:end-region("form-field-firstname-region")


  // @tpm-schematics:start-region("form-field-lastname-region")
  // @tpm-schematics:end-region("form-field-lastname-region")


  // @tpm-schematics:start-region("form-field-email-region")
  // @tpm-schematics:end-region("form-field-email-region")



  /*
   * form methods ----------------------------------------------------------
   */

  onSubmitAction(evt: any): void {
    evt.preventDefault();
    this.doSubmit();
  }

  onClearAction(): void {
    this.onResetAction()
  }

  onResetAction(): void {
    this.myProfileGeneralFormModel.set(form_definition.MyProfileGeneralFormFormDataInitialState)
    this.myProfileGeneralForm().reset(form_definition.MyProfileGeneralFormFormDataInitialState)
  }

  private http= inject(HttpClient)

  doSubmit(): void {
    const semLogContext = "my-profile-general-form::do-submit"
    const jf = JSON.stringify(this.myProfileGeneralForm().value())
    console.log(semLogContext, jf);

    // @tpm-schematics:start-region("form-section-do-submit-region")

    const u = string_helpers.format(
      UserEndpointConfig.myInfo,
      this.baseHrefInfo.domain,
      this.baseHrefInfo.site,
      this.baseHrefInfo.siteScope,
      this.baseHrefInfo.language,
    );

    form_helpers.submitForm(
        this.http,
        "PUT",
        u,
        this.myProfileGeneralForm,
        {
          onResponse: (response: form_helpers.FormResponse, f?:FieldTree<form_definition.MyProfileGeneralFormFormData>) : WithFieldTree<ValidationError>[] | undefined => {
            if (response.status == 200) {
              this.componentAppStatus.status = 'success';
              this.componentAppStatus.description = dictionary.GetMessageFor(200)
              this.entityModified.emit(true)
              this.appStore.setUser((response as store_user.UserFormResponse).document);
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


    // @tpm-schematics:end-region("form-section-do-submit-region")
  }

  /*
   * Convenience methods ----------------------------------------------------------
   */

  /*
  selectStaticLUT(ctrlName :string) : form_definition.FieldDefinitionSelectOption[] {
      for (var fdef of form_definition.MyProfileGeneralFormFieldOptions) {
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

  protected formError(fieldState: FieldState<string, string>) : string[] {
    return form_helpers.formError(fieldState)
  }

  protected formDateError(fieldState: FieldState<Date, string>) : string[] {
    return form_helpers.formDateError(fieldState)
  }

  // @tpm-schematics:start-region("class-body-tail-section-region")
  // @tpm-schematics:end-region("class-body-tail-section-region")
}
