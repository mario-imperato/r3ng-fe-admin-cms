

import {
  apply,
  readonly,
  required,
  schema,
  maxLength,
  minLength,
  pattern,
  validate,
  FieldTree,
  WithFieldTree, ValidationError,
  disabled
} from "@angular/forms/signals";

// @tpm-schematics:start-region("import-region")
// @tpm-schematics:end-region("import-region")

import * as form_helpers from "../../../../../../shared/helpers/form.helpers";

// Max number of visible (markup-stripped) characters allowed in the rich-text `text` field.
// Shared so the editor's character counter and the form validator stay in sync.
export const CardDetailTextContentFormTextMaxLength = 1000;

export interface FieldDefinitionSelectOption {
  value: string;
  text: string;
}

export interface CardDetailTextContentFormFormData {
    title: string
    sub_title: string
    excerpt: string
    text: string
}

export const CardDetailTextContentFormFormDataInitialState: CardDetailTextContentFormFormData = {
    title: "",
    sub_title: "",
    excerpt: "",
    text: "",
}

/*  Custom Validator example [see also](https://angular.dev/guide/forms/signals/validation#custom-validation-rules)
 *  validate(schemaPath.--field-name--, ({value}) => {
 *       if (!value().startsWith('https://')) {
 *           return {
 *               kind: 'https',
 *               message: 'URL must start with https://'
 *           }
 *       }
 *       return null
 *  })
 */
export const CardDetailTextContentFormFormSchema = schema<CardDetailTextContentFormFormData>((schemaPath) => {
// @tpm-schematics:start-region("model-schema-section-title-region")

maxLength(schemaPath.title, 60, { message: "la lunghezza del title supera i limiti consentiti" })
required(schemaPath.title, { message: "il titolo e' obbligatorio" });
// @tpm-schematics:end-region("model-schema-section-title-region")

// @tpm-schematics:start-region("model-schema-section-sub-title-region")

maxLength(schemaPath.sub_title, 60, { message: "la lunghezza del sub_title supera i limiti consentiti" })
// @tpm-schematics:end-region("model-schema-section-sub-title-region")

// @tpm-schematics:start-region("model-schema-section-excerpt-region")
maxLength(schemaPath.excerpt, 400, { message: "la lunghezza del excerpt supera i limiti consentiti" })
required(schemaPath.excerpt, { message: "l'estratto e' obbligatorio" });
// @tpm-schematics:end-region("model-schema-section-excerpt-region")

// @tpm-schematics:start-region("model-schema-section-text-region")
form_helpers.maxVisibleTextLength(
    schemaPath.text,
    CardDetailTextContentFormTextMaxLength,
    `Il contenuto non può superare i ${CardDetailTextContentFormTextMaxLength} caratteri`,
)
// @tpm-schematics:end-region("model-schema-section-text-region")

});

export interface CardDetailTextContentFormFieldDefinitionOptions {
  field: string
  placeHolder: string
  cssClass: string
  hidden: boolean
  required: boolean
  readOnly: boolean
  disabled: boolean
  selectOptions: FieldDefinitionSelectOption[]
  x_former : form_helpers.XFormFunction | undefined
  x_former_args: string[]
}

export const CardDetailTextContentFormFieldOptions : CardDetailTextContentFormFieldDefinitionOptions[] = [
{
  field: 'title',
  placeHolder : 'Titolo',
  cssClass: '<%=o.cssClass%>',
  hidden: false,
  required: false,
  readOnly: false,
  disabled: false,
  selectOptions: [
  ],
  x_former: undefined,
  x_former_args: []
},
{
  field: 'sub_title',
  placeHolder : 'Sotto Titolo',
  cssClass: '<%=o.cssClass%>',
  hidden: false,
  required: false,
  readOnly: false,
  disabled: false,
  selectOptions: [
  ],
  x_former: undefined,
  x_former_args: []
},
{
  field: 'excerpt',
  placeHolder : 'Estratto',
  cssClass: '<%=o.cssClass%>',
  hidden: false,
  required: false,
  readOnly: false,
  disabled: false,
  selectOptions: [
  ],
  x_former: undefined,
  x_former_args: []
},
{
  field: 'text',
  placeHolder : 'Rich text',
  cssClass: '<%=o.cssClass%>',
  hidden: false,
  required: false,
  readOnly: false,
  disabled: false,
  selectOptions: [
  ],
  x_former: undefined,
  x_former_args: []
},
]

export function mapFieldErrors2FieldTree(response: form_helpers.FormResponse, f?: FieldTree<CardDetailTextContentFormFormData>): WithFieldTree<ValidationError>[] {
  const errors: WithFieldTree<ValidationError>[] = [];

  if (!f) {
    return errors
  }

  if (response.fieldErrors) {
    for(const error of response.fieldErrors) {

      if (error.field == "title") {
        errors.push({
          fieldTree: f.title,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "sub_title") {
        errors.push({
          fieldTree: f.sub_title,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "excerpt") {
        errors.push({
          fieldTree: f.excerpt,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "text") {
        errors.push({
          fieldTree: f.text,
          kind: 'server',
          message: error.message,
        })
      }

    }
  }

  return errors
}
