// Angular / framework
import { Component, DestroyRef, EventEmitter, Output, computed, inject, input, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { MatIconButton } from '@angular/material/button';

// App-internal
import { ImageCropUploadComponent } from '../../../../../../shared/components/image-crop-upload/image-crop-upload.component';
import { ApiMessageComponent } from '../../../../../../shared/components/api-message/api-message.component';
import * as image_helpers from '../../../../../../shared/helpers/img.helpers';
import * as app_globals from '../../../../../../app.globals';
import { FileRef } from '../../../../../../store/commons/file-ref';
import { Card } from '../../../../../../store/cms/card';
import { CardEndpoint } from '../../../../../../store/cms/card.endpoint';

// Local
import { GetMessageFor } from './card-detail-picture-form.dictionary';

@Component({
  selector: 'app-card-detail-picture-form',
  imports: [ImageCropUploadComponent, MatIconModule, ApiMessageComponent, MatIconButton],
  templateUrl: './card-detail-picture-form.component.html',
  styleUrl: './card-detail-picture-form.component.scss',
})
export class CardDetailPictureFormComponent {
  // The card to edit, passed by card-detail-page (same pattern as the sibling forms).
  entity = input.required<Card>();
  // Emitted on a successful save so card-detail-page reloads the card.
  @Output() entityModified = new EventEmitter<boolean>();

  cardEndpoint = inject(CardEndpoint);
  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  private destroyRef = inject(DestroyRef);

  // Crop/resize config for the card picture: the shared 'hero' category from the
  // catalog (16:9, up to 2560px webp, with the 1920/1280/640 variant ladder). Tuning
  // lives in img.helpers.IMAGE_CATEGORIES.hero, not here.
  protected readonly pictureSpec: image_helpers.ImageSpec = image_helpers.IMAGE_CATEGORIES.hero;

  // Shown image: the card's first picture (`pictures[0]`), with a placeholder
  // fallback. Derived from the `entity` input, so reloading the card after a save
  // refreshes it. `pictures` may be absent/empty, so index optionally.
  cardImg = computed<string>(() => {
    const url = this.entity().pictures?.[0]?.url;
    return url ?? `${app_globals.APP_CONFIG_CONST.assetsBaseUrl}/console/icon-avatar.png`;
  });

  editImg = signal<boolean>(false);
  imageInfo = signal<image_helpers.ImageInfo>(new image_helpers.ImageInfo());
  public componentAppStatus = signal<{
    status: 'success' | 'error' | 'none' | 'warn';
    description: string;
  }>({ status: 'none', description: '' });

  fileChangeEvent(event: any): void {
    const semLogContext = 'card-detail-picture-form-component::file-changed-event';
    const fn = event.target?.value.split(/(\\|\/)/g).pop();
    if (fn != '') {
      this.imageInfo.set(new image_helpers.ImageInfo(fn, event.target?.files[0]));
      this.editImg.set(true);
    } else {
      this.imageInfo.set(new image_helpers.ImageInfo());
    }

    console.log(event);
  }

  onUploadedFiles(event: FileRef | undefined): void {
    const semLogContext = 'card-detail-picture-form-component::on-uploaded-files';
    console.log(semLogContext, event);
    this.editImg.set(false);
    if (!event) {
      return;
    }

    this.cardEndpoint.putCardPicture(this.destroyRef, this.entity()._bid, event)
      .then((resp) => {
        if (resp.status === 200) {
          this.componentAppStatus.set({ status: 'success', description: GetMessageFor(200) });
          this.entityModified.emit(true); // card-detail-page reloads the card -> cardImg refreshes
        } else {
          this.componentAppStatus.update((s) => ({ ...s, status: 'none' }));
        }
      })
      .catch((error: HttpErrorResponse) => {
        this.componentAppStatus.set({ status: 'error', description: GetMessageFor(error.status) });
      });
  }
}
