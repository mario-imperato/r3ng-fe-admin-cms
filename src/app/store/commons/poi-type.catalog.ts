// Single source of truth for the org_info.points_of_interest `type` enum (see the `Poi.type` field
// in ./poi.ts). It fixes the allowed values, the human label shown in the UI, and the Material
// Icons ligature each type renders with.
//
// Kept here in store/commons (next to poi.ts) rather than inside a form component so every consumer
// shares it: the admin editor's select and type column (card-detail-pois-form) and the parent
// table's label. The icon glyphs mirror the public club site's footer location/geo icons
// (r3ng-fe-yc-home) so admin and site agree on how each POI type looks.

/** The allowed values of `Poi.type`. */
export type PoiType = 'address' | 'location';

/** One POI type: its stored value, UI label, and Material Icons ligature. */
export interface PoiTypeDef {
  value: PoiType;
  text: string;
  icon: string;
}

// The catalog, in the order the editor's select lists the types.
export const POI_TYPES: PoiTypeDef[] = [
  { value: 'address', text: 'Indirizzo', icon: 'location_on' },
  { value: 'location', text: 'Località', icon: 'explore' },
];

const POI_TYPE_BY_VALUE = new Map<string, PoiTypeDef>(POI_TYPES.map((t) => [t.value, t]));

/** The catalog entry for a type value, or undefined if the value is not a known POI type. */
export function poiTypeDef(value: string): PoiTypeDef | undefined {
  return POI_TYPE_BY_VALUE.get(value);
}

/** Human label for a POI type; falls back to the raw value for unknown types. */
export function poiTypeLabel(value: string): string {
  return poiTypeDef(value)?.text ?? value;
}

/** Material Icons ligature for a POI type; a neutral glyph for unknown types. */
export function poiTypeIcon(value: string): string {
  return poiTypeDef(value)?.icon ?? 'help_outline';
}
