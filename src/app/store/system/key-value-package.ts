import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"
import {KeyValue} from "./key-value"
import {SysInfo} from "../commons/sys-info"

// @tpm-schematics:start-region("top-file-section")

export class KVPNames {
  public static readonly KVP_THEME = 'theme';
  public static readonly KVP_APPS = 'apps';
  public static readonly KVP_CARD_TAG = 'card-tag';
  public static readonly KVP_CARD_GROUP = 'card-group';
}

// @tpm-schematics:end-region("top-file-section")

// @tpm-schematics:start-region("endpoint-config-section")

export const KeyValuePackageEndpointConfig = {
// Put in here your configs.....
 // query: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/core/{0}/{1}/{2}/{3}/files/{4}/rows`,
};

// @tpm-schematics:end-region("endpoint-config-section")

export interface KeyValuePackage {
_id: string
_bid: string
scope: string
_et: string
category: string
is_system: boolean
description: string
inherited: boolean
properties: KeyValue[]
sys_info: SysInfo

// @tpm-schematics:start-region("interface-section")
// @tpm-schematics:end-region("interface-section")
}

export interface KeyValuePackageDSQueryResponse {
    records: number
    data: KeyValuePackage[]
}

export class KeyValuePackageDSQueryFilter {
    ssearch: string = ""
    // @tpm-schematics:start-region("ds-query-filters-section")
    // @tpm-schematics:end-region("ds-query-filters-section")
}

type Params = {
    [key: string]: any;
};

export function NewKeyValuePackageDSQueryFilter(params: Params) :  KeyValuePackageDSQueryFilter {
    return {
        ssearch: params['ssearch'],
        // @tpm-schematics:start-region("new-ds-query-filters-section")
        // example: status: params['status'],
        // @tpm-schematics:end-region("new-ds-query-filters-section")
    }
}


// @tpm-schematics:start-region("bottom-file-section")

export function getKeyValuePackagePropertyFromPackage(kvps: Partial<KeyValuePackage>[], p: string, n : string) : string {
    for (var kvp of kvps) {
        if (kvp._bid == p) {
            return getKeyValuePackageProperty(kvp, n)
        }
    }

    return ""
}

export function getKeyValuePackageProperty(kvp: Partial<KeyValuePackage>, n : string) : string {

    if (!kvp.properties) {
        return ""
    }

    for (var p of kvp.properties) {
        if (p.key == n) {
            return p.value
        }
    }

    return ""
}

// @tpm-schematics:end-region("bottom-file-section")
