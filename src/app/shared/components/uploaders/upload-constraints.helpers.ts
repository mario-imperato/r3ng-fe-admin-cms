// Pure, framework-free helpers shared by the uploader components (the drag-drop `file-upload`
// and the future single-file uploader). No Angular, no DOM, no component state — just
// (constraints, file) in and a decision out — so they are trivially unit-testable and reused
// across both interaction models. The stateful parts (the max-file COUNT limit, which depends
// on what is already queued) stay in the components; only the per-file size/type rules live here.

/**
 * Optional, per-use constraints on which files may be dropped/picked. Every field is optional and
 * defaults to "no limit": an empty/absent config accepts every file.
 */
export interface FileUploadConstraints {
  /**
   * Max number of files that may be queued at once (across repeated drops). Set to 1 for a
   * single-file uploader. <= 0 or absent => unlimited. Enforced by the component (it needs the
   * current queue count), not by {@link rejectionReason}.
   */
  maxFiles?: number;
  /** Max size in bytes for a single file. <= 0 or absent => no size limit. */
  maxFileSize?: number;
  /**
   * Allowed file types. Each entry is one of:
   *   - a file extension: '.png' or 'png'
   *   - a full MIME type: 'image/png'
   *   - a MIME wildcard:  'image/*'
   * Matching is case-insensitive; a file is accepted if it matches ANY entry. Empty/absent
   * => every type is accepted.
   */
  accept?: string[];
}

/** A file rejected on drop/pick, with a human-readable reason (for the inline list + output). */
export interface RejectedFile {
  file: File;
  reason: string;
}

/** Human-readable byte size for hints and rejection messages (e.g. '20.0 MB'). */
export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) {
    return '0 B';
  }
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const v = bytes / Math.pow(1024, i);
  return `${i === 0 ? v : v.toFixed(1)} ${units[i]}`;
}

/**
 * True when `file` matches at least one `accept` token (extension, full MIME, or MIME wildcard).
 * Case-insensitive. An empty `accept` list is treated as "accept all" (returns true).
 */
export function fileTypeAccepted(file: File, accept: string[]): boolean {
  if (!accept || accept.length === 0) {
    return true;
  }
  const name = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();
  const ext = name.includes('.') ? name.slice(name.lastIndexOf('.')) : ''; // includes leading dot

  return accept.some((raw) => {
    const token = (raw ?? '').trim().toLowerCase();
    if (!token) {
      return false;
    }
    // MIME token (contains a slash): exact 'type/subtype' or 'type/*' wildcard.
    if (token.includes('/')) {
      if (token.endsWith('/*')) {
        return mime.startsWith(token.slice(0, token.indexOf('/') + 1));
      }
      return mime === token;
    }
    // Extension token: '.png' or bare 'png'.
    const wantExt = token.startsWith('.') ? token : `.${token}`;
    return ext === wantExt;
  });
}

/**
 * The reason `file` fails the per-file constraints (size, type), or null when it passes. The
 * max-file COUNT limit is NOT checked here — it is stateful (depends on the current queue) and
 * is enforced by the component. With no size/type constraints set, this always returns null.
 */
export function rejectionReason(constraints: FileUploadConstraints, file: File): string | null {
  const max = constraints.maxFileSize ?? 0;
  if (max > 0 && file.size > max) {
    return `supera il limite di ${formatBytes(max)} (${formatBytes(file.size)})`;
  }

  const accept = constraints.accept ?? [];
  if (accept.length > 0 && !fileTypeAccepted(file, accept)) {
    return 'tipo di file non consentito';
  }

  return null;
}

/** One-line summary of the active constraints for the drop-zone hint ('' when unconstrained). */
export function constraintsHintText(constraints: FileUploadConstraints): string {
  const parts: string[] = [];
  const accept = constraints.accept ?? [];
  if (accept.length > 0) {
    parts.push(accept.join(', '));
  }
  if ((constraints.maxFileSize ?? 0) > 0) {
    parts.push(`max ${formatBytes(constraints.maxFileSize!)}`);
  }
  if ((constraints.maxFiles ?? 0) > 0) {
    parts.push(constraints.maxFiles === 1 ? 'un solo file' : `max ${constraints.maxFiles} file`);
  }
  return parts.join(' · ');
}
