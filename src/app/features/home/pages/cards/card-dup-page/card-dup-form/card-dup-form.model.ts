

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


export interface FieldDefinitionSelectOption {
  value: string;
  text: string;
}

export interface CardDupFormFormData {
    dup_bid: string
}

export const CardDupFormFormDataInitialState: CardDupFormFormData = {
    dup_bid: "",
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
export const CardDupFormFormSchema = schema<CardDupFormFormData>((schemaPath) => {
// @tpm-schematics:start-region("model-schema-section-dup-bid-region")
maxLength(schemaPath.dup_bid, 15, { message: "la lunghezza del dup_bid supera i limiti consentiti" })
pattern(schemaPath.dup_bid, /[A-Za-z0-9_]{1,15}/i, { message: "L'identificativo ammette solo caratteri numerici, alfabetici e l'underscore" })
// @tpm-schematics:end-region("model-schema-section-dup-bid-region")

});

export interface CardDupFormFieldDefinitionOptions {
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

export const CardDupFormFieldOptions : CardDupFormFieldDefinitionOptions[] = [
{
  field: 'dup_bid',
  placeHolder : 'Id.',
  cssClass: '<%=o.cssClass%>',
  hidden: false,
  required: false,
  readOnly: true,
  disabled: false,
  selectOptions: [
  ],
  x_former: undefined,
  x_former_args: []
},
]

export function mapFieldErrors2FieldTree(response: form_helpers.FormResponse, f?: FieldTree<CardDupFormFormData>): WithFieldTree<ValidationError>[] {
  const errors: WithFieldTree<ValidationError>[] = [];

  if (!f) {
    return errors
  }

  if (response.fieldErrors) {
    for(const error of response.fieldErrors) {

      if (error.field == "dup_bid") {
        errors.push({
          fieldTree: f.dup_bid,
          kind: 'server',
          message: error.message,
        })
      }

    }
  }

  return errors
}
