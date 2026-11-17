import axios from "axios";
import type { QueryClient } from "@tanstack/react-query";

// NOTE: deliberately NOT a "use client" module — the URL builders below are also
// used by server components (the marketplace pages prefetch the first page of each
// reel), and must produce exactly the URLs the reels request in the browser.

// Listing pages (marketplace tabs, category pages) remount their reels on every tab /
// filter switch, and each reel used to refetch its page from scratch — switching
// "All" → "Bundles" → "All" re-ran all six "All" requests and showed skeletons again.
// Responses are now kept in the app's React Query cache, keyed by the exact request
// URL, so a reel that remounts within REEL_LIST_STALE_MS renders its cached page
// immediately without a network request. The public list endpoints are CDN-cached
// for minutes (s-maxage), so this adds no staleness users don't already get.
export const REEL_LIST_STALE_MS = 60_000;

/** RentReel's default page size (its `itemsPerPage` prop). */
export const RENT_REEL_PAGE_SIZE = 12;
/** ProductReelExplore's page size when the query has no `limit`. */
export const PRODUCT_REEL_FALLBACK_LIMIT = 10;

const reelListKey = (url: string) => ["reel-list", url] as const;

/** AI-app / product list URL for one RentReel page (query string unchanged). */
export function buildRentReelUrl(
  queryParams: any,
  pageToFetch: number,
  limit: number,
  isProduct: boolean
) {
  const params = new URLSearchParams();
  params.append("page", pageToFetch.toString());
  params.append("limit", limit.toString());
  const sortValue = Array.isArray(queryParams.sort)
    ? queryParams.sort[0]
    : queryParams.sort;
  if (typeof sortValue === "string" && sortValue && sortValue !== "all") {
    params.append("sort", sortValue);
  }

  const filters = Object.entries(queryParams).reduce<Record<string, string[]>>(
    (acc, [key, rawValue]) => {
      if (["page", "limit", "sort", "offset"].includes(key)) {
        return acc;
      }

      const values = Array.isArray(rawValue) ? rawValue : rawValue != null ? [rawValue] : [];
      const normalizedValues = values
        .map((value) => String(value).trim())
        .filter((value) => value && value !== "all");

      if (normalizedValues.length) {
        acc[key] = normalizedValues;
      }

      return acc;
    },
    {}
  );

  Object.entries(filters).forEach(([key, values]) => {
    values.forEach((value) => {
      if (value && value !== "all") {
        if (isProduct) {
          params.append(key, value);
        } else {
          params.append(`filters[${key}]`, value);
        }
      }
    });
  });

  const queryString = params.toString();
  return isProduct
    ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/get-all-products?${queryString}`
    : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/get-all-apps?${queryString}`;
}

/** Product list URL for one ProductReelExplore page (query string unchanged). */
export function buildProductReelUrl(
  currentQuery: { limit?: number; sort?: string; [key: string]: any },
  currentFilters: { [key: string]: string[] },
  currentSort: string,
  page: number
) {
  const params = new URLSearchParams();
  params.append("page", page.toString());
  params.append("limit", (currentQuery.limit ?? PRODUCT_REEL_FALLBACK_LIMIT).toString());

  const resolvedSort =
    typeof currentSort === "string" && currentSort.trim().length > 0
      ? currentSort.trim()
      : currentQuery.sort ?? undefined;
  if (resolvedSort) params.append("sort", resolvedSort);

  // Filters
  Object.entries(currentFilters).forEach(([key, values]) => {
    if (Array.isArray(values)) {
      values.forEach((v) => {
        if (v && v !== "all") params.append(key, v);
      });
    }
  });

  // Other query params
  Object.entries(currentQuery).forEach(([key, value]) => {
    if (!["sort", "limit", "page", "filters"].includes(key) && value != null) {
      params.append(key, value.toString());
    }
  });

  return `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/get-all-products?${params.toString()}`;
}

/** ProductReelExplore's filter normalisation (drops empty / missing values). */
export function normalizeReelFilters(filters: { [key: string]: string[] | undefined }) {
  const copy: { [key: string]: string[] } = {};

  Object.entries(filters).forEach(([key, values]) => {
    const normalizedValues = Array.isArray(values) ? values.filter(Boolean) : [];

    if (normalizedValues.length > 0) {
      copy[key] = normalizedValues;
    }
  });

  return copy;
}

/** The cached response for `url`, but only while it is still fresh. */
export function getFreshReelList<T = any>(
  queryClient: QueryClient,
  url: string
): T | undefined {
  const state = queryClient.getQueryState<T>(reelListKey(url));
  if (
    state?.status === "success" &&
    state.data !== undefined &&
    !state.isInvalidated &&
    Date.now() - state.dataUpdatedAt < REEL_LIST_STALE_MS
  ) {
    return state.data;
  }
  return undefined;
}

/**
 * Seeds the cache with list responses the server already fetched for this page
 * (keyed by the same URLs), so the reels render their first page on mount instead
 * of requesting it. Entries that are already cached and fresh are left alone.
 */
export function seedReelLists(
  queryClient: QueryClient,
  lists: Record<string, unknown> | null | undefined
) {
  if (!lists) return;
  for (const [url, data] of Object.entries(lists)) {
    if (data == null || getFreshReelList(queryClient, url) !== undefined) continue;
    queryClient.setQueryData(reelListKey(url), data);
  }
}

/**
 * GET `url` (same request as before: plain axios GET, no credentials) through the
 * shared cache. Concurrent callers for the same URL share one request.
 *
 * The request itself is deliberately not tied to a caller's AbortController: the
 * reels ignore superseded responses themselves, and cancelling a request another
 * mounted reel may be sharing would leave that reel waiting forever.
 */
export function fetchReelList<T = any>(
  queryClient: QueryClient,
  url: string
): Promise<T> {
  return queryClient.fetchQuery({
    queryKey: reelListKey(url),
    queryFn: () =>
      axios.get<T>(url).then((response) => response.data),
    staleTime: REEL_LIST_STALE_MS,
  });
}
