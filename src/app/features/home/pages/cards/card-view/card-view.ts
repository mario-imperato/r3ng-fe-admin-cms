import { Component, computed, input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { Card } from '../../../../../store/cms/card';
import { Content } from '../../../../../store/cms/content';
import { FileRef } from '../../../../../store/commons/file-ref';

/**
 * Card view — a pure, presentational rendering of a Card: a center "article" canvas (the card's
 * rich-text body) with a right sidebar (attachments). The layout mirrors the yc-home article-detail
 * page so the two can converge; the body is styled by the global `.rich-text` rules and the colours
 * come from the shared token bridge (--ink/--accent/--line…), so it themes with Material.
 *
 * Presentational only: it takes a Card and renders it. No fetching, no outputs. The parent decides
 * where the Card comes from (a route resource, a parent form, a preview).
 */
@Component({
  selector: 'app-card-view',
  imports: [MatIcon, NgOptimizedImage],
  templateUrl: './card-view.html',
  styleUrl: './card-view.scss',
})
export class CardView {
  readonly card = input.required<Card>();

  // Which language variant of the card body to show. Defaults to Italian; the computed below falls
  // back to the first available Content when there is no exact match.
  readonly lang = input<string>('it');

  // When true (default) the view draws its own frame — a gray surround and a bordered paper card —
  // so it stands on its own (e.g. the duplication page). Set false when it is embedded in a host
  // that already frames it (e.g. the detail page canvas), so it blends in instead of boxing itself.
  readonly framed = input<boolean>(true);

  // Opt-in: show the card's picture (centered, below the title). Off by default.
  readonly withPicture = input<boolean>(false);

  // The picture to show: the one with role 'primary', else the first in the list (undefined when the
  // card has no pictures). Only rendered when withPicture() is true.
  readonly picture = computed<FileRef | undefined>(() => {
    const pictures = this.card().pictures ?? [];
    return pictures.find((p) => p.role === 'primary') ?? pictures[0];
  });

  // The Content entry to render: match by lang, else the first entry, else an empty shell so the
  // template never dereferences undefined (a card can legitimately have no content yet).
  readonly content = computed<Content>(() => {
    const items = this.card().content ?? [];
    return (
      items.find((c) => c.lang === this.lang()) ??
      items[0] ?? { lang: this.lang(), title: '', sub_title: '', excerpt: '', text: '' }
    );
  });
}
