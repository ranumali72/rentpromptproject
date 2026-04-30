"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  Suspense,
} from "react";
import axios from "axios";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { debounce } from "lodash";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { Button } from "./button";
import { BackgroundBeams } from "@/components/ui/background-beams";
import FilterComponent from "@/components/ui/filterComponent";
import DynamicSquareBackground from "@/components/landingWiget";
import ProductReelExplore from "@/components/ProductReelExplore";
import RentReel from "@/components/RentReel";
import BackgroundGradient from "./BackgroundGradient";
import SearchBar from "@/components/ui/searchbar";
import Link from "next/link";
import {
  ArrowRight,
  Badge,
  Star,
  TrendingUp,
  User,
  Zap,
  SlidersHorizontal,
  Filter,
  Sparkles,
} from "lucide-react";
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

interface FilterSection {
  title: string;
  key: string;
  options: FilterOption[];
}

interface FilterState {
  [key: string]: string[];
}

interface RentPlaceProps {
  user: any;
  initialCategory?: string | string[];
}

const initialFilters = {
  all: [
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
  productsOnly: [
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
      title: "Listing Category",
      key: "listingCategory",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Bundle", value: "bundle", checked: false },
        { label: "Course or Guide", value: "course or guide", checked: false },
        { label: "E-book", value: "e-book", checked: false },
        { label: "Code", value: "code", checked: false },
        { label: "Dataset", value: "dataset", checked: false },
        { label: "Other", value: "other digital products", checked: false },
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
};

const RentPlace: React.FC<RentPlaceProps> = ({ user, initialCategory }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [filters, setFilters] = useState<FilterSection[]>(initialFilters.all);
  const [queryParams, setQueryParams] = useState<FilterState>({});
  const [selectedView, setSelectedView] = useState<"rapps" | "products">(
    "rapps"
  );
  const [categoryOptions, setCategoryOptions] = useState<FilterOption[]>([]);
  const [tagOptions, setTagOptions] = useState<FilterOption[]>([]);
  const [modelOptions, setModelOptions] = useState<FilterOption[]>([]);
  const [isFilterOptionsLoaded, setIsFilterOptionsLoaded] = useState(false);
  const [displayProducts, setDisplayProducts] = useState(false);
  const [sortingString, setSortingString] = useState("");
  const [modelString, setModelString] = useState("");
  const [tagsString, setTagsString] = useState("");
  const [categoryString, setCategoryString] = useState("");
  const [listingCategoryString, setListingCategoryString] = useState("");
  const [rentReelFilterCriteria, setRentReelFilterCriteria] = useState<{
    [key: string]: string[];
  }>({});
  const [productReelFilterCriteria, setProductReelFilterCriteria] = useState<{
    [key: string]: string[];
  }>({});

  // Toggleable filters sidebar (PromptBase-like)
  const [showFilters, setShowFilters] = useState(false);
  const overlayWrapperRef = useRef<HTMLDivElement | null>(null);
  const overlayInnerRef = useRef<HTMLDivElement | null>(null);
  const [overlayTop, setOverlayTop] = useState<number>(64);

  useEffect(() => {
    const updateOverlayTop = () => {
      if (typeof window === "undefined") return;
      const headerEl = document.querySelector("header");
      if (headerEl instanceof HTMLElement) {
        const { bottom } = headerEl.getBoundingClientRect();
        setOverlayTop(bottom);
      } else {
        setOverlayTop(64);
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

  // Toggleable mobile filters overlay
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const mobileOverlayWrapperRef = useRef<HTMLDivElement | null>(null);
  const mobileOverlayInnerRef = useRef<HTMLDivElement | null>(null);
  const [mobileOverlayTop, setMobileOverlayTop] = useState<number>(64);

  // Fetch categories, tags, and models
  const fetchFilterOptions = useCallback(async () => {
    try {
      const [categoryResponse, tagResponse, modelResponse] = await Promise.all([
        axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/category/category-data`
        ),
        axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/tags/tag-data`
        ),
        axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/get-model-name`
        ),
      ]);

      const categories = categoryResponse.data.result.docs.map(
        (category: any) => ({
          label: category.label,
          value: category.value,
          checked: false,
        })
      );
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
      setIsFilterOptionsLoaded(true);
    } catch (error) {
      console.error("Error fetching filter options:", error);
      setIsFilterOptionsLoaded(true);
    }
  }, []);

  useEffect(() => {
    fetchFilterOptions();
  }, [fetchFilterOptions]);

  // Sort dropdown label (PromptBase-like)
  const sortLabel = useMemo(() => {
    switch (sortingString) {
      case "likes":
        return "Most liked";
      case "purchases":
        return "Most popular";
      case "isFeatured":
        return "Featured";
      case "":
      default:
        return "Most relevant";
    }
  }, [sortingString]);

  // Initialize filters from URL parameters
  useEffect(() => {
    if (!isFilterOptionsLoaded) return;

    const params: FilterState = {};
    searchParams.forEach((value, key) => {
      params[key] = value.split(",").filter((v) => v && v !== "all");
    });

    // If initialCategory is provided (from category page), add it to params
    if (initialCategory) {
      const categories = Array.isArray(initialCategory) ? initialCategory : [initialCategory];
      const existingCategories = params.category || [];
      const newCategories = categories.filter(cat => !existingCategories.includes(cat));
      if (newCategories.length > 0) {
        params.category = [...existingCategories, ...newCategories];
      }
    }

    const displayProducts = params.displayProducts?.[0] === "true";
    setSelectedView(displayProducts ? "products" : "rapps");

    const targetFilters = displayProducts
      ? initialFilters.productsOnly
      : initialFilters.all;
    const updatedFilters = targetFilters.map((section) => {
      const activeValues = params[section.key] || [];
      return {
        ...section,
        options:
          section.key === "category"
            ? [
                {
                  label: "All",
                  value: "all",
                  checked: activeValues.length === 0,
                },
                ...categoryOptions.map((opt) => ({
                  ...opt,
                  checked: activeValues.includes(opt.value),
                })),
              ]
            : section.key === "tags"
            ? [
                {
                  label: "All",
                  value: "all",
                  checked: activeValues.length === 0,
                },
                ...tagOptions.map((opt) => ({
                  ...opt,
                  checked: activeValues.includes(opt.value),
                })),
              ]
            : section.key === "model"
            ? [
                {
                  label: "All",
                  value: "all",
                  checked: activeValues.length === 0,
                },
                ...modelOptions.map((opt) => ({
                  ...opt,
                  checked: activeValues.includes(opt.value),
                })),
              ]
            : section.options.map((opt) => ({
                ...opt,
                checked:
                  activeValues.includes(opt.value) ||
                  (opt.value === "all" && activeValues.length === 0),
              })),
      };
    });

    setFilters(updatedFilters);
    setQueryParams(params);
  }, [
    searchParams,
    categoryOptions,
    tagOptions,
    modelOptions,
    isFilterOptionsLoaded,
    initialCategory,
  ]);

  // Update URL when queryParams change
  const updateURL = useCallback(
    (params: FilterState) => {
      const newSearchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, values]) => {
        // Skip category param if we're on a category page (initialCategory is set)
        if (key === "category" && initialCategory) {
          return;
        }
        if (values.length > 0) {
          newSearchParams.set(key, values.join(","));
        }
      });
      router.replace(`${pathname}?${newSearchParams.toString()}`, {
        scroll: false,
      });
    },
    [router, pathname, initialCategory]
  );

  useEffect(() => {
    if (Object.keys(queryParams).length > 0) {
      updateURL(queryParams);
    }
  }, [queryParams, updateURL]);

  // Update dynamic filter options
  useEffect(() => {
    if (!isFilterOptionsLoaded) return;

    setFilters((prevFilters) =>
      prevFilters.map((section) => {
        const activeValues = queryParams[section.key] || [];
        return section.key === "category"
          ? {
              ...section,
              options: [
                {
                  label: "All",
                  value: "all",
                  checked: activeValues.length === 0,
                },
                ...categoryOptions.map((opt) => ({
                  ...opt,
                  checked: activeValues.includes(opt.value),
                })),
              ],
            }
          : section.key === "tags" && selectedView === "rapps"
          ? {
              ...section,
              options: [
                {
                  label: "All",
                  value: "all",
                  checked: activeValues.length === 0,
                },
                ...tagOptions.map((opt) => ({
                  ...opt,
                  checked: activeValues.includes(opt.value),
                })),
              ],
            }
          : section.key === "model" && selectedView === "rapps"
          ? {
              ...section,
              options: [
                {
                  label: "All",
                  value: "all",
                  checked: activeValues.length === 0,
                },
                ...modelOptions.map((opt) => ({
                  ...opt,
                  checked: activeValues.includes(opt.value),
                })),
              ],
            }
          : section;
      })
    );
  }, [
    categoryOptions,
    tagOptions,
    modelOptions,
    queryParams,
    selectedView,
    isFilterOptionsLoaded,
  ]);

  const handleOptionChange = useCallback(
    (sectionKey: string, optionValue: string, isChecked: boolean) => {
      console.log(
        "sectionKey",
        sectionKey,
        "optionValue",
        optionValue,
        "isChecked",
        isChecked
      );

      // Handle category selection with navigation
      if (sectionKey === "category" && isChecked && optionValue !== "all") {
        // Use window.location.search directly to ensure we get the actual current params
        // This avoids issues where searchParams hook might be stale or empty
        const currentParams = new URLSearchParams(window.location.search);
        currentParams.delete("category"); // Removing category param as it becomes part of the slug
        
        const queryString = currentParams.toString();
        const url = queryString 
          ? `/marketplace/category/${optionValue}?${queryString}`
          : `/marketplace/category/${optionValue}`;
          
        router.push(url);
        return;
      }

      // Handle "All" category selection - navigate back to main marketplace
      if (sectionKey === "category" && optionValue === "all") {
        const currentParams = new URLSearchParams(window.location.search);
        currentParams.delete("category");
        
        const queryString = currentParams.toString();
        const url = queryString 
          ? `/marketplace?${queryString}`
          : "/marketplace";
          
        router.push(url);
        return;
      }

      // Optimistically update local filter state for instant visual feedback
      setFilters((prevFilters) =>
        prevFilters.map((section) => {
          if (section.key !== sectionKey) return section;

          const singleSelectKeys = ["sort"];
          const isSingleSelect = singleSelectKeys.includes(sectionKey);
          const isAllOption = optionValue === "all";
          const isPriceSection = sectionKey === "price";

          const nextOptions = section.options.map((opt) => {
            if (isAllOption) {
              return { ...opt, checked: opt.value === "all" };
            }

            if (isSingleSelect) {
              return { ...opt, checked: opt.value === optionValue };
            }

            if (isPriceSection) {
              if (opt.value === optionValue) {
                return { ...opt, checked: isChecked };
              }

              if (
                (optionValue === "0" && opt.value === "gt_0") ||
                (optionValue === "gt_0" && opt.value === "0")
              ) {
                return { ...opt, checked: false };
              }

              if (opt.value === "all") {
                return { ...opt, checked: false };
              }

              return opt;
            }

            if (opt.value === optionValue) {
              return { ...opt, checked: isChecked };
            }

            if (opt.value === "all") {
              return { ...opt, checked: false };
            }

            return opt;
          });

          return {
            ...section,
            options: nextOptions,
          };
        })
      );

      setQueryParams((prevParams) => {
        const newParams = { ...prevParams };
        let currentValues = newParams[sectionKey] || [];

        if (optionValue === "all") {
          delete newParams[sectionKey];
          return newParams;
        }

        const singleSelectKeys = ["sort"];
        if (singleSelectKeys.includes(sectionKey)) {
          newParams[sectionKey] = [optionValue];
          setSortingString(optionValue); // Only update sortingString for sort changes
          return newParams;
        }
        
        if (sectionKey === "price") {
          if (isChecked) {
            if (optionValue === "0" && currentValues.includes("gt_0")) {
              currentValues = currentValues.filter((v) => v !== "gt_0");
            } else if (optionValue === "gt_0" && currentValues.includes("0")) {
              currentValues = currentValues.filter((v) => v !== "0");
            }
            currentValues = [...currentValues, optionValue];
          } else {
            currentValues = currentValues.filter((v) => v !== optionValue);
          }
        } else {
          if (isChecked) {
            currentValues = [...currentValues, optionValue];
          } else {
            currentValues = currentValues.filter((v) => v !== optionValue);
          }
        }

        if (currentValues.length === 0) {
          delete newParams[sectionKey];
        } else {
          newParams[sectionKey] = currentValues;
        }

        return newParams;
      });
    },
    [router]
  );

  const handleSortSelection = useCallback((value?: string) => {
    const trimmedValue = value?.trim();
    setSortingString(trimmedValue ?? "");

    setQueryParams((prev) => {
      const next = { ...prev };
      if (trimmedValue) {
        next.sort = [trimmedValue];
      } else {
        delete next.sort;
      }
      return next;
    });

    setFilters((prev) =>
      prev.map((section) =>
        section.key === "sort"
          ? {
              ...section,
              options: section.options.map((opt) => ({
                ...opt,
                checked: trimmedValue
                  ? opt.value === trimmedValue
                  : opt.value === "all",
              })),
            }
          : section
      )
    );
  }, []);

  const handleClearFilters = useCallback(() => {
    const preservedParams: FilterState = {};
    if (queryParams.displayProducts) {
      preservedParams.displayProducts = queryParams.displayProducts;
    }
    setSortingString("");
    setQueryParams(preservedParams);
    setFilters((prevFilters) =>
      prevFilters.map((section) => ({
        ...section,
        options: section.options.map((opt) => ({
          ...opt,
          checked: opt.value === "all" ? true : false,
        })),
      }))
    );
  }, [queryParams]);

  const handleViewChange = useCallback((view: "rapps" | "products") => {
    setSelectedView(view);

    // update filters
    setFilters(
      view === "products" ? initialFilters.productsOnly : initialFilters.all
    );

    // update query params state for internal logic
    setQueryParams((prev) => {
      const next = { ...prev };
      if (view === "products") next.displayProducts = ["true"];
      else delete next.displayProducts;
      return next;
    });

    // 🔥 instant URL update (no router delay)
    const url = new URL(window.location.href);
    if (view === "products") {
      url.searchParams.set("displayProducts", "true");
    } else {
      url.searchParams.delete("displayProducts");
    }
    window.history.replaceState({}, "", url);
  }, []);

  const handleSearch = useCallback(
    debounce((search: string) => {
      setQueryParams((prev) => {
        const newParams = { ...prev };
        if (search) {
          newParams.name = [search.toLowerCase()];
        } else {
          delete newParams.name;
        }
        return newParams;
      });
    }, 300),
    []
  );

  // const memoizedQuery = useMemo(() => ({ limit: 10, ...queryParams }), [queryParams]);
  const memoizedQuery = useMemo(() => ({ ...queryParams }), [queryParams]);

  const handleToggleDisplay = () => {
    setDisplayProducts((prevDisplayProducts) => {
      const newDisplayProducts = !prevDisplayProducts;

      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        if (newDisplayProducts) {
          url.searchParams.set("displayProducts", "true");
          setFilters(initialFilters.productsOnly);
        } else {
          url.searchParams.delete("displayProducts");
          setFilters(initialFilters.all);
        }
        window.history.replaceState({}, "", url.toString());
      }

      setSelectedView(newDisplayProducts ? "products" : "rapps");
      setQueryParams((prev) => {
        const next = { ...prev };
        if (newDisplayProducts) {
          next.displayProducts = ["true"];
        } else {
          delete next.displayProducts;
        }
        return next;
      });

      return newDisplayProducts;
    });
  };

  useEffect(() => {
    const {
      sort,
      model,
      tags,
      category,
      generationType,
      listingCategory,
      price,
      name,
      displayProducts: displayProductsParam,
    } = queryParams;

    const nextRentFilters: FilterState = {};
    if (generationType?.length) {
      nextRentFilters.generationType = generationType;
    }
    if (category?.length) {
      nextRentFilters.category = category;
    }
    if (tags?.length) {
      nextRentFilters.tags = tags;
    }
    if (model?.length) {
      nextRentFilters.model = model;
    }
    if (name?.length) {
      nextRentFilters.name = name;
    }

    const nextProductFilters: FilterState = {};
    if (listingCategory?.length) {
      nextProductFilters.listingCategory = listingCategory;
    }
    if (price?.length) {
      nextProductFilters.price = price;
    }
    if (category?.length) {
      nextProductFilters.category = category;
    }
    if (name?.length) {
      nextProductFilters.name = name;
    }

    setRentReelFilterCriteria(nextRentFilters);
    setProductReelFilterCriteria(nextProductFilters);

    const sortValue = sort?.[0] ?? "";
    if (sortValue !== sortingString) {
      setSortingString(sortValue);
    }

    const modelValue = model?.[0] ?? "";
    if (modelValue !== modelString) {
      setModelString(modelValue);
    }

    const tagsValue = tags?.[0] ?? "";
    if (tagsValue !== tagsString) {
      setTagsString(tagsValue);
    }

    const categoryValue = category?.[0] ?? "";
    if (categoryValue !== categoryString) {
      setCategoryString(categoryValue);
    }

    const listingCategoryValue = listingCategory?.[0] ?? "";
    if (listingCategoryValue !== listingCategoryString) {
      setListingCategoryString(listingCategoryValue);
    }

    const shouldDisplayProducts = displayProductsParam?.[0] === "true";
    if (shouldDisplayProducts !== displayProducts) {
      setDisplayProducts(shouldDisplayProducts);
    }
    const nextView: "rapps" | "products" = shouldDisplayProducts
      ? "products"
      : "rapps";
    if (nextView !== selectedView) {
      setSelectedView(nextView);
    }
  }, [
    queryParams,
    sortingString,
    modelString,
    tagsString,
    categoryString,
    listingCategoryString,
    displayProducts,
    selectedView,
  ]);

  return (
    <Container>
      <div className="mt-20">
        {/* <DynamicSquareBackground
          buttonHref=""
          buttonHref1="/dashboard"
          buttonText=""
          buttonText1="LIST NOW"
          description="The ultimate platform for AI engineers, and creative minds to buy, sell, and monetize AI assests, prompts and applications effortlessly."
          tag="Explore"
          title="Marketplace"
          image={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/marketplace.webp`}
          image1=""
        /> */}

        {/* Background Gradient */}
        <BackgroundGradient>
          <div className="w-full px-4 py-4 sm:py-0 sm:px-6 lg:px-8 flex justify-center">
            <div className="max-w-3xl sm:max-w-4xl space-y-6 sm:text-left">
              {/* Main Heading */}
              <div className="space-y-3">
                <h1 className="text-lg sm:text-2xl lg:text-3xl xl:text-4xl font-bold text-primary-foreground leading-tight">
                  AI Marketplace for Prompts, Tools, and Agents
                  <span className="block bg-gradient-to-r from-secondary-foreground via-primary to-secondary-foreground bg-clip-text text-transparent">
                    Digital Products
                  </span>
                </h1>

                <p className="text-base sm:text-xl lg:text-lg text-muted-foreground max-w-3xl leading-relaxed font-light">
                  Discover our exclusive collection of premium digital assets,
                  templates, and creative resources. Designed for professionals
                  who demand excellence.
                </p>
              </div>

              {/* CTA Section */}
              <div className="flex flex-row gap-3 sm:gap-4 justify-start items-center">
                <Link prefetch={true} className="z-20" href={"/dashboard"}>
                  <Button size="sm" variant="animateButton" className="">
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
      <BackgroundBeams className="flex items-center -z-10 flex-col justify-center px-2 md:px-10 w-full h-full"></BackgroundBeams>

      <div className="w-full mx-auto flex min-h-screen px-0 sm:px-4 md:px-6 lg:px-8">
        {/* <aside
          className="sticky top-16 hidden lg:flex flex-col px-8 w-60 mt-4 max-h-[calc(100vh-4rem)] overflow-y-auto"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            WebkitOverflowScrolling: "touch",
          }}
        >
          <div style={{ direction: "ltr" }}>
            <FilterComponent
              sections={filters}
              onClearFilters={handleClearFilters}
              onOptionChange={handleOptionChange}
              displayProducts={displayProducts}
              onToggleDisplay={handleToggleDisplay}
            />
          </div>
        </aside> */}

        {/* Filters Overlay above main sidebar (PromptBase-like) */}
        {showFilters && (
          <div
            className="fixed left-0 z-[60] hidden lg:block"
            style={{ top: `${overlayTop + 1}px` }}
          >
            <div
              className="bg-sidebar shadow-xl overflow-y-auto p-3 no-scrollbar w-56"
              style={{ height: `calc(100vh - ${overlayTop + 8}px - 24px)` }}
            >
              <FilterComponent
                sections={filters}
                onClearFilters={handleClearFilters}
                onOptionChange={handleOptionChange}
                displayProducts={displayProducts}
                onToggleDisplay={handleToggleDisplay}
                showDirectly={true}
                onClose={() => setShowFilters(false)}
              />
            </div>
          </div>
        )}

        {/* Mobile Filters Overlay */}
        {showMobileFilters && (
          <div className="fixed inset-0 z-[60] block lg:hidden bg-black bg-opacity-50">
            <div className="absolute top-4 left-4 right-4 bottom-4 bg-sidebar shadow-xl rounded-md overflow-y-auto p-3">
              <FilterComponent
                sections={filters}
                onClearFilters={handleClearFilters}
                onOptionChange={handleOptionChange}
                displayProducts={displayProducts}
                onToggleDisplay={handleToggleDisplay}
                showDirectly={true}
                onClose={() => setShowMobileFilters(false)}
              />
            </div>
          </div>
        )}

        <main className="flex-1">
          {/* Toolbar: All Filters and Sort dropdown */}
          <div className="flex flex-row gap-2 lg:items-center mt-3 sm:mt-0">
            {/* Search bar */}
            {/* <div className="w-full md:w-[50%] md:-mt-6 py-4">
              <SearchBar
                mainheader={false}
                onSearch={handleSearch}
                query={searchQuery}
              />
            </div> */}

            {/* Mobile AI Apps / Products Toggle Buttons */}
            <div className="block lg:hidden my-2">
              <div className="flex items-center gap-3">
                <Button
                  variant={`${
                    selectedView === "rapps" ? "secondary" : "secondaryContrast"
                  }`}
                  className="rounded-lg py-2 px-4 text-center text-sm"
                  onClick={() => handleViewChange("rapps")}
                >
                  AI Apps
                </Button>
                <Button
                  variant={`${
                    selectedView === "products"
                      ? "secondary"
                      : "secondaryContrast"
                  }`}
                  className="rounded-lg py-2 px-4 text-center text-sm"
                  onClick={() => handleViewChange("products")}
                >
                  Products
                </Button>
              </div>
            </div>
          </div>
          <div className="w-full flex items-center justify-between py-2">
            <div className="flex items-center gap-2">
              <Button
                variant="secondaryContrast"
                className="flex items-center gap-2"
                onClick={() => {
                  setShowMobileFilters((s) => !s);
                  setShowFilters((s) => !s);
                }}
              >
                <SlidersHorizontal className="h-4 w-4" />
                All Filters
              </Button>
              <div className="hidden lg:flex items-center gap-2">
                <Button
                  variant={`${
                    selectedView === "rapps" ? "secondary" : "secondaryContrast"
                  }`}
                  className="rounded-lg py-2 px-4 text-center"
                  onClick={() => handleViewChange("rapps")}
                >
                  AI Apps
                </Button>
                <Button
                  variant={`${
                    selectedView === "products"
                      ? "secondary"
                      : "secondaryContrast"
                  }`}
                  className="rounded-lg py-2 px-4 text-center"
                  onClick={() => handleViewChange("products")}
                >
                  Products
                </Button>
              </div>
            </div>

            {/* Sort dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="secondaryContrast"
                  className="flex items-center gap-2"
                >
                  <Sparkles className="h-4 w-4" /> {sortLabel}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => handleSortSelection(undefined)}
                >
                  Most relevant
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleSortSelection("isFeatured")}
                >
                  Featured
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleSortSelection("likes")}>
                  Most liked
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleSortSelection("purchases")}
                >
                  Most popular
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {displayProducts ? (
            <ProductReelExplore
              query={{}}
              filters={{
                ...productReelFilterCriteria,
              }}
              sort={sortingString}
              title=""
              user={user}
              component="marketplace"
            />
          ) : (
            <div className="flex flex-col">
              {/* Grid Layout - Compact cards with better spacing */}
              {/* <div className="mt-6 border-t-2 border-primary mb-5"></div> */}

              {/* Responsive grid layout for RentReel */}

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-x-2 gap-y-4 sm:gap-x-6 sm:gap-y-8 mt-6 w-full max-w-full min-w-0 sm:px-0 place-items-center sm:place-items-start">
                <RentReel
                  href=""
                  query={{
                    filters: {
                      ...rentReelFilterCriteria,
                      generationType:
                        rentReelFilterCriteria.generationType?.length > 0
                          ? rentReelFilterCriteria.generationType
                          : undefined, // Exclude if empty
                    },
                  }}
                  sort={sortingString}
                  model={modelString}
                  category={categoryString}
                  tags={tagsString}
                  className="h-full w-full"
                  user={user}
                  rentReelFilterCriteria={rentReelFilterCriteria}
                  paginate={true}
                />
              </div>
            </div>
          )}
        </main>
      </div>
    </Container>
  );
};

export default RentPlace;
