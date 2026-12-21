// Shared builders for the uploader components' request bodies. All three uploaders POST the same
// multipart shapes, so the assembly lives here instead of being duplicated:
//   - buildUploadFormData          — single part (the original bytes); no image processing.
//   - buildMultipartUploadFormData — N named parts (a main + variants); used after scaling/cropping.
//   - buildFileUploadFormData      — picks between them: scales an image when a spec is given, else
//                                    falls back to the single-part body.

import {
  ImageSpec,
  ScaledImagePart,
  fileNameForFormat,
  scaleImageToSpecParts,
} from '../../helpers/img.helpers';

/**
 * The minimal file metadata the `file-info` part needs. A full `ImageInfo` (img.helpers) satisfies
 * it structurally; a non-image upload can pass nothing (dimensions fall back to -1).
 */
export interface UploadFileInfo {
  contentType?: string;
  width?: number;
  height?: number;
}

/**
 * Build the multipart FormData for a single-file upload in the shape the server expects:
 *   - `file`       — the bytes (`blob`), named after `file`
 *   - `file-info`  — JSON with contentType + source width/height (missing dims => -1)
 *   - `file-parts` — the CSV of part names, here just 'file'
 *
 * `blob` carries the bytes (e.g. a re-read Blob) while `file` provides the name/type; pass the
 * same object for both when the File is uploaded directly.
 */
export function buildUploadFormData(file: File, blob: Blob, info?: UploadFileInfo): FormData {
  const formData = new FormData();
  formData.append('file', blob, file.name);
  formData.append('file-info', JSON.stringify({
    contentType: info?.contentType || blob.type || file.type || 'application/octet-stream',
    width: Math.round(info?.width ?? 0) || -1,
    height: Math.round(info?.height ?? 0) || -1,
  }));
  formData.append('file-parts', 'file');
  return formData;
}

/** True for raster image types the browser can decode onto a canvas for scaling. */
export function isScalableImage(file: File): boolean {
  return /^image\/(jpeg|png|webp|gif|bmp)$/i.test(file.type);
}

/**
 * Assemble a multi-part upload body from named image parts in the shape the server expects:
 *   - each part's blob under its name ('file' for the main image, '<name>' for a variant),
 *   - its dimensions under '<name>-info' (contentType from the blob, missing dims => -1),
 *   - an optional 'metadata' JSON blob (e.g. EXIF), and
 *   - a 'file-parts' CSV naming the parts in order.
 * The main part keeps `fileName`; variants are stored as '<part>_<fileName>'. Shared by the crop
 * uploader and the scaling path of the file uploaders.
 */
export function buildMultipartUploadFormData(
  fileName: string,
  parts: ScaledImagePart[],
  metadata?: unknown,
): FormData {
  const formData = new FormData();
  const names: string[] = [];
  for (const p of parts) {
    formData.append(p.name, p.blob, p.name === 'file' ? fileName : `${p.name}_${fileName}`);
    formData.append(`${p.name}-info`, JSON.stringify({
      contentType: p.blob.type,
      width: p.width || -1,
      height: p.height || -1,
    }));
    names.push(p.name);
  }
  if (metadata !== undefined && metadata !== null) {
    formData.append('metadata', JSON.stringify(metadata));
  }
  formData.append('file-parts', names.join(','));
  return formData;
}

/**
 * Build the upload body for a dropped/picked file. When `spec` is set AND the file is a scalable
 * image, the image is fitted within the spec's box (aspect ratio preserved, no crop) and sent with
 * its variants as a multi-part body; otherwise — no spec, a non-image file, or any scaling failure
 * — the original bytes are sent as a single part. Async because image scaling is async.
 */
export async function buildFileUploadFormData(
  file: File,
  blob: Blob,
  info?: UploadFileInfo,
  spec?: ImageSpec | null,
  // The image-scaling step, injectable for tests (the Angular unit-test runner cannot mock the
  // module-level import). Defaults to the real canvas pipeline; callers never pass this.
  scaleParts: (source: Blob, spec: ImageSpec) => Promise<ScaledImagePart[]> = scaleImageToSpecParts,
): Promise<FormData> {
  if (spec && isScalableImage(file)) {
    try {
      const parts = await scaleParts(blob, spec);
      return buildMultipartUploadFormData(fileNameForFormat(file.name, spec.format), parts);
    } catch (err) {
      console.error('buildFileUploadFormData: image scaling failed; uploading original', err);
    }
  }
  return buildUploadFormData(file, blob, info);
}
