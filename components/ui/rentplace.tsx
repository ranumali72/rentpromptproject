"use client";

import { useCallback, useEffect, useMemo, useState, Suspense } from "react";
import axios from "axios";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { debounce } from "lodash";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { Button } from "./button";
import { BackgroundBeams } from "@/components/ui/background-beams";
import SearchBar from "@/components/ui/searchbar";
import FilterComponent from "@/components/ui/filterComponent";
import DynamicSquareBackground from "@/components/landingWiget";
import ProductReelExplore from "@/components/ProductReelExplore";
import RentReel from "@/components/RentReel";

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
  const pathname = usePathname();
  const [filters, setFilters] = useState<FilterSection[]>(initialFilters.all);
  const [queryParams, setQueryParams] = useState<FilterState>({});
  const [selectedView, setSelectedView] = useState<"rapps" | "products">("rapps");
  const [categoryOptions, setCategoryOptions] = useState<FilterOption[]>([]);
  const [tagOptions, setTagOptions] = useState<FilterOption[]>([]);
  const [modelOptions, setModelOptions] = useState<FilterOption[]>([]);
  const [isFilterOptionsLoaded, setIsFilterOptionsLoaded] = useState(false);

  // Fetch categories, tags, and models
  const fetchFilterOptions = useCallback(async () => {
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
    if (!isFilterOptionsLoaded) return;

    setFilters((prevFilters) =>
      prevFilters.map((section) => {
        const activeValues = queryParams[section.key] || [];
        return section.key === "category"
          ? {
              ...section,
              options: [
                { label: "All", value: "all", checked: activeValues.length === 0 },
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
      <Suspense fallback={<Loader />}>
        <div className="w-full mx-auto">
          <DynamicSquareBackground
            buttonHref="#"
            buttonHref1="/dashboard"
            buttonText=""
            buttonText1="LIST NOW"
            description="The ultimate platform for AI engineers, and creative minds to buy, sell, and monetize AI assets, prompts and applications effortlessly."
            tag="Explore"
            title="Marketplace"
            image={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/marketplace.webp`}
            image1=""
          />
        </div>
        <BackgroundBeams className="flex items-center -z-10 flex-col justify-center px-2 md:px-10 w-full h-full" />
      </Suspense>

      <div className="w-full mx-auto flex min-h-screen px-4">
        <aside
          className="sticky top-16 hidden lg:flex flex-col px-8 w-60 mt-4 max-h-[calc(100vh-4rem)] overflow-y-auto"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none",
            WebkitOverflowScrolling: "touch",
          }}
        >
          <Suspense fallback={<Loader />}>
            <div style={{ direction: "ltr" }}>
              <FilterComponent
                sections={filters}
                onClearFilters={handleClearFilters}
                onOptionChange={handleOptionChange}
                displayProducts={selectedView === "products"}
                onToggleDisplay={() => handleViewChange(selectedView === "rapps" ? "products" : "rapps")}
              />
            </div>
          </Suspense>
        </aside>

        <main className="flex-1">
          <div className="flex flex-row gap-2 lg:items-center lg:justify-end mt-4">
            {/* <div className="w-full md:w-[50%] md:-mt-6 py-4">
              <Suspense fallback={<Loader />}>
                <SearchBar mainheader={false} onSearch={handleSearch} query={queryParams.name?.[0] || ""} />
              </Suspense>
            </div> */}
            <div className="hidden md:hidden lg:block">
              <div className="flex gap-2 mb-2">
                <Button
                  variant={selectedView === "rapps" ? "gradient" : "white"}
                  className={`w-full p-2 text-center rounded-lg ${selectedView === "rapps" ? "bg-white" : "bg-gray-200"}`}
                  onClick={() => handleViewChange("rapps")}
                >
                  AI Apps
                </Button>
                <Button
                  variant={selectedView === "products" ? "gradient" : "white"}
                  className={`w-full p-2 text-center rounded-lg ${selectedView === "products" ? "bg-white" : "bg-gray-200"}`}
                  onClick={() => handleViewChange("products")}
                >
                  Products
                </Button>
              </div>
            </div>
            <div className="block md:block lg:hidden md:w-36 w-36 py-4">
              <Suspense fallback={<Loader />}>
                <FilterComponent
                  sections={filters}
                  onClearFilters={handleClearFilters}
                  onOptionChange={handleOptionChange}
                  displayProducts={selectedView === "products"}
                  onToggleDisplay={() => handleViewChange(selectedView === "rapps" ? "products" : "rapps")}
                />
              </Suspense>
            </div>
          </div>
          <Suspense fallback={<Loader />}>
            {selectedView === "products" ? (
              <ProductReelExplore
                query={memoizedQuery}
                title=""
                user={user}
                component="marketplace"
              />
            ) : (
              <div className="flex flex-col">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6 border-t-2 border-indigo-600 py-4 items-center justify-between">
                  <RentReel
                    query={memoizedQuery}
                    className="h-60 sm:h-48 md:h-48 lg:h-44 xl:h-40 max-w-full transform transition duration-200 hover:scale-105 hover:shadow-xl"
                    user={user}
                    rentReelFilterCriteria={memoizedQuery}
                    paginate={true}
                    itemsPerPage={10}
                  />
                </div>
              </div>
            )}
          </Suspense>
        </main>
      </div>
    </Container>
  );
};

export default RentPlace;