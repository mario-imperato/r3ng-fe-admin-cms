import {
  disabled,
  maxLength,
  pattern,
  required,
  schema,
  FieldTree,
  WithFieldTree,
  ValidationError,
} from '@angular/forms/signals';

// @tpm-schematics:start-region("import-region")
import { POI_TYPES } from '../../../../../../../store/commons/poi-type.catalog';
import { LAT_LONG_PATTERN } from '../../../../../../../store/commons/geo-json';
// @tpm-schematics:end-region("import-region")

import * as form_helpers from '../../../../../../../shared/helpers/form.helpers';

export interface FieldDefinitionSelectOption {
  value: string;
  text: string;
}

// A flat, editor-facing view of one org_info.points_of_interest entry. The two POI kinds
// ('address' and 'location') share this shape but use different subsets of the fields; the
// component maps it to/from the nested Poi (BidTextPair townhall/county, GeoPoint location)
// on load and save. First shot: plain text fields, no lookups/autocomplete.
export interface CardDetailPoiFormFormData {
  type: string; // 'address' | 'location'
  townhall: string; // comune  -> Poi.townhall.text    (address type)
  county: string; // provincia -> Poi.county.text      (address type)
  address: string; // indirizzo (address) / descrizione del luogo (location) -> Poi.address
  zip_code: string; // CAP      -> Poi.zip_code         (address type)
  // Two decimal numbers "lat, long" (latitude first). On save the component parses this and
  // writes Poi.location.coordinates = [long, lat] (GeoJSON order). (location type)
  geo_ref: string;
}

export const CardDetailPoiFormFormDataInitialState: CardDetailPoiFormFormData = {
  type: '',
  townhall: '',
  county: '',
  address: '',
  zip_code: '',
  geo_ref: '',
};

// A 'location' POI's geo_ref is two decimal numbers "lat, long" (latitude first, matching the
// as_lat_long field and Google Maps' display order). The format rule and the parse-to-coordinates
// helper live in store/commons/geo-json.ts (LAT_LONG_PATTERN / parseLatLongToLonLat) so any
// coordinate input shares them.
// NOTE: this is the editor's input format. On load an existing as_lat_long may instead arrive from
// the backend in degree notation, which this pattern rejects; normalizing that is handled later.

export const CardDetailPoiFormFormSchema = schema<CardDetailPoiFormFormData>((schemaPath) => {
  // @tpm-schematics:start-region("model-schema-section-type-region")
  required(schemaPath.type, { message: "il tipo e' obbligatorio" });
  // @tpm-schematics:end-region("model-schema-section-type-region")

  // address is used by BOTH types (the street address for 'address', the place label for
  // 'location'), so it is always enabled and required.
  // @tpm-schematics:start-region("model-schema-section-address-region")
  required(schemaPath.address, { message: "l'indirizzo / la descrizione e' obbligatorio" });
  maxLength(schemaPath.address, 160, { message: 'la lunghezza supera i limiti consentiti' });
  // @tpm-schematics:end-region("model-schema-section-address-region")

  // --- 'address' type only: comune, provincia, CAP. Disabled (and so excluded from
  // validation) for the 'location' type. ---
  // @tpm-schematics:start-region("model-schema-section-townhall-region")
  disabled(schemaPath.townhall, { when: ({ valueOf }) => valueOf(schemaPath.type) !== 'address' });
  required(schemaPath.townhall, {
    message: "il comune e' obbligatorio",
    when: ({ valueOf }) => valueOf(schemaPath.type) === 'address',
  });
  maxLength(schemaPath.townhall, 80, { message: 'la lunghezza del comune supera i limiti consentiti' });
  // @tpm-schematics:end-region("model-schema-section-townhall-region")

  // @tpm-schematics:start-region("model-schema-section-county-region")
  disabled(schemaPath.county, { when: ({ valueOf }) => valueOf(schemaPath.type) !== 'address' });
  maxLength(schemaPath.county, 2, { message: 'la provincia deve essere di massimo 2 caratteri' });
  // Provincia: exactly 2 alphabetic characters (e.g. MI, RM). Applies only to the 'address'
  // type; the LogicFn returns undefined otherwise, disabling the rule.
  pattern(
    schemaPath.county,
    ({ valueOf }) => (valueOf(schemaPath.type) === 'address' ? /^[A-Za-z]{2}$/ : undefined),
    { message: 'la provincia deve essere di 2 lettere' },
  );
  // @tpm-schematics:end-region("model-schema-section-county-region")

  // @tpm-schematics:start-region("model-schema-section-zip-code-region")
  disabled(schemaPath.zip_code, { when: ({ valueOf }) => valueOf(schemaPath.type) !== 'address' });
  // CAP: exactly 5 digits. The pattern applies only to the 'address' type (the LogicFn returns
  // undefined otherwise, disabling the rule); empty is left to `required` elsewhere if needed.
  pattern(
    schemaPath.zip_code,
    ({ valueOf }) => (valueOf(schemaPath.type) === 'address' ? /^\d{5}$/ : undefined),
    { message: 'il CAP deve essere di 5 cifre' },
  );
  // @tpm-schematics:end-region("model-schema-section-zip-code-region")

  // --- 'location' type only: the Google reference. Disabled for the 'address' type. ---
  // @tpm-schematics:start-region("model-schema-section-geo-ref-region")
  disabled(schemaPath.geo_ref, { when: ({ valueOf }) => valueOf(schemaPath.type) !== 'location' });
  required(schemaPath.geo_ref, {
    message: "le coordinate sono obbligatorie",
    when: ({ valueOf }) => valueOf(schemaPath.type) === 'location',
  });
  maxLength(schemaPath.geo_ref, 400, { message: 'la lunghezza del riferimento supera i limiti consentiti' });
  // Format check (location type only): two decimal numbers "lat, long" (see LAT_LONG_PATTERN).
  // The LogicFn returns undefined for the 'address' type, disabling the rule there.
  pattern(
    schemaPath.geo_ref,
    ({ valueOf }) => (valueOf(schemaPath.type) === 'location' ? LAT_LONG_PATTERN : undefined),
    { message: 'inserisci latitudine e longitudine separate da una virgola, es. 41.7701, 12.2267' },
  );
  // @tpm-schematics:end-region("model-schema-section-geo-ref-region")
});

export interface CardDetailPoiFormFieldDefinitionOptions {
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

// The editor's `type` select options, derived from the shared POI-type catalog
// (store/commons/poi-type.catalog.ts), which is the single source of truth for the allowed values,
// their labels, and their icons. The parent table's type label/icon read the catalog directly
// (see CardDetailPoisForm).
export const PoiTypeOptions: FieldDefinitionSelectOption[] = POI_TYPES.map(({ value, text }) => ({
  value,
  text,
}));

export const CardDetailPoiFormFieldOptions: CardDetailPoiFormFieldDefinitionOptions[] = [
  {
    field: 'type',
    placeHolder: 'Tipo',
    cssClass: '<%=o.cssClass%>',
    hidden: false,
    required: true,
    readOnly: false,
    disabled: false,
    selectOptions: PoiTypeOptions,
    x_former: undefined,
    x_former_args: [],
  },
];

export function mapFieldErrors2FieldTree(
  response: form_helpers.FormResponse,
  f?: FieldTree<CardDetailPoiFormFormData>,
): WithFieldTree<ValidationError>[] {
  const errors: WithFieldTree<ValidationError>[] = [];

  if (!f) {
    return errors;
  }

  if (response.fieldErrors) {
    for (const error of response.fieldErrors) {
      if (error.field == 'type') {
        errors.push({ fieldTree: f.type, kind: 'server', message: error.message });
      }

      if (error.field == 'townhall') {
        errors.push({ fieldTree: f.townhall, kind: 'server', message: error.message });
      }

      if (error.field == 'county') {
        errors.push({ fieldTree: f.county, kind: 'server', message: error.message });
      }

      if (error.field == 'address') {
        errors.push({ fieldTree: f.address, kind: 'server', message: error.message });
      }

      if (error.field == 'zip_code') {
        errors.push({ fieldTree: f.zip_code, kind: 'server', message: error.message });
      }

      if (error.field == 'geo_ref') {
        errors.push({ fieldTree: f.geo_ref, kind: 'server', message: error.message });
      }
    }
  }

  return errors;
}
