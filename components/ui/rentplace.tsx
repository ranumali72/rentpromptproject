"use client";
import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import axios from "axios";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { debounce } from "lodash";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { Button } from "./button";
import { BackgroundBeams } from "@/components/ui/background-beams";
import SearchBar from "@/components/ui/searchbar";
import FilterComponent from "@/components/ui/filterComponent";
import Loader from "@/components/Loader";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "./button";
import DynamicSquareBackground from "../landingWiget";
import ProductReelExplore from "../ProductReelExplore";
import { usePathname } from "next/navigation";
import BackgroundGradient from "./BackgroundGradient";
import { ArrowRight, Badge, Star, TrendingUp, User, Zap, SlidersHorizontal, Filter, Sparkles } from "lucide-react";
import Link from "next/link";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./dropdown-menu";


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
      title: "Product Type",
      key: "product_type",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "GPT", value: "gpt", checked: false },
        { label: "Image", value: "image", checked: false },
        { label: "Audio", value: "music", checked: false },
        { label: "Video", value: "video", checked: false },
        { label: "3D Model", value: "3d", checked: false },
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

const RentPlace: React.FC<RentPlaceProps> = ({ user }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname(); // Get current path
  const [skipURLSync, setSkipURLSync] = useState(false);
  const [filters, setFilters] = useState(initialFilters.all);
  const [displayProducts, setDisplayProducts] = useState(false);
  const [sortingString, setSortingString] = useState("");
  const [modelString, setModelString] = useState("");
  const [tagsString, setTagsString] = useState("");
  const [categoryString, setCategoryString] = useState("");
  const [productTypeString, setProductTypeString] = useState("");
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

  // Toggleable mobile filters overlay
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const mobileOverlayWrapperRef = useRef<HTMLDivElement | null>(null);
  const mobileOverlayInnerRef = useRef<HTMLDivElement | null>(null);
  const [mobileOverlayTop, setMobileOverlayTop] = useState<number>(64);

  const measureLayout = useCallback(() => {
    if (typeof window === "undefined") return;
    // Measure header height
    const header = document.querySelector("header") as HTMLElement | null;
    const headerH = header ? Math.round(header.getBoundingClientRect().height) : 64;
    setOverlayTop(headerH);

    // Match width with desktop sidebar container
    const sidebar = document.querySelector(
      ".sidebar-scroll-container"
    ) as HTMLElement | null;
    if (sidebar && overlayInnerRef.current) {
      const sidebarWidth = Math.round(sidebar.getBoundingClientRect().width);
      overlayInnerRef.current.style.width = `${sidebarWidth}px`;
      overlayInnerRef.current.style.minWidth = `${sidebarWidth}px`;
      overlayInnerRef.current.style.maxWidth = `${sidebarWidth}px`;
    }
  }, []);

  useEffect(() => {
    measureLayout();
    const onResize = () => measureLayout();
    window.addEventListener("resize", onResize);
    // Account for sidebar animation timing
    const t = setTimeout(measureLayout, 350);
    return () => {
      window.removeEventListener("resize", onResize);
      clearTimeout(t);
    };
  }, [showFilters, measureLayout]);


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
  const [selectedView, setSelectedView] = useState("rapps");
  const [modelOptions, setModelOptions] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [tagOptions, setTagOptions] = useState([]);
  const skipSyncRef = useRef(false);
  const fetchCategoriesAndTagsAndModels = useCallback(async () => {
    try {
      const [categoryResponse, tagResponse, modelResponse] = await Promise.all([
        axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/category?limit=0`),
        axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/tags?limit=0`),
        axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/get-model-name`),
      ]);

      const categories = categoryResponse.data.docs.map((category: any) => ({
        label: category.label,
        value: category.value,
        checked: false,
      }));
      const tags = tagResponse.data.docs.map((tag: any) => ({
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

  // Initialize filters from URL parameters
  useEffect(() => {
    if (!isFilterOptionsLoaded) return;

    const params: FilterState = {};
    searchParams.forEach((value, key) => {
      params[key] = value.split(",").filter((v) => v && v !== "all");
    });

    const displayProducts = params.displayProducts?.[0] === "true";
    setSelectedView(displayProducts ? "products" : "rapps");

    const targetFilters = displayProducts ? initialFilters.productsOnly : initialFilters.all;
    const updatedFilters = targetFilters.map((section) => {
      const activeValues = params[section.key] || [];
      return {
        ...section,
        options:
          section.key === "category"
            ? [
                { label: "All", value: "all", checked: activeValues.length === 0 },
                ...categoryOptions.map((opt) => ({
                  ...opt,
                  checked: activeValues.includes(opt.value),
                })),
              ]
            : section.key === "tags"
            ? [
                { label: "All", value: "all", checked: activeValues.length === 0 },
                ...tagOptions.map((opt) => ({
                  ...opt,
                  checked: activeValues.includes(opt.value),
                })),
              ]
            : section.key === "model"
            ? [
                { label: "All", value: "all", checked: activeValues.length === 0 },
                ...modelOptions.map((opt) => ({
                  ...opt,
                  checked: activeValues.includes(opt.value),
                })),
              ]
            : section.options.map((opt) => ({
                ...opt,
                checked: activeValues.includes(opt.value) || (opt.value === "all" && activeValues.length === 0),
              })),
      };
    });

    setFilters(updatedFilters);
    setQueryParams(params);
  }, [searchParams, categoryOptions, tagOptions, modelOptions, isFilterOptionsLoaded]);

  // Update URL when queryParams change
  const updateURL = useCallback(
    (params: FilterState) => {
      const newSearchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, values]) => {
        if (values.length > 0) {
          newSearchParams.set(key, values.join(","));
        }
      });
      router.replace(`${pathname}?${newSearchParams.toString()}`, { scroll: false });
    },
    [router, pathname]
  );

  useEffect(() => {
    if (Object.keys(queryParams).length > 0) {
      updateURL(queryParams);
    }
  }, [queryParams, updateURL]);

  // Update dynamic filter options
  useEffect(() => {
    const updatedFilters = {}; // Logic to derive filters from searchParams
    setProductReelFilterCriteria(updatedFilters);
  }, [searchParams]);

useEffect(() => {
  // Update category options in filters when categories load
  setFilters(prevFilters => prevFilters.map(section => {
    if (section.title === "Category") {
      return {
        ...section,
        options: [
          { label: "All", value: "all", checked: true },
          ...categoryOptions
        ]
      };
    }
    return section;
  }));
}, [categoryOptions]);


  // const handleViewChange = async (view: "products" | "rapps") => {
  //   await handleClearFilters();
  //   // Pass flag if neede
  //   setSearchQuery(""); // Reset search bar
  //   handleSearch("");
  //   setProductReelFilterCriteria({});
  //   setRentReelFilterCriteria({});
  //   if (view === "products") {
  //     setFilters(initialFilters.productsOnly);
  //     setDisplayProducts(true);
  //   } else if (view === "rapps") {
  //     setFilters(initialFilters.all);
  //     setDisplayProducts(false);
  //   }
  //   setSelectedView(view);
  // };
const handleViewChange = async (view: "products" | "rapps") => {
  await handleClearFilters();
  setSearchQuery("");
  handleSearch("");
  setProductReelFilterCriteria({});
  setRentReelFilterCriteria({});

  // Merge category options when switching views
  const targetFilters = view === "products"
    ? initialFilters.productsOnly
    : initialFilters.all;

  const mergedFilters = targetFilters.map(section => {
    if (section.title === "Category") {
      return {
        ...section,
        options: [
          { label: "All", value: "all", checked: true },
          ...categoryOptions // Inject fetched categories
        ]
      };
    }
    return section;
  });

  setFilters(mergedFilters);
  setDisplayProducts(view === "products");
  setSelectedView(view);
};
  const handleClearFilters = () => {
    // console.log("lkajfkladsjfkld");
    // Reset all filters to their initial state
    // Update URL to remove query parameters
    const newSearchParams = new URLSearchParams(searchParams.toString());

    // Delete all query parameters
    newSearchParams.delete("category");
    newSearchParams.delete("tag");
    newSearchParams.delete("model");
    newSearchParams.delete("productType");

    // Update the URL using Next.js router
    router.replace(`${pathname}?${newSearchParams.toString()}`);
    const resetFilters = filters.map((section) => ({
      ...section,
      options: section.options.map((option) => ({
        ...option,
        checked: option.value === "all",
      })),
    }));

    setFilters(resetFilters);
    setSortingString("");
    setModelString("");
    setCategoryString("");
    setTagsString("");
    setModelString("");
    setProductTypeString("");
    setProductReelFilterCriteria({});
    setRentReelFilterCriteria({});

    // Update URL to remove query parameters
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("category");
      url.searchParams.delete("tag");
      url.searchParams.delete("model");
      url.searchParams.delete("productType");
      window.history.replaceState({}, "", url.toString());
    }
  };

  const handleOptionChange = (
    sectionTitle: string,
    optionValue: string,
    checked: boolean
  ) => {
    const updatedFilters = filters.map((section) => {
      if (section.title === sectionTitle) {
        // For sections that allow multiple selections
        if (
          section.title === "Tags" ||
          section.title === "Category" ||
          section.title === "Model" ||
          section.title === "Product Type"
        ) {
          if (optionValue === "all") {
            // When "all" is selected, uncheck all other options
            return {
              ...section,
              options: [
                { label: "All", value: "all", checked: activeValues.length === 0 },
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
                { label: "All", value: "all", checked: activeValues.length === 0 },
                ...modelOptions.map((opt) => ({
                  ...opt,
                  checked: activeValues.includes(opt.value),
                })),
              ],
            }
          : section;
      })
    );
  }, [categoryOptions, tagOptions, modelOptions, queryParams, selectedView, isFilterOptionsLoaded]);

  const handleOptionChange = useCallback(
    (sectionKey: string, optionValue: string, isChecked: boolean) => {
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
    []
  );

  const handleClearFilters = useCallback(() => {
    const preservedParams: FilterState = {};
    if (queryParams.displayProducts) {
      preservedParams.displayProducts = queryParams.displayProducts;
    }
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

  const handleViewChange = useCallback(
    (view: "rapps" | "products") => {
      setSelectedView(view);
      setQueryParams({ displayProducts: view === "products" ? ["true"] : [] });
      setFilters(view === "products" ? initialFilters.productsOnly : initialFilters.all);
    },
    []
  );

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
    const memoizedQuery = useMemo(() => ({  ...queryParams }), [queryParams]);

  return (
    <Container>
      <div className="mt-16">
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
        <div className="max-w-4xl space-y-6">


          {/* Main Heading */}
          <div className="space-y-4">
            <h1 className="text-xl sm:text-2xl lg:text-3xl xl:text-4xl font-bold text-primary-foreground leading-tight">
              5000+ Premium
              <span className="block bg-gradient-to-r from-secondary-foreground via-primary to-secondary-foreground bg-clip-text text-transparent">
                Digital Products
              </span>
            </h1>

            <p className="text-base sm:text-xl lg:text-lg text-muted-foreground max-w-3xl leading-relaxed font-light">
              Discover our exclusive collection of premium digital assets, templates, and creative resources. Designed
              for professionals who demand excellence.
            </p>
          </div>

          {/* CTA Section */}
          <div className="flex flex-row gap-4 justify-start items-center">
             <Link prefetch={true}
                    className="z-20"
                    href={"/dashboard"}
                  >
                   <Button
              size="sm"
              variant="animateButton"
              className=""
            >
              List Now
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
                  </Link>

          </div>
        </div>
      </BackgroundGradient>
      </div>


      <Loader />
      <BackgroundBeams className="flex items-center -z-10 flex-col justify-center px-2 md:px-10 w-full h-full"></BackgroundBeams>

      <div className="w-full mx-auto flex min-h-screen px-8 sm:px-4 md:px-6 lg:px-8">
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
          <div className="fixed left-0 z-[60] hidden lg:block top-28">
            <div className="bg-sidebar shadow-xl rounded-md h-[calc(100vh-7rem)] overflow-y-auto p-3 no-scrollbar w-56">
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
                  variant={`${selectedView === "rapps" ? "secondary" : "secondaryContrast"}`}
                  className="rounded-lg py-2 px-4 text-center"
                  onClick={() => handleViewChange("rapps")}
                >
                  AI Apps
                </Button>
                <Button
                  variant={`${selectedView === "products" ? "secondary" : "secondaryContrast"}`}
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
                    <Button variant="secondaryContrast" className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4" /> {sortLabel}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-44">
                    <DropdownMenuLabel>Sort by</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => {
                      setSortingString("");
                      setFilters(prev => prev.map(section =>
                        section.title === "Sort By"
                          ? { ...section, options: section.options.map(opt => ({ ...opt, checked: opt.value === "all" })) }
                          : section
                      ));
                    }}>Most relevant</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => {
                      setSortingString("isFeatured");
                      setFilters(prev => prev.map(section =>
                        section.title === "Sort By"
                          ? { ...section, options: section.options.map(opt => ({ ...opt, checked: opt.value === "isFeatured" })) }
                          : section
                      ));
                    }}>Featured</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => {
                      setSortingString("likes");
                      setFilters(prev => prev.map(section =>
                        section.title === "Sort By"
                          ? { ...section, options: section.options.map(opt => ({ ...opt, checked: opt.value === "likes" })) }
                          : section
                      ));
                    }}>Most liked</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => {
                      setSortingString("purchases");
                      setFilters(prev => prev.map(section =>
                        section.title === "Sort By"
                          ? { ...section, options: section.options.map(opt => ({ ...opt, checked: opt.value === "purchases" })) }
                          : section
                      ));
                    }}>Most popular</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
          </div>

          <div className="flex flex-row gap-2 lg:items-center">

            {/* Search bar */}
            {/* <div className="w-full md:w-[50%] md:-mt-6 py-4">
              <SearchBar
                mainheader={false}
                onSearch={handleSearch}
                query={searchQuery}
              />
            </div> */}

            <div className="hidden md:hidden lg:block">
              <div className="flex gap-2">
                {/* moved AI Apps / Products inline next to All Filters in the toolbar above for lg+; keeping this block minimal */}
              </div>
            </div>

            {/* Mobile AI Apps / Products Toggle Buttons */}
            <div className="block lg:hidden mb-4">
              <div className="flex items-center gap-2">
                <Button
                  variant={`${selectedView === "rapps" ? "secondary" : "secondaryContrast"}`}
                  className="rounded-lg py-2 px-4 text-center text-sm"
                  onClick={() => handleViewChange("rapps")}
                >
                  AI Apps
                </Button>
                <Button
                  variant={`${selectedView === "products" ? "secondary" : "secondaryContrast"}`}
                  className="rounded-lg py-2 px-4 text-center text-sm"
                  onClick={() => handleViewChange("products")}
                >
                  Products
                </Button>
              </div>
            </div>
          </div>
          {displayProducts ? (
            <ProductReelExplore
              query={{}}
              filters={{
                ...productReelFilterCriteria,
              }}
              title=""
              user={user}
              component="marketplace"
            />
          ) : (
            <div className="flex flex-col">
              {/* Grid Layout - Compact cards with better spacing */}
              {/* <div className="mt-6 border-t-2 border-primary mb-5"></div> */}

                {/* Responsive grid layout for RentReel */}

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-4 sm:gap-x-6 sm:gap-y-8 mt-6 w-full max-w-full px-6 sm:px-0">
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