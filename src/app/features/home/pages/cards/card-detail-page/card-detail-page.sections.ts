import { PageBarAction } from '../../../../../shared/components/page-bars/page-bar-action';

/**
 * A sub-section of the card detail page. Each value is the `command` string used
 * both by the page bar and by `formDisplayed()` to pick which form to render.
 *
 * To add a new section: add it here, add its action to CARD_SECTIONS, add it to
 * the relevant profiles in PROFILE_SECTIONS, and add the matching `@if` branch
 * in card-detail-page.component.html.
 */
export type CardSection =
  | 'general-detail'
  | 'card-view' // read-only rendered preview of the card (every profile)
  | 'text-content'
  | 'picture'
  | 'gallery'
  | 'attachments'
  | 'see-also'
  | 'yt-videos'
  | 'org-info' // organization profile: the general (scalar) part of org_info
  | 'contacts' // organization profile: the org_info.contacts table
  | 'poi'; // organization profile: the org_info.points_of_interest table

/**
 * Card profiles. Each value matches `Card.profile` as sent by the backend.
 */
export type CardProfile =
  | 'general'
  | 'carousel'
  | 'video'
  | 'link-card'
  | 'organization';

/**
 * Catalog of every section action: icon, label and optional sub-bar actions.
 * This is the single source of truth for how a section LOOKS. Which sections a
 * given profile actually shows is decided separately, in PROFILE_SECTIONS.
 */
export const CARD_SECTIONS: Record<CardSection, PageBarAction> = {
  'general-detail': { icon: 'info_outline', label: 'Info generali', command: 'general-detail', status: 'active' },
  'card-view': { icon: 'visibility', label: 'Anteprima', command: 'card-view', status: 'active' },
  'text-content': { icon: 'article_outline', label: 'Testo', command: 'text-content', status: 'active' },
  'picture': { icon: 'image_outline', label: 'Immagine', command: 'picture', status: 'active' },
  'gallery': {
    icon: 'collections',
    label: 'Galleria',
    command: 'gallery',
    status: 'active',
    subActions: [
      { icon: 'upload', label: 'Upload', command: 'upload', status: 'active' },
      { icon: 'delete_sweep', label: 'Elimina tutto', command: 'delete-all-gallery', status: 'active' },
    ],
  },
  'attachments': {
    icon: 'attach_file',
    label: 'Allegati',
    command: 'attachments',
    status: 'active',
    subActions: [
      { icon: 'upload', label: 'Upload', command: 'upload', status: 'active' },
      { icon: 'delete_sweep', label: 'Elimina tutto', command: 'delete-all-attachments', status: 'active' },
    ],
  },
  'see-also': {
    icon: 'link',
    label: 'See Also',
    command: 'see-also',
    status: 'active',
    subActions: [
      { icon: 'new_item', label: 'Nuovo Link', command: 'new-link', status: 'active' },
    ],
  },
  'yt-videos': { icon: 'smart_display', label: 'Video', command: 'yt-videos', status: 'active' },
  'org-info': { icon: 'domain', label: 'Organizzazione', command: 'org-info', status: 'active' },
  'contacts': {
    icon: 'contacts',
    label: 'Contatti',
    command: 'contacts',
    status: 'active',
    subActions: [
      { icon: 'new_item', label: 'Nuovo contatto', command: 'new-contact', status: 'active' },
    ],
  },
  'poi': {
    icon: 'place',
    label: 'Luoghi',
    command: 'poi',
    status: 'active',
    subActions: [
      { icon: 'new_item', label: 'Nuovo luogo', command: 'new-poi', status: 'active' },
    ],
  },
};

/**
 * The assignment table — edit THIS when a profile's sections change.
 *
 * The order of the keys is the order the sections appear in the bar. Keep
 * 'general-detail' first: it is the default form and every profile includes it.
 */
export const PROFILE_SECTIONS: Record<CardProfile, CardSection[]> = {
  general: ['general-detail', 'text-content', 'picture', 'gallery', 'attachments', 'see-also', 'yt-videos', 'card-view'],
  carousel: ['general-detail', 'picture', 'text-content', 'see-also', 'card-view'],
  video: ['general-detail', 'yt-videos', 'card-view'],
  'link-card': ['general-detail', 'text-content', 'card-view'],
  organization: ['general-detail', 'org-info', 'contacts', 'poi', 'card-view'],
};

/** Profile used when `Card.profile` is missing or unrecognized. */
export const DEFAULT_PROFILE: CardProfile = 'general';

/**
 * Profiles whose header renders the floating vertical menu (app-std-bar
 * variant="float") instead of the inline horizontal strip. Used for profiles with
 * many sections, where the horizontal strip would overflow. Edit this set to opt a
 * profile in or out of the floating bar.
 */
export const FLOAT_BAR_PROFILES: ReadonlySet<CardProfile> = new Set<CardProfile>(['general']);

/** True when the given profile's header should use the floating bar. */
export function usesFloatBar(profile: string | null | undefined): boolean {
  return FLOAT_BAR_PROFILES.has((profile ?? '') as CardProfile);
}

/**
 * Command emitted by the single "Sezioni" action that stands in for the whole
 * section list in the header stripe when the floating bar is used. The page
 * intercepts this command to toggle the floating bar instead of switching form.
 */
export const SECTIONS_TOGGLE_COMMAND = 'sections-toggle';

/**
 * Resolve the ordered page-bar actions for a card profile. An empty or unknown
 * profile falls back to DEFAULT_PROFILE so the bar is never empty.
 */
export function sectionsForProfile(profile: string | null | undefined): PageBarAction[] {
  const key = (profile ?? '') as CardProfile;
  const sections = PROFILE_SECTIONS[key] ?? PROFILE_SECTIONS[DEFAULT_PROFILE];
  return sections.map((section) => CARD_SECTIONS[section]);
}
