// Marketplace tab / reel definitions shared by the client grid (rentplace.tsx) and
// the marketplace server pages, which prefetch the first page of every reel the
// grid is about to request. NOT a "use client" module on purpose: server
// components must be able to call getInitialMarketplaceListUrls().
import {
  buildProductReelUrl,
  buildRentReelUrl,
  normalizeReelFilters,
  RENT_REEL_PAGE_SIZE,
} from "@/components/reelListCache";

export const PRIMARY_TABS = [
  { label: "All", value: "all" },
  { label: "AI Apps", value: "ai-apps" },
  { label: "Bundles", value: "bundles" },
  { label: "eBook", value: "ebook" },
  { label: "Courses", value: "courses" },
  { label: "Workflow", value: "code" },
  { label: "Other", value: "other" },
] as const;

export type TabValue = (typeof PRIMARY_TABS)[number]["value"];

export const PRODUCT_TAB_VALUES = ["bundles", "ebook", "courses", "code", "other"] as const;
export type ProductTabValue = (typeof PRODUCT_TAB_VALUES)[number];

export const PRODUCT_TAB_FILTERS: Record<ProductTabValue, Record<string, string[]>> = {
  bundles: {
    listingCategory: ["bundle", "prompt", "prompts"],
  },
  ebook: {
    listingCategory: ["ebook", "e-book"],
  },
  courses: {
    listingCategory: ["course", "courses", "course or guide"],
  },
  code: {
    listingCategory: [
      "code",
      "dataset",
      "datasets",
      "asset",
      "assets",
      "automation",
      "models",
      "themes",
      "templates",
      "plugin",
      "plugins",
      "extension",
      "extensions",
      "tool",
      "tools",
    ],
  },
  other: {
    listingCategory: ["other digital products"],
  },
};

export const HORIZONTAL_REEL_QUERY = { limit: 8 };
export const AI_APPS_GRID_QUERY = { limit: 0 };
export const PRODUCT_GRID_QUERY = { limit: 12 };

// Query-string keys the marketplace treats as filters (see rentplace.tsx).
export const FILTER_PARAM_KEYS = new Set<string>([
  "sort",
  "name",
  "category",
  "generationType",
  "model",
  "tags",
  "price",
  "listingCategory",
]);

export function isProductTab(tab: TabValue): tab is ProductTabValue {
  return PRODUCT_TAB_VALUES.includes(tab as ProductTabValue);
}

export function normalizeTabValue(rawTab: string | null): TabValue {
  if (rawTab === "prompts") {
    return "bundles";
  }

  return PRIMARY_TABS.some((entry) => entry.value === rawTab)
    ? (rawTab as TabValue)
    : "all";
}

/** True when the query string carries any active marketplace filter value. */
export function hasActiveFilterParams(
  searchParams: Record<string, string | string[] | undefined>
): boolean {
  return Object.entries(searchParams).some(([key, raw]) => {
    if (key === "tab" || !FILTER_PARAM_KEYS.has(key)) return false;
    const value = Array.isArray(raw) ? raw[raw.length - 1] : raw;
    if (typeof value !== "string") return false;
    return value
      .split(",")
      .map((entry) => entry.trim())
      .some((entry) => entry && entry !== "all");
  });
}

function uniqueValues(values: string[]) {
  const seen = new Set<string>();
  return values.filter((value) => {
    if (!value || seen.has(value)) return false;
    seen.add(value);
    return true;
  });
}

/**
 * The list URLs the marketplace grid requests on first render for `tab` when no
 * filter / sort is active (optionally scoped to the category route's categories).
 * Mirrors rentplace.tsx's reel props for that state and uses the reels' own URL
 * builders, so a server-side prefetch of these URLs lands on exactly the cache
 * keys the reels look up. (A mismatch would only mean the reel fetches as before.)
 */
export function getInitialMarketplaceListUrls({
  tab,
  categories = [],
}: {
  tab: TabValue;
  categories?: string[];
}): string[] {
  const categoryValues = uniqueValues(categories);
  // rentplace.tsx: aiAppFilters / baseProductFilters with no query filters.
  const aiAppFilters: Record<string, string[]> = categoryValues.length
    ? { category: categoryValues }
    : {};
  const baseProductFilters: Record<string, string[]> = categoryValues.length
    ? { category: categoryValues }
    : {};
  const productFilters = (productTab: ProductTabValue) => {
    const next: Record<string, string[]> = { ...baseProductFilters };
    Object.entries(PRODUCT_TAB_FILTERS[productTab]).forEach(([key, values]) => {
      next[key] = [...values];
    });
    return next;
  };
  const sort = "";

  // RentReel's request params: {...query, sort, model, category, tags, ...criteria}
  const rentReelUrl = (query: Record<string, unknown>) =>
    buildRentReelUrl(
      JSON.parse(
        JSON.stringify({
          ...query,
          sort,
          model: "",
          category: "",
          tags: "",
          ...aiAppFilters,
        })
      ),
      1,
      RENT_REEL_PAGE_SIZE,
      false
    );
  const productReelUrl = (query: { limit: number }, filters: Record<string, string[]>) =>
    buildProductReelUrl(query, normalizeReelFilters(filters), sort, 1);

  if (tab === "all") {
    return [
      rentReelUrl(HORIZONTAL_REEL_QUERY),
      productReelUrl(HORIZONTAL_REEL_QUERY, productFilters("bundles")),
      productReelUrl(HORIZONTAL_REEL_QUERY, productFilters("code")),
      productReelUrl(HORIZONTAL_REEL_QUERY, productFilters("courses")),
      productReelUrl(HORIZONTAL_REEL_QUERY, productFilters("ebook")),
      productReelUrl(HORIZONTAL_REEL_QUERY, productFilters("other")),
    ];
  }
  if (tab === "ai-apps") {
    return [rentReelUrl(AI_APPS_GRID_QUERY)];
  }
  return [productReelUrl(PRODUCT_GRID_QUERY, productFilters(tab))];
}
