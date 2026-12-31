import {Component, DestroyRef, inject, input, computed, signal} from '@angular/core';
import {httpResource} from '@angular/common/http';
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
import { CardDetailOrgGeneralForm } from './card-detail-org-general-form/card-detail-org-general-form';
import { CardDetailContactsForm } from './card-detail-contacts-form/card-detail-contacts-form';
import { CardDetailPoisForm } from './card-detail-pois-form/card-detail-pois-form';
import { CardViewPage } from './card-view-page/card-view-page';
import { sectionsForProfile, usesFloatBar, SECTIONS_TOGGLE_COMMAND } from './card-detail-page.sections';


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
    CardDetailOrgGeneralForm,
    CardDetailContactsForm,
    CardDetailPoisForm,
    CardViewPage,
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

  // Floating section bar (profiles in FLOAT_BAR_PROFILES): collapsed by default,
  // revealed from the trigger in the header stripe. Selecting a section closes it.
  floatBarOpen = signal(false);

  toggleFloatBar() {
    this.floatBarOpen.update((open) => !open);
  }

  // @tpm-schematics:start-region("app-page-component-app-bar")
  /* This section is generally not used in new item pages. Reported here as a snippet to use in case. */

  // The actions shown in the bar, driven by the card's profile. The catalog of
  // actions and the per-profile assignment live in card-detail-page.sections.ts;
  // this just resolves the list for the loaded entity's profile (empty until the
  // entity has loaded, falling back to the default profile for unknown values).
  #pageActions = computed<PageBarAction[]>(() =>
    sectionsForProfile(this.entity.value()?.profile),
  );

  appBarActions = computed((): PageBarAction[] =>
    this.#pageActions().map((a) => ({
      ...a,
      status: a.command === this.formDisplayed() ? 'not-active' : a.status,
    })),
  );

  // Whether the header uses the floating vertical menu (app-std-bar variant="float")
  // instead of the inline strip for the loaded card's profile. See FLOAT_BAR_PROFILES.
  useFloatBar = computed<boolean>(() => usesFloatBar(this.entity.value()?.profile));

  // Actions rendered inside the inline header strip (app-std-bar). For a floating-bar
  // profile the strip holds a single "Sezioni" toggle that opens/closes the floating
  // list; otherwise it holds the full section list.
  headerBarActions = computed<PageBarAction[]>(() => {
    if (!this.useFloatBar()) {
      return this.appBarActions();
    }

    const open = this.floatBarOpen();
    return [
      {
        icon: open ? 'close' : 'menu',
        label: 'Sezioni',
        command: SECTIONS_TOGGLE_COMMAND,
        status: 'active',
      },
    ];
  });

  // Sub-actions of the currently displayed form (empty for forms without a sub-bar).
  activeSubActions = computed<PageBarAction[]>(
    () => this.#pageActions().find((a) => a.command === this.formDisplayed())?.subActions ?? [],
  );

  // Last sub-bar command, relayed to the active form. `seq` makes repeats distinct.
  subCommand = signal<SubBarCommand | null>(null);
  #subSeq = 0;

  onSubCommand(cmd: string) {
    this.subCommand.set({ cmd, seq: ++this.#subSeq });
  }

  command(cmd: string) {
    // The "Sezioni" action is not a section: it toggles the floating list.
    if (cmd === SECTIONS_TOGGLE_COMMAND) {
      this.toggleFloatBar();
      return;
    }

    this.formDisplayed.set(cmd);
    this.subCommand.set(null); // drop any pending sub-command when switching forms
    this.floatBarOpen.set(false); // collapse the floating bar after a selection
  }

  // @tpm-schematics:end-region("app-page-component-app-bar")

  // @tpm-schematics:start-region("item-detail-entity-region")
  entityId = input();

  // Load the card by id. httpResource runs on HttpClient, so the request goes through the app's
  // interceptors (e.g. the global LoadingInterceptor) and surfaces non-2xx responses via error()
  // instead of parsing an error body as the entity. The request function reads entityId(), so it
  // re-fetches when the route param changes. Exposes value()/hasValue()/isLoading()/error().
  entity = httpResource<Card>(() =>
    string_helpers.format(
      CardEndpointConfig.getCard,
      this.baseHrefInfo.domain,
      this.baseHrefInfo.site,
      this.baseHrefInfo.siteScope,
      this.baseHrefInfo.language,
      this.entityId(),
    ),
  );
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
