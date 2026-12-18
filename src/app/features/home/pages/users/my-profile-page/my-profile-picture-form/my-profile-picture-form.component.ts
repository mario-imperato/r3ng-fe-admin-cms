// Angular / framework
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';

// App-internal
import { ImageCropUploadComponent } from '../../../../../../shared/components/uploaders/image-crop-upload/image-crop-upload.component';
import { ApiMessageComponent } from '../../../../../../shared/components/api-message/api-message.component';
import * as image_helpers from '../../../../../../shared/helpers/img.helpers';
import * as string_helpers from '../../../../../../shared/helpers/string.helpers';
import * as app_store from '../../../../../../ng-store/app-store/signal-app-store';
import * as app_globals from '../../../../../../app.globals';
import { FileRef } from '../../../../../../store/commons/file-ref';
import { FileSetEndpointConfig } from '../../../../../../store/cms/file-set';
import { UserEndpoint } from '../../../../../../store/system/user.endpoint';

// Local
import { GetMessageFor } from './my-profile-picture-form.dictionary';
import { MatIconButton } from '@angular/material/button';
import { UserEndpointConfig } from '../../../../../../store/system/user';

@Component({
  selector: 'app-my-profile-picture-form',
  imports: [ImageCropUploadComponent, MatIconModule, ApiMessageComponent, MatIconButton],
  templateUrl: './my-profile-picture-form.component.html',
  styleUrl: './my-profile-picture-form.component.scss',
})
export class MyProfilePictureFormComponent {
  appStore = inject(app_store.AppStore);
  userService = inject(UserEndpoint);
  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  // Derived from the store as the single source of truth: updating the store
  // (`setUser`) flows straight to the image, so there is no copy to keep in sync.
  // `appStore.user` is a deep signal over `Partial<User>`, so the deep-signal
  // property `profile_picture` is itself possibly undefined; call it optionally
  // and narrow the resulting `FileReference | undefined`.
  userImg = computed<string>(() => {
    const url = this.appStore.user.profile_picture?.()?.url;
    return url ?? `${app_globals.APP_CONFIG_CONST.assetsBaseUrl}/console/icon-avatar.png`;
  });
  editImg = signal<boolean>(false);
  imageInfo = signal<image_helpers.ImageInfo>(new image_helpers.ImageInfo());

  // Square avatar, 300x300 — the 'avatar' image category (see img.helpers.IMAGE_CATEGORIES).
  protected readonly avatarSpec: image_helpers.ImageSpec = image_helpers.IMAGE_CATEGORIES.avatar;

  // Upload target for the profile picture: the file-set route .../files/users-pics/none
  // (the server keys the avatar off the authenticated user, so bid is 'none').
  protected profileUploadUrl(): string {
    return string_helpers.format(
      UserEndpointConfig.myPicture,
      this.baseHrefInfo.domain,
      this.baseHrefInfo.site,
      this.baseHrefInfo.siteScope,
      this.baseHrefInfo.language,
    );
  }

  private destroyRef = inject(DestroyRef);
  public componentAppStatus = signal<{
    status: 'success' | 'error' | 'none' | 'warn';
    description: string;
  }>({ status: 'none', description: '' });

  fileChangeEvent(event: any): void {
    const semLogContext = 'my-profile-picture-form-component::file-changed-event';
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
    const semLogContext = 'my-profile-picture-form-component::on-uploaded-files';
    console.log(semLogContext, event);
    this.editImg.set(false);
    if (!event) {
      return;
    }

    // The server already updated the user record when the file was uploaded, so the extra PUT
    // is redundant. We only have the new FileRef here — patch just the store's profile_picture,
    // merging with the current user because setUser replaces the whole `user` object.
    // `userImg` is derived from the store, so this refreshes the displayed image.
    this.appStore.setUser({ ...this.appStore.user(), profile_picture: event });
    this.componentAppStatus.set({ status: 'success', description: GetMessageFor(200) });

    /*
    this.userService
      .putHostUserProfilePicture(this.destroyRef, event)
      .then((resp) => {
        console.log(
          semLogContext + ' - uploaded##################',
          resp.status,
          resp.document!.profile_picture!.url,
        );
        if (resp.status == 200) {
          // `userImg` is derived from the store, so updating the store is all
          // that is needed to refresh the displayed image.
          this.appStore.setUser(resp.document)
          this.componentAppStatus.set({ status: 'success', description: GetMessageFor(200) });
        } else {
          this.componentAppStatus.update((s) => ({ ...s, status: 'none' }));
        }
      })
      .catch((error: HttpErrorResponse) => {
        console.error(semLogContext, `There was an error! ${error.status} - ${error}`);
        this.componentAppStatus.set({ status: 'error', description: GetMessageFor(error.status) });
      });
    */
  }
}
