import {
  disabled,
  maxLength,
  required,
  schema,
  FieldTree,
  WithFieldTree,
  ValidationError,
} from '@angular/forms/signals';

// @tpm-schematics:start-region("import-region")
import { CONTACT_TYPES, ContactType } from '../../../../../../../store/commons/contact-type.catalog';
// @tpm-schematics:end-region("import-region")

import * as form_helpers from '../../../../../../../shared/helpers/form.helpers';

// Max number of visible (markup-stripped) characters allowed in the rich-text `notes` field.
// Shared so the editor's character counter and the form validator stay in sync (see the
// text-content form's CardDetailTextContentFormTextMaxLength for the same pattern).
export const CardDetailContactFormNotesMaxLength = 512;

// The one contact type that carries free-form notes. For every other type (the URL/phone
// based ones) the notes field is hidden in the editor and disabled in the schema, so it is
// excluded from validation and from the submitted value.
export const CONTACT_TYPE_WITH_NOTES: ContactType = 'people';

export interface FieldDefinitionSelectOption {
  value: string;
  text: string;
}

// One org_info.contacts entry. `info` holds a different kind of value per `type`
// (free text for 'people', a URL for the social types, an email for 'mailto', a
// number for 'phone') but is a single plain text field here (no per-type validation).
// `notes` is rich text (HTML), used only by the 'people' type.
export interface CardDetailContactFormFormData {
  type: string;
  info: string;
  notes: string;
}

export const CardDetailContactFormFormDataInitialState: CardDetailContactFormFormData = {
  type: '',
  info: '',
  notes: '',
};

export const CardDetailContactFormFormSchema = schema<CardDetailContactFormFormData>((schemaPath) => {
  // @tpm-schematics:start-region("model-schema-section-type-region")
  required(schemaPath.type, { message: "il tipo e' obbligatorio" });
  // @tpm-schematics:end-region("model-schema-section-type-region")

  // @tpm-schematics:start-region("model-schema-section-info-region")
  required(schemaPath.info, { message: "il valore e' obbligatorio" });
  maxLength(schemaPath.info, 256, { message: 'la lunghezza del valore supera i limiti consentiti' });
  // @tpm-schematics:end-region("model-schema-section-info-region")

  // @tpm-schematics:start-region("model-schema-section-notes-region")
  // Notes belong only to the 'people' type. Disabling for the others excludes the field from
  // validation and from the submitted value (same mechanism as the POI type-specific fields).
  disabled(schemaPath.notes, {
    when: ({ valueOf }) => valueOf(schemaPath.type) !== CONTACT_TYPE_WITH_NOTES,
  });
  // Rich-text (HTML) length limit measured on the visible, markup-stripped text.
  form_helpers.maxVisibleTextLength(
    schemaPath.notes,
    CardDetailContactFormNotesMaxLength,
    `Le note non possono superare i ${CardDetailContactFormNotesMaxLength} caratteri`,
  );
  // @tpm-schematics:end-region("model-schema-section-notes-region")
});

export interface CardDetailContactFormFieldDefinitionOptions {
  field: string;
  placeHolder: string;
  cssClass: string;
  hidden: boolean;
  required: boolean;
  readOnly: boolean;
  disabled: boolean;
  selectOptions: FieldDefinitionSelectOption[];
  x_former: form_helpers.XFormFunction | undefined;
  x_former_args: string[];
}

// The editor's `type` select options, derived from the shared contact-type catalog
// (store/commons/contact-type.catalog.ts), which is the single source of truth for the allowed
// values, their labels, and their icons. The parent table's type label/icon read the catalog
// directly (see CardDetailContactsForm).
export const ContactTypeOptions: FieldDefinitionSelectOption[] = CONTACT_TYPES.map(
  ({ value, text }) => ({ value, text }),
);

export const CardDetailContactFormFieldOptions: CardDetailContactFormFieldDefinitionOptions[] = [
  {
    field: 'type',
    placeHolder: 'Tipo',
    cssClass: '<%=o.cssClass%>',
    hidden: false,
    required: true,
    readOnly: false,
    disabled: false,
    selectOptions: ContactTypeOptions,
    x_former: undefined,
    x_former_args: [],
  },
  {
    field: 'info',
    placeHolder: 'Valore',
    cssClass: '<%=o.cssClass%>',
    hidden: false,
    required: true,
    readOnly: false,
    disabled: false,
    selectOptions: [],
    x_former: undefined,
    x_former_args: [],
  },
  {
    field: 'notes',
    placeHolder: 'Note',
    cssClass: '<%=o.cssClass%>',
    hidden: false,
    required: false,
    readOnly: false,
    disabled: false,
    selectOptions: [],
    x_former: undefined,
    x_former_args: [],
  },
];

export function mapFieldErrors2FieldTree(
  response: form_helpers.FormResponse,
  f?: FieldTree<CardDetailContactFormFormData>,
): WithFieldTree<ValidationError>[] {
  const errors: WithFieldTree<ValidationError>[] = [];

  if (!f) {
    return errors;
  }

  if (response.fieldErrors) {
    for (const error of response.fieldErrors) {
      if (error.field == 'type') {
        errors.push({ fieldTree: f.type, kind: 'server', message: error.message });
      }

      if (error.field == 'info') {
        errors.push({ fieldTree: f.info, kind: 'server', message: error.message });
      }

      if (error.field == 'notes') {
        errors.push({ fieldTree: f.notes, kind: 'server', message: error.message });
      }
    }
  }

  return errors;
}
