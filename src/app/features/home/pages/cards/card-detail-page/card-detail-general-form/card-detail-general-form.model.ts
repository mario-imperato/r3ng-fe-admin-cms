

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

export interface CardDetailGeneralFormFormData {
  _bid: string;
  profile: string;
  tag: string;
  groups: string[];
  sys_title: string;
  sys_info_status: boolean;
  with_link_card: boolean;
  ref_date: Date;
  link_mode: string;
  link_page_bid: string;
  link_url: string;
}

export const CardDetailGeneralFormFormDataInitialState: CardDetailGeneralFormFormData = {
  _bid: '',
  profile: '',
  tag: '',
  groups: [],
  sys_title: '',
  sys_info_status: false,
  with_link_card: false,
  ref_date: new Date(),
  link_mode: '',
  link_page_bid: '',
  link_url: '',
};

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
export const CardDetailGeneralFormFormSchema = schema<CardDetailGeneralFormFormData>((schemaPath) => {
// @tpm-schematics:start-region("model-schema-section--bid-region")
 readonly(schemaPath._bid);
maxLength(schemaPath._bid, 15, { message: "la lunghezza del _bid supera i limiti consentiti" })
pattern(schemaPath._bid, /[A-Za-z0-9_]{1,15}/i, { message: "L'identificativo ammette solo caratteri numerici, alfabetici e l'underscore" })
// @tpm-schematics:end-region("model-schema-section--bid-region")

// @tpm-schematics:start-region("model-schema-section-profile-region")
 readonly(schemaPath.profile);
required(schemaPath.profile, { message: "il profile e' obbligatorio" })
// @tpm-schematics:end-region("model-schema-section-profile-region")

// @tpm-schematics:start-region("model-schema-section-tag-region")
 readonly(schemaPath.tag);
required(schemaPath.tag, { message: "il tag e' obbligatorio" })
// @tpm-schematics:end-region("model-schema-section-tag-region")

// @tpm-schematics:start-region("model-schema-section-groups-region")

// @tpm-schematics:end-region("model-schema-section-groups-region")

// @tpm-schematics:start-region("model-schema-section-sys-title-region")

required(schemaPath.sys_title, { message: "il sys_title e' obbligatorio" })
maxLength(schemaPath.sys_title, 40, { message: "la lunghezza del sys_title supera i limiti consentiti" })
// @tpm-schematics:end-region("model-schema-section-sys-title-region")

// @tpm-schematics:start-region("model-schema-section-with-link-card-region")

// @tpm-schematics:end-region("model-schema-section-with-link-card-region")

// @tpm-schematics:start-region("model-schema-section-ref-date-region")

required(schemaPath.ref_date, { message: "il ref_date e' obbligatorio" })
// @tpm-schematics:end-region("model-schema-section-ref-date-region")

// @tpm-schematics:start-region("model-schema-section-link-mode-region")

required(schemaPath.link_mode, { message: "il link_mode e' obbligatorio" })
// @tpm-schematics:end-region("model-schema-section-link-mode-region")

// @tpm-schematics:start-region("model-schema-section-link-page-bid-region")

// Relevant only to the "internal" link mode: enabled and required for it,
// disabled for every other mode (none / external / unset).
disabled(schemaPath.link_page_bid, {
  when: ({ valueOf }) => valueOf(schemaPath.link_mode) !== 'internal',
})
required(schemaPath.link_page_bid, {
  message: "l'Id. pagina e' obbligatorio",
  when: ({ valueOf }) => valueOf(schemaPath.link_mode) === 'internal',
})
// @tpm-schematics:end-region("model-schema-section-link-page-bid-region")

// @tpm-schematics:start-region("model-schema-section-link-url-region")

// Relevant only to the "external" link mode: enabled and required for it,
// disabled for every other mode (none / internal / unset).
disabled(schemaPath.link_url, {
  when: ({ valueOf }) => valueOf(schemaPath.link_mode) !== 'external',
})
required(schemaPath.link_url, {
  message: "il link_url e' obbligatorio",
  when: ({ valueOf }) => valueOf(schemaPath.link_mode) === 'external',
})
maxLength(schemaPath.link_url, 80, { message: "la lunghezza del link_url supera i limiti consentiti" })
// @tpm-schematics:end-region("model-schema-section-link-url-region")

});

export interface CardDetailGeneralFormFieldDefinitionOptions {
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

export const CardDetailGeneralFormFieldOptions: CardDetailGeneralFormFieldDefinitionOptions[] = [
  {
    field: '_bid',
    placeHolder: 'Id.',
    cssClass: '<%=o.cssClass%>',
    hidden: false,
    required: false,
    readOnly: true,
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
    readOnly: true,
    disabled: false,
    selectOptions: [
      { value: 'general', text: 'Generale' },
      { value: 'carousel', text: 'Carousel' },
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
    field: 'groups',
    placeHolder: 'Gruppi',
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
  {
    field: 'with_link_card',
    placeHolder: '',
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
    field: 'ref_date',
    placeHolder: 'gg/mm/aaaa',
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
    field: 'link_mode',
    placeHolder: '',
    cssClass: '<%=o.cssClass%>',
    hidden: false,
    required: true,
    readOnly: false,
    disabled: false,
    selectOptions: [
      { value: 'none', text: 'Nessuno' },
      { value: 'internal', text: 'Id. Pagina' },
      { value: 'external', text: 'Esteso' },
    ],
    x_former: undefined,
    x_former_args: [],
  },
  {
    field: 'link_page_bid',
    placeHolder: 'Page Id.',
    cssClass: '<%=o.cssClass%>',
    hidden: false,
    required: false,
    readOnly: false,
    disabled: false,
    selectOptions: [
      { value: 'page-1', text: 'Pagina 1' },
      { value: 'page-2', text: 'Pagina 2' },
    ],
    x_former: undefined,
    x_former_args: [],
  },
  {
    field: 'link_url',
    placeHolder: 'URL',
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

export function mapFieldErrors2FieldTree(response: form_helpers.FormResponse, f?: FieldTree<CardDetailGeneralFormFormData>): WithFieldTree<ValidationError>[] {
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

      if (error.field == "groups") {
        errors.push({
          fieldTree: f.groups,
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

      if (error.field == "with_link_card") {
        errors.push({
          fieldTree: f.with_link_card,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "ref_date") {
        errors.push({
          fieldTree: f.ref_date,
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

      if (error.field == "link_page_bid") {
        errors.push({
          fieldTree: f.link_page_bid,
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

    }
  }

  return errors
}
