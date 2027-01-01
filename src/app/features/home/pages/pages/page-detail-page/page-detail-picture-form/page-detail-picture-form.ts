// Angular / framework
import { Component, DestroyRef, EventEmitter, Output, computed, inject, input, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { MatIconButton } from '@angular/material/button';

// App-internal
import { ImageCropUpload } from '../../../../../../shared/components/uploaders/image-crop-upload/image-crop-upload';
import { ApiMessageComponent } from '../../../../../../shared/components/api-message/api-message.component';
import { CopyField } from '../../../../../../shared/components/copy-field/copy-field';
import * as image_helpers from '../../../../../../shared/helpers/img.helpers';
import * as string_helpers from '../../../../../../shared/helpers/string.helpers';
import * as app_globals from '../../../../../../app.globals';
import { FileRef } from '../../../../../../store/commons/file-ref';
import { Page, PageEndpointConfig } from '../../../../../../store/cms/page';
import { PageEndpoint } from '../../../../../../store/cms/page.endpoint';
import { FileSetEndpointConfig } from '../../../../../../store/cms/file-set';

// Local
import { GetMessageFor } from './page-detail-picture-form.dictionary';

@Component({
  selector: 'app-page-detail-picture-form',
  imports: [ImageCropUpload, MatIconModule, ApiMessageComponent, MatIconButton, CopyField],
  templateUrl: './page-detail-picture-form.html',
  styleUrl: './page-detail-picture-form.scss',
})
export class PageDetailPictureForm {
  // The page to edit, passed by page-detail-page (same pattern as the sibling forms).
  entity = input.required<Page>();
  // Emitted on a successful save so page-detail-page reloads the page.
  @Output() entityModified = new EventEmitter<boolean>();

  pageEndpoint = inject(PageEndpoint);
  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  private destroyRef = inject(DestroyRef);

  // Crop/resize config for the page picture: pages always use the full-bleed 'hero'
  // category (16:9, up to 2560px). Unlike cards — which switch between 'hero' and
  // 'content' by the card's `profile` — pages have no profile, so the spec is fixed.
  // Tuning lives in img.helpers.IMAGE_CATEGORIES.
  protected readonly pictureSpec = computed<image_helpers.ImageSpec>(
    () => image_helpers.IMAGE_CATEGORIES.hero,
  );

  // Upload target for the page picture: the file-set route .../pages/{bid}/picture.
  protected pictureUploadUrl(): string {
    return string_helpers.format(
      PageEndpointConfig.postPagePicture,
      this.baseHrefInfo.domain,
      this.baseHrefInfo.site,
      this.baseHrefInfo.siteScope,
      this.baseHrefInfo.language,
      this.entity()._bid,
    );
  }

  // Shown image: the page's first picture (`pictures[0]`), with a placeholder
  // fallback. Derived from the `entity` input, so reloading the page after a save
  // refreshes it. `pictures` may be absent/empty, so index optionally.
  pageImg = computed<string>(() => {
    const url = this.entity().pictures?.[0]?.url;
    return url ?? `${app_globals.APP_CONFIG_CONST.assetsBaseUrl}/console/icon-avatar.png`;
  });

  // The stored URL of the page's picture, or null when none is set. Drives the copy field, which
  // is shown only when a real picture exists (not for the placeholder avatar above).
  protected readonly pictureUrl = computed<string | null>(() => this.entity().pictures?.[0]?.url ?? null);

  editImg = signal<boolean>(false);
  imageInfo = signal<image_helpers.ImageInfo>(new image_helpers.ImageInfo());
  public componentAppStatus = signal<{
    status: 'success' | 'error' | 'none' | 'warn';
    description: string;
  }>({ status: 'none', description: '' });

  fileChangeEvent(event: any): void {
    const semLogContext = 'page-detail-picture-form::file-changed-event';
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
    const semLogContext = 'page-detail-picture-form::on-uploaded-files';
    console.log(semLogContext, event);
    this.editImg.set(false);
    if (!event) {
      return;
    }

    this.componentAppStatus.set({ status: 'success', description: GetMessageFor(200) });
    this.entityModified.emit(true); // page-detail-page reloads the page -> pageImg refreshes

    /*
    this.pageEndpoint
      .putPagePicture(this.destroyRef, this.entity()._bid, event)
      .then((resp) => {
        if (resp.status === 200) {
          this.componentAppStatus.set({ status: 'success', description: GetMessageFor(200) });
          this.entityModified.emit(true); // page-detail-page reloads the page -> pageImg refreshes
        } else {
          this.componentAppStatus.update((s) => ({ ...s, status: 'none' }));
        }
      })
      .catch((error: HttpErrorResponse) => {
        this.componentAppStatus.set({ status: 'error', description: GetMessageFor(error.status) });
      });
     */
  }
}
