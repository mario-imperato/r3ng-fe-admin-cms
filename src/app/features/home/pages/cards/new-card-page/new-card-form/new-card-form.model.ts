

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

export interface NewCardFormFormData {
    _bid: string
    profile: string
    tag: string
    sys_title: string
}

export const NewCardFormFormDataInitialState: NewCardFormFormData = {
    _bid: "",
    profile: "",
    tag: "",
    sys_title: "",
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
export const NewCardFormFormSchema = schema<NewCardFormFormData>((schemaPath) => {
// @tpm-schematics:start-region("model-schema-section--bid-region")

maxLength(schemaPath._bid, 15, { message: "la lunghezza del _bid supera i limiti consentiti" })
pattern(schemaPath._bid, /[A-Za-z0-9_]{1,15}/i, { message: "L'identificativo ammette solo caratteri numerici, alfabetici e l'underscore" })
// @tpm-schematics:end-region("model-schema-section--bid-region")

// @tpm-schematics:start-region("model-schema-section-profile-region")

required(schemaPath.profile, { message: "il profilo e' obbligatorio" })
// @tpm-schematics:end-region("model-schema-section-profile-region")

// @tpm-schematics:start-region("model-schema-section-tag-region")
 readonly(schemaPath.tag);
required(schemaPath.tag, { message: "il tag e' obbligatorio" })
// @tpm-schematics:end-region("model-schema-section-tag-region")

// @tpm-schematics:start-region("model-schema-section-sys-title-region")
  required(schemaPath.sys_title, { message: "il titolo e' obbligatorio" });
maxLength(schemaPath.sys_title, 40, { message: "la lunghezza del titolo supera i limiti consentiti" })
// @tpm-schematics:end-region("model-schema-section-sys-title-region")

});

export interface NewCardFormFieldDefinitionOptions {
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

export const NewCardFormFieldOptions: NewCardFormFieldDefinitionOptions[] = [
  {
    field: '_bid',
    placeHolder: 'Id.',
    cssClass: '<%=o.cssClass%>',
    hidden: false,
    required: false,
    readOnly: false,
    disabled: false,
    selectOptions: [],
    x_former: undefined,
    x_former_args: [],
  },
  {
    field: 'profile',
    placeHolder: 'Profilo',
    cssClass: '<%=o.cssClass%>',
    hidden: false,
    required: true,
    readOnly: false,
    disabled: false,
    selectOptions: [
      { value: 'general', text: 'Generale' },
      { value: 'carousel', text: 'Carousel' },
      { value: 'organization', text: 'Organization' },
      { value: 'video', text: 'Video' },
    ],
    x_former: undefined,
    x_former_args: [],
  },
  {
    field: 'tag',
    placeHolder: 'TAG',
    cssClass: '<%=o.cssClass%>',
    hidden: false,
    required: true,
    readOnly: true,
    disabled: false,
    selectOptions: [
      { value: 'general', text: 'Generale' },
      { value: 'carousel', text: 'Carousel' },
    ],
    x_former: undefined,
    x_former_args: [],
  },
  {
    field: 'sys_title',
    placeHolder: 'Titolo',
    cssClass: '<%=o.cssClass%>',
    hidden: false,
    required: true,
    readOnly: false,
    disabled: false,
    selectOptions: [],
    x_former: undefined,
    x_former_args: [],
  },
];

export function mapFieldErrors2FieldTree(response: form_helpers.FormResponse, f?: FieldTree<NewCardFormFormData>): WithFieldTree<ValidationError>[] {
  const errors: WithFieldTree<ValidationError>[] = [];

  if (!f) {
    return errors
  }

  if (response.fieldErrors) {
    for(const error of response.fieldErrors) {

      if (error.field == "_bid") {
        errors.push({
          fieldTree: f._bid,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "profile") {
        errors.push({
          fieldTree: f.profile,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "tag") {
        errors.push({
          fieldTree: f.tag,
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

    }
  }

  return errors
}
