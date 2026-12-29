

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

export interface CardsPageQueryByFormFormData {
    profile: string
    with_link_card: boolean
    with_domain_cards: boolean
    ssearch: string
}

export const CardsPageQueryByFormFormDataInitialState: CardsPageQueryByFormFormData = {
    profile: "",
    with_link_card: false,
    with_domain_cards: false,
    ssearch: "",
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
export const CardsPageQueryByFormFormSchema = schema<CardsPageQueryByFormFormData>((schemaPath) => {
// @tpm-schematics:start-region("model-schema-section-profile-region")

// @tpm-schematics:end-region("model-schema-section-profile-region")

// @tpm-schematics:start-region("model-schema-section-with-link-card-region")

// @tpm-schematics:end-region("model-schema-section-with-link-card-region")

// @tpm-schematics:start-region("model-schema-section-with-domain-cards-region")

// @tpm-schematics:end-region("model-schema-section-with-domain-cards-region")

// @tpm-schematics:start-region("model-schema-section-ssearch-region")

// @tpm-schematics:end-region("model-schema-section-ssearch-region")

});

export interface CardsPageQueryByFormFieldDefinitionOptions {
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

export const CardsPageQueryByFormFieldOptions : CardsPageQueryByFormFieldDefinitionOptions[] = [
{
  field: 'profile',
  placeHolder : 'Profilo',
  cssClass: '<%=o.cssClass%>',
  hidden: false,
  required: false,
  readOnly: false,
  disabled: false,
  selectOptions: [
         { value: "", text: ""},
         { value: "general", text: "Generale"},
  ],
  x_former: undefined,
  x_former_args: []
},
{
  field: 'with_link_card',
  placeHolder : '',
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
  field: 'with_domain_cards',
  placeHolder : '',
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
  field: 'ssearch',
  placeHolder : '',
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

export function mapFieldErrors2FieldTree(response: form_helpers.FormResponse, f?: FieldTree<CardsPageQueryByFormFormData>): WithFieldTree<ValidationError>[] {
  const errors: WithFieldTree<ValidationError>[] = [];

  if (!f) {
    return errors
  }

  if (response.fieldErrors) {
    for(const error of response.fieldErrors) {

      if (error.field == "profile") {
        errors.push({
          fieldTree: f.profile,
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

      if (error.field == "with_domain_cards") {
        errors.push({
          fieldTree: f.with_domain_cards,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "ssearch") {
        errors.push({
          fieldTree: f.ssearch,
          kind: 'server',
          message: error.message,
        })
      }

    }
  }

  return errors
}
