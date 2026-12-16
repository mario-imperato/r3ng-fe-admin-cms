// Deprecated.
// import {ExifData, ExifParserFactory, ExifTags} from "ts-exif-parser";

import { OutputFormat } from 'ngx-image-cropper';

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
    format: OutputFormat;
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

/**
 * Canonical file extension (no leading dot) for an ngx-image-cropper `OutputFormat`.
 * The cropper re-encodes the crop to `image/<format>`, so the stored file's extension
 * must follow the actual bytes, not whatever the original upload was called.
 */
export function extensionForFormat(format: OutputFormat): string {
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
export function fileNameForFormat(fileName: string, format: OutputFormat): string {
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


