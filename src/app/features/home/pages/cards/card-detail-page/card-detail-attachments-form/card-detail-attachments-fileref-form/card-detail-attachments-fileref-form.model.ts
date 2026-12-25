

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

import * as form_helpers from "../../../../../../../shared/helpers/form.helpers";


export interface FieldDefinitionSelectOption {
  value: string;
  text: string;
}

export interface CardDetailAttachmentsFilerefFormFormData {
    caption: string
    info: string
}

export const CardDetailAttachmentsFilerefFormFormDataInitialState: CardDetailAttachmentsFilerefFormFormData = {
    caption: "",
    info: "",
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
export const CardDetailAttachmentsFilerefFormFormSchema = schema<CardDetailAttachmentsFilerefFormFormData>((schemaPath) => {
// @tpm-schematics:start-region("model-schema-section-caption-region")

required(schemaPath.caption, { message: "il caption e' obbligatorio" })
maxLength(schemaPath.caption, 80, { message: "la lunghezza del caption supera i limiti consentiti" })
// @tpm-schematics:end-region("model-schema-section-caption-region")

// @tpm-schematics:start-region("model-schema-section-info-region")

maxLength(schemaPath.info, 80, { message: "la lunghezza del info supera i limiti consentiti" })
// @tpm-schematics:end-region("model-schema-section-info-region")

});

export interface CardDetailAttachmentsFilerefFormFieldDefinitionOptions {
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

export const CardDetailAttachmentsFilerefFormFieldOptions : CardDetailAttachmentsFilerefFormFieldDefinitionOptions[] = [
{
  field: 'caption',
  placeHolder : 'Titolo',
  cssClass: '<%=o.cssClass%>',
  hidden: false,
  required: true,
  readOnly: false,
  disabled: false,
  selectOptions: [
  ],
  x_former: undefined,
  x_former_args: []
},
{
  field: 'info',
  placeHolder : 'Informazioni',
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

export function mapFieldErrors2FieldTree(response: form_helpers.FormResponse, f?: FieldTree<CardDetailAttachmentsFilerefFormFormData>): WithFieldTree<ValidationError>[] {
  const errors: WithFieldTree<ValidationError>[] = [];

  if (!f) {
    return errors
  }

  if (response.fieldErrors) {
    for(const error of response.fieldErrors) {

      if (error.field == "caption") {
        errors.push({
          fieldTree: f.caption,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "info") {
        errors.push({
          fieldTree: f.info,
          kind: 'server',
          message: error.message,
        })
      }

    }
  }

  return errors
}
