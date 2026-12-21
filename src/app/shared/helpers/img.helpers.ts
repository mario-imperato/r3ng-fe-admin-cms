// Deprecated.
// import {ExifData, ExifParserFactory, ExifTags} from "ts-exif-parser";

/**
 * Output encoding for a produced image. Mirrors ngx-image-cropper's `OutputFormat` as a plain
 * string union so this module depends on neither the cropper nor the store. The two unions are
 * identical, so an `ImageSpec.format` still binds directly to the cropper's `[format]` input
 * (and stays assignable even if the cropper later adds a format, since ours is then a subset).
 */
export type ImageOutputFormat = 'png' | 'jpeg' | 'bmp' | 'webp' | 'ico';

const semLogContext = "image-info::"
export class ImageInfo {
    fileName: any;
    size: number = 0;
    contentType: string = 'application/octet-stream';
    width: number = 0;
    height: number = 0;
    fileObj: any;
    // exifInfo: ExifTags | undefined
    exifInfo: any;

    constructor(fn: string = '', file: any = undefined) {
        this.fileName = fn;
        if (fn && fn != '') {
            this.fileObj = file;
            this.size = file.size;
            this.contentType = file.type;

            this.getExInfo(file);
        }
    }

    getExInfo(file: File) {
        file.arrayBuffer().then((data) => {
            /* Deprecated
            const exifParser = ExifParserFactory.create(data);
            const exifInfo = exifParser.parse();
            if (exifInfo?.tags) {
              this.exifInfo = exifInfo.tags;
              console.log(semLogContext + 'ex-info', JSON.stringify(this.exifInfo));
            }
            */
        });
    }
}

export async function fileToImageInfo(f: File, scaleTo?: number): Promise<ImageInfo> {
  const fn = f.name.toUpperCase();

  if (f.type == 'image/jpeg' || f.type == 'image/png') {
    return await getImageInfo(f, scaleTo);
  }

  return new ImageInfo(f.name, f);
}

async function getImageInfo(f: File, maxSquare: number | undefined): Promise<ImageInfo> {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      let newWidth = img.width;
      let newHeight = img.height;
      if (maxSquare && maxSquare > 0 && (img.width > maxSquare || img.height > maxSquare)) {
        if (img.height > img.width) {
          newHeight = maxSquare;
          newWidth = (img.width / img.height) * maxSquare;
        } else if (img.width >= img.width) {
          newHeight = maxSquare;
          newWidth = (img.height / img.width) * maxSquare;
        }

        let canvas = document.createElement('canvas');
        canvas.width = newWidth;
        canvas.height = newHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = 'white';
          ctx.fillRect(0, 0, newWidth, newHeight);
          ctx.drawImage(img, 0, 0, newWidth, newHeight);

          const resized = dataUrlToFile(canvas.toDataURL(f.type), `resized-${f.name}`);
          if (resized) {
            f = resized;
          }
        }
      }

      const imageInfo = new ImageInfo();
      imageInfo.width = newWidth;
      imageInfo.height = newHeight;
      imageInfo.fileName = f.name;
      imageInfo.size = f.size;
      imageInfo.contentType = f.type;
      imageInfo.fileObj = f;
      resolve(imageInfo);
    };

    img.onerror = (error) => {
      reject(error);
    };

    img.src = URL.createObjectURL(f);
  });
}

function dataUrlToFile(data: string, filename: string) {
  if (!Uint8Array || !File || !data) {
    return;
  } else if (data.indexOf(';base64,') === -1) {
    const parts = data.split(',');
    const contentType = parts[0].split(':')[1];
    const raw = parts[1];

    return new File([raw], filename, { type: contentType });
  }

  const parts = data.split(';base64,');
  const contentType = parts[0].split(':')[1];
  const raw = window.atob(parts[1]);
  const rawLength = raw.length;
  const uInt8Array = new Uint8Array(rawLength);

  for (let i = 0; i < rawLength; ++i) {
    uInt8Array[i] = raw.charCodeAt(i);
  }

  return new File([uInt8Array], filename, { type: contentType });
}

/**
 * One additional, smaller version of the uploaded image, produced on the client.
 * `name` is the FormData field it is appended under (e.g. 'icon'); `scale` is a
 * 0..1 factor applied to the main ("best") cropped output.
 */
export interface ImageVariantSpec {
    name: string;
    scale: number;
}

/**
 * Describes how an image kind is cropped, sized and (optionally) fanned out into
 * smaller client-generated variants. Centralises the per-kind numbers so callers
 * pass one object instead of loose `aspectRatio` / `width` / `height` inputs.
 */
export interface ImageSpec {
    /** Crop shape (width / height). */
    aspectRatio: number;
    /** Max output width in px (the cropper's `resizeToWidth` bound). */
    maxWidth: number;
    /** Max output height in px (`resizeToHeight`). Keep == maxWidth / aspectRatio so they agree. */
    maxHeight: number;
    /** Output encoding for the main image and every variant. */
    format: ImageOutputFormat;
    /** Encode quality 0..100 (ngx-image-cropper scale). Defaults to ~92 when omitted. */
    quality?: number;
    /** When true, a crop smaller than the bounds is NOT upscaled. */
    onlyScaleDown?: boolean;
    /**
     * Extra scaled-down versions to also produce and upload. Empty/absent => only
     * the best image is uploaded. Typically 0 or 1 (an icon).
     */
    variants?: ImageVariantSpec[];
    /**
     * Destination category this crop serves. Stored on the produced variants (`FileInfo.role`)
     * so the read side ({@link bestVariant}) can tell crops apart. Optional: a one-off or
     * fallback crop may be anonymous; the {@link IMAGE_CATEGORIES} entries always set it.
     */
    role?: ImageCategory;
    /**
     * Source width below which the crop is still accepted but will look soft on large / HiDPI
     * screens — used to warn at upload time (see {@link sourceWidthWarning}). Optional; set on
     * the catalog entries.
     */
    recommendedMinSourceWidth?: number;
    /**
     * On-screen cropper width — any CSS width value (e.g. '50%', '400px').
     * Display only; does not affect the output. Defaults to '50%'.
     */
    canvasWidth?: string;
    /**
     * On-screen cropper max-height in px. Display only; does not affect the output.
     * Defaults to 500.
     */
    canvasMaxHeight?: number;
}

/** Fallback spec used when a caller provides none (matches the historical defaults). */
export const DEFAULT_IMAGE_SPEC: ImageSpec = {
    aspectRatio: 4 / 3,
    maxWidth: 400,
    maxHeight: 300,
    format: 'jpeg',
};

/* ===========================================================================
 * Image categories (the upload-time crop + size ladder per destination)
 *
 * Each upload belongs to exactly ONE category. The category fixes the crop shape and the
 * width ladder; the upload produces the top width plus the smaller rungs, and `onlyScaleDown`
 * means a source narrower than a rung is NOT upscaled (small photos simply yield fewer rungs).
 * The produced copies are stored as `FileSet.variants` (each with its `wd`), tagged with the
 * category `role`. On the read side, `bestVariant` selects a rung by the slot's width.
 *
 * Knowing the destination up front removes the need for a generic ladder. Each category is just
 * an {@link ImageSpec} with its `role` and `recommendedMinSourceWidth` set:
 *   - hero    = full-bleed banners (landing carousel, article top image). 16:9, up to 2560.
 *   - content = everything editorial that shares one source photo: home card, media card,
 *               in-article figure, list thumbnail. 3:2, up to 1440 (the in-article figure, at
 *               720 CSS x 2, is the largest member — not the card, which alone would stop ~1200).
 *   - avatar  = the user profile picture. Square, small, no ladder (a single 300px output).
 *   - gallery = card gallery images uploaded WITHOUT a crop step (app-file-upload /
 *               single-file-upload). The image is fitted whole into a SQUARE 1600 box (aspect
 *               ratio preserved, see {@link fitImageToSpec}), so the box caps the longest side for
 *               any orientation. `aspectRatio` is unused here. Ladder 1600 / 800 / 400.
 * A photo needed in two places is uploaded twice (once per category), not shared across both.
 * =========================================================================== */

export type ImageCategory = 'hero' | 'content' | 'avatar' | 'gallery';

/**
 * Build the smaller rungs of a ladder from absolute target widths, expressed as scale factors
 * of `maxWidth` (the shape the cropper's {@link ImageVariantSpec} expects). Names are `w<width>`.
 * Widths >= maxWidth or <= 0 are dropped; result is ordered largest-first.
 */
function ladderVariants(maxWidth: number, lowerWidths: number[]): ImageVariantSpec[] {
    return lowerWidths
        .filter((w) => w > 0 && w < maxWidth)
        .sort((a, b) => b - a)
        .map((w) => ({ name: `w${w}`, scale: Number((w / maxWidth).toFixed(4)) }));
}

/**
 * The upload categories. `maxWidth`/`maxHeight` are the top rung (height kept at
 * maxWidth / aspectRatio so they agree); `variants` are the smaller rungs. Tune widths here in
 * one place — the crop/upload component and `bestVariant` both follow from this.
 */
export const IMAGE_CATEGORIES: Record<ImageCategory, ImageSpec> = {
    // Full-bleed hero: 16:9, ladder 2560 / 1920 / 1280 / 640.
    hero: {
        role: 'hero',
        aspectRatio: 16 / 9,
        maxWidth: 2560,
        maxHeight: Math.round(2560 / (16 / 9)), // 1440
        format: 'webp',
        quality: 82,
        onlyScaleDown: true,
        recommendedMinSourceWidth: 1920,
        variants: ladderVariants(2560, [1920, 1280, 640]),
        canvasWidth: '80%',
        canvasMaxHeight: 520,
    },
    // Editorial content (card / media card / article figure / thumb): 3:2, ladder 1440 / 768 / 400.
    content: {
        role: 'content',
        aspectRatio: 3 / 2,
        maxWidth: 1440,
        maxHeight: Math.round(1440 / (3 / 2)), // 960
        format: 'webp',
        quality: 82,
        onlyScaleDown: true,
        recommendedMinSourceWidth: 1200,
        variants: ladderVariants(1440, [768, 400]),
        canvasWidth: '70%',
        canvasMaxHeight: 460,
    },
    // Card gallery images, uploaded WITHOUT a crop step: the image is fitted whole into a square
    // 1600 box (aspect ratio preserved), so the longest side is capped at 1600 for any orientation.
    // `aspectRatio` is unused by the no-crop path (kept at 1 for documentation). Ladder 1600/800/400.
    gallery: {
        role: 'gallery',
        aspectRatio: 1,
        maxWidth: 1600,
        maxHeight: 1600,
        format: 'webp',
        quality: 82,
        onlyScaleDown: true,
        recommendedMinSourceWidth: 1200,
        variants: ladderVariants(1600, [800, 400]),
    },
    // User profile picture: square, single 300px output (no ladder). Was an inline spec on the
    // profile-picture form; moved here so every real crop is a named category.
    avatar: {
        role: 'avatar',
        aspectRatio: 1,
        maxWidth: 300,
        maxHeight: 300,
        format: 'jpeg',
        onlyScaleDown: true,
        recommendedMinSourceWidth: 300,
        variants: [],
    },
};

/** The spec for a category (typed convenience over the record). */
export function imageCategorySpec(role: ImageCategory): ImageSpec {
    return IMAGE_CATEGORIES[role];
}

/**
 * The full set of target widths a category produces from a source of `sourceWidth`, largest
 * first, clamped so nothing exceeds the source (no upscaling). Handy for a preview of what the
 * upload will generate. When the source is below the category's top rung, the source width
 * itself becomes the top rung.
 */
export function ladderWidthsForSource(role: ImageCategory, sourceWidth: number): number[] {
    const spec = IMAGE_CATEGORIES[role];
    const all = [spec.maxWidth, ...(spec.variants ?? []).map((v) => Math.round(spec.maxWidth * v.scale))];
    const capped = all.filter((w) => w <= sourceWidth);
    // Source smaller than every rung: still emit one copy at the source width.
    if (capped.length === 0) return [Math.max(1, Math.round(sourceWidth))];
    if (capped[0] < Math.min(sourceWidth, spec.maxWidth) && sourceWidth < spec.maxWidth) {
        capped.unshift(Math.round(sourceWidth));
    }
    return Array.from(new Set(capped)).sort((a, b) => b - a);
}

/** A warning string when `sourceWidth` is below the category's recommendation, else null. */
export function sourceWidthWarning(role: ImageCategory, sourceWidth: number): string | null {
    const min = IMAGE_CATEGORIES[role].recommendedMinSourceWidth;
    if (min === undefined || sourceWidth >= min) return null;
    return (
        `This image is ${Math.round(sourceWidth)}px wide — below the ~${min}px ` +
        `recommended for "${role}". It may look soft on large or high-DPI screens.`
    );
}

/**
 * Canonical file extension (no leading dot) for an {@link ImageOutputFormat}.
 * The cropper re-encodes the crop to `image/<format>`, so the stored file's extension
 * must follow the actual bytes, not whatever the original upload was called.
 */
export function extensionForFormat(format: ImageOutputFormat): string {
    switch (format) {
        case 'jpeg':
            return 'jpg';
        case 'png':
            return 'png';
        case 'webp':
            return 'webp';
        case 'bmp':
            return 'bmp';
        case 'ico':
            return 'ico';
        default:
            return format;
    }
}

/**
 * Rewrite `fileName` so its extension matches the cropper output `format`. The base name
 * is preserved; the final extension (if any) is replaced, otherwise one is appended. An
 * empty/extension-only name falls back to `image.<ext>`.
 *
 * e.g. fileNameForFormat('ref-race-ima.webp', 'jpeg') => 'ref-race-ima.jpg'
 */
export function fileNameForFormat(fileName: string, format: ImageOutputFormat): string {
    const ext = extensionForFormat(format);
    const base = (fileName ?? '').replace(/\.[^./\\]+$/, '').trim();
    return `${base || 'image'}.${ext}`;
}

/** A scaled image plus the dimensions actually produced. */
export interface ScaledImage {
    blob: Blob;
    width: number;
    height: number;
}

/**
 * Downscale an image `Blob` by `scale` (0..1) on a canvas. Returns the new blob
 * together with its exact width/height. Only scales down. Used to build client-side
 * variants (e.g. an icon) from the already-cropped main image.
 *
 * @param type    output MIME type, e.g. 'image/jpeg' | 'image/webp' | 'image/png'
 * @param quality 0..1 encode quality (for lossy types)
 */
export async function scaleImageBlob(
    blob: Blob,
    scale: number,
    type: string = 'image/jpeg',
    quality: number = 0.8,
): Promise<ScaledImage> {
    const s = Math.min(1, Math.max(0, scale));
    const bitmap = await createImageBitmap(blob);
    const w = Math.max(1, Math.round(bitmap.width * s));
    const h = Math.max(1, Math.round(bitmap.height * s));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        bitmap.close?.();
        throw new Error('scaleImageBlob: no 2d canvas context');
    }
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();

    const scaledBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('scaleImageBlob: toBlob returned null'))),
            type,
            quality,
        );
    });
    return { blob: scaledBlob, width: w, height: h };
}

/** A named produced image part — the main image ('file') or a variant — with its blob + size. */
export interface ScaledImagePart {
    name: string;
    blob: Blob;
    width: number;
    height: number;
}

/**
 * The contain-scale factor for fitting a `srcW` x `srcH` image inside `spec.maxWidth` x
 * `spec.maxHeight`, preserving aspect ratio and never upscaling (capped at 1). The longest side
 * relative to the box is the binding one. Pure (no canvas), so it is unit-testable; {@link
 * fitImageToSpec} applies it. A non-positive source dimension yields 1 (no scaling).
 */
export function fitScale(srcW: number, srcH: number, spec: ImageSpec): number {
    if (srcW <= 0 || srcH <= 0) {
        return 1;
    }
    return Math.min(1, spec.maxWidth / srcW, spec.maxHeight / srcH);
}

/**
 * Fit (contain) an image within `spec.maxWidth` x `spec.maxHeight`, preserving aspect ratio — NO
 * cropping. The image is never upscaled (a source smaller than the box keeps its own size, so the
 * `onlyScaleDown` flag is effectively always on here). The result is re-encoded to `spec.format`
 * at `spec.quality`. This is the no-crop counterpart to what ngx-image-cropper produces for the
 * crop uploader: it lets the plain file uploaders downsize an image without a user crop step.
 */
export async function fitImageToSpec(source: Blob, spec: ImageSpec): Promise<ScaledImage> {
    const bitmap = await createImageBitmap(source);
    const srcW = bitmap.width;
    const srcH = bitmap.height;
    const scale = fitScale(srcW, srcH, spec);
    const w = Math.max(1, Math.round(srcW * scale));
    const h = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
        bitmap.close?.();
        throw new Error('fitImageToSpec: no 2d canvas context');
    }
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();

    const type = `image/${spec.format}`;
    const quality = (spec.quality ?? 92) / 100;
    const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('fitImageToSpec: toBlob returned null'))),
            type,
            quality,
        );
    });
    return { blob, width: w, height: h };
}

/**
 * Build the spec's smaller variants from an already-produced main image blob: each variant is a
 * downscale of `mainBlob` by its `scale` factor, re-encoded to `spec.format`. Shared by the crop
 * uploader and the plain file uploaders so variant generation lives in one place.
 */
export async function scaleImageVariants(mainBlob: Blob, spec: ImageSpec): Promise<ScaledImagePart[]> {
    const variants = spec.variants ?? [];
    const type = `image/${spec.format}`;
    const quality = (spec.quality ?? 92) / 100;
    const out: ScaledImagePart[] = [];
    for (const v of variants) {
        const scaled = await scaleImageBlob(mainBlob, v.scale, type, quality);
        out.push({ name: v.name, blob: scaled.blob, width: scaled.width, height: scaled.height });
    }
    return out;
}

/**
 * Produce the full set of upload parts for an image from a source blob, per the spec: the main
 * image fitted within the spec's box (part name 'file') plus each configured variant. No cropping;
 * aspect ratio is preserved and the variants are consistent downscales of the main. This is the
 * no-crop pipeline used by the file uploaders; the crop uploader builds its own 'file' part from
 * the cropper and reuses {@link scaleImageVariants} for the rest.
 */
export async function scaleImageToSpecParts(source: Blob, spec: ImageSpec): Promise<ScaledImagePart[]> {
    const main = await fitImageToSpec(source, spec);
    const parts: ScaledImagePart[] = [
        { name: 'file', blob: main.blob, width: main.width, height: main.height },
    ];
    parts.push(...(await scaleImageVariants(main.blob, spec)));
    return parts;
}

/* ===========================================================================
 * Responsive variant selection
 *
 * A picture is a single-URL reference (the store's `FileRef`: `url` + `file_set_id` +
 * `num_variants`); its sized copies live in the separately-fetched `FileSet.variants`, each
 * carrying its own `wd`/`ht`/`url`/`role`. These helpers pick the copy that fits a given
 * on-screen slot so phones don't download desktop-sized images. They are typed structurally
 * (see {@link SizedVariant} / {@link UrlRef}), so they do not depend on the store's types.
 *
 * Two independent axes:
 *   - role  = which CROP (e.g. a wide 'hero' crop vs a square 'thumb' crop). Filtered first.
 *   - width = which SIZE within that crop. Chosen from the slot's CSS width x device DPR.
 * =========================================================================== */

/**
 * Cap device-pixel-ratio accounting at 2x. Beyond 2x the extra bytes are not worth it for
 * photographic content (standard responsive-images guidance), so a 3x phone still gets the
 * 2x asset.
 */
/**
 * The minimum an image record must expose for width-based selection: its pixel width, its URL,
 * and (optionally) a crop-role tag. The store's `FileInfo` and `FileRef` both satisfy it, so the
 * selectors below work on an inline `FileRef[]` ladder (a card's `pictures`, where the primary +
 * its downscaled copies arrive together) and on a separately-fetched `FileSet.variants`
 * (`FileInfo[]`) alike — without this module importing either type.
 */
export interface SizedVariant {
    wd: number;
    url: string;
    role?: string;
}

/**
 * Anything that carries a usable image URL — used as the untyped fallback for
 * {@link bestVariantUrl}. A store `FileRef` (and a {@link SizedVariant}) satisfies it, so callers
 * pass those directly, but this module stays independent of the store's concrete types.
 */
export interface UrlRef {
    url: string;
}

export const MAX_PIXEL_RATIO = 2;

/** Current device pixel ratio, clamped to [1, max]. SSR/test-safe (no `window` => 1). */
export function targetPixelRatio(max: number = MAX_PIXEL_RATIO): number {
    const dpr =
        typeof window !== 'undefined' && window.devicePixelRatio ? window.devicePixelRatio : 1;
    return Math.min(Math.max(1, dpr), Math.max(1, max));
}

/** Source width (device px) a slot needs: its CSS width x the capped DPR, rounded up. */
export function targetSourceWidth(cssWidth: number, maxRatio: number = MAX_PIXEL_RATIO): number {
    return Math.ceil(Math.max(0, cssWidth) * targetPixelRatio(maxRatio));
}

export interface BestVariantOptions {
    /** Cap the DPR multiplier (default {@link MAX_PIXEL_RATIO}). */
    maxPixelRatio?: number;
    /** Treat the passed width as ALREADY in device px (skip the DPR multiply). Default false. */
    deviceWidth?: boolean;
    /**
     * Prefer variants of this crop `role` (case-insensitive), e.g. 'hero' vs 'thumb'. If given
     * but NO variant carries it, selection falls back to all variants, so a missing crop never
     * yields nothing.
     */
    role?: string;
}

/** The variants matching `role` (case-insensitive), or all of them when none match / no role. */
function variantsForRole(variants: readonly SizedVariant[], role?: string): readonly SizedVariant[] {
    if (!role) return variants;
    const want = role.toLowerCase();
    const matched = variants.filter((v) => (v?.role ?? '').toLowerCase() === want);
    return matched.length > 0 ? matched : variants;
}

/**
 * Choose the variant that best fits `cssWidth` at the current DPR: within the selected crop
 * (see {@link BestVariantOptions.role}), the SMALLEST variant whose `wd` >= the target width;
 * if none is large enough, the largest available (never starve a big slot). Returns undefined
 * for an empty/absent list.
 */
export function bestVariant(
    variants: readonly SizedVariant[] | undefined | null,
    cssWidth: number,
    opts: BestVariantOptions = {},
): SizedVariant | undefined {
    if (!variants || variants.length === 0) return undefined;
    const pool = variantsForRole(variants, opts.role)
        .filter((v) => v && v.wd > 0)
        .sort((a, b) => a.wd - b.wd);
    if (pool.length === 0) return undefined;
    const target = opts.deviceWidth
        ? Math.ceil(Math.max(0, cssWidth))
        : targetSourceWidth(cssWidth, opts.maxPixelRatio ?? MAX_PIXEL_RATIO);
    return pool.find((v) => v.wd >= target) ?? pool[pool.length - 1];
}

/**
 * The best variant URL for a slot. Pass the loaded `FileSet.variants` (or any `FileInfo[]`);
 * `fallback` (any {@link UrlRef}, e.g. a store `FileRef`, or a plain URL string) is used when
 * variants are missing/empty — e.g. the constants-first data here, or a file set not yet
 * fetched. Returns '' if nothing is usable.
 */
export function bestVariantUrl(
    variants: readonly SizedVariant[] | undefined | null,
    cssWidth: number,
    fallback?: UrlRef | string | null,
    opts?: BestVariantOptions,
): string {
    const v = bestVariant(variants, cssWidth, opts);
    if (v?.url) return v.url;
    if (typeof fallback === 'string') return fallback;
    return fallback?.url ?? '';
}

/* Sample Tags.
{
  "Make": "FUJIFILM",
  "Model": "MX-1700ZOOM",
  "Orientation": 1,
  "XResolution": 72,
  "YResolution": 72,
  "ResolutionUnit": 2,
  "Software": "Digital Camera MX-1700ZOOM Ver1.00",
  "ModifyDate": 967905010,
  "YCbCrPositioning": 2,
  "Copyright": "          ",
  "FNumber": 7,
  "ExposureProgram": 2,
  "ISO": 125,
  "DateTimeOriginal": 967905010,
  "CreateDate": 967905010,
  "CompressedBitsPerPixel": 2,
  "ShutterSpeedValue": 7.4,
  "ApertureValue": 5.6,
  "BrightnessValue": 7.6,
  "ExposureCompensation": 0,
  "MaxApertureValue": 3.3,
  "MeteringMode": 5,
  "Flash": 0,
  "FocalLength": 9.9,
  "ColorSpace": 1,
  "ExifImageWidth": 640,
  "ExifImageHeight": 480,
  "FocalPlaneXResolution": 1087,
  "FocalPlaneYResolution": 1087,
  "FocalPlaneResolutionUnit": 3,
  "SensingMethod": 2,
  "InteropIndex": "R98"
}


{
  "Model": "Nokia 8.3 5G",
  "Software": "00WW_3_380_SP02",
  "Orientation": 1,
  "Make": "HMD Global",
  "GPSImgDirectionRef": "M",
  "GPSLatitudeRef": "N",
  "GPSImgDirection": 56,
  "GPSLatitude": 60.146705555555556,
  "GPSLongitudeRef": "E",
  "GPSLongitude": 24.90677222222222,
  "GPSTimeStamp": [
    11,
    12,
    32
  ],
  "GPSDateStamp": "2022:08:14",
  "FNumber": 2.2,
  "ExposureTime": 0.000541,
  "undefined": "+03:00",
  "FocalLength": 2.75,
  "Flash": 0,
  "ISO": 100,
  "MeteringMode": 2,
  "DateTimeOriginal": 1660486351,
  "WhiteBalance": 0,
  "ApertureValue": 2.2,
  "ExposureProgram": 0
}

{
  "ImageDescription": "                               ",
  "Make": "NIKON",
  "Model": "COOLPIX P6000",
  "Orientation": 1,
  "XResolution": 300,
  "YResolution": 300,
  "ResolutionUnit": 2,
  "Software": "Nikon Transfer 1.1 W",
  "ModifyDate": 1225574111,
  "YCbCrPositioning": 1,
  "GPSLatitudeRef": "N",
  "GPSLatitude": 43.464455,
  "GPSLongitudeRef": "E",
  "GPSLongitude": 11.881478333333334,
  "GPSAltitudeRef": 0,
  "GPSTimeStamp": [
    14,
    57,
    41.37
  ],
  "GPSSatellites": "04",
  "GPSImgDirectionRef": "",
  "GPSMapDatum": "WGS-84   ",
  "GPSDateStamp": "2008:10:23",
  "ExposureTime": 0.01,
  "FNumber": 4.4,
  "ExposureProgram": 2,
  "ISO": 64,
  "DateTimeOriginal": 1224694807,
  "CreateDate": 1224694807,
  "ExposureCompensation": 0,
  "MaxApertureValue": 2.9,
  "MeteringMode": 5,
  "LightSource": 0,
  "Flash": 16,
  "FocalLength": 15,
  "ColorSpace": 1,
  "ExifImageWidth": 640,
  "ExifImageHeight": 480,
  "CustomRendered": 0,
  "ExposureMode": 0,
  "WhiteBalance": 0,
  "DigitalZoomRatio": 0,
  "FocalLengthIn35mmFormat": 70,
  "SceneCaptureType": 0,
  "GainControl": 0,
  "Contrast": 0,
  "Saturation": 0,
  "Sharpness": 0,
  "SubjectDistanceRange": 0,
  "InteropIndex": "R98"
}

make: this.imageInfo.exifInfo?.Make || null,
      model: this.imageInfo.exifInfo?.Model || null,
      orientation: this.imageInfo.exifInfo?.Orientation || null,
      // xres: exifhelpers.exifGetResolution(this.imageInfo.exifInfo?.XResolution),
      // yres: exifhelpers.exifGetResolution(this.imageInfo.exifInfo?.YResolution),
      exifDateTime: this.imageInfo.exifInfo?.DateTimeOriginal || null,
      // gps_position: exifhelpers.exifGetGPSPosition(this.imageInfo.exifInfo),
      gps_satellites: this.imageInfo.exifInfo?.GPSSatellites || null,
      gps_datum: this.imageInfo.exifInfo?.GPSMapDatum || null,
 */


