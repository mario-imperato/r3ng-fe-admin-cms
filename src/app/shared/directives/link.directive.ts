import { Directive, computed, inject, input } from '@angular/core';
import { LocationStrategy } from '@angular/common';
import { Router } from '@angular/router';
import { Href } from '../../store/commons/href';

/**
 * Link modes that leave the app and navigate the browser straight to `url`. `'site'` behaves
 * exactly like `'external'` (e.g. another site on the same platform, reached by a full/absolute
 * URL) — both render a plain `href` and let the browser follow it.
 */
export function isExternalLinkMode(mode: string): boolean {
  return mode === 'external' || mode === 'site';
}

/**
 * Whether a link `mode` is navigable at all — external/site (browser) or internal (Router).
 * Anything else, including `'none'` and empty/unknown values, is treated as "not a link".
 */
export function isNavigableLinkMode(mode: string): boolean {
  return isExternalLinkMode(mode) || mode === 'internal';
}

/**
 * Smart CMS link for an `<a>`, driven by a server `Href` and its `mode`:
 *
 *  - `'external'` / `'site'` — leaves the app: renders a plain `href` to `url`, so the click is
 *    ordinary browser navigation.
 *  - `'internal'` — stays in the app: renders a baseHref-prefixed `href` (so hover preview,
 *    middle-click and open-in-new-tab keep working) and intercepts a plain left-click to navigate
 *    through the Router, with no full-page reload.
 *  - `'none'` (and any other/empty value, treated the same, defensively) — not a link: no `href`,
 *    clicks do nothing, and `pointer-events` is disabled so the anchor shows no link affordance
 *    (no pointer cursor, no `:hover` state). The projected content is still displayed; the element
 *    just isn't clickable.
 *
 * This centralises the mode rule so each view only writes `[appLink]="card.link"` instead of
 * branching `href` vs `routerLink` vs plain text per anchor. Anchors that are pure call-to-action
 * affordances (a "Vai"/arrow that only makes sense as a link) are additionally wrapped in `@if` by
 * the caller (via `isNavigableLinkMode`) so they disappear entirely when `mode` is `'none'`;
 * content anchors (a whole card, a title, a thumbnail) rely on the inert state here and stay
 * visible but unclickable.
 */
@Directive({
  selector: 'a[appLink]',
  host: {
    '[attr.href]': 'href()',
    '[style.pointer-events]': "isLink() ? null : 'none'",
    '(click)': 'onClick($event)',
  },
})
export class LinkDirective {
  /** The card/content link to render. */
  readonly appLink = input.required<Href>();

  private readonly router = inject(Router);
  private readonly locationStrategy = inject(LocationStrategy);

  /** Whether `mode` denotes an actual link (external/site or internal) rather than 'none'/unknown. */
  readonly isLink = computed(() => isNavigableLinkMode(this.appLink().mode));

  /**
   * The `href` attribute value: the raw url for external/site, the baseHref-prefixed in-app path
   * for internal (so the anchor is a real, copyable URL), and `null` (attribute omitted) for
   * 'none'/unknown so the element is not a link.
   */
  readonly href = computed<string | null>(() => {
    const link = this.appLink();
    if (isExternalLinkMode(link.mode)) return link.url;
    if (link.mode === 'internal') {
      return this.locationStrategy.prepareExternalUrl(
        this.router.serializeUrl(this.router.parseUrl(link.url)),
      );
    }
    return null;
  });

  /**
   * Swallow clicks on an inert link; let the browser follow external/site links and modified/new-tab
   * internal clicks; route a plain internal left-click through the Router (SPA navigation).
   */
  onClick(event: MouseEvent): void {
    const link = this.appLink();
    if (!this.isLink()) {
      event.preventDefault();
      return;
    }
    if (isExternalLinkMode(link.mode)) return; // let the browser follow the href
    // internal: leave new-tab / modified clicks to the browser, SPA-navigate the plain left-click.
    if (event.button !== 0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) {
      return;
    }
    event.preventDefault();
    this.router.navigateByUrl(link.url);
  }
}
