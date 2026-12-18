# `app-image-crop-upload`

A thin wrapper around [`ngx-image-cropper`](https://www.npmjs.com/package/ngx-image-cropper)
(`ImageCropUploadComponent`). Given an **already-selected image**, it shows a cropper
with an **Upload / Close** action bar, uploads the cropped result to the server
**URL it is given** (`[url]`), and emits the resulting `UploadResponse`.

It does **not** pick the file itself — the parent owns the `<input type="file">`,
builds an `ImageInfo` from the chosen file, and then renders this component.

## Three independent sizings (read this first)

The most common confusion here is conflating three sizes that are set in three
different places and do **not** affect each other:

| Concern | What it sizes | Controlled by | Where |
|---------|---------------|---------------|-------|
| **Display canvas** | the cropper you see on screen while cropping | `spec.canvasWidth` + `spec.canvasMaxHeight` + the loaded image's own ratio | the `[spec]` input — [see below](#display-canvas-size-while-cropping) |
| **Crop rectangle shape** | the shape of the selectable crop region | `spec.aspectRatio` | the `[spec]` input |
| **Output file size** | the pixels of the uploaded file | `spec.maxWidth` / `spec.maxHeight` bounds | the `[spec]` input |

Changing `spec.aspectRatio` only reshapes the crop rectangle; changing
`spec.maxWidth`/`maxHeight` only bounds the uploaded file. Neither changes the
on-screen canvas.

## Data flow

1. **Parent** selects a file via its own file input, builds `new ImageInfo(fileName, file)`
   (this also parses EXIF), and shows `<app-image-crop-upload>` passing that `imageInfo`.
2. The cropper loads `imageInfo.fileObj`; the user crops.
3. **Upload** → the cropped blob + metadata are POSTed via
   `UploadEndpoint.postFile(destroyRef, url, formData)` to the parent-supplied `[url]`,
   and the returned `UploadResponse` is emitted on `uploadedFiles`.
4. **Close** → `uploadedFiles` emits with **no value** (cancel).

## Inputs

The component has just **three** inputs — all crop/resize/variant settings live in the
`spec`:

| Input | Type | Default | Purpose |
|-------|------|---------|---------|
| `imageInfo` | `ImageInfo` | empty `ImageInfo` | **The image to crop.** Provided by the parent. `ImageInfo` carries `fileName`, `fileObj` (the `File`/`Blob` the cropper loads), `width`, `height`, and `exifInfo`. Without a real `fileObj` the cropper has nothing to show. |
| `spec` | `ImageSpec` | `DEFAULT_IMAGE_SPEC` (4:3, 400×300, jpeg) | **All crop/resize/variant config:** `aspectRatio`, `maxWidth`/`maxHeight` bounds, `format`, optional `quality` / `onlyScaleDown`, and the client-generated `variants`. See [Spec & client-side variants](#spec--client-side-variants). |
| `url` | `string` | **required** | **The upload endpoint.** The parent builds the full URL — typically `string_helpers.format(FileSetEndpointConfig.postByCategory, domain, site, siteScope, language, category, bid)` (e.g. category `'users-pics'` / `'card-pics'`) — and the cropped blob is POSTed there via `UploadEndpoint.postFile`. |

> Note: `maintainAspectRatio` (always `true`), `output="blob"` and `alignImage="center"`
> are fixed in the template, not inputs.

### How `maxWidth` / `maxHeight` relate to `aspectRatio`

These control **different things**, and `aspectRatio` always wins the shape:

- `spec.aspectRatio` sets the **shape** of the crop, and therefore of the output.
- `spec.maxWidth` / `spec.maxHeight` are a **bounding box** on the output **size** only.
  The cropper scales the cropped region by a single factor —
  `min(maxWidth / cropWidth, maxHeight / cropHeight)` — so the output keeps the crop's
  aspect ratio and fits **within** `maxWidth × maxHeight`. Whichever bound is hit first is
  the limiting one; the other dimension comes out smaller.

Consequences:

- Output is exactly `maxWidth × maxHeight` **only when** `aspectRatio == maxWidth / maxHeight`.
  Keep them consistent in each spec (e.g. `4/3` with `400 × 300`; `1` with `300 × 300`).
- If they disagree, the box is under-filled on one axis — e.g. `aspectRatio = 1` with a
  `400 × 300` bound yields **300 × 300** (height-limited), never reaching the `400` width.
- Set `spec.onlyScaleDown = true` to stop a crop **smaller** than the box being scaled
  **up** (important for large/hero specs, to avoid blur).

## Display canvas size (while cropping)

This is the on-screen cropper area. It is **spec-driven** (the component applies
`spec.canvasWidth` to its host and `spec.canvasMaxHeight` to the cropper), with the
historical defaults as fallback. When an image loads, it is scaled to fit inside a box whose:

- **width** = `spec.canvasWidth` (default `'50%'` of the parent). Any CSS width value, e.g.
  `'400px'`. There is no px max-width enforced otherwise.
- **max-height** = `spec.canvasMaxHeight` px (default `500`).

ngx-image-cropper's own styles then fit the image inside that box, preserving the
**loaded image's natural aspect ratio** (`:host { width:100%; max-height:100%; overflow:hidden }`,
`img.ngx-ic-source-image { max-width:100%; max-height:100% }`):

- A **landscape** image fills the box width; its height follows its own ratio.
- A **portrait** image is limited by the max-height; its width is proportionally narrower.

Canvas sizing is **display only** — it does not affect the cropped output. To change it,
set `canvasWidth` / `canvasMaxHeight` in the spec (e.g. a taller canvas for 16:9 heroes).

## Spec & client-side variants

All crop/resize settings — plus a list of **client-generated variants** — live in one
`ImageSpec` passed via `[spec]`. (There are no individual `aspectRatio`/`width`/`height`
inputs; a caller that passes no spec gets `DEFAULT_IMAGE_SPEC`.)

```ts
export interface ImageSpec {
  aspectRatio: number;           // crop shape (w / h)
  maxWidth: number;              // resizeToWidth bound (px)
  maxHeight: number;             // resizeToHeight bound (px); keep == maxWidth / aspectRatio
  format: OutputFormat;          // 'png' | 'jpeg' | 'bmp' | 'webp' | 'ico'
  quality?: number;              // 0..100 encode quality (default ~92)
  onlyScaleDown?: boolean;       // never upscale a small crop (default false)
  variants?: ImageVariantSpec[]; // extra smaller versions to also upload
  canvasWidth?: string;          // on-screen cropper width, any CSS value (default '50%')
  canvasMaxHeight?: number;      // on-screen cropper max-height in px (default 500)
}

export interface ImageVariantSpec {
  name: string;                  // FormData field the scaled blob is sent under (e.g. 'icon')
  scale: number;                 // 0..1 factor of the MAIN output (0.1 of 1600x900 -> 160x90)
}
```

**Variants are produced on the client** — a canvas downscale of the already-cropped main
image (`img.helpers.scaleImageBlob`) — and uploaded alongside the main image. With no
`variants`, only the best image is uploaded (unchanged behaviour). Typically 0 or 1 (an icon).

```ts
heroSpec: ImageSpec = {
  aspectRatio: 16/9, maxWidth: 1600, maxHeight: 900,
  format: 'webp', quality: 82, onlyScaleDown: true,
  variants: [{ name: 'icon', scale: 0.1 }],   // 160 x 90
};
```
```html
<app-image-crop-upload [spec]="heroSpec" [url]="heroUploadUrl()"
                       [imageInfo]="imageInfo()" (uploadedFiles)="onUploadedFiles($event)">
</app-image-crop-upload>
```

> The scaled blobs are produced and sent by the client; the **server must read them**
> (see the FormData contract below) and store them as variants. The client change alone
> does not persist them.

## Upload request (FormData)

`upload()` POSTs `multipart/form-data` to `[url]` via `UploadEndpoint.postFile`. Every
image part uses the same shape — the blob under `<name>` and its dimensions under
`<name>-info` — and a `file-parts` CSV lists the parts in order.

| Field | Content |
|-------|---------|
| `file` | main ("best") image blob |
| `file-info` | `{ contentType, width, height }` of the main |
| `<variant>` | each variant blob (e.g. `icon`); filename `<variant>_<original>` |
| `<variant>-info` | `{ contentType, width, height }` of that variant |
| `metadata` | EXIF of the original — once, if present |
| `file-parts` | ordered CSV of the part field names, e.g. `"file,icon"` (just `"file"` with no variants) |

**Server logic:** read `file-parts`, split on comma, and for each part name `P` pick up
field `P` (blob) and `P-info` (dimensions). `contentType` is read from the actual blob's
`.type`, so if `toBlob` falls back to PNG for an unsupported `format`, the info reflects it.

## Output

| Output | Type | Emits |
|--------|------|-------|
| `uploadedFiles` | `EventEmitter<UploadResponse>` | On **successful upload**, the uploaded `UploadResponse` (`caption`, `info`, `ct`, `url`, `role`, `file_set_id`, `num_variants`). On **Close/cancel** it emits **with no payload**. |

Because `close()` emits nothing, consumers receive `UploadResponse | undefined` and should
treat `undefined` as "cancelled / closed":

```ts
onUploadedFiles(event: UploadResponse | undefined): void {
  if (!event) { /* cancelled */ return; }
  // persist event.url / event.file_set_id ...
}
```

## Usage

```html
@if (editImg()) {
  <app-image-crop-upload
      [imageInfo]="imageInfo()"
      [url]="pictureUploadUrl()"
      [spec]="pictureSpec"
      (uploadedFiles)="onUploadedFiles($event)">
  </app-image-crop-upload>
}
```

```ts
// Parent: one spec, build the upload URL, build ImageInfo from the file input, show cropper.
protected readonly pictureSpec: ImageSpec = {
  aspectRatio: 4 / 3, maxWidth: 400, maxHeight: 300, format: 'jpeg',
};

protected pictureUploadUrl(): string {
  return string_helpers.format(
    FileSetEndpointConfig.postByCategory,
    this.baseHrefInfo.domain, this.baseHrefInfo.site, this.baseHrefInfo.siteScope,
    this.baseHrefInfo.language, 'card-pics', this.entity()._bid,
  );
}

fileChangeEvent(event: any): void {
  const fn = event.target?.value.split(/(\\|\/)/g).pop();
  if (fn !== '') {
    this.imageInfo.set(new ImageInfo(fn, event.target?.files[0]));
    this.editImg.set(true);     // renders <app-image-crop-upload>
  }
}
```

See `features/home/pages/users/my-profile-page/my-profile-picture-form` and
`features/home/pages/cards/card-detail-page/card-detail-picture-form` for live
parents.

## Dependencies

- `ngx-image-cropper` — the actual cropper (`<image-cropper>`).
- `UploadEndpoint.postFile` — the upload call to `[url]` (returns `UploadResponse`).
- `@angular/material/icon` — the Upload / Close action icons.

## Notes / caveats

- Uses the legacy `@Input()` / `@Output()` decorators and `@ViewChild`, not signal
  inputs. The `@ViewChild('inputFile')` refers to a commented-out template input and
  is currently inert.
- The output type is declared `EventEmitter<UploadResponse>` but the cancel path emits
  `undefined`; the effective contract is `UploadResponse | undefined`.
- EXIF metadata, when present on the `ImageInfo`, is sent as a `metadata` form field
  alongside the file.
- `image-crop-upload.component.scss` contains stray rules not used by the current
  template — e.g. `.user-image { max-width: 400px }` and `.image-cropper-empty` — left
  over from an earlier markup. They do **not** constrain the cropper; ignore them (or
  delete them in a cleanup).
