import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"
import {FileInfo} from "../commons/file-info"
import {SysInfo} from "../commons/sys-info"

// @tpm-schematics:start-region("top-file-section")
// @tpm-schematics:end-region("top-file-section")

// @tpm-schematics:start-region("endpoint-config-section")

export const FileSetEndpointConfig = {
    // Put in here your configs.....
    query: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/core/{0}/{1}/{2}/{3}/files/{4}/rows`,
    postByCategory: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/core/{0}/{1}/{2}/{3}/files/{4}/{5}`,
};

// @tpm-schematics:end-region("endpoint-config-section")

export interface FileSet {
_id: string
caption: string
role: string
metadata: any
variants: FileInfo[]
sys_info: SysInfo

// @tpm-schematics:start-region("interface-section")
// @tpm-schematics:end-region("interface-section")
}

export interface FileSetDSQueryResponse {
    records: number
    data: FileSet[]
}

export class FileSetDSQueryFilter {
    ssearch: string = ""
    // @tpm-schematics:start-region("ds-query-filters-section")
    // @tpm-schematics:end-region("ds-query-filters-section")
}

type Params = {
    [key: string]: any;
};

export function NewFileSetDSQueryFilter(params: Params) :  FileSetDSQueryFilter {
    return {
        ssearch: params['ssearch'],
        // @tpm-schematics:start-region("new-ds-query-filters-section")
        // example: status: params['status'],
        // @tpm-schematics:end-region("new-ds-query-filters-section")
    }
}


// @tpm-schematics:start-region("bottom-file-section")
// @tpm-schematics:end-region("bottom-file-section")
