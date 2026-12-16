import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"

// @tpm-schematics:start-region("top-file-section")
// @tpm-schematics:end-region("top-file-section")

// @tpm-schematics:start-region("endpoint-config-section")

export const FileRefEndpointConfig = {
// Put in here your configs.....
 // query: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/core/{0}/{1}/{2}/{3}/files/{4}/rows`,
};

// @tpm-schematics:end-region("endpoint-config-section")

export interface FileRef {
caption: string
info: string
ct: string
wd: number
ht: number
url: string
role: string
file_set_id: string
num_variants: number

// @tpm-schematics:start-region("interface-section")
// @tpm-schematics:end-region("interface-section")
}

export interface FileRefDSQueryResponse {
    records: number
    data: FileRef[]
}

export class FileRefDSQueryFilter {
    ssearch: string = ""
    // @tpm-schematics:start-region("ds-query-filters-section")
    // @tpm-schematics:end-region("ds-query-filters-section")
}

type Params = {
    [key: string]: any;
};

export function NewFileRefDSQueryFilter(params: Params) :  FileRefDSQueryFilter {
    return {
        ssearch: params['ssearch'],
        // @tpm-schematics:start-region("new-ds-query-filters-section")
        // example: status: params['status'],
        // @tpm-schematics:end-region("new-ds-query-filters-section")
    }
}


// @tpm-schematics:start-region("bottom-file-section")
// @tpm-schematics:end-region("bottom-file-section")
