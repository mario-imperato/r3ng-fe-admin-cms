import * as app_globals from '../../app.globals'
import * as string_helpers from "../../shared/helpers/string.helpers"
import {UserRole} from "../commons/user-role"
import {SysInfo} from "../commons/sys-info"
import {FileRef} from "../commons/file-ref"

// @tpm-schematics:start-region("top-file-section")
import {FormResponse} from "../../shared/helpers/form.helpers";
import {APP_CONFIG_CONST} from "../../app.globals";
// @tpm-schematics:end-region("top-file-section")

// @tpm-schematics:start-region("endpoint-config-section")

export const UserEndpointConfig = {
  logIn: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/core/{0}/{1}/{2}/{3}/host/user/login`,
  logOut: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/core/{0}/{1}/{2}/{3}/host/user/logout`,
  whoAmi: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/core/{0}/{1}/{2}/{3}/host/user`,
  myInfo: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/core/{0}/{1}/{2}/{3}/host/user/info`,
  myPicture: `${app_globals.APP_CONFIG_CONST.apiBaseUrl}/core/{0}/{1}/{2}/{3}/host/user/picture`,
};

export interface UserFormResponse extends FormResponse {
    document: Partial<User>
}

// @tpm-schematics:end-region("endpoint-config-section")

export interface User {
_id: string
nickname: string
_et: string
firstname: string
lastname: string
email: string
password: string
roles: UserRole[]
sys_info: SysInfo
profile_picture: FileRef

// @tpm-schematics:start-region("interface-section")
// @tpm-schematics:end-region("interface-section")
}

export interface UserDSQueryResponse {
    records: number
    data: User[]
}

export class UserDSQueryFilter {
    ssearch: string = ""
    // @tpm-schematics:start-region("ds-query-filters-section")
    // @tpm-schematics:end-region("ds-query-filters-section")
}

type Params = {
    [key: string]: any;
};

export function NewUserDSQueryFilter(params: Params) :  UserDSQueryFilter {
    return {
        ssearch: params['ssearch'],
        // @tpm-schematics:start-region("new-ds-query-filters-section")
        // example: status: params['status'],
        // @tpm-schematics:end-region("new-ds-query-filters-section")
    }
}


// @tpm-schematics:start-region("bottom-file-section")

export interface UserAppRoleDefinition {
    domain : string
    site : string
    appId: string
    appType: string
    appRoles: string
}

export function getAppRoleDefinitionsFromRole(role: UserRole): UserAppRoleDefinition[] {

    let appsInfo: UserAppRoleDefinition[] = []
    if (role.apps) {
        const apps = role.apps.split(";")
        for (const a of apps) {
            const appRecord = a.split(":")
            let appDef = {
                domain: role.domain,
                site: role.site,
                appType: (appRecord.length > 1) ? appRecord[1] : "*",
                appId: appRecord[0],
                appRoles: (appRecord.length > 2) ? appRecord[2] : "*",
            }

            appsInfo.push(appDef);
        }
    }

    return appsInfo
}


export function GetFirstRoleInApp(user: Partial<User>, domain: string, site: string, appType: string, appId: string) : string {
    if (user.roles) {
        for (const r of user.roles) {

            if (r.domain != "*" && r.domain != domain) {
                continue
            }

            if (r.site != "*" && r.site != site && site != "*" && site != "star") {
                continue
            }

            let appsInRole = getAppRoleDefinitionsFromRole(r)
            for (const ar of appsInRole) {

                if (ar.appType != "*" && ar.appType != appType) {
                    continue
                }

                if (ar.appId != "*" && ar.appId != appId) {
                    continue
                }

                if (ar.appRoles == "*") {
                    return ar.appRoles
                }
                let appRolesArray = ar.appRoles.split(",")
                return appRolesArray[0]
            }
        }
    }
    return ""
}

export function HasRole(user: Partial<User>, domain: string, site: string, appType: string, appId: string, ...appRoles: string[]) : boolean {
    if (user.roles) {
        for (const r of user.roles) {

            if (r.domain != "*" && r.domain != domain) {
                continue
            }

            if (r.site != "*" && r.site != site && site != "*" && site != "star") {
                continue
            }

            let appsInRole = getAppRoleDefinitionsFromRole(r)
            for (const ar of appsInRole) {

                if (ar.appType != "*" && ar.appType != appType) {
                    continue
                }

                if (ar.appId != "*" && ar.appId != appId) {
                    continue
                }

                // roles have been specified and the user doesn't have a role wildcard...
                if (appRoles && appRoles.length > 0 && ar.appRoles != "*") {
                    for (const r of appRoles) {
                        let appRolesArray = ar.appRoles.split(",")
                        for (const ur of appRolesArray) {
                            if (r == ur) {
                                return true
                            }
                        }
                    }
                    return false
                }

                return true
            }
        }
    }
    return false
}

export function HasAnyRoleInSite(user: Partial<User>, domain: string, site: string, appType: string) : boolean {
    if (user.roles) {
        for (const r of user.roles) {

            if (r.domain != "*" && r.domain != domain) {
                continue
            }

            if (r.site != "*" && r.site != site && site != "*" && site != "star") {
                continue
            }

            let appsInRole = getAppRoleDefinitionsFromRole(r)
            for (const ar of appsInRole) {

                if (ar.appType != "*" && ar.appType != appType) {
                    continue
                }

                return true
            }
        }
    }
    return false
}

// @tpm-schematics:end-region("bottom-file-section")
