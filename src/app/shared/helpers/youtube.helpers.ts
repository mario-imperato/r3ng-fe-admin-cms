/**
 * Helpers for working with YouTube video ids: normalizing user input (a bare id or a pasted URL)
 * into the canonical 11-character id, and building thumbnail / watch URLs from it.
 */

// A YouTube video id is exactly 11 chars from [A-Za-z0-9_-].
const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;

/** True when `value` is already a bare, valid 11-char YouTube video id. */
export function isVideoId(value: string): boolean {
  return VIDEO_ID_RE.test((value ?? '').trim());
}

/**
 * Normalize user input into a YouTube video id, or null when it isn't one. Accepts a bare id, or a
 * URL in any of the common shapes — `watch?v=ID`, `youtu.be/ID`, `shorts/ID`, `embed/ID`, `live/ID`,
 * `v/ID` — on youtube.com, youtube-nocookie.com or youtu.be. Anything else yields null.
 */
export function parseVideoId(input: string): string | null {
  const s = (input ?? '').trim();
  if (!s) {
    return null;
  }
  if (VIDEO_ID_RE.test(s)) {
    return s;
  }
  let url: URL;
  try {
    url = new URL(s);
  } catch {
    return null; // not a bare id and not a parseable URL
  }
  const host = url.hostname.replace(/^www\./, '').toLowerCase();

  if (host === 'youtu.be') {
    const id = url.pathname.split('/').filter(Boolean)[0];
    return id && VIDEO_ID_RE.test(id) ? id : null;
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    const v = url.searchParams.get('v');
    if (v && VIDEO_ID_RE.test(v)) {
      return v;
    }
    // Path-style ids: /shorts/ID, /embed/ID, /live/ID, /v/ID.
    const parts = url.pathname.split('/').filter(Boolean);
    const idx = parts.findIndex((p) => ['shorts', 'embed', 'live', 'v'].includes(p));
    const id = idx >= 0 ? parts[idx + 1] : undefined;
    return id && VIDEO_ID_RE.test(id) ? id : null;
  }

  return null;
}

/**
 * Thumbnail image URL for a video id. These are plain `<img>` sources (no iframe), so they're cheap
 * to show one-per-row. `mqdefault` (320×180) is a good default for a list.
 */
export function thumbnailUrl(
  id: string,
  quality: 'default' | 'mqdefault' | 'hqdefault' | 'sddefault' | 'maxresdefault' = 'mqdefault',
): string {
  return `https://img.youtube.com/vi/${id}/${quality}.jpg`;
}

/** The public watch URL for a video id. */
export function watchUrl(id: string): string {
  return `https://www.youtube.com/watch?v=${id}`;
}
