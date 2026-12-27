/**
 * Canonical navigation target for the Cards list view: the client route path and
 * the default listing query params.
 *
 * Single source of truth. Every entry point into the list — the sidebar link, the
 * post-create redirect, and any future one — must navigate via this constant so
 * they cannot drift apart. Change the route or the default params HERE only.
 */
export const CARDS_LIST_NAV = {
  path: '/cards',
  queryParams: { withCount: true, limit: 10, sortBy: 'ref_date', sortDirection: 'desc' },
} as const;
