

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
import {Page,PageEndpointConfig} from "../../../../../../store/cms/page";

import * as dictionary from "./page-detail-text-content-form.dictionary";

import * as app_globals from "../../../../../../app.globals";
import * as string_helpers from "../../../../../../shared/helpers/string.helpers";
import * as form_helpers from "../../../../../../shared/helpers/form.helpers";

import * as form_definition from "./page-detail-text-content-form.model";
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
  selector: 'app-page-detail-text-content-form',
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
  templateUrl: './page-detail-text-content-form.html',
  styleUrls: ['./page-detail-text-content-form.scss'],
})
export class PageDetailTextContentForm implements OnInit, OnDestroy {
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
  maxCharacterCount = form_definition.PageDetailTextContentFormTextMaxLength;
  characterCount = computed(
    () => string_helpers.htmlToVisibleText(this.pageDetailTextContentForm.text().value()).length,
  );
  textError = computed(() =>
    this.pageDetailTextContentForm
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

  protected readonly pageDetailTextContentFormModel =
    signal<form_definition.PageDetailTextContentFormFormData>(
      form_definition.PageDetailTextContentFormFormDataInitialState,
    );
  protected readonly pageDetailTextContentForm = form(
    this.pageDetailTextContentFormModel,
    form_definition.PageDetailTextContentFormFormSchema,
  );
  entity = input.required<Page>();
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
  initForm(bean: Page) {
    this.pageDetailTextContentForm.title().value.set(bean.content[0].title || '');
    this.pageDetailTextContentForm.sub_title().value.set(bean.content[0].sub_title || '');
    this.pageDetailTextContentForm.excerpt().value.set(bean.content[0].excerpt || '');
    this.pageDetailTextContentForm.text().value.set(bean.content[0].text || '');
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
    this.pageDetailTextContentFormModel.set(
      form_definition.PageDetailTextContentFormFormDataInitialState,
    );
    this.pageDetailTextContentForm().reset(
      form_definition.PageDetailTextContentFormFormDataInitialState,
    );
  }

  private http = inject(HttpClient);

  doSubmit(): void {
    const semLogContext = 'page-detail-text-content-form::do-submit';
    const jf = JSON.stringify(this.pageDetailTextContentForm().value());
    console.log(semLogContext, jf);

    // @tpm-schematics:start-region("form-section-do-submit-region")

    const u = string_helpers.format(
      PageEndpointConfig.putPageTextContent,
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
      this.pageDetailTextContentForm,
      {
        onResponse: (
          response: form_helpers.FormResponse,
          f?: FieldTree<form_definition.PageDetailTextContentFormFormData>,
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
      for (var fdef of form_definition.PageDetailTextContentFormFieldOptions) {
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
