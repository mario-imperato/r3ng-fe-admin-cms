import {Component, DestroyRef, ElementRef, EventEmitter, inject, Input, Output, ViewChild} from '@angular/core';
import { ImageCropperComponent, ImageCroppedEvent } from 'ngx-image-cropper';

//import {RequestState} from "../../../api/commons/services-types/request-state";
import {DomSanitizer} from "@angular/platform-browser";
import {MatIcon} from "@angular/material/icon";
import * as img_helpers from "../../helpers/img.helpers";

import * as file_store from "../../../store/cms/file-set"
import {FileRef} from "../../../store/commons/file-ref";
import { HttpErrorResponse } from '@angular/common/http';
import { FileSetEndpoint } from '../../../store/cms/file-set.endpoint';
import { FileSet } from '../../../store/cms/file-set';


@Component({
  selector: 'app-image-crop-upload',
  imports: [
    ImageCropperComponent,
    MatIcon
  ],
  templateUrl: './image-crop-upload.component.html',
  styleUrl: './image-crop-upload.component.scss',
  host: {
    // On-screen cropper width, driven by the spec (display only).
    '[style.width]': 'canvasWidthStyle',
  },
})
export class ImageCropUploadComponent {

  // On-screen cropper sizing (display only; falls back to the historical 50% / 500px).
  get canvasWidthStyle(): string { return this.spec.canvasWidth ?? '50%'; }
  get canvasMaxHeightPx(): number { return this.spec.canvasMaxHeight ?? 500; }

  private destroyRef = inject(DestroyRef);

  @Input() imageInfo: img_helpers.ImageInfo

  croppedImage : img_helpers.ImageInfo | undefined
  croppedEvent: ImageCroppedEvent | undefined

  /*
  imageInfo: {
    fileName: any, width: number, height: number,
    croppedImage: any, croppedWidth: number, croppedHeight: number, exifInfo: any }
  */

  imageChangedEvent: any = ''

  @ViewChild('inputFile') theInputFile: ElementRef | undefined;

  // Full, parameterized upload URL. The caller builds it (e.g. from
  // FileSetEndpointConfig.postByCategory). Replaces the old category/bid inputs.
  @Input({ required: true }) url!: string

  // The single source of crop/resize/variant config. Defaults preserve the historical
  // behaviour; callers pass their own spec (see img.helpers.ImageSpec).
  @Input() spec: img_helpers.ImageSpec = img_helpers.DEFAULT_IMAGE_SPEC
  @Output() uploadedFiles = new EventEmitter<FileRef>();

  constructor(
      private domSanitizer: DomSanitizer,
      private fileEndpoint: FileSetEndpoint,
  ) {
    this.imageInfo = new img_helpers.ImageInfo()
  }

  ngOnInit(): void {

    // let el = document.getElementById('inputFile') as HTMLElement;
    // console.log("eleme", el)
    //el.click()
  }

  onClose(): void {
  }

  /*
  fileChangeEvent(event: any): void {
    this.imageInfo.fileName = event.target?.value.split(/(\\|\/)/g).pop();
    if (this.imageInfo.fileName != "") {
      this.cropperIsHidden = false
    } else {
      this.cropperIsHidden = true
    }
    this.imageChangedEvent = event;
  }
  */

  imageCropped(event: ImageCroppedEvent): void {
    console.log('Cropped Event:', event);

    this.croppedEvent = event;
    // this.imageInfo.croppedImage = event.base64;
    // this.imageInfo.croppedImage = this.domSanitizer.bypassSecurityTrustUrl(event.objectUrl || "");
    this.croppedImage!.fileObj = event.blob
    this.croppedImage!.width = event.width;
    this.croppedImage!.height = event.height;
  }

  imageLoaded(image: any): void {
    console.log('Image Loaded:', image);
    this.croppedImage = new img_helpers.ImageInfo()
    this.croppedImage.width = image.original.size.width;
    this.croppedImage.height = image.original.size.height;

    let exifMetadata: any;
    this.croppedImage.exifInfo = exifMetadata;
  }

  cropperReady(): void {
    // cropper ready
  }

  loadImageFailed(): void {
    // show message
  }

  close(): void {
    this.uploadedFiles.emit()
  }

  async upload(): Promise<void> {
    const mainBlob: Blob = this.croppedImage!.fileObj;
    // The crop is re-encoded to `spec.format`, so the stored name must carry the
    // matching extension — not the original upload's (e.g. a cropped WebP saved as
    // JPEG was still being named `*.webp`).
    const fileName: string = img_helpers.fileNameForFormat(this.imageInfo.fileName, this.spec.format);

    const formData = new FormData();

    // Appends an image part uniformly: the blob under `name`, and its dimensions
    // under `<name>-info` (so the main is `file` + `file-info`, a variant is
    // `icon` + `icon-info`, etc.). Returns the part name for the `file-parts` list.
    const appendPart = (name: string, blob: Blob, width: number, height: number): string => {
      formData.append(name, blob, name === 'file' ? fileName : `${name}_${fileName}`);
      formData.append(`${name}-info`, JSON.stringify({
        contentType: this.getContentType(blob),
        width: width || -1,
        height: height || -1,
      }));
      return name;
    };

    const partNames: string[] = [];

    // The "best" image, always part `file`.
    partNames.push(appendPart('file', mainBlob, this.croppedImage!.width, this.croppedImage!.height));

    // EXIF of the original, once (not per part).
    if (this.imageInfo.exifInfo) {
      formData.append('metadata', JSON.stringify(this.imageInfo.exifInfo));
    }

    // Client-produced scaled variants (e.g. an icon), per `spec.variants`.
    // No variants => only the best image is sent (unchanged behaviour).
    const variants = this.spec.variants ?? [];
    const mime = `image/${this.spec.format}`;
    const quality = (this.spec.quality ?? 92) / 100;
    for (const v of variants) {
      const scaled = await img_helpers.scaleImageBlob(mainBlob, v.scale, mime, quality);
      partNames.push(appendPart(v.name, scaled.blob, scaled.width, scaled.height));
    }

    // Ordered CSV of the part field names ("file,icon,...") so the server can
    // target each part (and its `<name>-info`) without guessing.
    formData.append('file-parts', partNames.join(','));

    this.fileEndpoint.postFile(this.destroyRef, this.url, formData)
      .then((resp) => {
        console.log('Image Uploaded Success:', resp);
        this.uploadedFiles.emit(resp);
      })
      .catch((error: HttpErrorResponse) => {
        console.log('Image Uploaded Failed:', error);
      });
  }

  // Extract content-type from something like: data:image/jpeg;base64,
  private getContentType(imgData: Blob): string {
    /*
    if (imgData.startsWith('data:')) {
      const ndx = imgData.indexOf(';');
      if (ndx >= 0) {
        return imgData.substring('data:'.length, ndx);
      }
    }*/

    return imgData.type
    //return 'application/octet-stream';
  }

  // Extract base64 data from something like: data:image/jpeg;base64,....
  private getVanillaBase64(imgData: string): string {
    if (imgData.startsWith('data:')) {
      const ndx = imgData.indexOf(';base64,');
      if (ndx >= 0) {
        return imgData.substring(ndx + ';base64,'.length);
      }
    }

    return imgData;
  }

}
