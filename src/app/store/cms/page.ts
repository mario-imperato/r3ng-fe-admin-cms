import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"
import {Href} from "../commons/href"
import {Content} from "./content"
import {FileRef} from "../commons/file-ref"
import {SysInfo} from "../commons/sys-info"

// @tpm-schematics:start-region("top-file-section")
// @tpm-schematics:end-region("top-file-section")

// @tpm-schematics:start-region("endpoint-config-section")

export const PageEndpointConfig = {
  newPage: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/pages`,
  getPages: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/pages?mode=a`,
  query: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/pages`,
  getPage: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/pages/{4}`,
  deletePage: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/pages/{4}`,
  putPageInfoGenerali: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/pages/{4}/info-generali`,
  putPageTextContent: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/pages/{4}/text-content`,
  postPagePicture: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/cms/{0}/{1}/{2}/{3}/pages/{4}/picture`,
};

// @tpm-schematics:end-region("endpoint-config-section")

export interface Page {
_id: string
_bid: string
_et: string
domain: string
site: string
sys_title: string
link: Href
content: Content[]
pictures: FileRef[]
sys_info: SysInfo

// @tpm-schematics:start-region("interface-section")
// @tpm-schematics:end-region("interface-section")
}

export interface PageDSQueryResponse {
    records: number
    data: Page[]
}

export class PageDSQueryFilter {
    ssearch: string = ""
    // @tpm-schematics:start-region("ds-query-filters-section")
    // @tpm-schematics:end-region("ds-query-filters-section")
}

type Params = {
    [key: string]: any;
};

export function NewPageDSQueryFilter(params: Params) :  PageDSQueryFilter {
    return {
        ssearch: params['ssearch'],
        // @tpm-schematics:start-region("new-ds-query-filters-section")
        // example: status: params['status'],
        // @tpm-schematics:end-region("new-ds-query-filters-section")
    }
}


// @tpm-schematics:start-region("bottom-file-section")
// @tpm-schematics:end-region("bottom-file-section")
