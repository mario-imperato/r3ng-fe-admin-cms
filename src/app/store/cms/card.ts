import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"
import {Href} from "../commons/href"
import {Content} from "./content"
import {FileRef} from "../commons/file-ref"
import {SysInfo} from "../commons/sys-info"
import { FormResponse } from '../../shared/helpers/form.helpers';
import { User } from '../system/user';

// @tpm-schematics:start-region("top-file-section")
// @tpm-schematics:end-region("top-file-section")

// @tpm-schematics:start-region("endpoint-config-section")

export const CardEndpointConfig = {
  newCard: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards`,
  query: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards`,
  getCarouselCards: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards?profile=carousel&mode=a`,
  getCard: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}`,
  putCardInfoGenerali: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/info-generali`,
  putCardTextContent: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/text-content`,
  putCardPicture: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/picture/{5}`,
  postCardPicture: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/picture`,
  postGalleryPicture: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/gallery-pictures`,
  deleteGalleryPicture: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/gallery-pictures/{5}`,
  deleteAllGalleryPictures: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/cards/{4}/gallery-pictures`,
};

export interface CardFormResponse extends FormResponse {
  document: Partial<Card>;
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
groups: string[]
link: Href
content: Content[]
attachments: FileRef[]
pictures: FileRef[]
gallery: FileRef[]
see_also: Href[]
yt_videos: string[]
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
    // @tpm-schematics:end-region("ds-query-filters-section")
}

type Params = {
    [key: string]: any;
};

export function NewCardDSQueryFilter(params: Params) :  CardDSQueryFilter {
    return {
        ssearch: params['ssearch'],
        // @tpm-schematics:start-region("new-ds-query-filters-section")
        // example: status: params['status'],
        // @tpm-schematics:end-region("new-ds-query-filters-section")
    }
}


// @tpm-schematics:start-region("bottom-file-section")
// @tpm-schematics:end-region("bottom-file-section")
