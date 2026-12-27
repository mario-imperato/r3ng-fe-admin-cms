

import {
  Component,
  computed,
  DestroyRef,
  EventEmitter,
  inject,
  Input,
  input,
  OnDestroy,
  OnInit,
  Output,
  resource,
  signal,
} from '@angular/core';
import {CommonModule,Location} from '@angular/common';

import {MatButton} from "@angular/material/button";

import {HttpClient, HttpErrorResponse} from "@angular/common/http";
import {ApiMessageComponent} from "../../../../../../shared/components/api-message/api-message.component";
import {Card,CardEndpointConfig} from "../../../../../../store/cms/card";

import * as dictionary from "./card-detail-text-content-form.dictionary";

import * as app_globals from "../../../../../../app.globals";
import * as string_helpers from "../../../../../../shared/helpers/string.helpers";
import * as form_helpers from "../../../../../../shared/helpers/form.helpers";

import * as form_definition from "./card-detail-text-content-form.model";
import {FieldTree, FormField, FieldState, form, WithFieldTree, ValidationError} from "@angular/forms/signals";

// @tpm-schematics:start-region("import-section-region")
/* TODO: organize imports. Extra imports go here.
import {CacheKVPService} from "../../../../../../store/system/key-value-cache";
import * as key_value_store from "../../../../../../store/system/key-value";
*/
import {MatError, MatFormField, MatHint, MatInput, MatLabel} from "@angular/material/input";
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from "@angular/material/datepicker";
import {MatRadioButton, MatRadioGroup} from "@angular/material/radio";
import { CdkTextareaAutosize } from '@angular/cdk/text-field';
import { Editor, NgxEditorComponent, NgxEditorMenuComponent, Toolbar } from 'ngx-editor';
import { FormsModule } from '@angular/forms';
import { ResizeHandleDirective } from '../../../../../../shared/directives/resize-handle.directive';
// @tpm-schematics:end-region("import-section-region")

@Component({
  selector: 'app-card-detail-text-content-form',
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

    CdkTextareaAutosize,
    NgxEditorMenuComponent,
    NgxEditorComponent,
    FormsModule,
    ResizeHandleDirective,
    MatHint,
    // @tpm-schematics:end-region("component-import-section-region")
  ],
  templateUrl: './card-detail-text-content-form.component.html',
  styleUrls: ['./card-detail-text-content-form.component.scss'],
})
export class CardDetailTextContentFormComponent implements OnInit, OnDestroy {
  public componentAppStatus: {
    status: 'success' | 'error' | 'none' | 'warn';
    description: string;
  } = { status: 'none', description: '' };

  // @tpm-schematics:start-region("class-body-head-section-region")
  editor!: Editor;
  editorContent: string = '';

  // Toolbar shown by <ngx-editor-menu>. Without this, ngx-editor falls back to
  // its minimal preset (no lists). Each inner array is a button group; see the
  // available item keys in ngx-editor's docs.
  protected readonly toolbar: Toolbar = [
    ['bold', 'italic', 'underline', 'strike'],
    ['code', 'blockquote'],
    ['ordered_list', 'bullet_list'],
    [{ heading: ['paragraph', 'h1', 'h2', 'h3', 'h4'] }],
    ['link', 'image'],
    ['text_color', 'background_color'],
    ['align_left', 'align_center', 'align_right', 'align_justify'],
    ['horizontal_rule', 'format_clear'],
  ];
  maxCharacterCount = form_definition.CardDetailTextContentFormTextMaxLength;
  characterCount = computed(
    () => string_helpers.htmlToVisibleText(this.cardDetailTextContentForm.text().value()).length,
  );
  textError = computed(() =>
    this.cardDetailTextContentForm
      .text()
      .errors()
      .map((e) => e.message)
      .filter((m): m is string => !!m)
      .join(', '),
  );
  updateFormOnEditorChange() {}
  // @tpm-schematics:end-region("class-body-head-section-region")

  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  #location = inject(Location);
  // kvCache = inject(CacheKVPService)
  private destroyRef = inject(DestroyRef);

  protected readonly cardDetailTextContentFormModel =
    signal<form_definition.CardDetailTextContentFormFormData>(
      form_definition.CardDetailTextContentFormFormDataInitialState,
    );
  protected readonly cardDetailTextContentForm = form(
    this.cardDetailTextContentFormModel,
    form_definition.CardDetailTextContentFormFormSchema,
  );
  entity = input.required<Card>();
  @Output() entityModified = new EventEmitter<boolean>();

  // pwdCrossValidationMatcher = new FormValidatorsHelpers.CrossFieldErrorStateMatcher('passwordMismatch')

  constructor() {}

  ngOnInit(): void {
    // @tpm-schematics:start-region("ng-on-init-section-region")
    const formBean = this.entity();
    this.editor = new Editor();
    this.initForm(formBean);

    // @tpm-schematics:end-region("ng-on-init-section-region")
  }

  ngOnDestroy(): void {
    this.editor.destroy();
  }

  // @tpm-schematics:start-region("init-form-region")
  initForm(bean: Card) {
    this.cardDetailTextContentForm.title().value.set(bean.content[0].title || '');
    this.cardDetailTextContentForm.sub_title().value.set(bean.content[0].sub_title || '');
    this.cardDetailTextContentForm.excerpt().value.set(bean.content[0].excerpt || '');
    this.cardDetailTextContentForm.text().value.set(bean.content[0].text || '');
  }
  // @tpm-schematics:end-region("init-form-region")

  // @tpm-schematics:start-region("class-body-middle-section-region")
  // @tpm-schematics:end-region("class-body-middle-section-region")

  /*
   * field methods ----------------------------------------------------------
   */
  // @tpm-schematics:start-region("form-field-title-region")
  // @tpm-schematics:end-region("form-field-title-region")

  // @tpm-schematics:start-region("form-field-sub-title-region")
  // @tpm-schematics:end-region("form-field-sub-title-region")

  // @tpm-schematics:start-region("form-field-excerpt-region")
  // @tpm-schematics:end-region("form-field-excerpt-region")

  // @tpm-schematics:start-region("form-field-text-region")
  // @tpm-schematics:end-region("form-field-text-region")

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
    this.cardDetailTextContentFormModel.set(
      form_definition.CardDetailTextContentFormFormDataInitialState,
    );
    this.cardDetailTextContentForm().reset(
      form_definition.CardDetailTextContentFormFormDataInitialState,
    );
  }

  private http = inject(HttpClient);

  doSubmit(): void {
    const semLogContext = 'card-detail-text-content-form::do-submit';
    const jf = JSON.stringify(this.cardDetailTextContentForm().value());
    console.log(semLogContext, jf);

    // @tpm-schematics:start-region("form-section-do-submit-region")

    const u = string_helpers.format(
      CardEndpointConfig.putCardTextContent,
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
      this.cardDetailTextContentForm,
      {
        onResponse: (
          response: form_helpers.FormResponse,
          f?: FieldTree<form_definition.CardDetailTextContentFormFormData>,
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

  /*
  selectStaticLUT(ctrlName :string) : form_definition.FieldDefinitionSelectOption[] {
      for (var fdef of form_definition.CardDetailTextContentFormFieldOptions) {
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
