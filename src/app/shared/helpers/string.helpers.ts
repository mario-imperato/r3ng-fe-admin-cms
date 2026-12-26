export function format(fmt: string, ...params: any[]): string {
  // const args = arguments;
  const s = fmt.replace(/{(\d+)}/g, (match, ndx) => {
    return typeof params[ndx] !== 'undefined' ? params[ndx] : match;
  });
  return s;
}

export function sprintf(format: string, ...args: string[]) {
    let i: number = 0;
    return format.replace(/%s/g, () => args[i++]);
}

/**
 * Truncate `value` to its last `limit` characters, prefixed with `ellipsis`, when it is longer —
 * e.g. truncateStart('6b2979d6d7fcb77e4f45868167', 10) => '…4f45868167'. Keeps the TAIL of the
 * string (useful for ids/paths shown in a narrow cell, where a leading ellipsis signals "there's
 * more at the start"). Shorter/empty values are returned unchanged.
 */
export function truncateStart(value: string | null | undefined, limit = 10, ellipsis = '…'): string {
    if (!value) {
        return '';
    }
    return value.length <= limit ? value : ellipsis + value.slice(value.length - limit);
}

/**
 * Returns the visible text of an HTML fragment: tags removed and HTML entities
 * decoded (e.g. "<p>a&amp;b</p>" -> "a&b"). Used to count/validate rich-text
 * content by what the user actually sees, not the raw HTML markup length.
 */
export function htmlToVisibleText(html: string): string {
    if (!html) {
        return "";
    }
    if (typeof DOMParser !== "undefined") {
        return new DOMParser().parseFromString(html, "text/html").body.textContent ?? "";
    }
    // Fallback when no DOM is available (e.g. server-side rendering): strip tags only.
    return html.replace(/<[^>]*>/g, "");
}

