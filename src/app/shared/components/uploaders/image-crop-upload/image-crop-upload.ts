import { Component, DestroyRef, computed, inject, input, output } from '@angular/core';
import { ImageCropperComponent, ImageCroppedEvent, LoadedImage } from 'ngx-image-cropper';
import { MatIcon } from '@angular/material/icon';
import { HttpErrorResponse } from '@angular/common/http';

import * as img_helpers from '../../../helpers/img.helpers';
import { UploadResponse } from '../upload-response';
import { UploadEndpoint } from '../upload.endpoint';
import { buildMultipartUploadFormData } from '../upload-form.helpers';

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

    // The "best" image is the cropper output (part `file`); the variants are scaled from it.
    // No variants => only the best image is sent. The multipart assembly (each part + its
    // `<name>-info`, the EXIF `metadata`, and the `file-parts` CSV) is shared with the file
    // uploaders via buildMultipartUploadFormData.
    const parts: img_helpers.ScaledImagePart[] = [
      { name: 'file', blob: mainBlob, width: this.croppedImage!.width, height: this.croppedImage!.height },
      ...(await img_helpers.scaleImageVariants(mainBlob, spec)),
    ];
    const formData = buildMultipartUploadFormData(fileName, parts, this.imageInfo().exifInfo);

    this.fileEndpoint.postFile(this.destroyRef, this.url(), formData)
      .then((resp) => {
        this.uploadedFiles.emit(resp);
      })
      .catch((error: HttpErrorResponse) => {
        console.error('image-crop-upload::upload - failed', error);
      });
  }
}
