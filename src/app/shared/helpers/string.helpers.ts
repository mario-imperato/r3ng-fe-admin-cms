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

