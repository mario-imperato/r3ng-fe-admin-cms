import {Component, DestroyRef, inject, input, computed, signal} from '@angular/core';
import {httpResource} from '@angular/common/http';
import * as app_globals from "../../../../../app.globals";
import * as string_helpers from "../../../../../shared/helpers/string.helpers";
import {Page,PageEndpointConfig} from "../../../../../store/cms/page";
import {
  PageBarAction,
  SubBarCommand,
} from '../../../../../shared/components/page-bars/page-bar-action';
import { StdBar } from '../../../../../shared/components/page-bars/std-bar/std-bar';
import { PageDetailGeneralForm } from './page-detail-general-form/page-detail-general-form';
import { PageDetailTextContentForm } from './page-detail-text-content-form/page-detail-text-content-form';
import { PageDetailPictureForm } from './page-detail-picture-form/page-detail-picture-form';

// @tpm-schematics:start-region("item-detail-page-component-file-imports")
// @tpm-schematics:end-region("item-detail-page-component-file-imports")

@Component({
  selector: 'app-page-detail-page',
  imports: [
    StdBar,
    PageDetailGeneralForm,
    PageDetailTextContentForm,
    PageDetailPictureForm,
    // @tpm-schematics:start-region("app-form-page-component-imports")
    // @tpm-schematics:end-region("app-form-page-component-imports")
  ],
  templateUrl: './page-detail-page.html',
  styleUrls: ['./page-detail-page.scss'],
})
export class PageDetailPage {
  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  private destroyRef = inject(DestroyRef);

  formDisplayed = signal('general-detail');
  // @tpm-schematics:start-region("app-page-component-app-bar")
  /* This section is generally not used in new item pages. Reported here as a snippet to use in case.
     To enable the page action bar — and, optionally, a secondary "sub-bar" of in-form action triggers:
       1. Uncomment the block below.
       2. Import into this file and add StdBar to the component `imports` array:
            import { PageBarAction, SubBarCommand } from "<path>/shared/components/page-bars/page-bar-action";
            import { StdBar } from "<path>/shared/components/page-bars/std-bar/std-bar";
       3. Uncomment the <app-std-bar> rows in the template (nav bar + sub-bar block).
       4. For a sub-bar: give a #pageActions entry a `subActions` array, uncomment the
          `this.subCommand.set(null)` line in entityModified(), and in each receiving form add
          `command = input<SubBarCommand | null>(null)` plus an effect that reacts to it. */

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

  // Load the page by id. httpResource runs on HttpClient, so the request goes through the app's
  // interceptors (e.g. the global LoadingInterceptor) and surfaces non-2xx responses via error()
  // instead of parsing an error body as the entity. The request function reads entityId(), so it
  // re-fetches when the route param changes. Exposes value()/hasValue()/isLoading()/error().
  entity = httpResource<Page>(() =>
    string_helpers.format(
      PageEndpointConfig.getPage,
      this.baseHrefInfo.domain,
      this.baseHrefInfo.site,
      this.baseHrefInfo.siteScope,
      this.baseHrefInfo.language,
      this.entityId(),
    ),
  );
  // @tpm-schematics:end-region("item-detail-entity-region")

  entityModified(b: boolean) {
    const semLogContext = 'page-detail-page::entity-modified';
    // If using the sub-bar: uncomment to drop any pending sub-command before reloading, so a
    // stale command isn't replayed onto the re-created form (which would re-open its panel).
    // this.subCommand.set(null)
    this.entity.reload();
  }
}
