

import {Component, DestroyRef, effect, inject, input, output, signal} from '@angular/core';
import {Location} from '@angular/common';

import {MatButton} from "@angular/material/button";

import {HttpClient, HttpErrorResponse} from "@angular/common/http";
import {ApiMessageComponent} from "../../../../../../../shared/components/api-message/api-message.component";
import {AttachmentsFormResponse, CardEndpointConfig} from "../../../../../../../store/cms/card";

import * as dictionary from "./card-detail-attachments-fileref-form.dictionary";

import * as app_globals from "../../../../../../../app.globals";
import * as string_helpers from "../../../../../../../shared/helpers/string.helpers";
import * as form_helpers from "../../../../../../../shared/helpers/form.helpers";

import * as form_definition from "./card-detail-attachments-fileref-form.model";
// import { SubBarCommand } from "../../../../../../../shared/components/page-bars/page-bar-action";
import {FieldTree, FormField, FieldState, form, WithFieldTree, ValidationError} from "@angular/forms/signals";

// @tpm-schematics:start-region("import-section-region")
/* TODO: organize imports. Extra imports go here.
import {CacheKVPService} from "../../../../../../../store/system/key-value-cache";
import * as key_value_store from "../../../../../../../store/system/key-value";
*/
import {MatError, MatFormField, MatInput, MatLabel} from "@angular/material/input";
import { FileRef } from '../../../../../../../store/commons/file-ref';
// @tpm-schematics:end-region("import-section-region")

@Component({
  selector: 'app-card-detail-attachments-fileref-form',
  imports: [
       ApiMessageComponent, MatButton,

       // @tpm-schematics:start-region("component-import-section-region")
       // TODO: Uncomment and add
       FormField, MatFormField, MatLabel, MatError, MatInput,

       // @tpm-schematics:end-region("component-import-section-region")


  ],
  templateUrl: './card-detail-attachments-fileref-form.html',
  styleUrls: ['./card-detail-attachments-fileref-form.scss'],
})
export class CardDetailAttachmentsFilerefForm {

  // @tpm-schematics:start-region("class-body-head-section-region")
  // @tpm-schematics:end-region("class-body-head-section-region")

  public componentAppStatus : {status: 'success' | 'error' | 'none' | 'warn', description: string} = { status: 'none', description: '' };

  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage)
  #location= inject(Location)
  // kvCache = inject(CacheKVPService)
  private destroyRef = inject(DestroyRef);

  protected readonly cardDetailAttachmentsFilerefFormModel = signal<form_definition.CardDetailAttachmentsFilerefFormFormData>(form_definition.CardDetailAttachmentsFilerefFormFormDataInitialState);
  protected readonly cardDetailAttachmentsFilerefForm = form(this.cardDetailAttachmentsFilerefFormModel, form_definition.CardDetailAttachmentsFilerefFormFormSchema);
  // The attachment being edited. This form is edit-only: new attachments are added through the
  // upload component, so there is no "add" flow here — only the caption/info metadata of an
  // existing FileRef can change.
  entity = input.required<FileRef>()
  // The owning card's business id (_bid), needed to build the attachment endpoint URL.
  cardBid = input.required<string>()
  // Emitted after a successful save with the FULL, server-returned attachments array. The parent
  // attachments form intercepts this to re-render its table (no card reload needed), mirroring the
  // see-also form.
  attachmentSaved = output<FileRef[]>()

  // If this form is shown in a detail page with a secondary action bar (sub-bar), the page relays
  // each sub-bar click here. To use it: uncomment this input and the effect in the constructor,
  // add `effect` to the @angular/core import, and import SubBarCommand (see import region).
  // Child forms have no sub-bar, so they don't need this.
  // command = input<SubBarCommand | null>(null);

  // pwdCrossValidationMatcher = new FormValidatorsHelpers.CrossFieldErrorStateMatcher('passwordMismatch')

  constructor() {
      // @tpm-schematics:start-region("constructor-region")
      // Re-seed the form from the `entity` input whenever it changes. The parent reuses a single
      // inline form instance across edits of different rows, so an input change must reset the
      // fields; an effect handles that without re-creating the form.
      effect(() => {
        this.initForm(this.entity());
      });
      // @tpm-schematics:end-region("constructor-region")
  }

  // @tpm-schematics:start-region("init-form-region")
  initForm(bean: FileRef) {
    this.cardDetailAttachmentsFilerefForm.caption().value.set(bean.caption || "")
    this.cardDetailAttachmentsFilerefForm.info().value.set(bean.info || "")
  }
  // @tpm-schematics:end-region("init-form-region")

  // @tpm-schematics:start-region("class-body-middle-section-region")
  // @tpm-schematics:end-region("class-body-middle-section-region")

  /*
   * field methods ----------------------------------------------------------
   */
  // @tpm-schematics:start-region("form-field-caption-region")
  // @tpm-schematics:end-region("form-field-caption-region")


  // @tpm-schematics:start-region("form-field-info-region")
  // @tpm-schematics:end-region("form-field-info-region")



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
    this.cardDetailAttachmentsFilerefFormModel.set(form_definition.CardDetailAttachmentsFilerefFormFormDataInitialState)
    this.cardDetailAttachmentsFilerefForm().reset(form_definition.CardDetailAttachmentsFilerefFormFormDataInitialState)
  }

  private http= inject(HttpClient)

  doSubmit(): void {
    const semLogContext = "card-detail-attachments-fileref-form::do-submit"
    const jf = JSON.stringify(this.cardDetailAttachmentsFilerefForm().value())
    console.log(semLogContext, jf);

    // @tpm-schematics:start-region("form-section-do-submit-region")
    // Edit-only: PUT the attachment addressed by its file_set_id ({5} in putAttachment).
    const u = string_helpers.format(
            CardEndpointConfig.putAttachment,
            this.baseHrefInfo.domain, this.baseHrefInfo.site, this.baseHrefInfo.siteScope, this.baseHrefInfo.language,
            this.cardBid(), this.entity().file_set_id,
    );

    form_helpers.submitForm(
        this.http,
        "PUT",
        u,
        this.cardDetailAttachmentsFilerefForm,
        {
          onResponse: (response: form_helpers.FormResponse, f?:FieldTree<form_definition.CardDetailAttachmentsFilerefFormFormData>) : WithFieldTree<ValidationError>[] | undefined => {
            if (response.status == 200) {
              this.componentAppStatus.status = 'success';
              this.componentAppStatus.description = dictionary.GetMessageFor(200)
              // The PUT body carries the attachment edit (only caption/info are editable; the binary
              // is immutable). The response echoes the full, updated attachments array; hand it to
              // the parent so it re-renders the table without a card reload.
              const attachments = (response as AttachmentsFormResponse).attachments ?? []
              this.onResetAction()
              this.attachmentSaved.emit(attachments)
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
        this.destroyRef,
        // Send the full FileRef (the original entity with the edited caption/info merged in) as the
        // body, like putCardPicture, so the backend receives a complete object rather than only the
        // two changed fields.
        (value) => ({ ...this.entity(), ...value }),
    )
    // @tpm-schematics:end-region("form-section-do-submit-region")
  }

  /*
   * Convenience methods ----------------------------------------------------------
   */

  /*
  selectStaticLUT(ctrlName :string) : form_definition.FieldDefinitionSelectOption[] {
      for (var fdef of form_definition.CardDetailAttachmentsFilerefFormFieldOptions) {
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
