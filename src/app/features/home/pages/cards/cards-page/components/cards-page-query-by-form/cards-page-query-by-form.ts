

import {
  Component,
  computed,
  DestroyRef,
  EventEmitter,
  inject,
  Input,
  input,
  OnInit,
  Output,
  resource,
  signal,
  effect,
  model,
} from '@angular/core';
import {CommonModule,Location} from '@angular/common';

import {MatButton} from "@angular/material/button";

import {HttpClient, HttpErrorResponse} from "@angular/common/http";
import {ApiMessageComponent} from "../../../../../../../shared/components/api-message/api-message.component";

import * as dictionary from "./cards-page-query-by-form.dictionary";

import * as app_globals from "../../../../../../../app.globals";
import * as string_helpers from "../../../../../../../shared/helpers/string.helpers";
import * as form_helpers from "../../../../../../../shared/helpers/form.helpers";

import * as form_definition from "./cards-page-query-by-form.model";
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
import {MatSlideToggle} from "@angular/material/slide-toggle";
import { CardDSQueryFilter } from '../../../../../../../store/cms/card';
// @tpm-schematics:end-region("import-section-region")

@Component({
  selector: 'app-cards-page-query-by-form',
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
    MatDatepickerInput,
    MatDatepickerToggle,
    MatDatepicker,
    MatRadioGroup,
    MatRadioButton,
    MatSlideToggle,
    // @tpm-schematics:end-region("component-import-section-region")
  ],
  templateUrl: './cards-page-query-by-form.html',
  styleUrls: ['./cards-page-query-by-form.scss'],
})
export class CardsPageQueryByForm implements OnInit {
  // @tpm-schematics:start-region("class-body-head-section-region")
  // @tpm-schematics:end-region("class-body-head-section-region")

  public componentAppStatus: {
    status: 'success' | 'error' | 'none' | 'warn';
    description: string;
  } = { status: 'none', description: '' };
  queryFilter = model<CardDSQueryFilter>();
  @Output() queryFormSelected = new EventEmitter<CardDSQueryFilter>();

  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  #location = inject(Location);
  // kvCache = inject(CacheKVPService)
  private destroyRef = inject(DestroyRef);

  protected readonly cardsPageQueryByFormModel =
    signal<form_definition.CardsPageQueryByFormFormData>(
      form_definition.CardsPageQueryByFormFormDataInitialState,
    );
  protected readonly cardsPageQueryByForm = form(
    this.cardsPageQueryByFormModel,
    form_definition.CardsPageQueryByFormFormSchema,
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
  // @tpm-schematics:start-region("form-field-profile-region")
  onProfileSelectionChange(evt: any) {
    console.log('on change', JSON.stringify(evt.value));
    this.queryFormSelected.emit({
      ssearch: '',
      profile: this.cardsPageQueryByForm().value().profile,
      with_link_card: this.cardsPageQueryByForm().value().with_link_card,
    });
  }
  // @tpm-schematics:end-region("form-field-profile-region")

  // @tpm-schematics:start-region("form-field-with-link-card-region")
  // @tpm-schematics:end-region("form-field-with-link-card-region")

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
    this.cardsPageQueryByFormModel.set(form_definition.CardsPageQueryByFormFormDataInitialState);
    this.cardsPageQueryByForm().reset(form_definition.CardsPageQueryByFormFormDataInitialState);
  }

  private http = inject(HttpClient);

  doSubmit(): void {
    const semLogContext = 'cards-page-query-by-form::do-submit';
    const jf = JSON.stringify(this.cardsPageQueryByForm().value());
    console.log(semLogContext, jf);

    // @tpm-schematics:start-region("form-section-do-submit-region")
    // @tpm-schematics:end-region("form-section-do-submit-region")
  }

  /*
   * Convenience methods ----------------------------------------------------------
   */

  /*
  selectStaticLUT(ctrlName :string) : form_definition.FieldDefinitionSelectOption[] {
      for (var fdef of form_definition.CardsPageQueryByFormFieldOptions) {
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
