// Server-side helper (used by the marketplace page server components only).
import { headers } from "next/headers";
import {
  getInitialMarketplaceListUrls,
  hasActiveFilterParams,
  normalizeTabValue,
} from "@/components/ui/marketplaceLists";

type SearchParams = Record<string, string | string[] | undefined>;

/**
 * Server-side prefetch of the first page of every reel the marketplace grid shows
 * on arrival (default view only — any active filter/sort falls back to the grid's
 * own client-side requests). The grid is a client-only island, so without this the
 * lists were only requested after its JavaScript had loaded and mounted: one full
 * browser→API round trip after hydration before any card could appear.
 *
 * Same public, uncredentialed GETs the browser would make, cached for 60 s in the
 * Next data cache (the endpoints themselves are CDN-cached for 5 minutes). Bounded
 * by a short timeout: if the backend is slow the page simply renders without them
 * and the grid fetches client-side exactly as before.
 *
 * Only for full document loads (a visitor landing on the page). Client-side
 * navigations — including the grid's own router.replace() on every tab / filter
 * change — arrive as RSC requests; the grid is already running there and fetches
 * (or has cached) what it needs, so embedding the lists would only add payload.
 */
export async function fetchInitialMarketplaceLists(
  searchParams: SearchParams,
  categories: string[] = []
): Promise<Record<string, unknown> | undefined> {
  try {
    if ((await headers()).get("rsc")) return undefined;
    if (hasActiveFilterParams(searchParams)) return undefined;
    const rawTab = Array.isArray(searchParams.tab)
      ? searchParams.tab[0]
      : searchParams.tab;
    const tab = normalizeTabValue(rawTab ?? null);
    const urls = getInitialMarketplaceListUrls({ tab, categories });

    const entries = await Promise.all(
      urls.map(async (url) => {
        try {
          const res = await fetch(url, {
            next: { revalidate: 60 },
            signal: AbortSignal.timeout(1500),
          });
          if (!res.ok) return null;
          const data = await res.json();
          return data && Array.isArray(data.items) ? ([url, data] as const) : null;
        } catch {
          return null;
        }
      })
    );

    const lists: Record<string, unknown> = {};
    for (const entry of entries) {
      if (entry) lists[entry[0]] = entry[1];
    }
    return Object.keys(lists).length > 0 ? lists : undefined;
  } catch {
    return undefined;
  }
}
