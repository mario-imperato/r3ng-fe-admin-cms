import {
  maxLength,
  required,
  schema,
  FieldTree,
  WithFieldTree,
  ValidationError,
} from '@angular/forms/signals';

// @tpm-schematics:start-region("import-region")
// @tpm-schematics:end-region("import-region")

import * as form_helpers from '../../../../../../shared/helpers/form.helpers';

export interface FieldDefinitionSelectOption {
  value: string;
  text: string;
}

// The general part of OrgInfo (card.org_info): the scalar fields only. The two
// sub-arrays (points_of_interest, contacts) are edited by their own table forms.
export interface CardDetailOrgGeneralFormFormData {
  name: string;
  info: string;
  copyright: string;
  pennant: string;
}

export const CardDetailOrgGeneralFormFormDataInitialState: CardDetailOrgGeneralFormFormData = {
  name: '',
  info: '',
  copyright: '',
  pennant: '',
};

export const CardDetailOrgGeneralFormFormSchema = schema<CardDetailOrgGeneralFormFormData>((schemaPath) => {
  // @tpm-schematics:start-region("model-schema-section-name-region")
  required(schemaPath.name, { message: "il nome e' obbligatorio" });
  maxLength(schemaPath.name, 80, { message: 'la lunghezza del nome supera i limiti consentiti' });
  // @tpm-schematics:end-region("model-schema-section-name-region")

  // @tpm-schematics:start-region("model-schema-section-info-region")
  maxLength(schemaPath.info, 2000, { message: 'la lunghezza delle informazioni supera i limiti consentiti' });
  // @tpm-schematics:end-region("model-schema-section-info-region")

  // @tpm-schematics:start-region("model-schema-section-copyright-region")
  maxLength(schemaPath.copyright, 160, { message: 'la lunghezza del copyright supera i limiti consentiti' });
  // @tpm-schematics:end-region("model-schema-section-copyright-region")

  // @tpm-schematics:start-region("model-schema-section-pennant-region")
  maxLength(schemaPath.pennant, 300, { message: 'la lunghezza del pennant supera i limiti consentiti' });
  // @tpm-schematics:end-region("model-schema-section-pennant-region")
});

export interface CardDetailOrgGeneralFormFieldDefinitionOptions {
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

export const CardDetailOrgGeneralFormFieldOptions: CardDetailOrgGeneralFormFieldDefinitionOptions[] = [
  {
    field: 'name',
    placeHolder: 'Nome',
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
    field: 'info',
    placeHolder: 'Informazioni',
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
    field: 'copyright',
    placeHolder: 'Copyright',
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
    field: 'pennant',
    placeHolder: 'Pennant',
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
  f?: FieldTree<CardDetailOrgGeneralFormFormData>,
): WithFieldTree<ValidationError>[] {
  const errors: WithFieldTree<ValidationError>[] = [];

  if (!f) {
    return errors;
  }

  if (response.fieldErrors) {
    for (const error of response.fieldErrors) {
      if (error.field == 'name') {
        errors.push({ fieldTree: f.name, kind: 'server', message: error.message });
      }

      if (error.field == 'info') {
        errors.push({ fieldTree: f.info, kind: 'server', message: error.message });
      }

      if (error.field == 'copyright') {
        errors.push({ fieldTree: f.copyright, kind: 'server', message: error.message });
      }

      if (error.field == 'pennant') {
        errors.push({ fieldTree: f.pennant, kind: 'server', message: error.message });
      }
    }
  }

  return errors;
}
