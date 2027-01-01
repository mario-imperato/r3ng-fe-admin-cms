import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"
import {NameValuePair} from "./name-value-pair"

// @tpm-schematics:start-region("top-file-section")
// @tpm-schematics:end-region("top-file-section")

// @tpm-schematics:start-region("endpoint-config-section")

export const HrefEndpointConfig = {
// Put in here your configs.....
 // query: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/core/{0}/{1}/{2}/{3}/files/{4}/rows`,
};

// @tpm-schematics:end-region("endpoint-config-section")

export interface Href {
caption: string
mode: string
route: string
url: string
query_params: NameValuePair[]

// @tpm-schematics:start-region("interface-section")
// @tpm-schematics:end-region("interface-section")
}

export interface HrefDSQueryResponse {
    records: number
    data: Href[]
}

export class HrefDSQueryFilter {
    ssearch: string = ""
    // @tpm-schematics:start-region("ds-query-filters-section")
    // @tpm-schematics:end-region("ds-query-filters-section")
}

type Params = {
    [key: string]: any;
};

export function NewHrefDSQueryFilter(params: Params) :  HrefDSQueryFilter {
    return {
        ssearch: params['ssearch'],
        // @tpm-schematics:start-region("new-ds-query-filters-section")
        // example: status: params['status'],
        // @tpm-schematics:end-region("new-ds-query-filters-section")
    }
}


// @tpm-schematics:start-region("bottom-file-section")
// @tpm-schematics:end-region("bottom-file-section")
