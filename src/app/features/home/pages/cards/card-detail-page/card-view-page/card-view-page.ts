import { Component, input } from '@angular/core';
import { Card } from '../../../../../../store/cms/card';
import { CardView } from '../../card-view/card-view';

/**
 * Card detail — "Anteprima" section. A read-only rendering of the loaded card using the shared
 * <app-card-view> (the same bordered preview used on the duplication page). Presentational: it takes
 * the card and shows it — no form, no edits, so there is no `entityModified` output.
 */
@Component({
  selector: 'app-card-view-page',
  imports: [CardView],
  templateUrl: './card-view-page.html',
  styleUrl: './card-view-page.scss',
})
export class CardViewPage {
  readonly entity = input.required<Card>();
}
