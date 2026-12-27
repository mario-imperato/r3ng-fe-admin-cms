/**
 * Canonical navigation target for the Pages list view: the client route path and
 * the default listing query params.
 *
 * Single source of truth. Every entry point into the list — the sidebar link, the
 * post-create redirect, and any future one — must navigate via this constant so
 * they cannot drift apart. Change the route or the default params HERE only.
 */
export const PAGES_LIST_NAV = {
  path: '/pages',
  queryParams: { withCount: true, limit: 10, sortBy: '_bid', sortDirection: 'desc' },
} as const;
