import { Component, computed, DestroyRef, effect, inject, input, output, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { MatButton } from '@angular/material/button';
import { MatError, MatFormField, MatHint, MatInput, MatLabel } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import {
  FieldState,
  FieldTree,
  form,
  FormField,
  ValidationError,
  WithFieldTree,
} from '@angular/forms/signals';

import { ApiMessageComponent } from '../../../../../../../shared/components/api-message/api-message.component';
import { CardEndpointConfig, ContactsFormResponse } from '../../../../../../../store/cms/card';
import { Contact } from '../../../../../../../store/commons/contact';

import * as app_globals from '../../../../../../../app.globals';
import * as string_helpers from '../../../../../../../shared/helpers/string.helpers';
import * as form_helpers from '../../../../../../../shared/helpers/form.helpers';

import * as dictionary from './card-detail-contact-form.dictionary';
import * as form_definition from './card-detail-contact-form.model';

// @tpm-schematics:start-region("import-section-region")
import { Editor, NgxEditorComponent, NgxEditorMenuComponent, Toolbar } from 'ngx-editor';
import { FormsModule } from '@angular/forms';
import { ResizeHandleDirective } from '../../../../../../../shared/directives/resize-handle.directive';
// @tpm-schematics:end-region("import-section-region")

// Inline add/edit editor for a single org_info.contacts entry. POSTs a new contact or
// PUTs an existing one by ordinal; both echo the full contacts array, which it hands to
// the parent table. Mirrors card-detail-see-also-href-form.
@Component({
  selector: 'app-card-detail-contact-form',
  imports: [
    ApiMessageComponent,
    MatButton,
    FormField,
    MatFormField,
    MatLabel,
    MatError,
    MatInput,
    MatSelect,
    MatOption,
    // @tpm-schematics:start-region("component-import-section-region")
    NgxEditorMenuComponent,
    NgxEditorComponent,
    FormsModule,
    ResizeHandleDirective,
    MatHint,
    // @tpm-schematics:end-region("component-import-section-region")
  ],
  templateUrl: './card-detail-contact-form.html',
  styleUrl: './card-detail-contact-form.scss',
})
export class CardDetailContactForm {
  public componentAppStatus: {
    status: 'success' | 'error' | 'none' | 'warn';
    description: string;
  } = { status: 'none', description: '' };

  private readonly baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  private readonly destroyRef = inject(DestroyRef);
  private readonly http = inject(HttpClient);

  protected readonly contactFormModel = signal<form_definition.CardDetailContactFormFormData>(
    form_definition.CardDetailContactFormFormDataInitialState,
  );
  protected readonly contactForm = form(
    this.contactFormModel,
    form_definition.CardDetailContactFormFormSchema,
  );

  // Rich-text editor for `notes`, configured exactly like the text-content form. Notes belong
  // only to the 'people' type; for the URL/phone types the editor is hidden and the field is
  // disabled in the schema (so it is excluded from validation and from the submitted value).
  protected readonly editor = new Editor();

  // Toolbar shown by <ngx-editor-menu>. Mirrors the text-content form's toolbar.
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

  protected readonly maxCharacterCount = form_definition.CardDetailContactFormNotesMaxLength;

  // Whether the notes editor is shown: only for the type that carries notes ('people').
  protected readonly showNotes = computed(
    () => this.contactForm.type().value() === form_definition.CONTACT_TYPE_WITH_NOTES,
  );

  // Visible (markup-stripped) character count of the notes HTML, for the editor's counter.
  protected readonly notesCharacterCount = computed(
    () => string_helpers.htmlToVisibleText(this.contactForm.notes().value()).length,
  );

  // Validation messages for the notes field, joined for display under the editor.
  protected readonly notesError = computed(() =>
    this.contactForm
      .notes()
      .errors()
      .map((e) => e.message)
      .filter((m): m is string => !!m)
      .join(', '),
  );

  // The contact being edited, or null for a brand-new one (the "Nuovo contatto" flow).
  entity = input<Contact | null>(null);
  // 0-based ordinal of `entity` inside org_info.contacts. null for a new contact. Decides
  // POST (append) vs PUT-by-ordinal (update) in doSubmit, and is the {5} path param.
  index = input<number | null>(null);
  // The owning card's business id (_bid), needed to build the contacts endpoint URL.
  cardBid = input.required<string>();
  // Emitted after a successful save with the FULL, server-returned contacts array. The parent
  // contacts form intercepts this to re-render its table (no card reload needed).
  contactsSaved = output<Contact[]>();

  constructor() {
    // Tear down the ProseMirror editor with the component.
    this.destroyRef.onDestroy(() => this.editor.destroy());

    // Re-seed the form from the `entity` input whenever it changes: the parent reuses one inline
    // form instance for both "add" (entity = null) and "edit" (entity = a row).
    effect(() => {
      this.initForm(this.entity());
    });
  }

  private initForm(bean: Contact | null): void {
    this.contactForm.type().value.set(bean?.type || '');
    this.contactForm.info().value.set(bean?.info || '');
    this.contactForm.notes().value.set(bean?.notes || '');
  }

  onSubmitAction(evt: Event): void {
    evt.preventDefault();
    this.doSubmit();
  }

  onResetAction(): void {
    this.contactFormModel.set(form_definition.CardDetailContactFormFormDataInitialState);
    this.contactForm().reset(form_definition.CardDetailContactFormFormDataInitialState);
  }

  private doSubmit(): void {
    // Edit vs add is decided by `index`: a non-null ordinal PUTs that existing element by its
    // position; null POSTs a new element to be appended.
    const ordinal = this.index();
    const isEdit = ordinal != null;

    const u = isEdit
      ? string_helpers.format(
          CardEndpointConfig.putContact,
          this.baseHrefInfo.domain,
          this.baseHrefInfo.site,
          this.baseHrefInfo.siteScope,
          this.baseHrefInfo.language,
          this.cardBid(),
          ordinal,
        )
      : string_helpers.format(
          CardEndpointConfig.postContact,
          this.baseHrefInfo.domain,
          this.baseHrefInfo.site,
          this.baseHrefInfo.siteScope,
          this.baseHrefInfo.language,
          this.cardBid(),
        );

    form_helpers.submitForm(
      this.http,
      isEdit ? 'PUT' : 'POST',
      u,
      this.contactForm,
      {
        onResponse: (
          response: form_helpers.FormResponse,
          f?: FieldTree<form_definition.CardDetailContactFormFormData>,
        ): WithFieldTree<ValidationError>[] | undefined => {
          if (response.status == 200) {
            this.componentAppStatus.status = 'success';
            this.componentAppStatus.description = dictionary.GetMessageFor(200);
            // The body carries the full, updated contacts array; hand it to the parent.
            const contacts = (response as ContactsFormResponse).contacts ?? [];
            this.onResetAction();
            this.contactsSaved.emit(contacts);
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
  }

  protected selectStaticLUT(ctrlName: string): form_definition.FieldDefinitionSelectOption[] {
    for (const fdef of form_definition.CardDetailContactFormFieldOptions) {
      if (fdef.field == ctrlName) {
        return fdef.selectOptions || [];
      }
    }

    return [];
  }

  protected formError(fieldState: FieldState<string, string>): string[] {
    return form_helpers.formError(fieldState);
  }
}
