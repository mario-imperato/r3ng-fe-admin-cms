import { describe, it, expect, vi } from 'vitest';

import { IMAGE_CATEGORIES, ScaledImagePart } from '../../helpers/img.helpers';
import {
  isScalableImage,
  buildUploadFormData,
  buildMultipartUploadFormData,
  buildFileUploadFormData,
} from './upload-form.helpers';

/** A File with the given MIME type (contents are irrelevant to these helpers). */
function file(name: string, type: string): File {
  return new File([new Uint8Array([1, 2, 3])], name, { type });
}

/** Parse a part's `<name>-info` JSON back out of a FormData. */
function infoOf(fd: FormData, part: string): { contentType: string; width: number; height: number } {
  return JSON.parse(fd.get(`${part}-info`) as string);
}

describe('isScalableImage', () => {
  it('accepts the raster image types the canvas can decode', () => {
    for (const t of ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp']) {
      expect(isScalableImage(file('x', t))).toBe(true);
    }
  });

  it('is case-insensitive', () => {
    expect(isScalableImage(file('x', 'IMAGE/JPEG'))).toBe(true);
  });

  it('rejects non-raster / non-image types', () => {
    for (const t of ['image/svg+xml', 'application/pdf', 'text/plain', '']) {
      expect(isScalableImage(file('x', t))).toBe(false);
    }
  });
});

describe('buildUploadFormData (single part)', () => {
  it('builds the file + file-info + file-parts shape', () => {
    const f = file('photo.png', 'image/png');
    const fd = buildUploadFormData(f, f, { contentType: 'image/png', width: 10, height: 20 });

    expect(fd.get('file-parts')).toBe('file');
    expect((fd.get('file') as File).name).toBe('photo.png');
    expect(infoOf(fd, 'file')).toEqual({ contentType: 'image/png', width: 10, height: 20 });
  });

  it('falls back to -1 dimensions and the blob type when info is missing', () => {
    const f = file('doc.bin', 'application/octet-stream');
    const fd = buildUploadFormData(f, f);
    expect(infoOf(fd, 'file')).toEqual({ contentType: 'application/octet-stream', width: -1, height: -1 });
  });
});

describe('buildMultipartUploadFormData', () => {
  const parts: ScaledImagePart[] = [
    { name: 'file', blob: new Blob(['a'], { type: 'image/webp' }), width: 1600, height: 1200 },
    { name: 'w800', blob: new Blob(['b'], { type: 'image/webp' }), width: 800, height: 600 },
  ];

  it('names the main after fileName and variants as <part>_<fileName>, with a file-parts CSV', () => {
    const fd = buildMultipartUploadFormData('photo.webp', parts);
    expect(fd.get('file-parts')).toBe('file,w800');
    expect((fd.get('file') as File).name).toBe('photo.webp');
    expect((fd.get('w800') as File).name).toBe('w800_photo.webp');
    expect(infoOf(fd, 'file')).toEqual({ contentType: 'image/webp', width: 1600, height: 1200 });
    expect(infoOf(fd, 'w800')).toEqual({ contentType: 'image/webp', width: 800, height: 600 });
  });

  it('appends metadata only when provided', () => {
    expect(buildMultipartUploadFormData('p.webp', parts).get('metadata')).toBeNull();
    const withMeta = buildMultipartUploadFormData('p.webp', parts, { Make: 'ACME' });
    expect(JSON.parse(withMeta.get('metadata') as string)).toEqual({ Make: 'ACME' });
  });

  it('encodes missing dimensions as -1', () => {
    const noDims: ScaledImagePart[] = [{ name: 'file', blob: new Blob(['a'], { type: 'image/webp' }), width: 0, height: 0 }];
    expect(infoOf(buildMultipartUploadFormData('p.webp', noDims), 'file')).toMatchObject({ width: -1, height: -1 });
  });
});

describe('buildFileUploadFormData', () => {
  // A fake scaler injected in place of the real canvas pipeline (which needs a browser).
  const fakeParts: ScaledImagePart[] = [
    { name: 'file', blob: new Blob(['a'], { type: 'image/webp' }), width: 1600, height: 1200 },
    { name: 'w800', blob: new Blob(['b'], { type: 'image/webp' }), width: 800, height: 600 },
  ];

  it('sends a single part when no spec is given, even for an image', async () => {
    const f = file('photo.jpg', 'image/jpeg');
    const scaler = vi.fn();
    const fd = await buildFileUploadFormData(f, f, undefined, null, scaler);
    expect(fd.get('file-parts')).toBe('file');
    expect(scaler).not.toHaveBeenCalled();
  });

  it('sends a single part for a non-image even when a spec is given', async () => {
    const f = file('doc.pdf', 'application/pdf');
    const scaler = vi.fn();
    const fd = await buildFileUploadFormData(f, f, undefined, IMAGE_CATEGORIES.gallery, scaler);
    expect(fd.get('file-parts')).toBe('file');
    expect(scaler).not.toHaveBeenCalled();
  });

  it('scales into a multi-part body for an image when a spec is given', async () => {
    const scaler = vi.fn().mockResolvedValue(fakeParts);
    const f = file('photo.jpg', 'image/jpeg');
    const fd = await buildFileUploadFormData(f, f, undefined, IMAGE_CATEGORIES.gallery, scaler);

    expect(scaler).toHaveBeenCalledOnce();
    expect(fd.get('file-parts')).toBe('file,w800');
    // Name carries the spec's format extension (webp), not the original .jpg.
    expect((fd.get('file') as File).name).toBe('photo.webp');
  });

  it('falls back to a single part when scaling fails', async () => {
    const scaler = vi.fn().mockRejectedValue(new Error('decode failed'));
    const f = file('photo.jpg', 'image/jpeg');
    const fd = await buildFileUploadFormData(
      f, f, { contentType: 'image/jpeg', width: 4000, height: 3000 }, IMAGE_CATEGORIES.gallery, scaler,
    );

    expect(fd.get('file-parts')).toBe('file');
    expect((fd.get('file') as File).name).toBe('photo.jpg'); // original bytes + name
  });
});
