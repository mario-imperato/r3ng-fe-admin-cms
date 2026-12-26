import {Component, DestroyRef, inject, input, resource, computed, signal} from '@angular/core';
import * as app_globals from "../../../../../app.globals";
import * as string_helpers from "../../../../../shared/helpers/string.helpers";
import { Card, CardEndpointConfig } from '../../../../../store/cms/card';
import { CardDetailGeneralFormComponent } from './card-detail-general-form/card-detail-general-form.component';
import { PageBarAction, SubBarCommand } from '../../../../../shared/components/page-bars/page-bar-action';
import { StdBar } from '../../../../../shared/components/page-bars/std-bar/std-bar';
import {
  CardDetailTextContentFormComponent
} from './card-detail-text-content-form/card-detail-text-content-form.component';
import {
  CardDetailPictureFormComponent
} from './card-detail-picture-form/card-detail-picture-form.component';
import {
  CardDetailGalleryFormComponent
} from './card-detail-gallery-form/card-detail-gallery-form.component';
import {
  CardDetailAttachmentsFormComponent
} from './card-detail-attachments-form/card-detail-attachments-form.component';
import { CardDetailSeeAlsoForm } from './card-detail-see-also-form/card-detail-see-also-form';
import { CardDetailYtVideosForm } from './card-detail-yt-videos-form/card-detail-yt-videos-form';


// @tpm-schematics:start-region("item-detail-page-component-file-imports")
// @tpm-schematics:end-region("item-detail-page-component-file-imports")

@Component({
  selector: 'app-card-detail-page',
  imports: [
    CardDetailGeneralFormComponent,
    StdBar,
    CardDetailTextContentFormComponent,
    CardDetailPictureFormComponent,
    CardDetailGalleryFormComponent,
    CardDetailAttachmentsFormComponent,
    CardDetailSeeAlsoForm,
    CardDetailYtVideosForm,
    // @tpm-schematics:start-region("app-form-page-component-imports")
    // @tpm-schematics:end-region("app-form-page-component-imports")
  ],
  templateUrl: './card-detail-page.component.html',
  styleUrls: ['./card-detail-page.component.scss'],
})
export class CardDetailPageComponent {
  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  private destroyRef = inject(DestroyRef);

  formDisplayed = signal('general-detail');
  // @tpm-schematics:start-region("app-page-component-app-bar")
  /* This section is generally not used in new item pages. Reported here as a snippet to use in case. */

  #pageActions: PageBarAction[] = [
    { icon: 'info_outline', label: 'Info generali', command: 'general-detail', status: 'active' },
    { icon: 'article_outline', label: 'Testo', command: 'text-content', status: 'active' },
    { icon: 'image_outline', label: 'Immagine', command: 'picture', status: 'active' },
    {
      icon: 'collections',
      label: 'Galleria',
      command: 'gallery',
      status: 'active',
      subActions: [
        { icon: 'upload', label: 'Upload', command: 'upload', status: 'active' },
        {
          icon: 'delete_sweep',
          label: 'Elimina tutto',
          command: 'delete-all-gallery',
          status: 'active',
        },
      ],
    },
    {
      icon: 'attach_file',
      label: 'Allegati',
      command: 'attachments',
      status: 'active',
      subActions: [
        { icon: 'upload', label: 'Upload', command: 'upload', status: 'active' },
        {
          icon: 'delete_sweep',
          label: 'Elimina tutto',
          command: 'delete-all-attachments',
          status: 'active',
        },
      ],
    },
    {
      icon: 'link',
      label: 'See Also',
      command: 'see-also',
      status: 'active',
      subActions: [
        {
          icon: 'new_item',
          label: 'Nuovo Link',
          command: 'new-link',
          status: 'active',
        },
      ],
    },
    { icon: 'smart_display', label: 'Video', command: 'yt-videos', status: 'active' },
  ];

  appBarActions = computed((): PageBarAction[] => {
    let as: PageBarAction[] = [];
    for (const a of this.#pageActions) {
      let status = a.status;
      if (a.command == this.formDisplayed()) {
        status = 'not-active';
      }

      as.push({ ...a, status: status });
    }

    return as;
  });

  // Sub-actions of the currently displayed form (empty for forms without a sub-bar).
  activeSubActions = computed<PageBarAction[]>(
    () => this.#pageActions.find((a) => a.command === this.formDisplayed())?.subActions ?? [],
  );

  // Last sub-bar command, relayed to the active form. `seq` makes repeats distinct.
  subCommand = signal<SubBarCommand | null>(null);
  #subSeq = 0;

  onSubCommand(cmd: string) {
    this.subCommand.set({ cmd, seq: ++this.#subSeq });
  }

  command(cmd: string) {
    this.formDisplayed.set(cmd);
    this.subCommand.set(null); // drop any pending sub-command when switching forms
  }

  // @tpm-schematics:end-region("app-page-component-app-bar")

  // @tpm-schematics:start-region("item-detail-entity-region")
  entityId = input();

  entity = resource({
    params: () => {
      // TODO:
      return { bid: this.entityId() };
    },
    loader: async ({ params }) => {
      const semLogContext = 'card-detail-page::entity-resource-loader';

      // TODO: entity loader
      // 2. properly initialize resourceUrl by uncommenting and adapting the following.
      const resourceUrl = string_helpers.format(
        CardEndpointConfig.getCard,
        this.baseHrefInfo.domain,
        this.baseHrefInfo.site,
        this.baseHrefInfo.siteScope,
        this.baseHrefInfo.language,
        params.bid,
      );
      console.log(semLogContext, params, resourceUrl);
      const jsonResponse = await fetch(resourceUrl);
      return await jsonResponse.json();
    },
  });
  // @tpm-schematics:end-region("item-detail-entity-region")

  entityModified(b: boolean) {
    const semLogContext = 'card-detail-page::entity-modified';
    console.log(semLogContext, b);
    // Drop any pending sub-command before reloading: the reload re-creates the active form,
    // and a stale command (e.g. 'upload') would otherwise be replayed and re-open its panel.
    this.subCommand.set(null);
    this.entity.reload();
  }
}
