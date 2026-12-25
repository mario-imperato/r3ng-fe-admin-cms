/**
 * Download a file that lives at a URL, by clicking a transient anchor element.
 *
 * Why an anchor and not `fetch`/`HttpClient`: the files are on external object storage (e.g. S3)
 * whose URL the record carries directly. A cross-origin XHR to such a URL is blocked by the
 * browser's CORS read rule unless the bucket sends `Access-Control-Allow-Origin` — and in this app
 * that failure arrives as HTTP status 0, which the global loading interceptor turns into a
 * full-page redirect. A plain anchor navigation isn't subject to the CORS read restriction and
 * never goes through `HttpClient`, so neither problem applies and the file still downloads.
 *
 * Credentials: an anchor is a normal navigation, so the browser attaches cookies by their own
 * rules — a same-origin URL sends the session cookie automatically (no flag needed); a cross-origin
 * one sends only `SameSite=None` cookies. An anchor cannot add request headers, so a route
 * protected by an `Authorization` header (rather than a cookie) can't be downloaded this way.
 */

/**
 * Whether the browser is likely to render `contentType` inline (preview) rather than download it.
 * A heuristic over the common inline-renderable families (images, media, text, PDF); anything else
 * — including an empty or unknown type — is treated as a download. A type misjudged as a download
 * but which the browser actually previews would open in the current tab; the families below cover
 * the realistic cases.
 */
export function rendersInline(contentType?: string): boolean {
  const type = (contentType ?? '').trim().toLowerCase();
  return type.startsWith('image/')
    || type.startsWith('video/')
    || type.startsWith('audio/')
    || type.startsWith('text/')
    || type === 'application/pdf';
}

/**
 * The last path segment of `url`, decoded and with any query string / fragment removed — e.g.
 * '.../attachments/abc/Report_v6.pptx?X-Amz-Signature=…' -> 'Report_v6.pptx'. This is what the
 * browser itself uses to name a cross-origin download, so it is the natural default save name.
 * Returns '' when there is no usable segment.
 */
export function fileNameFromUrl(url: string): string {
  if (!url) {
    return '';
  }
  try {
    const path = new URL(url, window.location.href).pathname;
    return decodeURIComponent(path.split('/').filter(Boolean).pop() ?? '');
  } catch {
    // Non-parseable url: strip query/hash by hand and take the last segment.
    const last = url.split(/[?#]/)[0].split('/').filter(Boolean).pop() ?? '';
    try {
      return decodeURIComponent(last);
    } catch {
      return last;
    }
  }
}

/** Options for {@link downloadUrl}. All optional; see the field notes and the function doc. */
export interface DownloadUrlOptions {
  /**
   * The save name (the anchor's `download` attribute). When omitted it defaults to the url's last
   * path segment ({@link fileNameFromUrl}). For a SAME-ORIGIN (or blob:/data:) url the attribute
   * both forces a download — even for a previewable type — and sets this name; for a CROSS-ORIGIN
   * url the browser ignores it, downloading per the response headers and naming the file from the
   * url's last segment anyway, so the default matches what the browser already does there.
   */
  fileName?: string;
  /**
   * The file's content type, used only to decide whether to open in a new tab (see the function
   * doc and {@link rendersInline}). It does not change the saved bytes or name.
   */
  contentType?: string;
}

/**
 * Trigger a browser download of `url` via a transient anchor (see the file header for why this is
 * used instead of fetching the bytes). The anchor is never added to the document, so nothing
 * accumulates in the DOM and there is nothing to revoke.
 *
 * `target=_blank` is set ONLY when `opts.contentType` is one the browser renders inline (see
 * {@link rendersInline}): for those, a same-tab navigation would replace the current app, so a new
 * tab protects it. A type that downloads anyway (office docs, archives, unknown/binary) omits
 * target, so it doesn't flash a blank tab open and closed. A falsy `url` is a no-op.
 */
export function downloadUrl(url: string, opts: DownloadUrlOptions = {}): void {
  if (!url) {
    return;
  }
  const anchor = document.createElement('a');
  anchor.href = url;
  const name = opts.fileName?.trim() || fileNameFromUrl(url);
  if (name) {
    anchor.download = name;
  }
  if (rendersInline(opts.contentType)) {
    anchor.target = '_blank';
    anchor.rel = 'noopener';
  }
  anchor.click();
}
