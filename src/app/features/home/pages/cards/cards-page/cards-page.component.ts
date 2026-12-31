import {AfterViewInit, Component, DestroyRef, inject, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy, computed, signal} from '@angular/core';
import {DatePipe} from "@angular/common";
import {ActivatedRoute, Router} from "@angular/router";
import {SortDirection} from "@angular/material/sort";

import {
  DataTableComponent,
  DataTableComponentViewEvent, DataTableOnCommandEvent
} from '../../../../../shared/components/data-table/data-table.component';

import {DataTableDefinition} from '../../../../../shared/components/data-table/definition/data-table-definition';
import {
  DataTableColumnDefinitionIcon,
  DataTableColumnDefinitionIconAction,
  SimpleColumnDefinition,
} from '../../../../../shared/components/data-table/definition/data-table-column-definition';
import {NoOpPipe} from '../../../../../shared/pipes/no-op.pipe';
import { DataSourceQuery } from '../../../../../shared/data-source/data-source';
import { HttpParamsBuilder } from '../../../../../shared/helpers/http.helpers';


import { RequestState } from '../../../../../api/commons/services-types/request-state';
import {CardsPageQueryByTermComponent} from "./components/cards-page-query-by-term/cards-page-query-by-term.component";

import {MatButton} from "@angular/material/button";
import {MatIcon} from "@angular/material/icon";
import {MatTooltip} from "@angular/material/tooltip";
import {MatDialog} from "@angular/material/dialog";
import {ConfirmDialog, ConfirmDialogData} from "../../../../../shared/components/confirm-dialog/confirm-dialog";
import {
  Card,
  CardDSQueryFilter,
  CardDSQueryResponse,
  cardStatusOrCrossSite,
  NewCardDSQueryFilter,
} from '../../../../../store/cms/card';

import {CardEndpoint} from     "../../../../../store/cms/card.endpoint";
import { CardDataSource } from '../../../../../store/cms/card.ds';

// @tpm-schematics:start-region("typescript-imports")
import * as string_helpers from '../../../../../shared/helpers/string.helpers';
import { CardsPageQueryByForm } from './components/cards-page-query-by-form/cards-page-query-by-form';
import * as app_globals from '../../../../../app.globals';
// @tpm-schematics:end-region("typescript-imports")

@Component({
  selector: 'app-cards-page',
  imports: [
    DataTableComponent,
    CardsPageQueryByForm,
    // @tpm-schematics:start-region("component-imports")
    // TODO: add here any specific import required
    // @tpm-schematics:end-region("component-imports")
  ],
  templateUrl: './cards-page.component.html',
  styleUrls: ['./cards-page.component.scss'],
})
export class CardsPagePageComponent implements AfterViewInit, OnInit, OnDestroy {
  @ViewChild(DataTableComponent) dataTable: DataTableComponent | null = null;
  queryPanelOpenState = false;
  private destroyRef = inject(DestroyRef);
  toggleQueryPanelState() {
    this.queryPanelOpenState = !this.queryPanelOpenState;
  }

  // @tpm-schematics:start-region("component-definitions")
  // TODO edit the data and change based on your properties. A tableDefinition defines the columns composing the view.
  // each column specifies the label, the id and the property of the incoming data that matches to.
  // A special definition is reserved to specify the actions that can be taken on the row-entity.
  // Column widths are declared here with .withWidth(...): the content columns are pinned, and
  // sys_title (Titolo) is left unset so it flexes to absorb the remaining width.
  private readonly baseHrefInfo = inject(app_globals.BaseHrefDomainSiteIdAndLanguage);
  private readonly dialog = inject(MatDialog);

  tableDefinition: DataTableDefinition = new DataTableDefinition([
    new DataTableColumnDefinitionIcon('card-status', '')
      .withConditionedIcon(
        'circle',
        (aBean: any) =>
          cardStatusOrCrossSite(this.baseHrefInfo.site, aBean.site, aBean.sys_info.status) ==
          'enabled',
        'enabled-icon',
      )
      .withConditionedIcon(
        'circle',
        (aBean: any) =>
          cardStatusOrCrossSite(this.baseHrefInfo.site, aBean.site, aBean.sys_info.status) ==
          'disabled',
        'disabled-icon',
      )
      .withConditionedIcon(
        'circle',
        (aBean: any) =>
          cardStatusOrCrossSite(this.baseHrefInfo.site, aBean.site, aBean.sys_info.status) ==
          'cross-site',
        'cross-site-icon',
      )
      .withWidth('70px'),
    new SimpleColumnDefinition('_bid', 'Id').withBeanPropertyName('_bid').withWidth('180px'),
    new SimpleColumnDefinition('profile', 'Profilo')
      .withBeanPropertyName('profile')
      .withWidth('120px'),
    new SimpleColumnDefinition('tag', 'TAG').withBeanPropertyName('tag').withWidth('120px'),
    new SimpleColumnDefinition('sys_title', 'Titolo di Sistema')
      .withBeanPropertyName('sys_title')
      .withSort(true),
    new SimpleColumnDefinition('ref_date', 'Data')
      .withBeanPropertyName('ref_date')
      .withSort(true)
      .withWidth('120px'),
    // new SimpleColumnDefinition( 'sysInfo.createdat', 'Data creazione',).withBeanPropertyName('sysInfo.createdat').withPipeTransformer(DatePipe),
    new DataTableColumnDefinitionIconAction('row-actions', '')
      .withConditionedAction(
        'item-detail',
        'edit',
        (aBean: any) =>
          cardStatusOrCrossSite(this.baseHrefInfo.site, aBean.site, aBean.sys_info.status) !=
          'cross-site',
        "Edit"
      )
      .withAction('item-clone', 'content_copy', "Duplica")
      .withConditionedAction('delete-item', 'delete',  (aBean: any) =>
        cardStatusOrCrossSite(this.baseHrefInfo.site, aBean.site, aBean.sys_info.status) !=
        'cross-site', 'Elimina', 'datatable-icon-action-warn')
      .withWidth('130px'),
    //     .withAction('delete-item', 'delete', 'datatable-icon-action-warn'),
  ]);

  // TODO: Modify to reflect the actual client url used for the page
  #ThisPageRoute = 'cards'; // This is the route defined to get to this component
  #ItemDetailPageRoute = '/cards/{0}'; // This is the route defined to route to the detail page   (if present)
  #NewItemPageRoute = '...'; // This is the route defined to route to the new-item page (if present)
  // Clone (Duplica) target: {0}=card _bid, {1}=source site. The dup page reads srcSite to copy the
  // card across sites. This route is not registered yet — it must be added to the cards routing.
  #CloneItemPageRoute = '/cards/{0}/dup?srcSite={1}';

  // @tpm-schematics:end-region("component-definitions")

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private endpoint: CardEndpoint,
  ) {
    console.log('----------------- List Component CTOR');
  }

  dataSource: CardDataSource | null = null;
  query = signal<DataSourceQuery>({
    findOptions: {
      withCount: true,
      offset: 0,
      limit: 10,
      sortBy: 'ref_date',
      sortDirection: 'desc',
    },
  });
  queryTerm: string = '';

  ngOnInit(): void {
    console.log('----------------- List Component ngOnInit()');

    this.dataSource = new CardDataSource(this.endpoint, this.destroyRef);
    this.activatedRoute.queryParams.subscribe((params) => {
      console.log('Activated Route params: ', params);

      this.query.set({
        /* Search params need to be fed into the query */
        filters: NewCardDSQueryFilter(params),
        findOptions: {
          withCount: params['withCount'] || false,
          offset: params['offset'] || 0,
          limit: params['limit'] || 10,
          sortBy: params['sortBy'] || 'ref_date',
          sortDirection: params['sortDirection'] || 'desc',
        },
      });

      if (params['ssearch']) {
        this.queryTerm = params['ssearch'];
      } else {
        this.queryTerm = '';
      }

      this.dataSource!.query(this.query());
    });
  }

  ngOnDestroy(): void {
    console.log('----------------- List Component ngOnDestroy()');
  }

  ngAfterViewInit(): void {
    console.log('----------------- List Component ngAfterViewInit()');
  }

  onPageChanged(event: DataTableComponentViewEvent) {
    this.loadPage(event.pageNumber, event.pageSize, event.sortField, event.sortDirection);
  }

  onQueryTermSelected(aTerm: string) {
    if (this.dataTable) {
      this.dataTable.resetPageIndex();
    }

    this.queryByTerm(aTerm);
  }

  onQueryFormSubmitted(event: CardDSQueryFilter) {
    if (this.dataTable) {
      this.dataTable.resetPageIndex();
    }

    this.queryByFilter(event);
  }

  onCommand(event: DataTableOnCommandEvent): boolean {
    console.log('cards-page-component::on-command', event);

    // @tpm-schematics:start-region("on-command")
    // TODO: Put here your row actions. sync with the html template and uncomment as needed
    switch (event.command) {
      case 'item-detail': {
        const u1 = string_helpers.format(this.#ItemDetailPageRoute, event.data._bid);
        this.router.navigateByUrl(u1);
        break;
      }
      case 'item-clone': {
        // Route to the duplication page; it reads srcSite to clone across sites.
        const u2 = string_helpers.format(
          this.#CloneItemPageRoute,
          event.data._bid,
          event.data.site,
        );
        this.router.navigateByUrl(u2);
        break;
      }
      case 'delete-item':
        this.deleteCard(event.data);
        break;
    }
    // @tpm-schematics:end-region("on-command")
    return false;
  }

  // Ask to delete a card: open the shared confirm dialog and only delete if the user accepts.
  // The delete is irreversible, so the dialog defaults to the 'danger' tone (focus lands on Cancel).
  private deleteCard(card: Card): void {
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
      data: {
        title: 'Elimina card',
        message: `Eliminare la card "${card.sys_title || card._bid}"? L’operazione non è reversibile.`,
        confirmText: 'Elimina',
        cancelText: 'Annulla',
      },
    });
    ref.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.performDeleteCard(card);
      }
    });
  }

  // Persist the deletion via CardEndpointConfig.deleteCard, then re-run the current query so the
  // row disappears from the table.
  private performDeleteCard(card: Card): void {
    this.endpoint
      .deleteCard(this.destroyRef, card._bid)
      .then(() => {
        this.dataSource?.query(this.query());
      })
      .catch((error) => {
        console.error('cards-page-component::delete-card failed', error);
      });
  }

  loadPage(
    pageNumber: number,
    pageSize: number,
    sortField: string,
    sortDirection: SortDirection,
  ): void {
    this.query.set({
      ...this.query(),
      findOptions: {
        withCount: true,
        offset: pageNumber * pageSize,
        limit: pageSize,
        sortBy: sortField,
        sortDirection,
      },
    });

    const q = HttpParamsBuilder.BuildParametersFromSearch(
      this.query().filters,
      this.query().findOptions,
    ).toString();
    const u = this.#ThisPageRoute + ((q && q.length ? '?' : '') + q);
    this.router.navigateByUrl(u);
  }

  queryByTerm(term: string): void {
    let f = new CardDSQueryFilter();
    f.ssearch = term;
    this.queryByFilter(f);
  }

  queryByFilter(filter: any): void {
    this.query.set({
      ...this.query(),
      filters: filter,
      findOptions: {
        ...this.query().findOptions,
        offset: 0,
        limit: this.dataTable!.paginatorInfo.pageSize,
      },
    });

    const q = HttpParamsBuilder.BuildParametersFromSearch(
      this.query().filters,
      this.query().findOptions,
    ).toString();
    const u = this.#ThisPageRoute + ((q && q.length ? '?' : '') + q);
    this.router.navigateByUrl(u);
  }
}

