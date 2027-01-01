import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { PageEvent } from '@angular/material/paginator';

import { DataSourceBase, DataSourceQuery, FindOptions } from './data-source';

/**
 * Per-page configuration for {@link RoutedQueryListController}.
 */
export interface RoutedQueryListConfig<T> {
  /** Paging/sort applied when the URL carries no corresponding query params. */
  defaults: FindOptions;
  /**
   * Rebuilds the typed filter object from the URL query params (e.g. `NewCardDSQueryFilter`),
   * so a pasted/bookmarked URL runs the same query and can seed a query sub-form.
   */
  filterFactory: (params: Params) => unknown;
}

/**
 * Route-driven list controller — the data/paging/navigation loop that card-list pages share,
 * lifted out of the admin data-table component so a list can be rendered with any view
 * (`app-card` loop + `app-paginator`, a table, …) over the same machinery.
 *
 * The loop is URL-first and has a single fetch point:
 * - the paginator and the query form never fetch; they navigate the page to the same route with
 *   new query params (`goToPage` / `applyFilter`);
 * - the `ActivatedRoute.queryParams` subscription is the one place that turns those params into a
 *   {@link DataSourceQuery} and calls `dataSource.query(...)`.
 *
 * Rows and the total record count flow out of the {@link DataSourceBase}: the datasource sets
 * `totalNumberOfRecords` before it emits the matching rows, so reading it alongside each rows
 * emission is correct.
 *
 * Provide it at the page component (`providers: [RoutedQueryListController]`) so each list gets
 * its own instance, then call {@link bind} once from the page's `ngOnInit`.
 */
@Injectable()
export class RoutedQueryListController<T> {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  private dataSource!: DataSourceBase<T>;
  private config!: RoutedQueryListConfig<T>;

  /** Current page of records, fed to the view's item loop. */
  readonly rows = signal<T[]>([]);
  /** Total records across all pages, fed to the paginator's `length`. */
  readonly total = signal(0);
  /** Whether a fetch is in flight (the datasource's loading flag). */
  readonly loading = signal(false);

  /** The query backing the current page; drives the derived page index/size below. */
  private readonly _query = signal<DataSourceQuery | null>(null);
  readonly query = this._query.asReadonly();

  /** Zero-based current page index, derived from the active query's offset/limit. */
  readonly pageIndex = computed(() => {
    const fo = this._query()?.findOptions;
    return fo && fo.limit > 0 ? Math.floor(fo.offset / fo.limit) : 0;
  });
  /** Current page size, derived from the active query (falls back to the configured default). */
  readonly pageSize = computed(
    () => this._query()?.findOptions.limit ?? this.config.defaults.limit,
  );

  /**
   * Wire the controller to a datasource and page config. Call once from the page's `ngOnInit`.
   * Starts the three subscriptions (rows, loading, and the queryParams fetch loop), all torn
   * down with the page via `takeUntilDestroyed`.
   */
  bind(dataSource: DataSourceBase<T>, config: RoutedQueryListConfig<T>): void {
    this.dataSource = dataSource;
    this.config = config;

    // Rows + total flow out of the datasource. totalNumberOfRecords is set (in the datasource's
    // tap) before the matching rows are emitted, so it is already current here.
    this.dataSource.dataRowsSubject
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        this.rows.set(data);
        this.total.set(this.dataSource.totalNumberOfRecords);
      });

    this.dataSource.loading$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => this.loading.set(value));

    // The single fetch point: URL query params -> DataSourceQuery -> datasource.query().
    this.route.queryParams.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const query: DataSourceQuery = {
        filters: this.config.filterFactory(params),
        findOptions: {
          withCount:
            params['withCount'] === true ||
            params['withCount'] === 'true' ||
            this.config.defaults.withCount,
          offset: Number(params['offset']) || this.config.defaults.offset,
          limit: Number(params['limit']) || this.config.defaults.limit,
          sortBy: params['sortBy'] || this.config.defaults.sortBy,
          sortDirection: params['sortDirection'] || this.config.defaults.sortDirection,
        },
      };
      this._query.set(query);
      this.dataSource.query(query);
    });
  }

  /**
   * Paginator `(page)` handler: move the paging window only. Every other query param — the `page`
   * identity param, the active `group`/filters, the sort — is preserved by merging over the current
   * URL. The queryParams subscription then performs the fetch.
   */
  goToPage(event: PageEvent): void {
    this.navigate({
      withCount: true,
      offset: event.pageIndex * event.pageSize,
      limit: event.pageSize,
    });
  }

  /**
   * Replace the filter params (search term / query sub-form) and return to the first page.
   * Identity params this controller doesn't own (e.g. `page`) are preserved by the merge; empty
   * filter values are nulled so they're cleared from the URL.
   */
  applyFilter(filters: unknown): void {
    this.navigate({ ...this.toParamObject(filters), offset: 0 });
  }

  /**
   * Navigate to the same route, merging `queryParams` over the current URL. Merge (rather than a
   * full rebuild) is what keeps params this controller doesn't manage — above all the `page`
   * identity param that selects the CMS page config — alive across paging and filtering.
   */
  private navigate(queryParams: Params): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge',
    });
  }

  /** Flatten a filter object into query params; empty values become null so merge removes them. */
  private toParamObject(filters: unknown): Params {
    const out: Params = {};
    if (filters && typeof filters === 'object') {
      for (const [key, value] of Object.entries(filters as Record<string, unknown>)) {
        out[key] = value === undefined || value === '' || value === false ? null : value;
      }
    }
    return out;
  }
}
