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
  DataTableColumnDefinitionIconAction,
  SimpleColumnDefinition
} from '../../../../../shared/components/data-table/definition/data-table-column-definition';
import {NoOpPipe} from '../../../../../shared/pipes/no-op.pipe';
import { DataSourceQuery } from '../../../../../shared/data-source/data-source';
import { HttpParamsBuilder } from '../../../../../shared/helpers/http.helpers';


import { RequestState } from '../../../../../api/commons/services-types/request-state';
import {PagesPageQueryByTerm} from "./components/pages-page-query-by-term/pages-page-query-by-term";

import {MatButton} from "@angular/material/button";
import {MatIcon} from "@angular/material/icon";
import {MatTooltip} from "@angular/material/tooltip";
import {MatDialog} from "@angular/material/dialog";
import {ConfirmDialog, ConfirmDialogData} from "../../../../../shared/components/confirm-dialog/confirm-dialog";
import {Page,PageDSQueryFilter,PageDSQueryResponse,NewPageDSQueryFilter} from "../../../../../store/cms/page";
import {PageDataSource} from "../../../../../store/cms/page.ds";
import {PageEndpoint} from "../../../../../store/cms/page.endpoint";
import * as string_helpers from '../../../../../shared/helpers/string.helpers';

// @tpm-schematics:start-region("typescript-imports")
// TODO: add here any specific import required
// @tpm-schematics:end-region("typescript-imports")

@Component({
  selector: 'app-pages-page',
  imports: [
    DataTableComponent,
    PagesPageQueryByTerm,
    // @tpm-schematics:start-region("component-imports")
    // TODO: add here any specific import required
    // @tpm-schematics:end-region("component-imports")
  ],
  templateUrl: './pages-page.html',
  styleUrls: ['./pages-page.scss'],
})
export class PagesPagePage implements AfterViewInit, OnInit, OnDestroy {
  @ViewChild(DataTableComponent) dataTable: DataTableComponent | null = null;
  queryPanelOpenState = false;
  private destroyRef = inject(DestroyRef);
  private readonly dialog = inject(MatDialog);
  toggleQueryPanelState() {
    this.queryPanelOpenState = !this.queryPanelOpenState;
  }

  // @tpm-schematics:start-region("component-definitions")
  // TODO edit the data and change based on your properties. A tableDefinition defines the columns composing the view.
  // each column specifies the label, the id and the property of the incoming data that matches to.
  // A special definition is reserved to specify the actions that can be taken on the row-entity.
  tableDefinition: DataTableDefinition = new DataTableDefinition([
    new SimpleColumnDefinition('_bid', 'Id').withBeanPropertyName('_bid').withWidth('180px'),
    new SimpleColumnDefinition('sys_title', 'Titolo di Sistema')
      .withBeanPropertyName('sys_title')
      .withSort(true),
    new DataTableColumnDefinitionIconAction('row-actions', '')
      .withAction('item-detail', 'edit', 'Edit')
      .withAction('delete-item', 'delete', 'Elimina', 'datatable-icon-action-warn')
      .withWidth('130px'),
  ]);

  // TODO: Modify to reflect the actual client url used for the page
  #ThisPageRoute = 'pages'; // This is the route defined to get to this component
  #ItemDetailPageRoute = '/pages/{0}'; // This is the route defined to route to the detail page   (if present)
  #NewItemPageRoute = '...'; // This is the route defined to route to the new-item page (if present)

  // @tpm-schematics:end-region("component-definitions")

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private endpoint: PageEndpoint,
  ) {
    console.log('----------------- List Component CTOR');
  }

  dataSource: PageDataSource | null = null;
  query = signal<DataSourceQuery>({
    findOptions: { withCount: true, offset: 0, limit: 10, sortBy: '_id', sortDirection: 'asc' },
  });
  queryTerm: string = '';

  ngOnInit(): void {
    console.log('----------------- List Component ngOnInit()');

    this.dataSource = new PageDataSource(this.endpoint, this.destroyRef);
    this.activatedRoute.queryParams.subscribe((params) => {
      console.log('Activated Route params: ', params);

      this.query.set({
        /* Search params need to be fed into the query */
        filters: NewPageDSQueryFilter(params),
        findOptions: {
          withCount: params['withCount'] || false,
          offset: params['offset'] || 0,
          limit: params['limit'] || 10,
          sortBy: params['sortBy'] || '_id',
          sortDirection: params['sortDirection'] || 'asc',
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

  onQueryFormSubmitted(event: PageDSQueryFilter) {
    if (this.dataTable) {
      this.dataTable.resetPageIndex();
    }

    this.queryByFilter(event);
  }

  onCommand(event: DataTableOnCommandEvent): boolean {
    console.log('pages-page-component::on-command', event);

    // @tpm-schematics:start-region("on-command")
    switch (event.command) {
      case 'item-detail':
        const u1 = string_helpers.format(this.#ItemDetailPageRoute, event.data._bid);
        this.router.navigateByUrl(u1);
        break;
      case 'delete-item':
        this.deletePage(event.data);
        break;
    }
    // @tpm-schematics:end-region("on-command")
    return false;
  }

  // Ask to delete a page: open the shared confirm dialog and only delete if the user accepts.
  // The delete is irreversible, so the dialog defaults to the 'danger' tone (focus lands on Cancel).
  private deletePage(page: Page): void {
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
      data: {
        title: 'Elimina pagina',
        message: `Eliminare la pagina "${page.sys_title || page._bid}"? L’operazione non è reversibile.`,
        confirmText: 'Elimina',
        cancelText: 'Annulla',
      },
    });
    ref.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.performDeletePage(page);
      }
    });
  }

  // Persist the deletion via PageEndpointConfig.deletePage, then re-run the current query so the
  // row disappears from the table.
  private performDeletePage(page: Page): void {
    this.endpoint
      .deletePage(this.destroyRef, page._bid)
      .then(() => {
        this.dataSource?.query(this.query());
      })
      .catch((error) => {
        console.error('pages-page-component::delete-page failed', error);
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
    let f = new PageDSQueryFilter();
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

