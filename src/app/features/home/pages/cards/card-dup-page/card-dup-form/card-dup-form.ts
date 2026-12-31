

import {Component, computed, DestroyRef, EventEmitter, inject, Input, input, OnInit, Output, signal, effect} from '@angular/core';
import {CommonModule,Location} from '@angular/common';
import {HttpClient, HttpErrorResponse, httpResource} from "@angular/common/http";

import {MatButton} from "@angular/material/button";
import {ApiMessageComponent} from "../../../../../../shared/components/api-message/api-message.component";
import {Card,CardEndpointConfig} from "../../../../../../store/cms/card";

import * as dictionary from "./card-dup-form.dictionary";

import * as app_globals from "../../../../../../app.globals";
import * as string_helpers from "../../../../../../shared/helpers/string.helpers";
import * as form_helpers from "../../../../../../shared/helpers/form.helpers";

import * as form_definition from "./card-dup-form.model";
// import { SubBarCommand } from "../../../../../../shared/components/page-bars/page-bar-action";
import {FieldTree, FormField, FieldState, form, WithFieldTree, ValidationError} from "@angular/forms/signals";
import {CardView} from "../../card-view/card-view";

// @tpm-schematics:start-region("import-section-region")
/* TODO: organize imports. Extra imports go here.
import {CacheKVPService} from "../../../../../../store/system/key-value-cache";
import * as key_value_store from "../../../../../../store/system/key-value";
*/
import {MatDialog} from "@angular/material/dialog";
import {ConfirmDialog, ConfirmDialogData} from "../../../../../../shared/components/confirm-dialog/confirm-dialog";
import {MatError, MatFormField, MatInput, MatLabel} from "@angular/material/input";
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from "@angular/material/datepicker";
import {MatRadioButton, MatRadioGroup} from "@angular/material/radio";
import {MatSlideToggle} from "@angular/material/slide-toggle";
// @tpm-schematics:end-region("import-section-region")

@Component({
  selector: 'app-card-dup-form',
  standalone: true,
  imports: [
       CommonModule, ApiMessageComponent, MatButton,

       // @tpm-schematics:start-region("component-import-section-region")
       // TODO: Uncomment and add
       FormField, MatFormField, MatLabel, MatError, MatInput,
       CardView,
       // @tpm-schematics:end-region("component-import-section-region")


  ],
  templateUrl: './card-dup-form.html',
  styleUrls: ['./card-dup-form.scss'],
})
export class CardDupForm implements OnInit {

  // @tpm-schematics:start-region("class-body-head-section-region")
  // Source site of the card being duplicated, relayed from the page (originally the ?srcSite= query
  // param). It is not a visible field — it is submitted as a hidden value in doSubmit (see toPayload).
  readonly srcSite = input.required<string>();
  // Confirmation dialog shown before the duplicate POST (see doSubmit).
  readonly #dialog = inject(MatDialog);
  // @tpm-schematics:end-region("class-body-head-section-region")

  public componentAppStatus : {status: 'success' | 'error' | 'none' | 'warn', description: string} = { status: 'none', description: '' };

  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage)
  #location= inject(Location)
  // kvCache = inject(CacheKVPService)
  private destroyRef = inject(DestroyRef);

  protected readonly cardDupFormModel = signal<form_definition.CardDupFormFormData>(form_definition.CardDupFormFormDataInitialState);
  protected readonly cardDupForm = form(this.cardDupFormModel, form_definition.CardDupFormFormSchema);
  entity = input.required<Card>()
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
    const formBean = this.entity()
    this.initForm(formBean)
    // @tpm-schematics:end-region("ng-on-init-section-region")
  }
  // @tpm-schematics:start-region("init-form-region")
  initForm(bean: Card) {
    // A _bid must be unique within a site. When the source is the SAME site (srcSite === the current
    // site), reusing the source id would collide, so start the field empty and make the user pick a
    // new one. Cross-site, the id is free to reuse, so pre-fill it from the source card.
    const sameSite = this.srcSite() === this.baseHrefInfo.site
    this.cardDupForm.dup_bid().value.set(sameSite ? "" : (bean._bid || ""))
  }
  // @tpm-schematics:end-region("init-form-region")

  // @tpm-schematics:start-region("class-body-middle-section-region")
  // @tpm-schematics:end-region("class-body-middle-section-region")

  /*
   * field methods ----------------------------------------------------------
   */
  // @tpm-schematics:start-region("form-field--bid-region")
  // @tpm-schematics:end-region("form-field--bid-region")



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
    this.cardDupFormModel.set(form_definition.CardDupFormFormDataInitialState)
    this.cardDupForm().reset(form_definition.CardDupFormFormDataInitialState)
  }

  private http= inject(HttpClient)

  doSubmit(): void {
    const semLogContext = "card-dup-form::do-submit"
    const jf = JSON.stringify(this.cardDupForm().value())
    console.log(semLogContext, jf);

    // @tpm-schematics:start-region("form-section-do-submit-region")

    // Confirm before duplicating (this creates a new card): only POST when the user accepts.
    const confirmRef = this.#dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
      data: {
        title: 'Duplica card',
        message: `Creare una nuova card duplicando "${this.entity().sys_title || this.entity()._bid}"?`,
        confirmText: 'Duplica',
        cancelText: 'Annulla',
        tone: 'primary',
      },
    });

    confirmRef.afterClosed().subscribe((confirmed) => {
      if (!confirmed) {
        return;
      }

      const u = string_helpers.format(
        CardEndpointConfig.postDuplicate,
        this.baseHrefInfo.domain, this.baseHrefInfo.site, this.baseHrefInfo.siteScope, this.baseHrefInfo.language, this.entity()._bid
      );

      form_helpers.submitForm(
        this.http,
        "POST",
        u,
        this.cardDupForm,
        {
          onResponse: (response: form_helpers.FormResponse, f?:FieldTree<form_definition.CardDupFormFormData>) : WithFieldTree<ValidationError>[] | undefined => {
            if (response.status == 200) {
              this.componentAppStatus.status = 'success';
              this.componentAppStatus.description = dictionary.GetMessageFor(200)
              // Duplication done: tell the page, which owns the post-duplicate navigation
              // (back to the list, preserving its query params — see CardDupPage.entityModified).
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
        this.destroyRef,
        // Hidden field: submit src_site (the source site) alongside the form value. It is not a
        // rendered control; toPayload merges it into the request body. Value is the srcSite input.
        (value) => ({ ...value, src_site: this.srcSite() }))
    });

    // @tpm-schematics:end-region("form-section-do-submit-region")
  }

  /*
   * Convenience methods ----------------------------------------------------------
   */

  /*
  selectStaticLUT(ctrlName :string) : form_definition.FieldDefinitionSelectOption[] {
      for (var fdef of form_definition.CardDupFormFieldOptions) {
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
