
/*
 * Example:
    pageActions : FloatBarAction[] = [
        { "icon": "info_outline", "label": "info generali", "command": "general-detail", status: "primary" },
        { "icon": "place_outline", "label": "referente", "command": "place-detail", status: "primary" },
        { "icon": "event_outline", "label": "eventi", "command": "events-detail", status: "primary" },
        { "icon": "notes", "label": "notes", "command": "notes-detail", status: "primary" },
    ]
 */

export interface PageBarAction {
    icon: string,
    label: string,
    command: string,
    status: string,
    // Optional secondary actions shown in a sub-bar when this action is the active one.
    // Only one level is used. Each sub-action reuses this same shape; `status: 'active'`
    // makes it clickable, `status: 'not-active'` renders it disabled/faded.
    subActions?: PageBarAction[]
}

// Relayed from a sub-bar click to the active form. `seq` makes each click a distinct
// value, so clicking the same command twice still triggers the receiving form's effect.
export interface SubBarCommand {
    cmd: string,
    seq: number
}