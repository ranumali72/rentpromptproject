"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, SlidersHorizontal, X, Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import Loader from "@/components/Loader";
import RentReel from "@/components/RentReel";
import Container from "@/components/ui/container";
import { Button } from "./button";
import { BackgroundBeams } from "@/components/ui/background-beams";
import HorizontalScrollContainer from "@/components/ui/HorizontalScrollContainer";
import ProductReelExplore from "@/components/ProductReelExplore";
import BackgroundGradient from "./BackgroundGradient";
import FilterComponent, { FilterSection } from "@/components/ui/filterComponent";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";

interface FilterOption {
  label: string;
  value: string;
  checked: boolean;
}

interface QueryParamsState {
  [key: string]: string[];
}

interface RentPlaceProps {
  user: any;
  initialCategory?: string | string[];
}

interface UseCaseGroupDefinition {
  value: string;
  label: string;
  categories: string[];
}

interface AppliedFilterChip {
  key: string;
  value: string;
  label: string;
}

const PRIMARY_TABS = [
  { label: "All", value: "all" },
  { label: "AI Apps", value: "ai-apps" },
  { label: "Bundles", value: "bundles" },
  { label: "eBook", value: "ebook" },
  { label: "Courses", value: "courses" },
  { label: "Workflow", value: "code" },
  { label: "Other", value: "other" },
] as const;

type TabValue = (typeof PRIMARY_TABS)[number]["value"];

function MarketplaceTabIcon({
  tab,
  className,
}: {
  tab: TabValue;
  className?: string;
}) {
  const iconClassName = cn("h-[22px] w-[22px] shrink-0", className);

  switch (tab) {
    case "all":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={iconClassName} aria-hidden="true">
          <circle cx="12" cy="12" r="8.15" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M5.2 9.1c1.95.78 4.28 1.18 6.8 1.18 2.52 0 4.85-.4 6.8-1.18M5.2 14.9c1.95-.78 4.28-1.18 6.8-1.18 2.52 0 4.85.4 6.8 1.18"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.92"
          />
          <path
            d="M12 3.85c2.38 2.08 3.68 5.03 3.68 8.15S14.38 18.07 12 20.15c-2.38-2.08-3.68-5.03-3.68-8.15S9.62 5.93 12 3.85Z"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
          <path d="M17.1 4.85v1.45M16.38 5.58h1.44" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" opacity="0.95" />
        </svg>
      );
    case "ai-apps":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={iconClassName} aria-hidden="true">
          <path
            d="M9.35 5.55h5.3l3.1 3.1v6.7l-3.1 3.1h-5.3l-3.1-3.1v-6.7l3.1-3.1Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="10.15" cy="12" r="1" fill="currentColor" />
          <circle cx="13.85" cy="12" r="1" fill="currentColor" />
          <path d="M10.15 14.55c.55-.48 1.16-.72 1.85-.72.69 0 1.3.24 1.85.72" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
          <path d="M12 3.7v1.7M12 18.6v1.7M3.7 12h1.7M18.6 12h1.7" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" opacity="0.92" />
          <path d="M17.2 5.3v1.3M16.55 5.95h1.3" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" opacity="0.92" />
        </svg>
      );
    case "bundles":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={iconClassName} aria-hidden="true">
          <path
            d="M7.1 6.1h8.35a1.6 1.6 0 0 1 1.6 1.6v6.85a1.6 1.6 0 0 1-1.6 1.6H7.1a1.6 1.6 0 0 1-1.6-1.6V7.7a1.6 1.6 0 0 1 1.6-1.6Z"
            stroke="currentColor"
            strokeWidth="1.65"
            opacity="0.92"
          />
          <path
            d="M8.55 4.55h8.35a1.6 1.6 0 0 1 1.6 1.6V13"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            opacity="0.58"
          />
          <path d="M5.5 9.3h11.55" stroke="currentColor" strokeWidth="1.5" opacity="0.92" />
          <path d="M11.28 6.1v3.2" stroke="currentColor" strokeWidth="1.5" />
          <path d="M11.28 6.1h1.95c.55 0 1 .45 1 1v1.2c0 .55-.45 1-1 1h-1.95" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "ebook":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={iconClassName} aria-hidden="true">
          <path
            d="M5.45 6.6c0-1.1.9-2 2-2h3.15c1.15 0 2.26.42 3.12 1.18l.28.25.28-.25A4.7 4.7 0 0 1 17.4 4.6h.15c1.1 0 2 .9 2 2v10.8c0 .72-.58 1.3-1.3 1.3h-.78c-1.1 0-2.16.4-2.99 1.12l-.58.51a1.36 1.36 0 0 1-1.8 0l-.58-.5A4.56 4.56 0 0 0 8.53 18.7h-.78c-.72 0-1.3-.58-1.3-1.3V6.6Z"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path d="M12 6.1v12.85" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" opacity="0.88" />
          <path d="M15.35 4.95v4.3l1.22-.74 1.23.74v-3.9" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" opacity="0.9" />
        </svg>
      );
    case "courses":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={iconClassName} aria-hidden="true">
          <path d="M3.9 8.75 12 4.65l8.1 4.1L12 12.85 3.9 8.75Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
          <path d="M7.35 10.6v3.1c0 .82 2.15 2.2 4.65 2.2s4.65-1.38 4.65-2.2v-3.1" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M18.9 10.05v4.8" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
          <path d="M18.9 15.1c0 .62-.5 1.12-1.12 1.12-.62 0-1.13-.5-1.13-1.12 0-.62.5-1.12 1.13-1.12.62 0 1.12.5 1.12 1.12Z" stroke="currentColor" strokeWidth="1.35" opacity="0.92" />
        </svg>
      );
    case "code":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={iconClassName} aria-hidden="true">
          <rect x="4.7" y="5.4" width="14.6" height="13.2" rx="2.3" stroke="currentColor" strokeWidth="1.6" opacity="0.9" />
          <path d="M4.95 8.6h14.1" stroke="currentColor" strokeWidth="1.35" opacity="0.7" />
          <circle cx="7.1" cy="7" r=".72" fill="currentColor" opacity="0.95" />
          <circle cx="9.25" cy="7" r=".72" fill="currentColor" opacity="0.55" />
          <path d="m10.25 11.05-2.75 2.85 2.75 2.85M13.9 11.05l2.75 2.85-2.75 2.85" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m13.2 10.45-1.3 6.9" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
    case "other":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={iconClassName} aria-hidden="true">
          <path d="M12 4.55 14.65 9.35 19.45 12l-4.8 2.65L12 19.45l-2.65-4.8L4.55 12l4.8-2.65L12 4.55Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 8.15 13.62 10.38 15.85 12l-2.23 1.62L12 15.85l-1.62-2.23L8.15 12l2.23-1.62L12 8.15Z" stroke="currentColor" strokeWidth="1.35" opacity="0.88" />
          <path d="M18.15 5.1v1.25M17.52 5.72h1.26" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.95" />
        </svg>
      );
    default:
      return null;
  }
}

function SortByIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M5 7.25h11.4M5 12h8.2M5 16.75h5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M18.5 5.5v12.2m0 0-2.45-2.45m2.45 2.45 2.45-2.45"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FreeFilterIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Tag shape */}
      <path
        d="M12.5 3.5H7a1.5 1.5 0 0 0-1.5 1.5v5.5a1 1 0 0 0 .29.71l7 7a1 1 0 0 0 1.42 0l5.5-5.5a1 1 0 0 0 0-1.42l-7-7A1 1 0 0 0 12.5 3.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Hole in tag */}
      <circle
        cx="9"
        cy="9"
        r="1.2"
        fill="currentColor"
        opacity="0.85"
      />
      {/* Sparkle top-right */}
      <path
        d="M18.5 4.5v1.2M17.9 5.1h1.2"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  );
}

const PRODUCT_TAB_VALUES = ["bundles", "ebook", "courses", "code", "other"] as const;
type ProductTabValue = (typeof PRODUCT_TAB_VALUES)[number];

const PRODUCT_TAB_FILTERS: Record<ProductTabValue, Record<string, string[]>> = {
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

const PRODUCT_TAB_TITLES: Record<ProductTabValue, string> = {
  bundles: "Bundle Products",
  ebook: "eBook Products",
  courses: "Course Products",
  code: "Workflow Products",
  other: "Other Products",
};

const AI_APP_USE_CASE_GROUPS: UseCaseGroupDefinition[] = [
  {
    value: "content-creation",
    label: "Content Creation",
    categories: [
      "Document",
      "Entertainment",
      "Nature and Fantasy",
      "Music and Audio",
      "Photography",
      "Animation",
      "Writing and Publishing",
      "Visual Arts",
      "Educational Arts",
      "Crafts",
    ],
  },
  {
    value: "marketing-growth",
    label: "Marketing & Growth",
    categories: [
      "Digital Marketing",
      "Business & Marketing",
      "Social Media",
      "Brand and Luxury",
      "E-Commerce",
      "Dating",
    ],
  },
  {
    value: "business-automation",
    label: "Business Automation",
    categories: [
      "AI/ML",
      "Technology",
      "Tech Trends",
      "IT",
      "Consumer Law",
      "Finance",
      "Healthcare",
    ],
  },
  {
    value: "design-creativity",
    label: "Design & Creativity",
    categories: [
      "AI Toy & Character",
      "Fashion and Lifestyle",
      "Cultural and Heritage Arts",
      "Visual Arts",
      "Photography",
    ],
  },
  {
    value: "education-learning",
    label: "Education / Learning",
    categories: [
      "Learning & Development",
      "Education",
      "Awareness",
      "Self Help",
      "Health and Wellness",
    ],
  },
  {
    value: "productivity",
    label: "Productivity",
    categories: [
      "AI/ML",
      "Technology",
      "Document",
      "Business & Marketing",
      "Finance",
    ],
  },
  {
    value: "personal-use",
    label: "Personal Use",
    categories: [
      "Self Help",
      "Health and Wellness",
      "Food",
      "Travel and Hospitality",
      "Sports",
      "Animals",
      "Pets",
      "Entertainment",
      "Dating",
    ],
  },
];

const GROUPED_AI_APP_CARD_CLASSNAME =
  "horizontal-scroll-item flex-none w-[80vw] min-w-[80vw] max-w-[300px] sm:w-[calc((var(--marketplace-track-width)-0.75rem)/2)] sm:min-w-[calc((var(--marketplace-track-width)-0.75rem)/2)] sm:max-w-[calc((var(--marketplace-track-width)-0.75rem)/2)] md:w-[calc((var(--marketplace-track-width)-1.5rem)/3)] md:min-w-[calc((var(--marketplace-track-width)-1.5rem)/3)] md:max-w-[calc((var(--marketplace-track-width)-1.5rem)/3)] xl:w-[calc((var(--marketplace-track-width)-2.25rem)/4)] xl:min-w-[calc((var(--marketplace-track-width)-2.25rem)/4)] xl:max-w-[calc((var(--marketplace-track-width)-2.25rem)/4)]";
const ALL_TAB_HORIZONTAL_CARD_CLASSNAME = GROUPED_AI_APP_CARD_CLASSNAME;
const VIEW_ALL_BUTTON_CLASSNAME =
  "h-8 gap-1.5 border-white/15 bg-transparent px-3 text-xs !text-white hover:border-white/30 hover:bg-white/5 hover:!text-white [&_svg]:text-white";
const HORIZONTAL_REEL_QUERY = { limit: 8 };
const AI_APPS_GRID_QUERY = { limit: 0 };
const PRODUCT_GRID_QUERY = { limit: 12 };

const FILTER_TEMPLATES = {
  aiApps: [
    {
      title: "Sort By",
      key: "sort",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Featured", value: "isFeatured", checked: false },
        { label: "Most Popular", value: "purchases", checked: false },
        { label: "Trending", value: "likes", checked: false },
      ],
    },
    {
      title: "Generation Type",
      key: "generationType",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Text", value: "text", checked: false },
        { label: "Image", value: "image", checked: false },
        { label: "Audio", value: "audio", checked: false },
        { label: "Video", value: "video", checked: false },
      ],
    },
    {
      title: "Category",
      key: "category",
      options: [],
    },
    {
      title: "Model",
      key: "model",
      options: [],
    },
    {
      title: "Tags",
      key: "tags",
      options: [],
    },
  ],
  products: [
    {
      title: "Sort By",
      key: "sort",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Featured", value: "isFeatured", checked: false },
        { label: "Most Popular", value: "purchases", checked: false },
        { label: "Trending", value: "likes", checked: false },
      ],
    },
    {
      title: "Price",
      key: "price",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Free", value: "0", checked: false },
        { label: "Paid", value: "gt_0", checked: false },
      ],
    },
    {
      title: "Category",
      key: "category",
      options: [],
    },
  ],
} satisfies Record<string, FilterSection[]>;

function isProductTab(tab: TabValue): tab is ProductTabValue {
  return PRODUCT_TAB_VALUES.includes(tab as ProductTabValue);
}

// Query-string keys this page actually treats as filters. Anything else in the
// URL (e.g. `displayProducts`, which only the legacy /products view consumed, or
// utm_* / gclid tracking params) is inert here and must NOT be counted as an
// active filter: it would render a bogus filter chip AND — because the reel
// wrapper is keyed on the active-filter count — tear down and remount the whole
// marketplace grid, re-firing every list request. `/marketplace?displayProducts=true`
// (where /products redirects, and what Search / purchase flows link to) hit exactly
// that path and paid for a full duplicate round of API calls on every load.
const FILTER_PARAM_KEYS = new Set<string>([
  "sort",
  "name",
  "category",
  "generationType",
  "model",
  "tags",
  "price",
  "listingCategory",
]);

/** Parse the URL's search params into filter state, dropping non-filter keys. */
function parseFilterParams(source: URLSearchParams): QueryParamsState {
  const nextParams: QueryParamsState = {};

  source.forEach((value, key) => {
    if (key === "tab" || !FILTER_PARAM_KEYS.has(key)) return;

    const values = uniqueValues(
      value
        .split(",")
        .map((entry) => entry.trim())
        .filter((entry) => entry && entry !== "all")
    );

    if (values.length > 0) {
      nextParams[key] = values;
    }
  });

  return nextParams;
}

function normalizeTabValue(rawTab: string | null): TabValue {
  if (rawTab === "prompts") {
    return "bundles";
  }

  return PRIMARY_TABS.some((entry) => entry.value === rawTab)
    ? (rawTab as TabValue)
    : "all";
}

function normalizeCategoryToken(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function getCategoryValues(initialCategory?: string | string[]) {
  if (!initialCategory) return [];
  return Array.isArray(initialCategory) ? initialCategory : [initialCategory];
}

function getCategoryLabel(productCategory: any, category: string, listingCategory: string) {
  const rawCategoryLabel = Array.isArray(productCategory)
    ? productCategory[0]?.label
    : productCategory?.label || category || listingCategory || "";
  return rawCategoryLabel?.toLowerCase() === "code" ? "Workflow" : rawCategoryLabel;
}

function getSortLabel(sortValue: string) {
  switch (sortValue) {
    case "likes":
      return "Most liked";
    case "purchases":
      return "Most popular";
    case "isFeatured":
      return "Featured";
    default:
      return "Most relevant";
  }
}

function sanitizeParamsForTab(tab: TabValue, params: QueryParamsState) {
  const next = Object.fromEntries(
    Object.entries(params).map(([key, values]) => [key, uniqueValues(values)])
  ) as QueryParamsState;

  if (tab === "all" || tab === "ai-apps") {
    delete next.price;
    delete next.listingCategory;
  }

  if (isProductTab(tab)) {
    delete next.generationType;
    delete next.model;
    delete next.tags;
  }

  return next;
}

function buildFilterSections({
  tab,
  queryParams,
  activeCategories,
  categoryOptions,
  tagOptions,
  modelOptions,
  hideCategorySection,
}: {
  tab: TabValue;
  queryParams: QueryParamsState;
  activeCategories: string[];
  categoryOptions: FilterOption[];
  tagOptions: FilterOption[];
  modelOptions: FilterOption[];
  hideCategorySection?: boolean;
}) {
  const baseTemplate = isProductTab(tab)
    ? FILTER_TEMPLATES.products
    : FILTER_TEMPLATES.aiApps;
  const template = hideCategorySection
    ? baseTemplate.filter((section) => section.key !== "category")
    : baseTemplate;

  return template.map((section) => {
    const activeValues =
      section.key === "category"
        ? activeCategories
        : queryParams[section.key] || [];

    if (section.key === "category") {
      return {
        ...section,
        options: [
          {
            label: "All",
            value: "all",
            checked: activeValues.length === 0,
          },
          ...categoryOptions.map((option) => ({
            ...option,
            checked: activeValues.includes(option.value),
          })),
        ],
      };
    }

    if (section.key === "tags") {
      return {
        ...section,
        options: [
          {
            label: "All",
            value: "all",
            checked: activeValues.length === 0,
          },
          ...tagOptions.map((option) => ({
            ...option,
            checked: activeValues.includes(option.value),
          })),
        ],
      };
    }

    if (section.key === "model") {
      return {
        ...section,
        options: [
          {
            label: "All",
            value: "all",
            checked: activeValues.length === 0,
          },
          ...modelOptions.map((option) => ({
            ...option,
            checked: activeValues.includes(option.value),
          })),
        ],
      };
    }

    return {
      ...section,
      options: section.options.map((option) => ({
        ...option,
        checked:
          activeValues.includes(option.value) ||
          (option.value === "all" && activeValues.length === 0),
      })),
    };
  });
}

function countActiveFilters(queryParams: QueryParamsState, activeCategories: string[]) {
  let count = uniqueValues(activeCategories).length;

  Object.entries(queryParams).forEach(([key, values]) => {
    if (key === "sort" || key === "name" || key === "category") {
      return;
    }

    count += uniqueValues(values).length;
  });

  return count;
}

function formatFilterLabel(value: string) {
  return value
    .split(/[-_]/g)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function slugifyCategoryValue(value: string) {
  return value.trim().replace(/\s+/g, "-");
}

function uniqueValues(values: string[]) {
  const seen = new Set<string>();

  return values.filter((value) => {
    if (!value || seen.has(value)) {
      return false;
    }

    seen.add(value);
    return true;
  });
}

const RentPlace: React.FC<RentPlaceProps> = ({ user, initialCategory }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  // Seeded from the URL on the FIRST render. Previously both started empty and an
  // effect corrected them after mount; that state transition changed the reel
  // wrapper's `key`, remounting the entire grid and firing every list request a
  // second time before the first round had even returned.
  const [tab, setTab] = useState<TabValue>(() =>
    normalizeTabValue(searchParams.get("tab"))
  );
  const [queryParams, setQueryParams] = useState<QueryParamsState>(() =>
    parseFilterParams(searchParams)
  );
  const [categoryOptions, setCategoryOptions] = useState<FilterOption[]>([]);
  const [tagOptions, setTagOptions] = useState<FilterOption[]>([]);
  const [modelOptions, setModelOptions] = useState<FilterOption[]>([]);
  const [isFilterOptionsLoaded, setIsFilterOptionsLoaded] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [overlayTop, setOverlayTop] = useState(64);
  const [selectedUseCase, setSelectedUseCase] = useState<string | null>(null);
  // When a use case is active, null = use all matched categories; array = user's manual override
  const [useCaseManualCategories, setUseCaseManualCategories] = useState<string[] | null>(null);
  const [categoryItemCounts, setCategoryItemCounts] = useState<Record<string, number>>({});

  const handleDataLoad = useCallback((categoryValue: string, count: number) => {
    setCategoryItemCounts((prev) => {
      if (prev[categoryValue] === count) return prev;
      return { ...prev, [categoryValue]: count };
    });
  }, []);

  // Lock the page behind the mobile filter sheet so scrolling inside it doesn't
  // also scroll the marketplace grid underneath. `overflow: hidden` alone
  // doesn't stop touch/rubber-band scrolling on mobile Safari/Chrome, so the
  // body is taken out of the document flow entirely and its scroll position
  // is restored on close.
  useEffect(() => {
    if (!showMobileFilters) return;

    const scrollY = window.scrollY;
    const { body } = document;
    const previousStyle = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    };

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";

    return () => {
      body.style.position = previousStyle.position;
      body.style.top = previousStyle.top;
      body.style.left = previousStyle.left;
      body.style.right = previousStyle.right;
      body.style.width = previousStyle.width;
      body.style.overflow = previousStyle.overflow;
      window.scrollTo(0, scrollY);
    };
  }, [showMobileFilters]);

  useEffect(() => {
    let ticking = false;

    const updateOverlayTop = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const headerElement = document.querySelector("header");
          const nextTop =
            headerElement instanceof HTMLElement
              ? headerElement.getBoundingClientRect().bottom
              : 64;

          setOverlayTop((previousTop) =>
            Math.abs(previousTop - nextTop) > 1 ? nextTop : previousTop
          );
          ticking = false;
        });
        ticking = true;
      }
    };

    updateOverlayTop();

    window.addEventListener("scroll", updateOverlayTop, {
      passive: true,
    } as EventListenerOptions);
    window.addEventListener("resize", updateOverlayTop);

    return () => {
      window.removeEventListener("scroll", updateOverlayTop);
      window.removeEventListener("resize", updateOverlayTop);
    };
  }, []);

  const fetchFilterOptions = useCallback(async () => {
    try {
      // Reference/catalogue data (categories, tags, model names) — admin-curated,
      // changes rarely. Routed through the shared React Query cache so repeat
      // mounts (tab switches, back-navigation, filter-driven remounts of this
      // component) reuse the cached result instead of refetching every time.
      // Same request/response shape as before — only the transport is cached.
      const [categoryResponse, tagResponse, modelResponse] = await Promise.all([
        queryClient.fetchQuery({
          queryKey: ["marketplace-filter-options", "categories"],
          queryFn: () =>
            axios.get(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/category/category-data`
            ),
          staleTime: 30 * 60_000,
        }),
        queryClient.fetchQuery({
          queryKey: ["marketplace-filter-options", "tags"],
          queryFn: () =>
            axios.get(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/tags/tag-data`
            ),
          staleTime: 30 * 60_000,
        }),
        queryClient.fetchQuery({
          queryKey: ["marketplace-filter-options", "models"],
          queryFn: () =>
            axios.get(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/get-model-name`
            ),
          staleTime: 30 * 60_000,
        }),
      ]);

      const categoryMap = new Map<string, FilterOption>();
      categoryResponse.data.result.docs.forEach((category: any) => {
        if (categoryMap.has(category.value)) {
          return;
        }

        categoryMap.set(category.value, {
          label: category.label?.toLowerCase() === "code" ? "Workflow" : category.label,
          value: category.value,
          checked: false,
        });
      });
      const categories = Array.from(categoryMap.values());

      const tags = tagResponse.data.result.docs.map((tag: any) => ({
        label: tag.label,
        value: tag.value,
        checked: false,
      }));

      const models = modelResponse.data.modelsArr.map((model: string) => ({
        label: model,
        value: model,
        checked: false,
      }));

      setCategoryOptions(categories);
      setTagOptions(tags);
      setModelOptions(models);
    } catch (error) {
      console.error("Error fetching filter options:", error);
    } finally {
      setIsFilterOptionsLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchFilterOptions();
  }, [fetchFilterOptions]);

  // Keeps state in sync with back/forward navigation and router.replace calls.
  // Bails out when the URL parses to the state we already hold, so a no-op
  // navigation can't churn `queryParams` into a new object identity (which the
  // reel wrapper's key would read as a filter change and remount on).
  useEffect(() => {
    const parsedTab = normalizeTabValue(searchParams.get("tab"));
    const nextParams = parseFilterParams(searchParams);

    setTab((previous) => (previous === parsedTab ? previous : parsedTab));
    setQueryParams((previous) =>
      JSON.stringify(previous) === JSON.stringify(nextParams) ? previous : nextParams
    );
  }, [searchParams]);

  const routeCategories = useMemo(
    () => getCategoryValues(initialCategory),
    [initialCategory]
  );

  const activeCategories = useMemo(() => {
    if (queryParams.category?.length) {
      return uniqueValues(queryParams.category);
    }

    return uniqueValues(routeCategories);
  }, [queryParams.category, routeCategories]);

  const useCaseGroups = useMemo(() => {
    const categoryLookup = new Map<string, FilterOption>();

    categoryOptions.forEach((option) => {
      categoryLookup.set(normalizeCategoryToken(option.label), option);
      categoryLookup.set(normalizeCategoryToken(option.value), option);
    });

    return AI_APP_USE_CASE_GROUPS.map((group) => {
      const matchedCategories = group.categories.reduce<FilterOption[]>(
        (accumulator, categoryLabel) => {
          const match = categoryLookup.get(normalizeCategoryToken(categoryLabel));

          if (
            match &&
            !accumulator.some((existingCategory) => existingCategory.value === match.value)
          ) {
            accumulator.push(match);
          }

          return accumulator;
        },
        []
      );

      return {
        ...group,
        matchedCategories,
      };
    });
  }, [categoryOptions]);

  const activeUseCaseGroup = useMemo(() => {
    if (!selectedUseCase) {
      return null;
    }

    return useCaseGroups.find((group) => group.value === selectedUseCase) || null;
  }, [selectedUseCase, useCaseGroups]);

  const buildMarketplaceHref = useCallback(
    ({
      nextTab,
      categoryValue,
    }: {
      nextTab?: TabValue;
      categoryValue?: string;
    }) => {
      const resolvedTab = nextTab ?? tab;
      const nextParams = sanitizeParamsForTab(resolvedTab, queryParams);
      const params = new URLSearchParams();

      if (resolvedTab !== "all") {
        params.set("tab", resolvedTab);
      }

      Object.entries(nextParams).forEach(([key, values]) => {
        if (key === "category") {
          return;
        }

        const uniqueParamValues = uniqueValues(values);

        if (uniqueParamValues.length > 0) {
          params.set(key, uniqueParamValues.join(","));
        }
      });

      const queryString = params.toString();

      if (categoryValue) {
        const slug = slugifyCategoryValue(categoryValue);
        return queryString
          ? `/marketplace/category/${slug}?${queryString}`
          : `/marketplace/category/${slug}`;
      }

      return queryString ? `/marketplace?${queryString}` : "/marketplace";
    },
    [queryParams, tab]
  );

  useEffect(() => {
    if (!selectedUseCase) {
      return;
    }

    const isStillAvailable = useCaseGroups.some(
      (group) =>
        group.value === selectedUseCase && group.matchedCategories.length > 0
    );

    if (!isStillAvailable) {
      setSelectedUseCase(null);
    }
  }, [selectedUseCase, useCaseGroups]);

  const replaceQuery = useCallback(
    (
      nextTab: TabValue,
      nextParams: QueryParamsState,
      options?: { forceMarketplacePath?: boolean }
    ) => {
      const params = new URLSearchParams();

      if (nextTab !== "all") {
        params.set("tab", nextTab);
      }

      Object.entries(nextParams).forEach(([key, values]) => {
        if (key === "category" && initialCategory && !options?.forceMarketplacePath) {
          return;
        }

        const uniqueParamValues = uniqueValues(values);

        if (uniqueParamValues.length > 0) {
          params.set(key, uniqueParamValues.join(","));
        }
      });

      const queryString = params.toString();
      const basePath = options?.forceMarketplacePath ? "/marketplace" : pathname;
      const nextUrl = queryString ? `${basePath}?${queryString}` : basePath;
      router.replace(nextUrl, { scroll: false });
    },
    [initialCategory, pathname, router]
  );

  const clearRouteCategoryFilter = useCallback(() => {
    const nextParams = { ...queryParams };
    delete nextParams.category;

    if (initialCategory) {
      const params = new URLSearchParams();

      if (tab !== "all") {
        params.set("tab", tab);
      }

      Object.entries(nextParams).forEach(([key, values]) => {
        const uniqueParamValues = uniqueValues(values);

        if (uniqueParamValues.length > 0) {
          params.set(key, uniqueParamValues.join(","));
        }
      });

      const queryString = params.toString();
      const nextUrl = queryString ? `/marketplace?${queryString}` : "/marketplace";
      router.replace(nextUrl, { scroll: false });
      return;
    }

    setQueryParams(nextParams);
    replaceQuery(tab, nextParams);
  }, [initialCategory, queryParams, replaceQuery, router, tab]);

  const handleTabChange = useCallback(
    (nextTab: TabValue) => {
      const nextParams = sanitizeParamsForTab(nextTab, queryParams);
      setTab(nextTab);
      setQueryParams(nextParams);
      setShowFilters(false);
      setShowMobileFilters(false);
      replaceQuery(nextTab, nextParams);
    },
    [queryParams, replaceQuery]
  );

  const handleOptionChange = useCallback(
    (sectionKey: string, optionValue: string, isChecked: boolean) => {
      // When a use case is active, category changes should update local state instead of navigating
      if (sectionKey === "category" && selectedUseCase) {
        if (optionValue === "all") {
          // Clear manual override, revert to use case defaults
          setUseCaseManualCategories(null);
          return;
        }

        const isPartOfUseCase = activeUseCaseGroup?.matchedCategories.some((c) => c.value === optionValue);
        
        const currentSelected = uniqueValues(
          useCaseManualCategories !== null
            ? useCaseManualCategories
            : (activeUseCaseGroup?.matchedCategories.map((c) => c.value) ?? [])
        );

        if (isChecked && !isPartOfUseCase) {
          const nextCategories = uniqueValues([...currentSelected, optionValue]);
          
          setSelectedUseCase(null);
          setUseCaseManualCategories(null);
          
          setQueryParams((previousParams) => {
            const nextParams = { ...previousParams, category: nextCategories };
            replaceQuery(tab, nextParams, { forceMarketplacePath: true });
            return nextParams;
          });
          return;
        }

        setUseCaseManualCategories((prev) => {
          // Start from current effective selection
          const current = uniqueValues(
            prev !== null
              ? prev
              : (activeUseCaseGroup?.matchedCategories.map((c) => c.value) ?? [])
          );

          if (isChecked) {
            return uniqueValues([...current, optionValue]);
          } else {
            return current.filter((v) => v !== optionValue);
          }
        });
        return;
      }

      if (sectionKey === "category") {
        setQueryParams((previousParams) => {
          const nextParams = { ...previousParams };
          let currentValues = uniqueValues(nextParams.category || activeCategories);

          if (optionValue === "all") {
            delete nextParams.category;
            replaceQuery(tab, nextParams, { forceMarketplacePath: true });
            return nextParams;
          }

          if (isChecked) {
            currentValues = uniqueValues([...currentValues, optionValue]);
          } else {
            currentValues = currentValues.filter((value) => value !== optionValue);
          }

          if (currentValues.length > 0) {
            nextParams.category = currentValues;
          } else {
            delete nextParams.category;
          }

          replaceQuery(tab, nextParams, { forceMarketplacePath: true });
          return nextParams;
        });
        return;
      }

      setQueryParams((previousParams) => {
        const nextParams = { ...previousParams };
        let currentValues = uniqueValues(nextParams[sectionKey] || []);

        if (optionValue === "all") {
          delete nextParams[sectionKey];
          replaceQuery(tab, nextParams);
          return nextParams;
        }

        if (sectionKey === "sort") {
          nextParams[sectionKey] = [optionValue];
          replaceQuery(tab, nextParams);
          return nextParams;
        }

        if (sectionKey === "price") {
          if (isChecked) {
            if (optionValue === "0") {
              currentValues = currentValues.filter((value) => value !== "gt_0");
            }

            if (optionValue === "gt_0") {
              currentValues = currentValues.filter((value) => value !== "0");
            }

            currentValues = uniqueValues([...currentValues, optionValue]);
          } else {
            currentValues = currentValues.filter((value) => value !== optionValue);
          }
        } else if (isChecked) {
          currentValues = uniqueValues([...currentValues, optionValue]);
        } else {
          currentValues = currentValues.filter((value) => value !== optionValue);
        }

        if (currentValues.length > 0) {
          nextParams[sectionKey] = currentValues;
        } else {
          delete nextParams[sectionKey];
        }

        replaceQuery(tab, nextParams);
        return nextParams;
      });
    },
    [activeCategories, activeUseCaseGroup, replaceQuery, selectedUseCase, tab, useCaseManualCategories]
  );

  const handleClearFilters = useCallback(() => {
    setSelectedUseCase(null);
    setUseCaseManualCategories(null);
    setQueryParams({});
    
    if (initialCategory) {
      const nextUrl = tab !== "all" ? `/marketplace?tab=${tab}` : "/marketplace";
      router.replace(nextUrl, { scroll: false });
      return;
    }
    
    replaceQuery(tab, {});
  }, [initialCategory, replaceQuery, router, tab]);

  const handleUseCaseChange = useCallback(
    (useCaseValue: string) => {
      if (activeCategories.length > 0 || initialCategory) {
        clearRouteCategoryFilter();
      }

      setSelectedUseCase((previousValue) =>
        previousValue === useCaseValue ? null : useCaseValue
      );
      // Reset manual override whenever use case changes
      setUseCaseManualCategories(null);
    },
    [activeCategories.length, clearRouteCategoryFilter, initialCategory]
  );

  const handleSortSelection = useCallback(
    (value?: string) => {
      setQueryParams((previousParams) => {
        const nextParams = { ...previousParams };
        const trimmedValue = value?.trim();

        if (trimmedValue) {
          nextParams.sort = [trimmedValue];
        } else {
          delete nextParams.sort;
        }

        replaceQuery(tab, nextParams);
        return nextParams;
      });
    },
    [replaceQuery, tab]
  );

  const handleAppliedFilterRemove = useCallback(
    (sectionKey: string, optionValue: string) => {
      // When use case is active, category chip removal updates the local manual selection
      if (sectionKey === "usecase-category") {
        setUseCaseManualCategories((prev) => {
          const current = uniqueValues(
            prev !== null
              ? prev
              : (activeUseCaseGroup?.matchedCategories.map((c) => c.value) ?? [])
          );
          return current.filter((v) => v !== optionValue);
        });
        return;
      }

      if (sectionKey === "category") {
        handleOptionChange("category", optionValue, false);
        return;
      }

      setQueryParams((previousParams) => {
        const nextParams = { ...previousParams };
        const currentValues = uniqueValues(nextParams[sectionKey] || []);
        const remainingValues = currentValues.filter((value) => value !== optionValue);

        if (remainingValues.length > 0) {
          nextParams[sectionKey] = remainingValues;
        } else {
          delete nextParams[sectionKey];
        }

        replaceQuery(tab, nextParams);
        return nextParams;
      });
    },
    [activeUseCaseGroup, handleOptionChange, replaceQuery, tab]
  );

  const sortValue = queryParams.sort?.[0] || "";
  const sortLabel = useMemo(() => getSortLabel(sortValue), [sortValue]);
  const shouldShowFreeShortcut = isProductTab(tab);
  const isFreeFilterActive = queryParams.price?.includes("0") ?? false;
  const activeCount = useMemo(
    () => countActiveFilters(queryParams, activeCategories),
    [activeCategories, queryParams]
  );
  // When a use case is active, show its matched categories as selected in the filter panel
  const filterPanelActiveCategories = useMemo(() => {
    if (selectedUseCase) {
      // If user has manually changed categories inside the filter panel while use case is on
      if (useCaseManualCategories !== null) {
        return uniqueValues(useCaseManualCategories);
      }
      // Otherwise default to all matched categories of the use case
      return uniqueValues(activeUseCaseGroup?.matchedCategories.map((c) => c.value) ?? []);
    }
    return uniqueValues(activeCategories);
  }, [activeCategories, activeUseCaseGroup, selectedUseCase, useCaseManualCategories]);

  const filters = useMemo(
    () =>
      buildFilterSections({
        tab,
        queryParams,
        activeCategories: filterPanelActiveCategories,
        categoryOptions,
        tagOptions,
        modelOptions,
        hideCategorySection: false,
      }),
    [
      filterPanelActiveCategories,
      categoryOptions,
      modelOptions,
      queryParams,
      tab,
      tagOptions,
    ]
  );

  const filterLabelLookup = useMemo(() => {
    const lookup = new Map<string, string>();

    FILTER_TEMPLATES.aiApps.forEach((section) => {
      section.options.forEach((option) => {
        lookup.set(`${section.key}:${option.value}`, option.label);
      });
    });

    FILTER_TEMPLATES.products.forEach((section) => {
      section.options.forEach((option) => {
        lookup.set(`${section.key}:${option.value}`, option.label);
      });
    });

    categoryOptions.forEach((option) => {
      lookup.set(`category:${option.value}`, option.label);
    });

    tagOptions.forEach((option) => {
      lookup.set(`tags:${option.value}`, option.label);
    });

    modelOptions.forEach((option) => {
      lookup.set(`model:${option.value}`, option.label);
    });

    return lookup;
  }, [categoryOptions, modelOptions, tagOptions]);

  const appliedFilterChips = useMemo(() => {
    const chips: AppliedFilterChip[] = [];

    if (selectedUseCase) {
      // Show use case selected categories as chips (respects manual overrides)
      uniqueValues(filterPanelActiveCategories).forEach((categoryValue) => {
        chips.push({
          key: "usecase-category",
          value: categoryValue,
          label:
            filterLabelLookup.get(`category:${categoryValue}`) ||
            formatFilterLabel(categoryValue),
        });
      });
    } else {
      uniqueValues(activeCategories).forEach((categoryValue) => {
        chips.push({
          key: "category",
          value: categoryValue,
          label:
            filterLabelLookup.get(`category:${categoryValue}`) ||
            formatFilterLabel(categoryValue),
        });
      });
    }

    Object.entries(queryParams).forEach(([key, values]) => {
      if (key === "sort" || key === "name" || key === "category") {
        return;
      }

      uniqueValues(values).forEach((value) => {
        if (key === "price" && value === "0" && shouldShowFreeShortcut) {
          return;
        }

        chips.push({
          key,
          value,
          label:
            filterLabelLookup.get(`${key}:${value}`) || formatFilterLabel(value),
        });
      });
    });

    return chips;
  }, [activeCategories, filterLabelLookup, filterPanelActiveCategories, queryParams, selectedUseCase, shouldShowFreeShortcut]);

  const useCaseCategoryValues = useMemo(() => {
    // If a use case is active, prefer the user's manual filter-panel selection
    if (selectedUseCase) {
      if (useCaseManualCategories !== null) {
        return uniqueValues(useCaseManualCategories);
      }
      return uniqueValues(activeUseCaseGroup?.matchedCategories.map((c) => c.value) ?? []);
    }

    if (activeCategories.length > 0) {
      return uniqueValues(activeCategories);
    }

    return [];
  }, [activeCategories, activeUseCaseGroup, selectedUseCase, useCaseManualCategories]);

  const aiAppFilters = useMemo(() => {
    const nextFilters: Record<string, string[]> = {
    };

    if (queryParams.generationType?.length) {
      nextFilters.generationType = uniqueValues(queryParams.generationType);
    }

    if (useCaseCategoryValues.length) {
      nextFilters.category = uniqueValues(useCaseCategoryValues);
    }

    if (queryParams.tags?.length) {
      nextFilters.tags = uniqueValues(queryParams.tags);
    }

    if (queryParams.model?.length) {
      nextFilters.model = uniqueValues(queryParams.model);
    }

    if (queryParams.name?.length) {
      nextFilters.name = uniqueValues(queryParams.name);
    }

    return nextFilters;
  }, [
    useCaseCategoryValues,
    queryParams.generationType,
    queryParams.model,
    queryParams.name,
    queryParams.tags,
  ]);

  const baseProductFilters = useMemo(() => {
    const nextFilters: Record<string, string[]> = {};

    if (useCaseCategoryValues.length) {
      nextFilters.category = uniqueValues(useCaseCategoryValues);
    }

    if (queryParams.price?.length) {
      nextFilters.price = uniqueValues(queryParams.price);
    }

    if (queryParams.name?.length) {
      nextFilters.name = uniqueValues(queryParams.name);
    }

    return nextFilters;
  }, [queryParams.name, queryParams.price, useCaseCategoryValues]);

  const getProductFilters = useCallback(
    (productTab: ProductTabValue) => {
      const nextFilters: Record<string, string[]> = {
        ...baseProductFilters,
      };

      Object.entries(PRODUCT_TAB_FILTERS[productTab]).forEach(([key, values]) => {
        nextFilters[key] = [...values];
      });

      return nextFilters;
    },
    [baseProductFilters]
  );

  const bundleSectionFilters = useMemo(
    () => getProductFilters("bundles"),
    [getProductFilters]
  );
  const ebookSectionFilters = useMemo(
    () => getProductFilters("ebook"),
    [getProductFilters]
  );
  const coursesSectionFilters = useMemo(
    () => getProductFilters("courses"),
    [getProductFilters]
  );
  const codeSectionFilters = useMemo(
    () => getProductFilters("code"),
    [getProductFilters]
  );
  const otherSectionFilters = useMemo(
    () => getProductFilters("other"),
    [getProductFilters]
  );

  const currentProductTitle = isProductTab(tab)
    ? ""
    : "Products";

  const currentProductFilters = useMemo(
    () => (isProductTab(tab) ? getProductFilters(tab) : baseProductFilters),
    [baseProductFilters, getProductFilters, tab]
  );

  // Build a lookup from value → FilterOption for all category options
  const categoryOptionLookup = useMemo(() => {
    const map = new Map<string, FilterOption>();
    categoryOptions.forEach((opt) => map.set(opt.value, opt));
    return map;
  }, [categoryOptions]);

  // The effective list of categories to show as grouped sections,
  // derived from useCaseCategoryValues (respects manual filter-panel changes).
  // Extra categories added by the user (not in original use case group) appear first.
  const selectedUseCaseCategories = useMemo(() => {
    if (!useCaseCategoryValues.length) return [];

    const useCaseDefaultValues = new Set(
      activeUseCaseGroup?.matchedCategories.map((c) => c.value) ?? []
    );

    const extra: FilterOption[] = [];
    const original: FilterOption[] = [];

    useCaseCategoryValues.forEach((val) => {
      const opt = categoryOptionLookup.get(val);
      if (!opt) return;
      if (useCaseDefaultValues.has(val)) {
        original.push(opt);
      } else {
        extra.push(opt);
      }
    });

    return [...extra, ...original];
  }, [activeUseCaseGroup, categoryOptionLookup, useCaseCategoryValues]);

  const shouldShowGroupedAiApps =
    !!selectedUseCase && selectedUseCaseCategories.length > 0 && (tab === "all" || tab === "ai-apps");

  const allGroupedCategoriesEmpty = useMemo(() => {
    if (!shouldShowGroupedAiApps || selectedUseCaseCategories.length === 0) return false;
    return selectedUseCaseCategories.every((categoryOption) => {
      const count = categoryItemCounts[categoryOption.value];
      return count !== undefined && count === 0;
    });
  }, [shouldShowGroupedAiApps, selectedUseCaseCategories, categoryItemCounts]);

  return (
    <Container>
      <div className="mt-20">
        <BackgroundGradient>
          <div className="w-full px-4 py-4 sm:py-0 sm:px-6 lg:px-8 flex justify-center">
            <div className="max-w-3xl sm:max-w-4xl space-y-6 sm:text-left">
              <div className="space-y-3">
                <h1 className="text-lg sm:text-2xl lg:text-3xl xl:text-4xl font-bold text-primary-foreground leading-tight">
                  AI Marketplace for Prompts, Tools, and Agents
                  <span className="block bg-gradient-to-r from-secondary-foreground via-primary to-secondary-foreground bg-clip-text text-transparent">
                    Digital Products
                  </span>
                </h1>
                <p className="text-base sm:text-xl lg:text-lg text-muted-foreground max-w-3xl leading-relaxed font-light">
                  Discover premium AI assets designed for professionals who demand excellence - and earn with every listing.
                </p>
              </div>

              <div className="flex flex-row gap-3 sm:gap-4 justify-start items-center">
                <Link prefetch={true} className="z-20" href="/dashboard">
                  <Button size="sm" variant="animateButton">
                    List Now
                    <ArrowRight className="ml-2 w-4 h-4 sm:w-5 sm:h-5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </BackgroundGradient>
      </div>

      <Loader />
      <BackgroundBeams className="flex items-center -z-10 flex-col justify-center px-2 md:px-10 w-full h-full" />

      {showFilters && (
        <div
          className="fixed left-0 z-[60] hidden lg:block"
          style={{ top: `${overlayTop + 1}px` }}
        >
          <div
            className="bg-sidebar shadow-xl overflow-y-auto overflow-x-hidden p-4 no-scrollbar w-[210px] max-w-[230px] border-r border-border/40"
            style={{ height: `calc(100vh - ${overlayTop + 8}px - 24px)` }}
          >
            <div className="flex items-center justify-between mb-0 pb-2 border-b border-border/10">
              <div className="flex items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-foreground/40" />
                <span className="text-[10px] font-black tracking-[0.2em] text-foreground/40 uppercase">Filters</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={handleClearFilters}
                  className="text-[11px] font-bold text-foreground/90 hover:text-foreground transition-colors tracking-widest uppercase"
                >
                  Reset
                </button>
                <button
                  onClick={() => setShowFilters(false)}
                  className="p-1 -m-1 rounded-full hover:bg-foreground/5 text-foreground/40 hover:text-foreground/70 transition-colors"
                  aria-label="Close filters"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            {isFilterOptionsLoaded ? (
              <FilterComponent
                sections={filters}
                onClearFilters={handleClearFilters}
                onOptionChange={handleOptionChange}
                displayProducts={isProductTab(tab)}
                onToggleDisplay={() => undefined}
                showDirectly={true}
                onClose={() => setShowFilters(false)}
                isMobile={false}
              />
            ) : (
              <div className="text-sm text-muted-foreground">Loading filters...</div>
            )}
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .mobile-no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .mobile-no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />

      {showMobileFilters && (
        <div
          className="fixed inset-0 z-[110] block lg:hidden bg-black/60 transition-opacity duration-300 overscroll-contain"
          onClick={() => setShowMobileFilters(false)}
          onTouchMove={(e) => e.preventDefault()}
        >
          <div 
            className="absolute bottom-0 left-0 right-0 bg-sidebar rounded-t-[32px] shadow-2xl flex flex-col max-h-[65vh] animate-in slide-in-from-bottom duration-300 ease-out"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-6 border-b border-border/40">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  <Filter className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-black tracking-[0.2em] text-foreground/90">FILTER</span>
              </div>
              <div className="flex items-center gap-4">
                <button 
                  onClick={handleClearFilters}
                  className="text-[11px] font-bold text-foreground/90 hover:text-foreground transition-colors tracking-widest uppercase"
                >
                  Reset
                </button>
                <button 
                  onClick={() => setShowMobileFilters(false)}
                  className="p-2 rounded-full hover:bg-foreground/5 text-foreground/40 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Drawer Content */}
            <div
              className="flex-1 overflow-y-auto p-6 mobile-no-scrollbar overscroll-contain"
              onTouchMove={(e) => e.stopPropagation()}
            >
              {isFilterOptionsLoaded ? (
                <FilterComponent
                  sections={filters}
                  onClearFilters={handleClearFilters}
                  onOptionChange={handleOptionChange}
                  displayProducts={isProductTab(tab)}
                  onToggleDisplay={() => undefined}
                  showDirectly={true}
                  onClose={() => setShowMobileFilters(false)}
                  isMobile={true}
                />
              ) : (
                <div className="flex items-center justify-center py-10 text-sm text-muted-foreground italic">
                  Loading filters...
                </div>
              )}
            </div>

            {/* Drawer Footer */}
            <div className="p-6 pt-2 border-t border-border/40 bg-sidebar">
              <Button 
                className="w-full h-12 rounded-full text-sm font-black tracking-widest bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_8px_30px_rgb(var(--primary-rgb),0.3)] transition-all active:scale-95"
                onClick={() => setShowMobileFilters(false)}
              >
                APPLY
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="w-full mx-auto flex min-h-screen px-0 sm:px-4 md:px-6 lg:px-8">
        <main className="flex-1 min-w-0">
          <div className="mt-4 mb-0">
            <div className="flex flex-row overflow-x-auto no-scrollbar gap-1.5 sm:gap-2 pb-1 border-b border-border/50">
              {PRIMARY_TABS.map((entry) => {
                const isActive = tab === entry.value;

                return (
                  <button
                    key={entry.value}
                    onClick={() => handleTabChange(entry.value)}
                    className={cn(
                      "group flex-shrink-0 flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold transition-all duration-200 border-b-2 -mb-px whitespace-nowrap",
                      isActive
                        ? "border-[#7c3aed] text-white"
                        : "border-transparent text-white hover:text-white hover:border-border"
                    )}
                  >
                    <MarketplaceTabIcon
                      tab={entry.value}
                      className={cn(
                        "transition-all duration-200",
                        isActive
                          ? "drop-shadow-[0_0_8px_rgba(124,58,237,0.26)]"
                          : "opacity-100"
                      )}
                    />
                    <span>{entry.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {useCaseGroups.length > 0 && (
            <div className="flex flex-nowrap gap-1.5 overflow-x-auto no-scrollbar pt-2 pb-1">
              {useCaseGroups.map((group) => {
                const isActive = group.value === selectedUseCase;
                const isDisabled = group.matchedCategories.length === 0;

                return (
                  <button
                    key={group.value}
                    disabled={isDisabled}
                    onClick={() => handleUseCaseChange(group.value)}
                    className={cn(
                      "flex-shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors sm:px-3.5 sm:py-2 sm:text-sm lg:px-3 lg:py-1.5 lg:text-[13px] xl:px-3.5",
                      isActive
                        ? "border-[#7c3aed] bg-[#7c3aed] text-white"
                        : "border-border bg-transparent text-muted-foreground hover:border-[#7c3aed]/50 hover:text-foreground",
                      isDisabled &&
                        "cursor-not-allowed opacity-40 hover:border-border hover:text-muted-foreground"
                    )}
                  >
                    {group.label}
                  </button>
                );
              })}
            </div>
          )}

          <div className="py-1">
            <div className="flex min-w-0 flex-col gap-2 lg:flex-row lg:items-center lg:gap-2">
              <div className="flex items-center justify-between gap-2 lg:contents">
                <Button
                  size="sm"
                  variant="secondaryContrast"
                  className="shrink-0 gap-1.5 lg:order-1"
                  onClick={() => {
                    setShowFilters((previous) => !previous);
                    setShowMobileFilters((previous) => !previous);
                  }}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  All Filters
                </Button>

                <div className="relative z-10 flex shrink-0 items-center gap-2 lg:order-3">
                  {shouldShowFreeShortcut && (
                    <Button
                      size="sm"
                      variant={isFreeFilterActive ? "default" : "secondaryContrast"}
                      className="flex items-center gap-1.5"
                      onClick={() =>
                        handleOptionChange("price", "0", !isFreeFilterActive)
                      }
                    >
                      <FreeFilterIcon className="h-5 w-5" />
                      Free
                    </Button>
                  )}

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="sm"
                        variant="secondaryContrast"
                        className="flex items-center gap-1.5"
                        title={`Current sort: ${sortLabel}`}
                      >
                        <SortByIcon className="h-5 w-5" />
                        Sort By
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {[
                        { label: "Most relevant", value: "" },
                        { label: "Featured", value: "isFeatured" },
                        { label: "Most liked", value: "likes" },
                        { label: "Most popular", value: "purchases" },
                      ].map((option) => (
                        <DropdownMenuItem
                          key={option.value}
                          onClick={() => handleSortSelection(option.value || undefined)}
                          className={cn(
                            sortValue === option.value && "text-[#7c3aed] font-semibold"
                          )}
                        >
                          {option.label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <div className="flex min-w-0 w-full items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 lg:order-2 lg:w-auto lg:flex-1 lg:gap-2 lg:py-1">
                {appliedFilterChips.map((chip) => (
                  <button
                    key={`${chip.key}:${chip.value}`}
                    onClick={() => handleAppliedFilterRemove(chip.key, chip.value)}
                    className="inline-flex h-5 shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-border bg-background/70 px-2 py-0 text-[10px] leading-none text-foreground transition-colors hover:border-[#7c3aed]/50 hover:text-[#7c3aed] lg:h-auto lg:px-2.5 lg:py-1 lg:text-xs"
                    title={`Remove ${chip.label}`}
                  >
                    <span>{chip.label}</span>
                    <X className="h-2.5 w-2.5 lg:h-3 lg:w-3" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            key={`${tab}-${sortValue}-${activeCount}-${activeCategories.join(",")}-${selectedUseCase ?? "all"}`}
          >
            {tab === "all" ? (
              <div className="flex flex-col gap-10 mt-6">
                <section className="w-full">
                  {!shouldShowGroupedAiApps && (
                    <div className="mb-4 flex items-center justify-between gap-3 px-1">
                      <h3 className="text-3xl md:text-2xl font-bold sm:text-3xl text-white">
                        AI Apps
                      </h3>
                      {(categoryItemCounts["main-ai-apps"] === undefined || categoryItemCounts["main-ai-apps"] > 4) && (
                        <Link href={buildMarketplaceHref({ nextTab: "ai-apps" })} prefetch={true}>
                          <Button variant="secondaryContrast" size="sm" className={VIEW_ALL_BUTTON_CLASSNAME}>
                            View all
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                      )}
                    </div>
                  )}
                  {shouldShowGroupedAiApps ? (
                    allGroupedCategoriesEmpty ? (
                      <div className="flex w-full col-span-full flex-col items-center justify-center pt-16 pb-8 px-4 text-center">
                        <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-2 opacity-60">
                          <path d="M30 36h60l-24 28v20l-12-6V64L30 36Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" fill="none" className="text-muted-foreground"/>
                          <path d="M30 36h60" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-muted-foreground"/>
                          <circle cx="82" cy="38" r="14" fill="hsl(var(--background))" stroke="currentColor" strokeWidth="1.5" className="text-border"/>
                          <path d="M76 32l12 12M88 32L76 44" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-muted-foreground"/>
                          <circle cx="48" cy="78" r="3" fill="currentColor" className="text-border"/>
                          <circle cx="60" cy="84" r="3" fill="currentColor" className="text-border"/>
                          <circle cx="72" cy="78" r="3" fill="currentColor" className="text-border"/>
                        </svg>
                        <p className="text-base font-semibold text-foreground/70 mb-1">No results found</p>
                        <p className="text-sm text-muted-foreground">No items match your filters. Try adjusting or resetting them.</p>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-7">
                        {selectedUseCaseCategories.map((categoryOption) => {
                          const count = categoryItemCounts[categoryOption.value];
                          const isLoaded = count !== undefined;
                          const isEmpty = isLoaded && count === 0;
                          const showViewAll = !isLoaded || count > 4;

                          return (
                          <section key={`all-ai-shelf-${categoryOption.value}`} className={cn("w-full", isEmpty && "hidden")}>
                            <div className="px-1 mb-3">
                            <div className="flex items-center justify-between gap-3">
                              <h3 className="text-base sm:text-lg font-bold text-white">
                                {categoryOption.label}
                              </h3>
                              {showViewAll && (
                                <Link href={buildMarketplaceHref({ nextTab: "ai-apps", categoryValue: categoryOption.value })} prefetch={true}>
                                  <Button variant="secondaryContrast" size="sm" className={VIEW_ALL_BUTTON_CLASSNAME}>
                                    View all
                                    <ArrowRight className="h-3.5 w-3.5" />
                                  </Button>
                                </Link>
                              )}
                            </div>
                          </div>

                          <HorizontalScrollContainer
                            cardWidth={280}
                            gap={12}
                            showGradients={true}
                            autoScroll={false}
                            pauseOnHover={true}
                            matchMarketplaceGridCardWidth={true}
                            showScrollButtons={true}
                            className="relative"
                          >
                            <RentReel
                              href=""
                              query={HORIZONTAL_REEL_QUERY}
                              sort={sortValue}
                              model=""
                              category=""
                              tags=""
                              className={GROUPED_AI_APP_CARD_CLASSNAME}
                              user={user}
                              rentReelFilterCriteria={{
                                ...aiAppFilters,
                                category: [categoryOption.value],
                              }}
                              paginate={true}
                              isProduct={false}
                              preserveWrapperSizing={true}
                              onDataLoad={(count) => handleDataLoad(categoryOption.value, count)}
                            />
                          </HorizontalScrollContainer>
                        </section>
                      )})}
                    </div>
                  )) : (
                    <>
                      <HorizontalScrollContainer
                        cardWidth={280}
                        gap={12}
                        showGradients={true}
                        autoScroll={false}
                        pauseOnHover={true}
                        matchMarketplaceGridCardWidth={true}
                        showScrollButtons={true}
                        className="relative"
                      >
                        <RentReel
                          href=""
                          query={HORIZONTAL_REEL_QUERY}
                          sort={sortValue}
                          model=""
                          category=""
                          tags=""
                          className={ALL_TAB_HORIZONTAL_CARD_CLASSNAME}
                          user={user}
                          rentReelFilterCriteria={aiAppFilters}
                          paginate={true}
                          isProduct={false}
                          preserveWrapperSizing={true}
                          onDataLoad={(count) => handleDataLoad("main-ai-apps", count)}
                        />
                      </HorizontalScrollContainer>
                    </>
                  )}
                </section>

                <ProductReelExplore
                  query={HORIZONTAL_REEL_QUERY}
                  filters={bundleSectionFilters}
                  sort={sortValue}
                  title="Bundle Products"
                  user={user}
                  component="marketplace"
                  horizontal={true}
                  paginate={true}
                  hideWhenEmpty={true}
                  viewAllHref={buildMarketplaceHref({ nextTab: "bundles" })}
                  compactPriceBadge={true}
                />

                <ProductReelExplore
                  query={HORIZONTAL_REEL_QUERY}
                  filters={codeSectionFilters}
                  sort={sortValue}
                  title="Workflow Products"
                  user={user}
                  component="marketplace"
                  horizontal={true}
                  paginate={true}
                  hideWhenEmpty={true}
                  viewAllHref={buildMarketplaceHref({ nextTab: "code" })}
                  compactPriceBadge={true}
                />

                <ProductReelExplore
                  query={HORIZONTAL_REEL_QUERY}
                  filters={coursesSectionFilters}
                  sort={sortValue}
                  title="Course Products"
                  user={user}
                  component="marketplace"
                  horizontal={true}
                  paginate={true}
                  hideWhenEmpty={true}
                  viewAllHref={buildMarketplaceHref({ nextTab: "courses" })}
                  compactPriceBadge={true}
                />

                <ProductReelExplore
                  query={HORIZONTAL_REEL_QUERY}
                  filters={ebookSectionFilters}
                  sort={sortValue}
                  title="eBook Products"
                  user={user}
                  component="marketplace"
                  horizontal={true}
                  paginate={true}
                  hideWhenEmpty={true}
                  viewAllHref={buildMarketplaceHref({ nextTab: "ebook" })}
                  compactPriceBadge={true}
                />

                <ProductReelExplore
                  query={HORIZONTAL_REEL_QUERY}
                  filters={otherSectionFilters}
                  sort={sortValue}
                  title="Other Products"
                  user={user}
                  component="marketplace"
                  horizontal={true}
                  paginate={true}
                  hideWhenEmpty={true}
                  viewAllHref={buildMarketplaceHref({ nextTab: "other" })}
                  compactPriceBadge={true}
                />
              </div>
            ) : tab === "ai-apps" ? (
              <div className="flex flex-col gap-6 mt-6">
                {shouldShowGroupedAiApps ? (
                  allGroupedCategoriesEmpty ? (
                    <div className="flex w-full col-span-full flex-col items-center justify-center pt-16 pb-8 px-4 text-center">
                      <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="mb-2 opacity-60">
                        <path d="M30 36h60l-24 28v20l-12-6V64L30 36Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" fill="none" className="text-muted-foreground"/>
                        <path d="M30 36h60" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-muted-foreground"/>
                        <circle cx="82" cy="38" r="14" fill="hsl(var(--background))" stroke="currentColor" strokeWidth="1.5" className="text-border"/>
                        <path d="M76 32l12 12M88 32L76 44" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-muted-foreground"/>
                        <circle cx="48" cy="78" r="3" fill="currentColor" className="text-border"/>
                        <circle cx="60" cy="84" r="3" fill="currentColor" className="text-border"/>
                        <circle cx="72" cy="78" r="3" fill="currentColor" className="text-border"/>
                      </svg>
                      <p className="text-base font-semibold text-foreground/70 mb-1">No results found</p>
                      <p className="text-sm text-muted-foreground">No items match your filters. Try adjusting or resetting them.</p>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-7">
                      {selectedUseCaseCategories.map((categoryOption) => {
                        const count = categoryItemCounts[categoryOption.value];
                        const isLoaded = count !== undefined;
                        const isEmpty = isLoaded && count === 0;
                        const showViewAll = !isLoaded || count > 4;

                        return (
                        <section key={`ai-shelf-${categoryOption.value}`} className={cn("w-full", isEmpty && "hidden")}>
                          <div className="px-1 mb-3">
                          <div className="flex items-center justify-between gap-3">
                            <h3 className="text-base sm:text-lg font-bold text-white">
                              {categoryOption.label}
                            </h3>
                            {showViewAll && (
                              <Link href={buildMarketplaceHref({ nextTab: "ai-apps", categoryValue: categoryOption.value })} prefetch={true}>
                                <Button variant="secondaryContrast" size="sm" className={VIEW_ALL_BUTTON_CLASSNAME}>
                                  View all
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </Button>
                              </Link>
                            )}
                          </div>
                        </div>

                        <HorizontalScrollContainer
                          cardWidth={280}
                          gap={12}
                          showGradients={true}
                          autoScroll={false}
                          pauseOnHover={true}
                          matchMarketplaceGridCardWidth={true}
                          showScrollButtons={true}
                          className="relative"
                        >
                          <RentReel
                            href=""
                            query={HORIZONTAL_REEL_QUERY}
                            sort={sortValue}
                            model=""
                            category=""
                            tags=""
                            className={GROUPED_AI_APP_CARD_CLASSNAME}
                            user={user}
                            rentReelFilterCriteria={{
                                ...aiAppFilters,
                                category: [categoryOption.value],
                            }}
                            paginate={true}
                            isProduct={false}
                            preserveWrapperSizing={true}
                            onDataLoad={(count) => handleDataLoad(categoryOption.value, count)}
                          />
                        </HorizontalScrollContainer>
                      </section>
                    )})}
                  </div>
                )) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-3 gap-y-5 w-full place-items-center sm:place-items-start">
                    <RentReel
                      href=""
                      query={AI_APPS_GRID_QUERY}
                      sort={sortValue}
                      model=""
                      category=""
                      tags=""
                      className="h-full w-full"
                      user={user}
                      rentReelFilterCriteria={aiAppFilters}
                      paginate={true}
                      isProduct={false}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4">
                <ProductReelExplore
                  query={PRODUCT_GRID_QUERY}
                  filters={currentProductFilters}
                  sort={sortValue}
                  title={currentProductTitle}
                  user={user}
                  component="marketplace"
                  compactPriceBadge={tab === "bundles"}
                />
              </div>
            )}
          </div>
        </main>
      </div>
    </Container>
  );
};

export default RentPlace;
