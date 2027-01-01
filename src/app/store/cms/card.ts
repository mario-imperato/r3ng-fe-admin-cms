import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"
import {Href} from "../commons/href"
import {Content} from "./content"
import {FileRef} from "../commons/file-ref"
import {OrgInfo} from "../commons/org-info"
import {SysInfo} from "../commons/sys-info"

// @tpm-schematics:start-region("top-file-section")
import { FormResponse } from '../../shared/helpers/form.helpers';
import { Contact } from '../commons/contact';
import { Poi } from '../commons/poi';
// @tpm-schematics:end-region("top-file-section")

// @tpm-schematics:start-region("endpoint-config-section")

export const CardEndpointConfig = {
  newCard: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards`,
  query: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards`,
  getCarouselCards: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards?profile=carousel&mode=a`,
  getCardsByGroup: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards?group={4}&mode=a`,
  getCardsByProfile: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards?profile={4}&mode=a`,
  getCard: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}`,
  getCardXSite: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}?srcs={5}`,
  getCardExtended: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}?wxtndlkp=true`,
  deleteCard: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}`,
  postDuplicate: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/dup`,
  putCardInfoGenerali: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/info-generali`,
  putCardTextContent: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/text-content`,
  putCardPicture: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/picture/{5}`,
  postCardPicture: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/picture`,
  postGalleryPicture: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/gallery-pictures`,
  deleteGalleryPicture: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/gallery-pictures/{5}`,
  deleteAllGalleryPictures: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/gallery-pictures`,
  // see_also (Href[]) endpoints. The ?op query param declares the payload shape so the backend
  // never has to infer it:
  //  - postSeeAlso (op=new): body is a single Href object; appended as a new link.
  //  - putSeeAlso: body is a single Href object; updates the link at the 0-based ordinal ({5}).
  //  - replaceSeeAlso (op=replace): body is the full Href[] array (used for delete and reorder).
  // Every one of these returns the full, updated see_also array (see HrefsFormResponse).
  postSeeAlso: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/see-also?op=new`,
  putSeeAlso: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/see-also/{5}`,
  replaceSeeAlso: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/see-also?op=replace`,
  postAttachment: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/attachments`,
  deleteAttachment: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/attachments/{5}`,
  deleteAllAttachments: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/attachments`,
  putAttachment: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/attachments/{5}`,
  // yt_videos (string[] of YouTube video ids). A single whole-array replace route used for every
  // mutation (add / delete / reorder): the body is the full ordered id list and the backend echoes
  // the stored result (see YtVideosFormResponse). Same simple contract as replaceSeeAlso.
  putYtVideos: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/yt-videos`,
  // org_info general (scalar) part: name/info/copyright/pennant. The two org_info
  // sub-arrays (points_of_interest, contacts) will get their own routes, mirroring
  // see-also. Backend route still to be implemented in r3ng-api-cms.
  putCardOrgInfo: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/org/info-generali`,
  // org_info.contacts (Contact[]) endpoints — same contract as see_also (?op declares the
  // payload shape; every call returns the full, updated contacts array, see ContactsFormResponse).
  //  - postContact (op=new): body is a single Contact; appended.
  //  - putContact: body is a single Contact; updates the contact at the 0-based ordinal ({5}).
  //  - replaceContacts (op=replace): body is the full Contact[] (used for delete and reorder).
  // Backend routes still to be implemented in r3ng-api-cms.
  postContact: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/org/contacts?op=new`,
  putContact: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/org/contacts/{5}`,
  replaceContacts: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/org/contacts?op=replace`,
  // org_info.points_of_interest (Poi[]) endpoints — same contract as contacts/see_also (?op
  // declares the payload shape; every call returns the full, updated array, see
  // PointsOfInterestFormResponse). Backend routes still to be implemented in r3ng-api-cms.
  postPoi: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/org/points-of-interest?op=new`,
  putPoi: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/org/points-of-interest/{5}`,
  replacePois: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/org/points-of-interest?op=replace`,
};

export interface CardFormResponse extends FormResponse {
  document: Partial<Card>;
}

// Response for every see_also mutation (add / update / replace / delete / reorder): the
// backend echoes the full, authoritative see_also array so the client re-renders from it
// instead of guessing the resulting order.
export interface HrefsFormResponse extends FormResponse {
  see_also: Href[];
}

// Response for an attachment edit (PUT .../attachments/{file_set_id}): the backend echoes the
// full, authoritative attachments array so the client re-renders the table from it instead of
// guessing the result — exactly like the see_also mutations above.
export interface AttachmentsFormResponse extends FormResponse {
  attachments: FileRef[];
}

// Response for a yt_videos mutation (add / delete / reorder): the backend echoes the full,
// authoritative ordered id list so the client re-renders from it instead of guessing the result.
export interface YtVideosFormResponse extends FormResponse {
  yt_videos: string[];
}

// Response for every org_info.contacts mutation (add / update / replace / delete / reorder): the
// backend echoes the full, authoritative contacts array so the client re-renders from it instead
// of guessing the result — same contract as HrefsFormResponse (see_also).
export interface ContactsFormResponse extends FormResponse {
  contacts: Contact[];
}

// Response for every org_info.points_of_interest mutation (add / update / replace / delete /
// reorder): the backend echoes the full, authoritative array so the client re-renders from it —
// same contract as ContactsFormResponse.
export interface PointsOfInterestFormResponse extends FormResponse {
  points_of_interest: Poi[];
}

// @tpm-schematics:end-region("endpoint-config-section")

export interface Card {
_id: string
_bid: string
_et: string
domain: string
site: string
sys_title: string
tag: string
profile: string
ref_date: string
with_link_card?: boolean
groups: string[]
link: Href
content: Content[]
attachments: FileRef[]
pictures: FileRef[]
gallery: FileRef[]
see_also: Href[]
yt_videos: string[]
org_info?: OrgInfo
sys_info: SysInfo

// @tpm-schematics:start-region("interface-section")
// @tpm-schematics:end-region("interface-section")
}

export interface CardDSQueryResponse {
    records: number
    data: Card[]
}

export class CardDSQueryFilter {
    ssearch: string = ""
    // @tpm-schematics:start-region("ds-query-filters-section")
    with_link_card?: boolean
    with_domain_cards?: boolean
    profile?: string
    // Query-state params for the public list pages, read from the URL and sent to the cards query.
    // The backend decides their meaning (group scoping, and/or page scoping — these may overlap);
    // the UI doesn't strip either. `page` additionally selects the CMS page config the screen loads
    // (via getPage). Whether the cards query really accepts `page` is owned by the r3ng-store schema
    // that generates this type — this region edit just mirrors it locally.
    group?: string
    page?: string
    // @tpm-schematics:end-region("ds-query-filters-section")
}

type Params = {
    [key: string]: any;
};

export function NewCardDSQueryFilter(params: Params) :  CardDSQueryFilter {
    return {
        ssearch: params['ssearch'],
        // @tpm-schematics:start-region("new-ds-query-filters-section")
        // Rebuild the filter from the URL query params so a bookmarked/pasted URL both runs the
        // same query and can seed the query sub-form. Booleans arrive as the string "true".
        profile: params['profile'],
        with_link_card: params['with_link_card'] === true || params['with_link_card'] === 'true',
        with_domain_cards: params['with_domain_cards'] === true || params['with_domain_cards'] === 'true',
        group: params['group'],
        page: params['page'],
        // @tpm-schematics:end-region("new-ds-query-filters-section")
    }
}


// @tpm-schematics:start-region("bottom-file-section")

export function cardStatusOrCrossSite(envSite: string, cardSite: string, cardStatus: string) : string {
  return envSite === cardSite ? cardStatus : "cross-site";
}

// @tpm-schematics:end-region("bottom-file-section")
