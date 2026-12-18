import { Component, DestroyRef, computed, inject, input, output } from '@angular/core';
import { ImageCropperComponent, ImageCroppedEvent, LoadedImage } from 'ngx-image-cropper';
import { MatIcon } from '@angular/material/icon';
import { HttpErrorResponse } from '@angular/common/http';

import * as img_helpers from '../../../helpers/img.helpers';
import { UploadResponse } from '../upload-response';
import { UploadEndpoint } from '../upload.endpoint';

@Component({
  selector: 'app-image-crop-upload',
  imports: [ImageCropperComponent, MatIcon],
  templateUrl: './image-crop-upload.html',
  styleUrl: './image-crop-upload.scss',
  host: {
    // On-screen cropper width, driven by the spec (display only).
    '[style.width]': 'canvasWidthStyle()',
  },
})
export class ImageCropUpload {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fileEndpoint = inject(UploadEndpoint);

  // The image to crop, provided by the parent. Defaults to an empty ImageInfo so the
  // cropper always has a defined source. `ImageInfo` carries `fileName`, `fileObj`
  // (the File/Blob the cropper loads), `width`, `height`, and `exifInfo`.
  readonly imageInfo = input<img_helpers.ImageInfo>(new img_helpers.ImageInfo());

  // Full, parameterized upload URL. The caller builds it (e.g. from a store endpoint
  // config). Replaces the old category/bid inputs.
  readonly url = input.required<string>();

  // The single source of crop/resize/variant config. The default preserves the historical
  // behaviour; callers pass their own spec (see img.helpers.ImageSpec).
  readonly spec = input<img_helpers.ImageSpec>(img_helpers.DEFAULT_IMAGE_SPEC);

  // Emitted with the server's UploadResponse on a successful upload, or `undefined` when
  // the user closes/cancels (see close()).
  readonly uploadedFiles = output<UploadResponse | undefined>();

  // On-screen cropper sizing (display only; falls back to the historical 50% / 500px).
  protected readonly canvasWidthStyle = computed<string>(() => this.spec().canvasWidth ?? '50%');
  protected readonly canvasMaxHeightPx = computed<number>(() => this.spec().canvasMaxHeight ?? 500);

  // The latest cropped result, built up from the cropper's load/crop events and read at
  // upload() time. Mutated in place by the event handlers below.
  private croppedImage: img_helpers.ImageInfo | undefined;

  imageCropped(event: ImageCroppedEvent): void {
    this.croppedImage!.fileObj = event.blob;
    this.croppedImage!.width = event.width;
    this.croppedImage!.height = event.height;
  }

  imageLoaded(image: LoadedImage): void {
    this.croppedImage = new img_helpers.ImageInfo();
    this.croppedImage.width = image.original.size.width;
    this.croppedImage.height = image.original.size.height;
    this.croppedImage.exifInfo = undefined;
  }

  cropperReady(): void {
    // cropper ready
  }

  loadImageFailed(): void {
    // show message
  }

  close(): void {
    this.uploadedFiles.emit(undefined);
  }

  async upload(): Promise<void> {
    const spec = this.spec();
    const mainBlob: Blob = this.croppedImage!.fileObj;
    // The crop is re-encoded to `spec.format`, so the stored name must carry the
    // matching extension — not the original upload's (e.g. a cropped WebP saved as
    // JPEG was still being named `*.webp`).
    const fileName: string = img_helpers.fileNameForFormat(this.imageInfo().fileName, spec.format);

    const formData = new FormData();

    // Appends an image part uniformly: the blob under `name`, and its dimensions
    // under `<name>-info` (so the main is `file` + `file-info`, a variant is
    // `icon` + `icon-info`, etc.). Returns the part name for the `file-parts` list.
    // `contentType` is read from the blob itself, so a `toBlob` format fallback is reflected.
    const appendPart = (name: string, blob: Blob, width: number, height: number): string => {
      formData.append(name, blob, name === 'file' ? fileName : `${name}_${fileName}`);
      formData.append(`${name}-info`, JSON.stringify({
        contentType: blob.type,
        width: width || -1,
        height: height || -1,
      }));
      return name;
    };

    const partNames: string[] = [];

    // The "best" image, always part `file`.
    partNames.push(appendPart('file', mainBlob, this.croppedImage!.width, this.croppedImage!.height));

    // EXIF of the original, once (not per part).
    const exifInfo = this.imageInfo().exifInfo;
    if (exifInfo) {
      formData.append('metadata', JSON.stringify(exifInfo));
    }

    // Client-produced scaled variants (e.g. an icon), per `spec.variants`.
    // No variants => only the best image is sent (unchanged behaviour).
    const variants = spec.variants ?? [];
    const mime = `image/${spec.format}`;
    const quality = (spec.quality ?? 92) / 100;
    for (const v of variants) {
      const scaled = await img_helpers.scaleImageBlob(mainBlob, v.scale, mime, quality);
      partNames.push(appendPart(v.name, scaled.blob, scaled.width, scaled.height));
    }

    // Ordered CSV of the part field names ("file,icon,...") so the server can
    // target each part (and its `<name>-info`) without guessing.
    formData.append('file-parts', partNames.join(','));

    this.fileEndpoint.postFile(this.destroyRef, this.url(), formData)
      .then((resp) => {
        this.uploadedFiles.emit(resp);
      })
      .catch((error: HttpErrorResponse) => {
        console.error('image-crop-upload::upload - failed', error);
      });
  }
}
