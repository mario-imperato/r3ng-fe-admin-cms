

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

export interface CardDetailSeeAlsoHrefFormFormData {
    caption: string
    mode: string
    url: string
    page_bid: string
}

export const CardDetailSeeAlsoHrefFormFormDataInitialState: CardDetailSeeAlsoHrefFormFormData = {
    caption: "",
    mode: "",
    url: "",
    page_bid: "",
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
export const CardDetailSeeAlsoHrefFormFormSchema = schema<CardDetailSeeAlsoHrefFormFormData>((schemaPath) => {
// @tpm-schematics:start-region("model-schema-section-caption-region")

required(schemaPath.caption, { message: "il caption e' obbligatorio" })
maxLength(schemaPath.caption, 80, { message: "la lunghezza del caption supera i limiti consentiti" })
// @tpm-schematics:end-region("model-schema-section-caption-region")

// @tpm-schematics:start-region("model-schema-section-mode-region")

required(schemaPath.mode, { message: "il mode e' obbligatorio" })
// @tpm-schematics:end-region("model-schema-section-mode-region")

// @tpm-schematics:start-region("model-schema-section-url-region")

required(schemaPath.url, { message: "il url e' obbligatorio" })
maxLength(schemaPath.url, 256, { message: "la lunghezza del url supera i limiti consentiti" })
// For external links the url must be absolute (http:// or https://). `pattern` takes a LogicFn
// that returns the RegExp only when mode is 'external' (undefined otherwise disables the rule),
// so internal links — which address a page via page_bid — are exempt. `pattern`, like the other
// built-in validators, ignores the empty value, leaving the empty case to `required` above.
pattern(
  schemaPath.url,
  ({ valueOf }) => (valueOf(schemaPath.mode) === 'external' ? /^https?:\/\//i : undefined),
  { message: "l'url deve iniziare con http:// o https://" },
);
// @tpm-schematics:end-region("model-schema-section-url-region")

// @tpm-schematics:start-region("model-schema-section-page-bid-region")

// @tpm-schematics:end-region("model-schema-section-page-bid-region")

});

export interface CardDetailSeeAlsoHrefFormFieldDefinitionOptions {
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

export const CardDetailSeeAlsoHrefFormFieldOptions : CardDetailSeeAlsoHrefFormFieldDefinitionOptions[] = [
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
  field: 'mode',
  placeHolder : '',
  cssClass: '<%=o.cssClass%>',
  hidden: false,
  required: true,
  readOnly: false,
  disabled: false,
  selectOptions: [
         { value: "external", text: "Esterno"},
         { value: "internal", text: "Interno"},
  ],
  x_former: undefined,
  x_former_args: []
},
{
  field: 'url',
  placeHolder : 'URL',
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
  field: 'page_bid',
  placeHolder : 'Page. id',
  cssClass: '<%=o.cssClass%>',
  hidden: false,
  required: false,
  readOnly: false,
  disabled: false,
  selectOptions: [
         { value: "page-1", text: "Pagina 1"},
         { value: "page-2", text: "Pagina 2"},
  ],
  x_former: undefined,
  x_former_args: []
},
]

export function mapFieldErrors2FieldTree(response: form_helpers.FormResponse, f?: FieldTree<CardDetailSeeAlsoHrefFormFormData>): WithFieldTree<ValidationError>[] {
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

      if (error.field == "mode") {
        errors.push({
          fieldTree: f.mode,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "url") {
        errors.push({
          fieldTree: f.url,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "page_bid") {
        errors.push({
          fieldTree: f.page_bid,
          kind: 'server',
          message: error.message,
        })
      }

    }
  }

  return errors
}
