// Single source of truth for the org_info.contacts `type` enum (see the `Contact.type` field in
// ./contact.ts). It fixes the allowed values, the human label shown in the UI, and the Material
// Icons ligature each type renders with.
//
// Kept here in store/commons (next to contact.ts) rather than inside a form component so every
// consumer shares it: the admin editor's select and type column (card-detail-contacts-form) and
// the parent table's label. The icon glyphs mirror the public club site's header/footer utility
// icons (r3ng-fe-yc-home) so admin and site agree on how each contact type looks.

/** The allowed values of `Contact.type`. */
export type ContactType = 'people' | 'facebook' | 'mailto' | 'youtube' | 'instagram' | 'phone';

/** One contact type: its stored value, UI label, and Material Icons ligature. */
export interface ContactTypeDef {
  value: ContactType;
  text: string;
  icon: string;
}

// The catalog, in the order the editor's select lists the types.
export const CONTACT_TYPES: ContactTypeDef[] = [
  { value: 'people', text: 'Persone', icon: 'person' },
  { value: 'facebook', text: 'Facebook', icon: 'thumb_up' },
  { value: 'mailto', text: 'Email', icon: 'mail' },
  { value: 'youtube', text: 'YouTube', icon: 'smart_display' },
  { value: 'instagram', text: 'Instagram', icon: 'photo_camera' },
  { value: 'phone', text: 'Telefono', icon: 'call' },
];

const CONTACT_TYPE_BY_VALUE = new Map<string, ContactTypeDef>(
  CONTACT_TYPES.map((t) => [t.value, t]),
);

/** The catalog entry for a type value, or undefined if the value is not a known contact type. */
export function contactTypeDef(value: string): ContactTypeDef | undefined {
  return CONTACT_TYPE_BY_VALUE.get(value);
}

/** Human label for a contact type; falls back to the raw value for unknown types. */
export function contactTypeLabel(value: string): string {
  return contactTypeDef(value)?.text ?? value;
}

/** Material Icons ligature for a contact type; a neutral glyph for unknown types. */
export function contactTypeIcon(value: string): string {
  return contactTypeDef(value)?.icon ?? 'help_outline';
}
