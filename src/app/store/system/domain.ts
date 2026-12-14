import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"

import {App} from "../commons/app"
import {SysInfo} from "../commons/sys-info"

// @tpm-schematics:start-region("top-file-section")
import {FormResponse} from "../../shared/helpers/form.helpers";
// @tpm-schematics:end-region("top-file-section")

// @tpm-schematics:start-region("endpoint-config-section")

export const DomainEndpointConfig = {
    hostDomain: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/core/{0}/{1}/{2}/{3}/host/domain`,
};

export interface DomainFormResponse extends FormResponse {
    document: Partial<Domain>
}

// @tpm-schematics:end-region("endpoint-config-section")

export interface Domain {
_id: string
_bid: string
_et: string
name: string
description: string
langs: string
apps: App[]
sys_info: SysInfo

// @tpm-schematics:start-region("interface-section")
// @tpm-schematics:end-region("interface-section")
}

export interface DomainDSQueryResponse {
    records: number
    data: Domain[]
}

export class DomainDSQueryFilter {
    ssearch: string = ""
    // @tpm-schematics:start-region("ds-query-filters-section")
    // @tpm-schematics:end-region("ds-query-filters-section")
}

type Params = {
    [key: string]: any;
};

export function NewDomainDSQueryFilter(params: Params) :  DomainDSQueryFilter {
    return {
        ssearch: params['ssearch'],
        // @tpm-schematics:start-region("new-ds-query-filters-section")
        // example: status: params['status'],
        // @tpm-schematics:end-region("new-ds-query-filters-section")
    }
}


// @tpm-schematics:start-region("bottom-file-section")
// @tpm-schematics:end-region("bottom-file-section")
