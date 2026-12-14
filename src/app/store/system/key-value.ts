import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"

// @tpm-schematics:start-region("top-file-section")
// @tpm-schematics:end-region("top-file-section")

// @tpm-schematics:start-region("endpoint-config-section")

export const KeyValueEndpointConfig = {
    query: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/core/{0}/{1}/{2}/{3}/properties`,
};

// @tpm-schematics:end-region("endpoint-config-section")

export interface KeyValue {
key: string
value: string
order: number
kind: string
name: string
description: string
hint: string
icon: string
status: string
sys_name: string

// @tpm-schematics:start-region("interface-section")
// @tpm-schematics:end-region("interface-section")
}

export interface KeyValueDSQueryResponse {
    records: number
    data: KeyValue[]
}

export class KeyValueDSQueryFilter {
    ssearch: string = ""
    // @tpm-schematics:start-region("ds-query-filters-section")
    // @tpm-schematics:end-region("ds-query-filters-section")
}

type Params = {
    [key: string]: any;
};

export function NewKeyValueDSQueryFilter(params: Params) :  KeyValueDSQueryFilter {
    return {
        ssearch: params['ssearch'],
        // @tpm-schematics:start-region("new-ds-query-filters-section")
        // example: status: params['status'],
        // @tpm-schematics:end-region("new-ds-query-filters-section")
    }
}


// @tpm-schematics:start-region("bottom-file-section")

export interface KeyValueApp {
    id: string
    name: string
    description: string
    icon: string
    url: string
    hint: string
    current: boolean
    disabled: boolean
    sys_name: string
}

export function getAppDefinitionFromKeyValue(domain : string, site: string, siteScope: string, language: string, kv : KeyValue) : KeyValueApp {
    return  {
        id: kv.key,
        icon: kv.icon,
        url: string_helpers.format(kv.value, domain, site, siteScope, language),
        name: kv.name,
        description: kv.description,
        hint: kv.name,
        current: false,
        disabled: kv.status == "disabled",
        sys_name: kv.sys_name,
    }
}

// @tpm-schematics:end-region("bottom-file-section")
