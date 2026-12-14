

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

export interface MyProfileGeneralFormFormData {
    nickname: string
    firstname: string
    lastname: string
    email: string
}

export const MyProfileGeneralFormFormDataInitialState: MyProfileGeneralFormFormData = {
    nickname: "",
    firstname: "",
    lastname: "",
    email: "",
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
export const MyProfileGeneralFormFormSchema = schema<MyProfileGeneralFormFormData>((schemaPath) => {
// @tpm-schematics:start-region("model-schema-section-nickname-region")
 readonly(schemaPath.nickname);
// @tpm-schematics:end-region("model-schema-section-nickname-region")

// @tpm-schematics:start-region("model-schema-section-firstname-region")

maxLength(schemaPath.firstname, 40, { message: "la lunghezza del firstname supera i limiti consentiti" })
required(schemaPath.firstname, { message: "il firstname e' obbligatorio" })
// @tpm-schematics:end-region("model-schema-section-firstname-region")

// @tpm-schematics:start-region("model-schema-section-lastname-region")

maxLength(schemaPath.lastname, 40, { message: "la lunghezza del lastname supera i limiti consentiti" })
required(schemaPath.lastname, { message: "il lastname e' obbligatorio" })
// @tpm-schematics:end-region("model-schema-section-lastname-region")

// @tpm-schematics:start-region("model-schema-section-email-region")
 readonly(schemaPath.email);
// @tpm-schematics:end-region("model-schema-section-email-region")

});

export interface MyProfileGeneralFormFieldDefinitionOptions {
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

export const MyProfileGeneralFormFieldOptions : MyProfileGeneralFormFieldDefinitionOptions[] = [
{
  field: 'nickname',
  placeHolder : 'nickname',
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
  field: 'firstname',
  placeHolder : 'Nome',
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
  field: 'lastname',
  placeHolder : 'Cognome',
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
  field: 'email',
  placeHolder : 'E-mail',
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

export function mapFieldErrors2FieldTree(response: form_helpers.FormResponse, f?: FieldTree<MyProfileGeneralFormFormData>): WithFieldTree<ValidationError>[] {
  const errors: WithFieldTree<ValidationError>[] = [];

  if (!f) {
    return errors
  }

  if (response.fieldErrors) {
    for(const error of response.fieldErrors) {

      if (error.field == "nickname") {
        errors.push({
          fieldTree: f.nickname,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "firstname") {
        errors.push({
          fieldTree: f.firstname,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "lastname") {
        errors.push({
          fieldTree: f.lastname,
          kind: 'server',
          message: error.message,
        })
      }

      if (error.field == "email") {
        errors.push({
          fieldTree: f.email,
          kind: 'server',
          message: error.message,
        })
      }

    }
  }

  return errors
}
