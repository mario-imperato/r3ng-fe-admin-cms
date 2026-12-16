import {Component, DestroyRef, inject, input, resource, computed, signal} from '@angular/core';
import * as app_globals from "../../../../../app.globals";
import * as string_helpers from "../../../../../shared/helpers/string.helpers";
import { Card, CardEndpointConfig } from '../../../../../store/cms/card';
import { CardDetailGeneralFormComponent } from './card-detail-general-form/card-detail-general-form.component';
import { PageBarAction } from '../../../../../shared/components/page-bars/page-bar-action';
import { StdBar } from '../../../../../shared/components/page-bars/std-bar/std-bar';
import {
  CardDetailTextContentFormComponent
} from './card-detail-text-content-form/card-detail-text-content-form.component';
import {
  CardDetailPictureFormComponent
} from './card-detail-picture-form/card-detail-picture-form.component';

// @tpm-schematics:start-region("item-detail-page-component-file-imports")
// @tpm-schematics:end-region("item-detail-page-component-file-imports")

@Component({
  selector: 'app-card-detail-page',
  imports: [
    CardDetailGeneralFormComponent,
    StdBar,
    CardDetailTextContentFormComponent,
    CardDetailPictureFormComponent,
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

  command(cmd: string) {
    this.formDisplayed.set(cmd);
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
    this.entity.reload();
  }
}
