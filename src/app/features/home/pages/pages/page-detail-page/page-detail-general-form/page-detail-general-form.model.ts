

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

export interface PageDetailGeneralFormFormData {
    sys_info_status: boolean
    _bid: string
    sys_title: string
    link_mode: string
    link_route: string
    link_url: string
    filter_group: string
}

export const PageDetailGeneralFormFormDataInitialState: PageDetailGeneralFormFormData = {
    sys_info_status: false,
    _bid: "",
    sys_title: "",
    link_mode: "",
    link_route: "",
    link_url: "",
    filter_group: "",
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
export const PageDetailGeneralFormFormSchema = schema<PageDetailGeneralFormFormData>((schemaPath) => {
// @tpm-schematics:start-region("model-schema-section-status-flags-region")

// @tpm-schematics:end-region("model-schema-section-status-flags-region")

// @tpm-schematics:start-region("model-schema-section--bid-region")
 readonly(schemaPath._bid);
maxLength(schemaPath._bid, 15, { message: "la lunghezza del _bid supera i limiti consentiti" })
pattern(schemaPath._bid, /[A-Za-z0-9_]{1,15}/i, { message: "L'identificativo ammette solo caratteri numerici, alfabetici e l'underscore" })
// @tpm-schematics:end-region("model-schema-section--bid-region")

// @tpm-schematics:start-region("model-schema-section-sys-title-region")

required(schemaPath.sys_title, { message: "il sys_title e' obbligatorio" })
maxLength(schemaPath.sys_title, 40, { message: "la lunghezza del sys_title supera i limiti consentiti" })
// @tpm-schematics:end-region("model-schema-section-sys-title-region")

// @tpm-schematics:start-region("model-schema-section-link-mode-region")

required(schemaPath.link_mode, { message: "il link_mode e' obbligatorio" })
// @tpm-schematics:end-region("model-schema-section-link-mode-region")

// @tpm-schematics:start-region("model-schema-section-link-route-region")

// Relevant only to the "internal" link mode: enabled and required for it,
// disabled for every other mode (external / unset). This form has no "none" mode.
disabled(schemaPath.link_route, {
  when: ({ valueOf }) => valueOf(schemaPath.link_mode) !== 'internal',
})
required(schemaPath.link_route, {
  message: "il link interno e' obbligatorio",
  when: ({ valueOf }) => valueOf(schemaPath.link_mode) === 'internal',
})
// @tpm-schematics:end-region("model-schema-section-link-route-region")

// @tpm-schematics:start-region("model-schema-section-link-url-region")

// Relevant only to the "external" link mode: enabled and required for it,
// disabled for every other mode (internal / unset). This form has no "none" mode.
disabled(schemaPath.link_url, {
  when: ({ valueOf }) => valueOf(schemaPath.link_mode) !== 'external',
})
required(schemaPath.link_url, {
  message: "il link_url e' obbligatorio",
  when: ({ valueOf }) => valueOf(schemaPath.link_mode) === 'external',
})
maxLength(schemaPath.link_url, 80, { message: "la lunghezza del link_url supera i limiti consentiti" })
// @tpm-schematics:end-region("model-schema-section-link-url-region")

// @tpm-schematics:start-region("model-schema-section-filter-group-region")

// Relevant only to the "internal" link mode: enabled for it, disabled for every
// other mode (external / unset). Optional — no required rule.
disabled(schemaPath.filter_group, {
  when: ({ valueOf }) => valueOf(schemaPath.link_mode) !== 'internal',
})
// @tpm-schematics:end-region("model-schema-section-filter-group-region")

});

export interface PageDetailGeneralFormFieldDefinitionOptions {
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

export const PageDetailGeneralFormFieldOptions : PageDetailGeneralFormFieldDefinitionOptions[] = [
{
  field: 'statusFlags',
  placeHolder : '',
  cssClass: '<%=o.cssClass%>',
  hidden: false,
  required: false,
  readOnly: false,
  disabled: false,
  selectOptions: [
         { value: "sys_info_status", text: "Abilitata"},
  ],
  x_former: undefined,
  x_former_args: []
},
{
  field: '_bid',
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
{
  field: 'sys_title',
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
  field: 'link_mode',
  placeHolder : '',
  cssClass: '<%=o.cssClass%>',
  hidden: false,
  required: true,
  readOnly: false,
  disabled: false,
  selectOptions: [
         { value: "internal", text: "Interno"},
         { value: "external", text: "Esterno"},
  ],
  x_former: undefined,
  x_former_args: []
},
{
  field: 'link_route',
  placeHolder : 'link interno',
  cssClass: '<%=o.cssClass%>',
  hidden: false,
  required: false,
  readOnly: false,
  disabled: false,
  selectOptions: [
    { value: "/articles", text: "Lista Articoli"},
  ],
  x_former: undefined,
  x_former_args: []
},
{
  field: 'link_url',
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
  field: 'filter_group',
  placeHolder : 'Gruppo filtro',
  cssClass: 'col2-span1',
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

export function mapFieldErrors2FieldTree(response: form_helpers.FormResponse, f?: FieldTree<PageDetailGeneralFormFormData>): WithFieldTree<ValidationError>[] {
  const errors: WithFieldTree<ValidationError>[] = [];

  if (!f) {
    return errors
  }

  if (response.fieldErrors) {
    for(const error of response.fieldErrors) {

      if (error.field == "sys_info_status") {
        errors.push({
          fieldTree: f.sys_info_status,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "_bid") {
        errors.push({
          fieldTree: f._bid,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "sys_title") {
        errors.push({
          fieldTree: f.sys_title,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "link_mode") {
        errors.push({
          fieldTree: f.link_mode,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "link_route") {
        errors.push({
          fieldTree: f.link_route,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "link_url") {
        errors.push({
          fieldTree: f.link_url,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "filter_group") {
        errors.push({
          fieldTree: f.filter_group,
          kind: 'server',
          message: error.message,
        })
      }

    }
  }

  return errors
}
