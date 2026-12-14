var ApiMessages : Map<number, string> = new Map<number, string>([
    [200, "operazione terminata con successo..."],
    [500, "errore interno di sistema..."],
    [501, "errore interno di sistema..."],
    // @tpm-schematics:start-region("dictionary-entries")
    // @tpm-schematics:end-region("dictionary-entries")
])

export function GetMessageFor(aStatusCode: number) : string {
    if (ApiMessages.has(aStatusCode)) {
        return ApiMessages.get(aStatusCode)!
    }

    return `${aStatusCode} error (please update dictionary)`
}
