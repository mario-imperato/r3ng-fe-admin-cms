# Uploaders

Three reusable upload components plus the shared helpers they are built on. All three POST a
`multipart/form-data` body to a caller-supplied URL and emit the server's `UploadResponse`.

```
uploaders/
├── file-upload/            app-file-upload          — multi-file, drag-drop, queue + Upload button
├── single-file-upload/     app-single-file-upload   — one file, drag-drop OR click-to-browse, auto-upload
├── image-crop-upload/      app-image-crop-upload    — one image, interactive crop (ngx-image-cropper)
├── upload.endpoint.ts      UploadEndpoint           — the HTTP POST (plain + progress-reporting)
├── upload-response.ts      UploadResponse           — the server's response shape
├── upload-constraints.helpers.ts                    — size/type validation + hint (pure)
└── upload-form.helpers.ts                           — FormData assembly + image scaling (pure)
```

## Choosing a component

| Need | Component |
| --- | --- |
| Stage several files, then upload on a click | `app-file-upload` |
| Exactly one file, upload immediately, pick by click or drop | `app-single-file-upload` |
| One image the user must crop/frame before upload | `app-image-crop-upload` |

`file-upload` and `single-file-upload` take **any** file type (images are an opt-in via `spec`,
see below). `image-crop-upload` is images-only and always involves a user crop.

---

## Common concepts

### The upload URL is the caller's job

Every component takes a fully-built `url`. Build it from a store endpoint config, e.g.:

```ts
protected galleryUploadUrl(): string {
  return string_helpers.format(
    CardEndpointConfig.postGalleryPicture,
    this.urlSiteInfo.domain, this.urlSiteInfo.site, this.urlSiteInfo.siteScope,
    this.urlSiteInfo.language, this.entity()._bid,
  );
}
```

### `UploadResponse`

The server's per-file response (`upload-response.ts`). It is a plain shape that mirrors the store's
`FileRef` field-for-field, so a feature page can assign it straight into a `FileRef` without mapping.

### The server body contract

- **Single part** (no image scaling): `file` + `file-info` (JSON: `contentType`, `width`,
  `height`; unknown dimensions are `-1`) + `file-parts: "file"`.
- **Multi part** (after scaling or cropping): each part under its name (`file` for the main image,
  `w800`/`icon`/… for variants), each with a `<name>-info` JSON, an optional `metadata` JSON
  (EXIF), and a `file-parts` CSV naming the parts in order. Variants are stored as
  `<part>_<fileName>`.

All of this is assembled by `upload-form.helpers.ts` — components never build FormData by hand.

### Constraints (`file-upload` / `single-file-upload`)

`FileUploadConstraints` (from `upload-constraints.helpers.ts`) — every field optional, absent ⇒ no
limit (accept everything):

| Field | Meaning |
| --- | --- |
| `maxFiles?` | Max queued at once (across repeated drops). Overflow is **rejected**, not dropped. Ignored by `single-file-upload` (always 1). |
| `maxFileSize?` | Max bytes per file. |
| `accept?` | Allowed types: file extensions (`.png` / `png`), full MIME (`image/png`), or wildcard (`image/*`). Case-insensitive; a file passes if it matches any entry. Also drives the native picker's `accept` in `single-file-upload`. |

Rejected files surface inline in the component **and** via the `rejected` output
(`RejectedFile[]` = `{ file, reason }`). Validation is client-side only — the server must still
enforce its own limits.

### Image scaling via `spec` (`file-upload` / `single-file-upload`)

Pass an `ImageSpec` (from `img.helpers`) to downscale images on the client before upload — **no
crop**. When `spec` is set and the dropped/picked file is a raster image:

- the full image is **contained** within `spec.maxWidth × maxHeight`, aspect ratio preserved,
  **never upscaled** (`fitImageToSpec`);
- it is re-encoded to `spec.format` at `spec.quality`;
- `spec.variants` are produced as consistent downscales (`scaleImageVariants`) and uploaded as a
  multi-part body.

`spec.aspectRatio` and the `canvas*` fields are **ignored** here (there is no crop and no on-screen
cropper). Non-image files, a missing `spec`, or any decode/scale failure fall back to uploading the
original bytes unchanged.

> Variant widths scale from the **main's actual width**, not from `spec.maxWidth` (the main may come
> out smaller than the box, e.g. a portrait). So `w800` on a portrait whose main is 1200px wide is
> 600px, not 800px. Responsive selection (`bestVariant`) works off real widths, so this is fine —
> the rung *names* just aren't literal pixel widths.

Use a registry category (`IMAGE_CATEGORIES`) rather than a hand-rolled spec. For a no-crop gallery,
`IMAGE_CATEGORIES.gallery` fits images into a square 1600 box with an 1600/800/400 ladder (its
square box caps the longest side equally for landscape and portrait).

---

## `app-file-upload` (multi-file)

Drag files onto the zone; they queue up (with per-file progress and a remove button); click
**Upload** to send them. Deliberately **drop-only** (no native file input).

| Input | Type | Default | Notes |
| --- | --- | --- | --- |
| `url` | `string` | **required** | The upload endpoint. |
| `constraints` | `FileUploadConstraints` | `{}` | Size/type/count limits. |
| `spec` | `ImageSpec \| null` | `null` | Scale images before upload (see above). |

| Output | Type | Notes |
| --- | --- | --- |
| `uploaded` | `UploadResponse` | Emitted once **per file** as it finishes. |
| `rejected` | `RejectedFile[]` | Emitted per drop when files fail the constraints. |

```html
<app-file-upload
  [url]="galleryUploadUrl()"
  [constraints]="{ accept: ['image/*'], maxFileSize: 5 * 1024 * 1024, maxFiles: 10 }"
  [spec]="IMAGE_CATEGORIES.gallery"
  (uploaded)="onUploaded($event)" />
```

> Accessibility: being drop-only, this component has no keyboard path to add files. Prefer
> `single-file-upload` where one file suffices, or add a keyboard affordance if you need multi +
> a11y.

---

## `app-single-file-upload` (one file)

One file at a time, by **drag-drop or click-to-browse** (the zone is a real `<button>` that opens a
hidden native file input, so it is keyboard-operable). Dropping/picking a file **replaces** the
current one (newest wins) and **uploads immediately** — no queue, no Upload button. The row shows a
non-interactive status icon (`cloud_upload` → `check_circle` → `error`).

| Input | Type | Default | Notes |
| --- | --- | --- | --- |
| `url` | `string` | **required** | The upload endpoint. |
| `constraints` | `FileUploadConstraints` | `{}` | `maxFiles` is ignored (always 1); `maxFileSize`/`accept` apply. `accept` also sets the native picker filter. |
| `spec` | `ImageSpec \| null` | `null` | Scale images before upload (see above). |

| Output | Type | Notes |
| --- | --- | --- |
| `uploaded` | `UploadResponse` | Emitted when the file finishes. |
| `rejected` | `RejectedFile[]` | Emitted when a drop/pick is rejected. |

```html
<app-single-file-upload
  [url]="avatarUploadUrl()"
  [constraints]="{ accept: ['image/*'], maxFileSize: 5 * 1024 * 1024 }"
  (uploaded)="onUploaded($event)" />
```

> No request cancellation: replacing a file while a previous upload is still in flight starts a new
> upload without cancelling the old one; the stale one may still complete and emit.

---

## `app-image-crop-upload` (crop)

One image with an interactive crop/frame step (ngx-image-cropper), producing a main crop plus
`spec.variants`. See `image-crop-upload/README.md` for the full details; in brief:

| Input | Type | Default | Notes |
| --- | --- | --- | --- |
| `imageInfo` | `ImageInfo` | empty | The source image for the cropper. |
| `url` | `string` | **required** | The upload endpoint. |
| `spec` | `ImageSpec` | `DEFAULT_IMAGE_SPEC` | Crop shape (`aspectRatio`), sizes, variants, format. |

| Output | Type | Notes |
| --- | --- | --- |
| `uploadedFiles` | `UploadResponse \| undefined` | `undefined` when the user cancels/closes. |

Unlike the file uploaders, here `spec.aspectRatio` **is** used (the crop ratio), and the main image
comes from the cropper, not from `fitImageToSpec`.

---

## Shared helpers

### `upload.endpoint.ts` — `UploadEndpoint`

- `postFile(destroyRef, url, formData): Promise<UploadResponse>` — plain POST (used by
  `image-crop-upload`).
- `postFileWithProgress(destroyRef, url, formData): Observable<UploadProgressEvent>` — emits
  `{ kind: 'progress', percent }` then `{ kind: 'done', response }` (used by the file uploaders for
  their progress bars).

### `upload-constraints.helpers.ts` (pure)

`FileUploadConstraints`, `RejectedFile`, `rejectionReason(constraints, file)`,
`fileTypeAccepted(file, accept)`, `constraintsHintText(constraints)`, `formatBytes(bytes)`. The
count limit (`maxFiles`) is stateful and enforced by the components, not here.

### `upload-form.helpers.ts` (pure)

- `buildUploadFormData(file, blob, info?)` — single-part body.
- `buildMultipartUploadFormData(fileName, parts, metadata?)` — N-part body (shared by all three).
- `buildFileUploadFormData(file, blob, info?, spec?)` — picks between them: scales an image when a
  spec is given, else single part. The scaler is an injectable last param (defaulted) for testing.
- `isScalableImage(file)` — raster types the canvas can decode.

### `img.helpers.ts` (image pipeline)

`fitScale`, `fitImageToSpec`, `scaleImageVariants`, `scaleImageToSpecParts`, plus the `ImageSpec`
model and the `IMAGE_CATEGORIES` registry (`hero`, `content`, `gallery`, `avatar`).

---

## Testing

The project uses the Angular unit-test builder (`@angular/build:unit-test`), which runs on
**Vitest** — not Karma/Jasmine. Specs import from `'vitest'`.

- Pure helpers are covered by `upload-form.helpers.spec.ts` and `img.helpers.spec.ts`.
- `vi.mock` of relative imports is **not supported** by this runner. For a seam, inject the
  dependency as a defaulted parameter instead (see `buildFileUploadFormData`'s scaler param).
- The canvas functions (`fitImageToSpec` and friends) use `createImageBitmap`/`canvas`, which are
  not reliable in the test environment; test the pure math (`fitScale`) and inject fakes for the
  rest, as the specs do.
