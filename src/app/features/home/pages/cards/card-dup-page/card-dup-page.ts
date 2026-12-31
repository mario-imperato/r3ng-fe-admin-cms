import {Component, DestroyRef, inject, input, computed, signal} from '@angular/core';
import {httpResource} from '@angular/common/http';
import {Location} from '@angular/common';
import {Router} from '@angular/router';
import * as app_globals from "../../../../../app.globals";
import * as string_helpers from "../../../../../shared/helpers/string.helpers";
import {Card,CardEndpointConfig} from "../../../../../store/cms/card";
import { CardDupForm } from './card-dup-form/card-dup-form';

// @tpm-schematics:start-region("item-detail-page-component-file-imports")
// @tpm-schematics:end-region("item-detail-page-component-file-imports")

@Component({
  selector: 'app-card-dup-page',
  imports: [
    CardDupForm,
    // @tpm-schematics:start-region("app-form-page-component-imports")
    // @tpm-schematics:end-region("app-form-page-component-imports")
  ],
  templateUrl: './card-dup-page.html',
  styleUrls: ['./card-dup-page.scss'],
})
export class CardDupPage {
  baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  private destroyRef = inject(DestroyRef);
  #location = inject(Location);
  #router = inject(Router);

  // Whether we arrived here from within the app (vs a direct load / deep link). Read during this
  // component's construction, while the navigation is still in progress — getCurrentNavigation() is
  // only non-null then, and only in the routed component (this page), not its child form. A null
  // previousNavigation means this was the first navigation in the tab, so there is no in-app page to
  // go back() to. Drives the post-duplicate navigation below.
  readonly #cameFromApp = this.#router.getCurrentNavigation()?.previousNavigation != null;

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

  /*
  #pageActions : PageBarAction[] = [
    { "icon": "info_outline", "label": "info generali", "command": "general-detail", status: "active" },
    // A form with a secondary action bar declares its triggers as `subActions`:
    // { "icon": "collections", "label": "gallery", "command": "gallery", status: "active",
    //   subActions: [ { "icon": "upload", "label": "Upload", "command": "upload", status: "active" } ] },
  ]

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

  // Last sub-bar command, relayed to the active form. `seq` makes repeats distinct so the
  // receiving form's effect re-fires even when the same command is clicked twice.
  subCommand = signal<SubBarCommand | null>(null);
  #subSeq = 0;

  onSubCommand(cmd: string) {
    this.subCommand.set({ cmd, seq: ++this.#subSeq });
  }

  command(cmd : string) {
    this.formDisplayed.set(cmd)
    this.subCommand.set(null); // drop any pending sub-command when switching forms
  }
    */

  // @tpm-schematics:end-region("app-page-component-app-bar")

  // @tpm-schematics:start-region("item-detail-entity-region")
  entityId = input();
  // Source site of the card being duplicated. Bound from the `?srcSite=` query param via the
  // router's withComponentInputBinding() (matched by name). Required: the dup page cannot clone a
  // card across sites without knowing where to copy it from.
  srcSite = input.required<string>();

  // Cross-site fetch of the card being duplicated. httpResource runs on HttpClient, so the
  // request goes through the app's interceptors (e.g. the global LoadingInterceptor) and
  // surfaces non-2xx responses via error() instead of parsing an error body as the entity. The
  // request function reads entityId() and srcSite(), so it re-fetches if either changes.
  // Exposes value()/hasValue()/isLoading()/error().
  entity = httpResource<Card>(() =>
    string_helpers.format(
      CardEndpointConfig.getCardXSite,
      this.baseHrefInfo.domain,
      this.baseHrefInfo.site,
      this.baseHrefInfo.siteScope,
      this.baseHrefInfo.language,
      this.entityId(),
      this.srcSite(),
    ),
  );
  // @tpm-schematics:end-region("item-detail-entity-region")

  // Called when the form reports a successful duplication. Leave the dup page: prefer back() so the
  // cards list keeps its query params (filters/paging); if we were deep-linked straight here (no
  // in-app history), navigate to the list instead so back() doesn't walk out of the app.
  entityModified(b: boolean) {
    const semLogContext = 'card-dup-page::duplicated';
    console.log(semLogContext, b);
    if (this.#cameFromApp) {
      this.#location.back();
    } else {
      this.#router.navigate(['cards']);
    }
  }
}
