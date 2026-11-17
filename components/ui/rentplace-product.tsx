"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import Container from "@/components/ui/container";
import { BackgroundBeams } from "@/components/ui/background-beams";
import SearchBar from "@/components/ui/searchbar";
import RentReel from "@/components/RentReel";
import FilterComponent, { type FilterSection } from "@/components/ui/filterComponent";
import Loader from "@/components/Loader";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "./button";
import DynamicSquareBackground from "../landingWiget";
import ProductReelExplore from "../ProductReelExplore";

const initialFilters: Record<"all" | "productsOnly", FilterSection[]> = {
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
      key: "productType",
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
        { label: "Free", value: "free", checked: false },
        { label: "Paid", value: "paid", checked: false },
      ],
    },
    {
      title: "Category",
      key: "category",
      options: [],
    },
  ],
};

interface FilterState {
  [key: string]: string[];
}

interface RentPlaceProductProps {
  user: any;
}

const RentPlaceProduct: React.FC<RentPlaceProductProps> = ({ user }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [filters, setFilters] = useState<FilterSection[]>(initialFilters.all);
  const [queryParams, setQueryParams] = useState<FilterState>({});
  const [selectedView, setSelectedView] = useState<"rapps" | "products">("products");
  const [categoryOptions, setCategoryOptions] = useState<{ label: string; value: string; checked: boolean }[]>([]);
  const [tagOptions, setTagOptions] = useState<{ label: string; value: string; checked: boolean }[]>([]);
  const [modelOptions, setModelOptions] = useState<{ label: string; value: string; checked: boolean }[]>([]);
  const [isFilterOptionsLoaded, setIsFilterOptionsLoaded] = useState(false);

  const [rentReelFilterCriteria, setRentReelFilterCriteria] = useState<FilterState>({});
  const [productReelFilterCriteria, setProductReelFilterCriteria] = useState<FilterState>({});
  const [sortingString, setSortingString] = useState("");
  const [modelString, setModelString] = useState("");
  const [tagsString, setTagsString] = useState("");
  const [categoryString, setCategoryString] = useState("");
  const [productTypeString, setProductTypeString] = useState("");
  const [displayProducts, setDisplayProducts] = useState(false);

  const fetchFilterOptions = useCallback(async () => {
    try {
      const [categoryResponse, tagResponse, modelResponse] = await Promise.all([
        axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/category/category-data`),
        axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/tags/tag-data`),
        axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/get-model-name`),
      ]);

      const categories = categoryResponse.data.result.docs.map((category: any) => ({
        label: category.label,
        value: category.value,
        checked: false,
      }));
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

  useEffect(() => {
    if (!isFilterOptionsLoaded) return;

    const params: FilterState = {};
    searchParams.forEach((value, key) => {
      params[key] = value.split(",").filter((v) => v && v !== "all");
    });

    const displayProductsParam = params.displayProducts?.[0] === "true";
    setSelectedView(displayProductsParam ? "products" : "rapps");

    const targetFilters = displayProductsParam ? initialFilters.productsOnly : initialFilters.all;
    const updatedFilters = targetFilters.map((section) => {
      const activeValues = params[section.key] || [];
      if (section.key === "category") {
        return {
          ...section,
          options: [
            { label: "All", value: "all", checked: activeValues.length === 0 },
            ...categoryOptions.map((opt) => ({
              ...opt,
              checked: activeValues.includes(opt.value),
            })),
          ],
        };
      }
      if (section.key === "tags") {
        return {
          ...section,
          options: [
            { label: "All", value: "all", checked: activeValues.length === 0 },
            ...tagOptions.map((opt) => ({
              ...opt,
              checked: activeValues.includes(opt.value),
            })),
          ],
        };
      }
      if (section.key === "model") {
        return {
          ...section,
          options: [
            { label: "All", value: "all", checked: activeValues.length === 0 },
            ...modelOptions.map((opt) => ({
              ...opt,
              checked: activeValues.includes(opt.value),
            })),
          ],
        };
      }
      return {
        ...section,
        options: section.options.map((opt) => ({
          ...opt,
          checked:
            activeValues.includes(opt.value) || (opt.value === "all" && activeValues.length === 0),
        })),
      };
    });

    setFilters(updatedFilters);
    setQueryParams(params);
  }, [searchParams, categoryOptions, tagOptions, modelOptions, isFilterOptionsLoaded]);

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

  useEffect(() => {
    if (!isFilterOptionsLoaded) return;

    setFilters((prevFilters) =>
      prevFilters.map((section) => {
        const activeValues = queryParams[section.key] || [];
        if (section.key === "category") {
          return {
            ...section,
            options: [
              { label: "All", value: "all", checked: activeValues.length === 0 },
              ...categoryOptions.map((opt) => ({
                ...opt,
                checked: activeValues.includes(opt.value),
              })),
            ],
          };
        }
        if (section.key === "tags" && selectedView === "rapps") {
          return {
            ...section,
            options: [
              { label: "All", value: "all", checked: activeValues.length === 0 },
              ...tagOptions.map((opt) => ({
                ...opt,
                checked: activeValues.includes(opt.value),
              })),
            ],
          };
        }
        if (section.key === "model" && selectedView === "rapps") {
          return {
            ...section,
            options: [
              { label: "All", value: "all", checked: activeValues.length === 0 },
              ...modelOptions.map((opt) => ({
                ...opt,
                checked: activeValues.includes(opt.value),
              })),
            ],
          };
        }
        if (section.key === "tags" && selectedView === "products") {
          return {
            ...section,
            options: [{ label: "All", value: "all", checked: true }],
          };
        }
        if (section.key === "model" && selectedView === "products") {
          return {
            ...section,
            options: [{ label: "All", value: "all", checked: true }],
          };
        }
        return section;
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
            if (optionValue === "free" && currentValues.includes("paid")) {
              currentValues = currentValues.filter((v) => v !== "paid");
            } else if (optionValue === "paid" && currentValues.includes("free")) {
              currentValues = currentValues.filter((v) => v !== "free");
            }
            currentValues = [...currentValues, optionValue];
          } else {
            currentValues = currentValues.filter((v) => v !== optionValue);
          }
        } else {
          if (isChecked) {
            if (!currentValues.includes(optionValue)) {
              currentValues = [...currentValues, optionValue];
            }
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
          checked: opt.value === "all",
        })),
      }))
    );
  }, [queryParams]);

  const handleViewChange = useCallback(
    (view: "rapps" | "products") => {
      setSelectedView(view);
      setQueryParams((prev) => {
        const next = { ...prev };
        if (view === "products") {
          next.displayProducts = ["true"];
          setFilters(initialFilters.productsOnly);
        } else {
          delete next.displayProducts;
          setFilters(initialFilters.all);
        }
        return next;
      });
    },
    []
  );

  const handleToggleDisplay = useCallback(() => {
    setSelectedView((prev) => {
      const nextView = prev === "products" ? "rapps" : "products";
      setQueryParams((prevParams) => {
        const next = { ...prevParams };
        if (nextView === "products") {
          next.displayProducts = ["true"];
        } else {
          delete next.displayProducts;
        }
        return next;
      });
      setFilters(nextView === "products" ? initialFilters.productsOnly : initialFilters.all);
      return nextView;
    });
  }, []);

  const handleSearch = useCallback(
    (query: string) => {
      setQueryParams((prev) => {
        const next = { ...prev };
        if (query) {
          next.name = [query.toLowerCase()];
        } else {
          delete next.name;
        }
        return next;
      });
    },
    []
  );

  const memoizedQuery = useMemo(() => ({ ...queryParams }), [queryParams]);

  useEffect(() => {
    const {
      sort,
      model,
      tags,
      category,
      productType,
      price,
      name,
      displayProducts: displayProductsParam,
    } = queryParams;

    const nextRentFilters: FilterState = {};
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
    if (productType?.length) {
      nextProductFilters.productType = productType;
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

    const productTypeValue = productType?.[0] ?? "";
    if (productTypeValue !== productTypeString) {
      setProductTypeString(productTypeValue);
    }

    const shouldDisplayProducts = displayProductsParam?.[0] === "true";
    if (shouldDisplayProducts !== displayProducts) {
      setDisplayProducts(shouldDisplayProducts);
    }
  }, [queryParams, sortingString, modelString, tagsString, categoryString, productTypeString, displayProducts]);
  return (
    <Container>
      <div className="w-full mx-auto">
        <DynamicSquareBackground
          buttonHref="#"
          buttonHref1="/dashboard"
          buttonText=""
          buttonText1="LIST NOW"
          description="The ultimate platform for AI engineers, and creative minds to buy, sell, and monetize AI prompts and applications effortlessly."
          tag="Explore"
          title="Marketplace"
          image={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/marketplace.webp`}
          image1=""
        />
      </div>
      {!isFilterOptionsLoaded && <Loader />}
      <BackgroundBeams className="flex items-center -z-10 flex-col justify-center px-2 md:px-10 w-full h-full"></BackgroundBeams>

      <div className="w-full mx-auto flex min-h-screen px-4">
        <aside className="sticky top-[calc(4rem+var(--rp-announcement-h,0px))] hidden lg:flex flex-col px-8 w-60 overflow-y-auto mt-4">
          {!isFilterOptionsLoaded ? (
            <Loader />
          ) : (
            <FilterComponent
              sections={filters}
              onClearFilters={handleClearFilters}
              onOptionChange={handleOptionChange}
              displayProducts={displayProducts}
              onToggleDisplay={handleToggleDisplay}
            />
          )}
        </aside>

        <main className="flex-1">
          <div className="flex flex-row gap-2 lg:items-center">
            <div className="w-full md:w-[50%] md:-mt-6 py-4">
              <SearchBar mainheader={false} onSearch={handleSearch} />
            </div>
            <div className="hidden md:hidden lg:block">
              <div className="flex gap-2">
                {/* <Button
                  variant={`${selectedView === "rapps" ? "gradient" : "white"}`}
                  className={`w-full p-2 text-center rounded-lg ${
                    selectedView === "rapps"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200"
                  }`}
                  onClick={() => setSelectedView("rapps")}
                >
                  AI Apps
                </Button>
                <Button
                  variant={`${
                    selectedView === "products" ? "gradient" : "white"
                  }`}
                  className={`w-full p-2 text-center rounded-lg ${
                    selectedView === "products"
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200"
                  }`}
                  onClick={() => setSelectedView("products")}
                >
                  Products
                </Button> */}
              </div>
            </div>

            <div className="block md:block lg:hidden md:w-36 w-36 py-4">
              {!isFilterOptionsLoaded ? (
                <Loader />
              ) : (
                <FilterComponent
                  sections={filters}
                  onClearFilters={handleClearFilters}
                  onOptionChange={handleOptionChange}
                  displayProducts={displayProducts}
                  onToggleDisplay={handleToggleDisplay}
                />
              )}
            </div>
          </div>
          {displayProducts ? (
            <ProductReelExplore
              query={{ limit: 0 }}
              filters={productReelFilterCriteria}
              title=""
              user={user}
              component="rentplacePro"
            />
          ) : (
            <div className="flex flex-col">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6 border-t-2 border-indigo-600 py-4 items-center justify-between">
                <RentReel
                  href=""
                  query={{ limit: 0 }}
                  sort={sortingString}
                  model={modelString}
                  category={categoryString}
                  tags={tagsString}
                  className="h-60 sm:h-48 md:h-48 lg:h-44 xl:h-40 max-w-full transform transition duration-200 hover:scale-105 hover:shadow-xl"
                  user={user}
                  rentReelFilterCriteria={rentReelFilterCriteria}
                />
              </div>
            </div>
          )}
        </main>
      </div>
    </Container>
  );
};

export default RentPlaceProduct;