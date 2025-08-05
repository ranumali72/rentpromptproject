"use client";
import { useCallback, useEffect, useMemo, useRef, useState, Suspense } from "react";
import axios from "axios";
import dynamic from "next/dynamic";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Button } from "./button";
import { debounce } from "lodash";


import { BackgroundBeams } from "@/components/ui/background-beams";
import SearchBar from "@/components/ui/searchbar";
import ProductReelExplore from "@/components/ProductReelExplore";
import FilterComponent from "@/components/ui/filterComponent";
import DynamicSquareBackground from "@/components/landingWiget";
import RentReel from "@/components/RentReel";

// // Dynamic imports for components
// const BackgroundBeams = dynamic(() => import("@/components/ui/background-beams").then(mod => mod.BackgroundBeams), {
//   // loading: () => <Loader />,
// });
// const SearchBar = dynamic(() => import("@/components/ui/searchbar"), {
//   // loading: () => <Loader />,
// });
// const ProductReelExplore = dynamic(() => import("@/components/ProductReelExplore"), {
//   // loading: () => <Loader />,
// });
// const RentReel = dynamic(() => import("@/components/RentReel"), {
//   // loading: () => <Loader />,
// });
// const FilterComponent = dynamic(() => import("@/components/ui/filterComponent"), {
//   // loading: () => <Loader />,
// });
// const DynamicSquareBackground = dynamic(() => import("@/components/landingWiget"), {
//   // loading: () => <Loader />,
// });

interface FilterOption {
  label: string;
  value: string;
  checked: boolean;
}

interface FilterSection {
  title: string;
  options: FilterOption[];
}

interface RentPlaceProps {
  user: any;
}

const initialFilters = {
  all: [
    {
      title: "Sort By",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Featured", value: "isFeatured", checked: false },
        { label: "Most Popular", value: "purchases", checked: false },
        { label: "Trending", value: "likes", checked: false },
      ],
    },
    {
      title: "Generation Type",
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
      options: [],
    },
    {
      title: "Model",
      options: [],
    },
    {
      title: "Tags",
      options: [],
    },
  ],
  productsOnly: [
    {
      title: "Sort By",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Featured", value: "isFeatured", checked: false },
        { label: "Most Popular", value: "purchases", checked: false },
        { label: "Trending", value: "likes", checked: false },
      ],
    },
    {
      title: "Product Type",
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
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Free", value: "free", checked: false },
        { label: "Paid", value: "paid", checked: false },
      ],
    },
    {
      title: "Category",
      options: [],
    },
  ],
};

const RentPlace: React.FC<RentPlaceProps> = ({ user }) => {
  const skipURLParamsRef = useRef(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [filters, setFilters] = useState<FilterSection[]>(initialFilters.all);
  const [displayProducts, setDisplayProducts] = useState(false);
  const [sortingString, setSortingString] = useState("");
  const [modelString, setModelString] = useState("");
  const [tagsString, setTagsString] = useState("");
  const [categoryString, setCategoryString] = useState("");
  const [productTypeString, setProductTypeString] = useState("");
  const [rentReelFilterCriteria, setRentReelFilterCriteria] = useState<{ [key: string]: string[] }>({});
  const [productReelFilterCriteria, setProductReelFilterCriteria] = useState<{ [key: string]: string[] }>({});
  const [selectedView, setSelectedView] = useState<"rapps" | "products">("rapps");
  const [modelOptions, setModelOptions] = useState<FilterOption[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<FilterOption[]>([]);
  const [tagOptions, setTagOptions] = useState<FilterOption[]>([]);

  // Memoize API call
  const fetchCategoriesAndTatagsAndModels = useCallback(async () => {
    try {
      const [categoryResponse, tagResponse, modelResponse] = await Promise.all([
        axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/category?limit=0`),
        axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/tags?limit=0`),
        axios.get(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/models/get-model-name`),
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
    } catch (error) {
      console.error("Error fetching categories, tags, or models:", error);
    }
  }, []);

  // Fetch categories, tags, and models only if not already loaded
  useEffect(() => {
    if (!categoryOptions.length || !tagOptions.length || !modelOptions.length) {
      fetchCategoriesAndTatagsAndModels();
    }
  }, [categoryOptions, tagOptions, modelOptions, fetchCategoriesAndTatagsAndModels]);

  // Sync filters with URL parameters
  useEffect(() => {
    const categoryFromURL = searchParams?.get("category") || "";
    const tagFromURL = searchParams?.get("tag") || "";
    const modelFromURL = searchParams?.get("model") || "";
    const productTypeFromURL = searchParams?.get("product_type") || "";
    const valueFromURL = searchParams?.get("value") || "";

    const updatedFilters = filters.map((section) => {
      if (section.title === "Category") {
        return {
          ...section,
          options: [
            { label: "All", value: "all", checked: !categoryFromURL && !valueFromURL },
            ...categoryOptions.map((option) => ({
              ...option,
              checked: categoryFromURL === option.value || valueFromURL === option.value,
            })),
          ],
        };
      }
      if (section.title === "Tags" && !displayProducts) {
        return {
          ...section,
          options: [
            { label: "All", value: "all", checked: !tagFromURL },
            ...tagOptions.map((option) => ({
              ...option,
              checked: tagFromURL === option.value,
            })),
          ],
        };
      }
      if (section.title === "Model" && !displayProducts) {
        return {
          ...section,
          options: [
            { label: "All", value: "all", checked: !modelFromURL },
            ...modelOptions.map((option) => ({
              ...option,
              checked: modelFromURL === option.value,
            })),
          ],
        };
      }
      if (section.title === "Product Type" && displayProducts) {
        return {
          ...section,
          options: section.options.map((option) => ({
            ...option,
            checked: productTypeFromURL ? productTypeFromURL === option.value : option.value === "all",
          })),
        };
      }
      return section;
    });

    setFilters(updatedFilters);

    if (categoryFromURL || valueFromURL) {
      setCategoryString(categoryFromURL || valueFromURL);
      setProductReelFilterCriteria((prev) => ({
        ...prev,
        category: [categoryFromURL || valueFromURL],
      }));
      setRentReelFilterCriteria((prev) => ({
        ...prev,
        category: [categoryFromURL || valueFromURL],
      }));
    }

    if (tagFromURL && !displayProducts) {
      setTagsString(tagFromURL);
      setRentReelFilterCriteria((prev) => ({
        ...prev,
        tags: [tagFromURL],
      }));
    }

    if (modelFromURL && !displayProducts) {
      setModelString(modelFromURL);
      setRentReelFilterCriteria((prev) => ({
        ...prev,
        model: [modelFromURL],
      }));
    }

    if (productTypeFromURL && displayProducts) {
      setProductTypeString(productTypeFromURL);
      setProductReelFilterCriteria((prev) => ({
        ...prev,
        product_type: [productTypeFromURL],
      }));
    }
  }, [searchParams, displayProducts, categoryOptions, tagOptions, modelOptions]);

  // Initialize filters based on URL displayProducts param
  useEffect(() => {
    const displayProductsParam = searchParams?.get("displayProducts");
    setDisplayProducts(displayProductsParam === "true");
    setFilters(displayProductsParam === "true" ? initialFilters.productsOnly : initialFilters.all);
  }, [searchParams]);

  // Update category options in filters
  useEffect(() => {
    setFilters((prevFilters) =>
      prevFilters.map((section) =>
        section.title === "Category"
          ? { ...section, options: [{ label: "All", value: "all", checked: true }, ...categoryOptions] }
          : section
      )
    );
  }, [categoryOptions]);

  // Memoized handleViewChange
  const handleViewChange = useCallback(async (view: "products" | "rapps") => {
    const targetFilters = view === "products" ? initialFilters.productsOnly : initialFilters.all;
    const mergedFilters = targetFilters.map((section) =>
      section.title === "Category"
        ? { ...section, options: [{ label: "All", value: "all", checked: true }, ...categoryOptions] }
        : section
    );

    setFilters(mergedFilters);
    setSearchQuery("");
    setProductReelFilterCriteria({});
    setRentReelFilterCriteria({});
    setDisplayProducts(view === "products");
    setSelectedView(view);

    const url = new URL(window.location.href);
    if (view === "products") {
      url.searchParams.set("displayProducts", "true");
    } else {
      url.searchParams.delete("displayProducts");
    }
    window.history.replaceState({}, "", url.toString());
  }, [categoryOptions]);

  // Memoized handleClearFilters
  const handleClearFilters = useCallback(() => {
    const newSearchParams = new URLSearchParams(searchParams.toString());
    newSearchParams.delete("category");
    newSearchParams.delete("tag");
    newSearchParams.delete("model");
    newSearchParams.delete("productType");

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
    setProductTypeString("");
    setProductReelFilterCriteria({});
    setRentReelFilterCriteria({});
  }, [filters, router, pathname, searchParams]);

  // Memoized handleOptionChange
  const handleOptionChange = useCallback(
    (sectionTitle: string, optionValue: string, checked: boolean) => {
      const updatedFilters = filters.map((section) => {
        if (section.title === sectionTitle) {
          if (
            section.title === "Tags" ||
            section.title === "Category" ||
            section.title === "Model" ||
            section.title === "Product Type" ||
            section.title === "Generation Type" ||
            section.title === "Price"
          ) {
            if (optionValue === "all") {
              return {
                ...section,
                options: section.options.map((option) => ({
                  ...option,
                  checked: option.value === "all" ? !option.checked : false,
                })),
              };
            } else {
              return {
                ...section,
                options: section.options.map((option) => {
                  if (option.value === optionValue) {
                    return { ...option, checked };
                  }
                  if (option.value === "all") {
                    return { ...option, checked: false };
                  }
                  return option;
                }),
              };
            }
          } else {
            return {
              ...section,
              options: section.options.map((option) => ({
                ...option,
                checked: option.value === optionValue,
              })),
            };
          }
        }
        return section;
      });

      setFilters(updatedFilters);

      let newSortingString = "";
      let newModelString = "";
      let newCategoryString = "";
      let newTagsString = "";
      let newProductTypeString = "";
      let newGenerationTypeString = "";
      let newRentReelFilterCriteria: { [key: string]: any } = { ...rentReelFilterCriteria };
      let newProductReelFilterCriteria: { [key: string]: any } = { ...productReelFilterCriteria };

      updatedFilters.forEach((section) => {
        const activeOptions = section.options
          .filter((option) => option.checked)
          .map((option) => option.value);

        if (section.title === "Generation Type") {
          const isAllSelected = activeOptions.includes("all") || activeOptions.length === 0;
          newGenerationTypeString = isAllSelected ? "" : activeOptions.join(",");
          if (!isAllSelected) {
            newRentReelFilterCriteria["generationType"] = activeOptions;
            const url = new URL(window.location.href);
            url.searchParams.set("generationType", activeOptions.join(","));
            window.history.replaceState({}, "", url.toString());
          } else {
            delete newRentReelFilterCriteria["generationType"];
            const url = new URL(window.location.href);
            url.searchParams.delete("generationType");
            window.history.replaceState({}, "", url.toString());
          }
        } else if (section.title === "Sort By") {
          const isAllSelected = activeOptions.includes("all") || activeOptions.length === 0;
          newSortingString = isAllSelected ? "" : activeOptions[0];
          setSortingString(newSortingString);
        } else if (section.title === "Model") {
          const isAllSelected = activeOptions.includes("all") || activeOptions.length === 0;
          newModelString = isAllSelected ? "" : activeOptions.join(",");
          setModelString(newModelString);
          if (!isAllSelected) {
            newRentReelFilterCriteria["model"] = activeOptions;
            const url = new URL(window.location.href);
            url.searchParams.set("model", activeOptions.join(","));
            window.history.replaceState({}, "", url.toString());
          } else {
            delete newRentReelFilterCriteria["model"];
            const url = new URL(window.location.href);
            url.searchParams.delete("model");
            window.history.replaceState({}, "", url.toString());
          }
        } else if (section.title === "Category") {
          const isAllSelected = activeOptions.includes("all") || activeOptions.length === 0;
          newCategoryString = isAllSelected ? "" : activeOptions.join(",");
          setCategoryString(newCategoryString);
          if (!isAllSelected) {
            newProductReelFilterCriteria["category"] = activeOptions;
            newRentReelFilterCriteria["category"] = activeOptions;
            const url = new URL(window.location.href);
            url.searchParams.set("category", activeOptions.join(","));
            window.history.replaceState({}, "", url.toString());
          } else {
            delete newProductReelFilterCriteria["category"];
            delete newRentReelFilterCriteria["category"];
            const url = new URL(window.location.href);
            url.searchParams.delete("category");
            window.history.replaceState({}, "", url.toString());
          }
        } else if (section.title === "Tags" && !displayProducts) {
          const isAllSelected = activeOptions.includes("all") || activeOptions.length === 0;
          newTagsString = isAllSelected ? "" : activeOptions.join(",");
          setTagsString(newTagsString);
          if (!isAllSelected) {
            newRentReelFilterCriteria["tags"] = activeOptions;
            const url = new URL(window.location.href);
            url.searchParams.set("tag", activeOptions.join(","));
            window.history.replaceState({}, "", url.toString());
          } else {
            delete newRentReelFilterCriteria["tags"];
            const url = new URL(window.location.href);
            url.searchParams.delete("tag");
            window.history.replaceState({}, "", url.toString());
          }
        } else if (section.title === "Product Type" && displayProducts) {
          const isAllSelected = activeOptions.includes("all") || activeOptions.length === 0;
          newProductTypeString = isAllSelected ? "" : activeOptions.join(",");
          setProductTypeString(newProductTypeString);
          if (!isAllSelected) {
            newProductReelFilterCriteria["product_type"] = activeOptions;
            const url = new URL(window.location.href);
            url.searchParams.set("product_type", activeOptions.join(","));
            window.history.replaceState({}, "", url.toString());
          } else {
            delete newProductReelFilterCriteria["product_type"];
            const url = new URL(window.location.href);
            url.searchParams.delete("product_type");
            window.history.replaceState({}, "", url.toString());
          }
        } else if (section.title === "Price") {
          const isFreeSelected = activeOptions.includes("free");
          const isPaidSelected = activeOptions.includes("paid");
          if (activeOptions.includes("all") || activeOptions.length === 0) {
            delete newProductReelFilterCriteria["price"];
          } else {
            if (isFreeSelected && isPaidSelected) {
              delete newProductReelFilterCriteria["price"];
            } else if (isFreeSelected) {
              newProductReelFilterCriteria["price"] = ["0"];
            } else if (isPaidSelected) {
              newProductReelFilterCriteria["price"] = ["gt_0"];
            }
          }
        }
      });

      setRentReelFilterCriteria(newRentReelFilterCriteria);
      setProductReelFilterCriteria(newProductReelFilterCriteria);
    },
    [filters, rentReelFilterCriteria, productReelFilterCriteria, displayProducts]
  );

  // Debounced search handler
  const handleSearch = useCallback(
    debounce((query: string) => {
      setSearchQuery(query);
      if (query) {
        const newRentReelFilters = {
          ...rentReelFilterCriteria,
          name: [query.toLowerCase()],
        };
        const newProductReelFilters = {
          ...productReelFilterCriteria,
          name: [query.toLowerCase()],
        };
        setRentReelFilterCriteria(newRentReelFilters);
        setProductReelFilterCriteria(newProductReelFilters);
      } else {
        const { name: _, ...restRentFilters } = rentReelFilterCriteria;
        const { name: __, ...restProductFilters } = productReelFilterCriteria;
        setRentReelFilterCriteria(restRentFilters);
        setProductReelFilterCriteria(restProductFilters);
      }
    }, 300),
    [rentReelFilterCriteria, productReelFilterCriteria]
  );

  // Memoized handleToggleDisplay
  const handleToggleDisplay = useCallback(() => {
    setDisplayProducts((prev) => {
      const newDisplayProducts = !prev;
      const url = new URL(window.location.href);
      if (newDisplayProducts) {
        url.searchParams.set("displayProducts", "true");
        setFilters(initialFilters.productsOnly);
      } else {
        url.searchParams.delete("displayProducts");
        setFilters(initialFilters.all);
      }
      window.history.replaceState({}, "", url.toString());
      return newDisplayProducts;
    });
  }, []);

  return (
    <Container>
      <Loader/>
      <Suspense fallback={<Loader />}>
        <div className="w-full mx-auto">
          <DynamicSquareBackground
            buttonHref="#"
            buttonHref1="/dashboard"
            buttonText=""
            buttonText1="LIST NOW"
            description="The ultimate platform for AI engineers, and creative minds to buy, sell, and monetize AI assests, prompts and applications effortlessly."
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
                displayProducts={displayProducts}
                onToggleDisplay={handleToggleDisplay}
              />
            </div>
          </Suspense>
        </aside>

        <main className="flex-1">
          <div className="flex flex-row gap-2 lg:items-center lg:justify-end mt-4">
            {/* <div className="w-full md:w-[50%] md:-mt-6 py-4">
              <Suspense fallback={<Loader />}>
                <SearchBar
                  mainheader={false}
                  onSearch={handleSearch}
                  query={searchQuery}
                />
              </Suspense>
            </div> */}
            <div className="hidden md:hidden lg:block">
              <div className="flex gap-2 mb-2 ">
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
                  displayProducts={displayProducts}
                  onToggleDisplay={handleToggleDisplay}
                />
              </Suspense>
            </div>
          </div>
          <Suspense fallback={<Loader />}>
            {displayProducts ? (
              <ProductReelExplore
                query={{ limit: 50 }}
                filters={{ ...productReelFilterCriteria }}
                title=""
                user={user}
                component="marketplace"
              />
            ) : (
              <div className="flex flex-col">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6 border-t-2 border-indigo-600 py-4 items-center justify-between">
                  <RentReel
                    href=""
                    query={{
                      filters: {
                        ...rentReelFilterCriteria,
                        generationType: rentReelFilterCriteria.generationType?.length > 0 ? rentReelFilterCriteria.generationType : undefined,
                      },
                    }}
                    sort={sortingString}
                    model={modelString}
                    category={categoryString}
                    tags={tagsString}
                    className="h-60 sm:h-48 md:h-48 lg:h-44 xl:h-40 max-w-full transform transition duration-200 hover:scale-105 hover:shadow-xl"
                    user={user}
                    rentReelFilterCriteria={rentReelFilterCriteria}
                    paginate={true}
                    itemsPerPage={50}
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