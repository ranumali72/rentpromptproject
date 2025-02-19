"use client";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import Container from "@/components/ui/container";
import { BackgroundBeams } from "@/components/ui/background-beams";
import SearchBar from "@/components/ui/searchbar";
import ProductReel from "@/components/ProductReel";
import RentReel from "@/components/RentReel";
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

const initialFilters = {
  all: [
    {
      title: "Sort By",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Featured", value: "isFeatured", checked: false },
        { label: "Most Popular", value: "purchases", checked: false },
        // { label: "Newest", value: "newest", checked: false },
        { label: "Trending", value: "likes", checked: false },
      ],
    },
    {
      title: "Model",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "FLUX", value: "flux", checked: false },
        { label: "GPT 4o Mini", value: "gpt-4o mini", checked: false },
        { label: "LLAMA3", value: "llama3", checked: false },
        { label: "llava v1.5", value: "llavav1.5", checked: false },
        { label: "PuLID-Image Editing", value: "pulid", checked: false },
        { label: "SDXL", value: "sdxl", checked: false },
      ],
    },
    {
      title: "Category",
      options: [],
    },
    {
      title: "Tags",
      options: [],
    },
  ],
  productsOnly: [
    {
      title: "Products",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Featured", value: "isFeatured", checked: false },
        { label: "GPT", value: "gpt", checked: false },
        { label: "Image", value: "image", checked: false },
        { label: "Free", value: "free", checked: false },
        { label: "Paid", value: "paid", checked: false },
      ],
    },
  ],
};

const modelFilters = [
  { value: "text-to-text", label: "Text-to-Text" },
  { value: "text-to-image", label: "Text-to-Image" },
  { value: "image-to-text", label: "Image-to-Text" },
  { value: "image-to-image", label: "Image-to-Image" },
];

interface RentPlaceProps {
  user: any;
}

const RentPlace: React.FC<RentPlaceProps> = ({ user }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState(initialFilters.all);
  const [finalFilters, setFinalFilters] = useState(initialFilters.all);
  const [displayProducts, setDisplayProducts] = useState(false);
  const [sortingString, setSortingString] = useState("");
  const [modelString, setModelString] = useState("");
  const [tagsString, setTagsString] = useState("");
  const [categoryString, setCategoryString] = useState("");
  const [rentReelFilterCriteria, setRentReelFilterCriteria] = useState<{
    [key: string]: string[];
  }>({});
  const [productReelFilterCriteria, setProductReelFilterCriteria] = useState<{
    [key: string]: string[];
  }>({});
  const [selectedView, setSelectedView] = useState("rapps");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categoryResponse = await axios.get(`/api/category?limit=100`);
        const categoryOptions = categoryResponse.data.docs.map((category) => ({
          label: category.label,
          value: category.value,
          checked: false,
        }));

        const tagResponse = await axios.get(`/api/tags?limit=100`);
        const tagOptions = tagResponse.data.docs.map((tag) => ({
          label: tag.label,
          value: tag.value,
          checked: false,
        }));

        // Extract searchParams for Category and Tags
        const valueFromURL = searchParams?.get("value") || "";
        const labelFromURL = searchParams?.get("label") || "";

        // Update filters dynamically
        const filterResponse = filters.map((section) => {
          if (section.title === "Category") {
            return {
              ...section,
              options: [
                {
                  label: "All",
                  value: "all",
                  checked: !valueFromURL && !labelFromURL,
                },
                ...categoryOptions.map((option) => ({
                  ...option,
                  checked:
                    (valueFromURL && option.value === valueFromURL) ||
                    (labelFromURL && option.label === labelFromURL),
                })),
              ],
            };
          }
          if (section.title === "Tags") {
            return {
              ...section,
              options: [
                { label: "All", value: "all", checked: true },
                ...tagOptions,
              ],
            };
          }
          return section;
        });

        setFinalFilters(filterResponse);
        setFilters(filterResponse);

        // Set category string if searchParams are present
        if (valueFromURL || labelFromURL) {
          setCategoryString(valueFromURL || labelFromURL);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };

    fetchCategories();
  }, [searchParams]); // Ensure useEffect triggers on searchParams change

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const displayProductsParam = params.get("displayProducts");
      if (displayProductsParam === "true") {
        setDisplayProducts(true);
        setFilters(initialFilters.productsOnly);
      } else {
        setDisplayProducts(false);
        setFilters(initialFilters.all);
      }
    }
  }, []);

  useEffect(() => {
    if (selectedView === "products") {
      setDisplayProducts(true);
      setFilters(initialFilters.productsOnly);
    } else if (selectedView === "rapps") {
      setDisplayProducts(false);
      setFilters(initialFilters.all);
    }
  }, [selectedView]);

  const handleClearFilters = () => {
    setFilters(displayProducts ? initialFilters.productsOnly : finalFilters);
    setSortingString("");
    setModelString("");
    setCategoryString("");
    setTagsString("");
    setProductReelFilterCriteria({});
  };

  const handleOptionChange = (
    sectionTitle: string,
    optionValue: string,
    checked: boolean
  ) => {
    const updatedFilters = filters.map((section) => {
      if (section.title === sectionTitle) {
        return {
          ...section,
          options: section.options.map((option) => ({
            ...option,
            checked: option.value === optionValue,
          })),
        };
      }
      return section;
    });

    setFilters(updatedFilters);

    let newProductReelFilterCriteria: { [key: string]: any } = {};

    updatedFilters.forEach((section) => {
      if (section.title === "Sort By" && sectionTitle === "Sort By") {
        const activeOptions = section.options
          .filter((option) => option.checked)
          .map((option) => option.value);

        if (activeOptions.length > 0) {
          activeOptions.includes("all")
            ? setSortingString("")
            : setSortingString(activeOptions.toString());
        }
      } else if (section.title === "Model" && sectionTitle === "Model") {
        const activeOptions = section.options
          .filter((option) => option.checked)
          .map((option) => option.label);

        if (activeOptions.length > 0) {
          activeOptions.includes("All")
            ? setModelString("")
            : setModelString(activeOptions.toString());
        }
      } else if (section.title === "Category" && sectionTitle === "Category") {
        const activeOptions = section.options
          .filter((option) => option.checked)
          .map((option) => option.value);

        if (activeOptions.length > 0) {
          activeOptions.includes("all")
            ? setCategoryString("")
            : setCategoryString(activeOptions.toString());
        }
      } else if (section.title === "Tags" && sectionTitle === "Tags") {
        const activeOptions = section.options
          .filter((option) => option.checked)
          .map((option) => option.value);

        if (activeOptions.length > 0) {
          activeOptions.includes("all")
            ? setTagsString("")
            : setTagsString(activeOptions.toString());
        }
      } else if (section.title === "Products" && sectionTitle === "Products") {
        const activeOptions = section.options
          .filter((option) => option.checked)
          .map((option) => option.value);

        if (activeOptions.length > 0) {
          newProductReelFilterCriteria = {};

          if (activeOptions.includes("all")) {
            setProductReelFilterCriteria({});
          }

          // Check if isFeatured is selected
          if (activeOptions.includes("isFeatured")) {
            newProductReelFilterCriteria["isFeatured"] = true;
          }

          // Handle Free and Paid filters
          const isFreeSelected = activeOptions.includes("free");
          const isPaidSelected = activeOptions.includes("paid");

          // Set price filter based on selected options
          if (isFreeSelected && isPaidSelected) {
            newProductReelFilterCriteria["price"] = {
              or: [
                { equals: 0 }, // For free products
                { greater_than: 0 }, // For paid products
              ],
            };
          } else if (isFreeSelected) {
            newProductReelFilterCriteria["price"] = 0; // Only free products
          } else if (isPaidSelected) {
            newProductReelFilterCriteria["price"] = "gt_0"; // Only paid products
          }

          // Handle category filters only if isFeatured is not selected
          const categories = activeOptions.filter(
            (option) =>
              option !== "free" && option !== "paid" && option !== "isFeatured"
          );

          // Add categories to filter criteria if any are selected
          if (categories.length > 0) {
            newProductReelFilterCriteria["category"] = categories;
          }
        }
      }
    });

    setProductReelFilterCriteria(newProductReelFilterCriteria);
  };

  const handleSearch = (query: string) => {
    setRentReelFilterCriteria({
      ...rentReelFilterCriteria,
      name: [query.toLowerCase()],
    });
    setProductReelFilterCriteria({
      ...productReelFilterCriteria,
      name: [query.toLowerCase()],
    });
  };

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
      return newDisplayProducts;
    });
  };

  return (
    <Container>
      <div className="w-full mx-auto">
        <DynamicSquareBackground
          buttonHref="#"
          buttonHref1="/dashboard"
          buttonText=""
          buttonText1="LIST NOW"
          description="The ultimate platform for AI enthusiasts, prompt engineers, and creative minds to buy, sell, and monetize AI prompts and applications effortlessly."
          tag="Explore"
          title="Marketplace"
          image="https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/marketplace.png"
          image1=""
        />
      </div>
      <Loader />
      {/* <BackgroundBeams className="flex items-center -z-10 flex-col justify-center px-2 md:px-10 w-full h-full"></BackgroundBeams> */}
      {/* <div className="w-11/12 mx-auto py-4 md:py-10 rounded-md overflow-hidden flex flex-col items-center justify-center">
          <BackgroundBeams className="flex items-center -z-10 flex-col justify-center px-2 md:px-10 w-full h-full"></BackgroundBeams>
          <h1 className="text-white text-3xl md:text-6xl lg:w-[80%] font-bold text-center pt-7 md:pt-0">
            Explore AI-Generated Digital Assets, Prompts, and Applications (Rapps) Marketplace
          </h1>
          <p className="text-white md:text-lg lg:max-w-[80%] mt-6 text-center">
            Search, buy, and utilize AI-generated digital assets, creative prompts, and innovative applications (Rapps) in our marketplace. Discover top-tier AI resources to enhance your projects effortlessly. Unlock the full potential of AI-driven solutions today!
          </p>
        </div> */}

      <div className="w-full mx-auto flex min-h-screen px-4">
        <aside className="sticky top-16 hidden lg:flex flex-col px-8 w-60 overflow-y-auto mt-4">
          <FilterComponent
            sections={filters}
            onClearFilters={handleClearFilters}
            onOptionChange={handleOptionChange}
            displayProducts={displayProducts}
            onToggleDisplay={handleToggleDisplay}
          />
        </aside>

        <main className="flex-1">
          <div className="flex flex-row gap-2 lg:items-center">
            <div className="w-full md:w-[50%] md:-mt-6 py-4">
              <SearchBar mainheader={false} onSearch={handleSearch} />
            </div>
            <div className="hidden md:hidden lg:block">
              <div className="flex gap-2">
                <Button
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
                </Button>
              </div>
            </div>

            <div className="block md:block lg:hidden md:w-36 w-36 py-4">
              <FilterComponent
                sections={filters}
                onClearFilters={handleClearFilters}
                onOptionChange={handleOptionChange}
                displayProducts={displayProducts}
                onToggleDisplay={handleToggleDisplay}
              />
            </div>
          </div>
          {displayProducts ? (
            <ProductReel
              query={{ limit: 0 }}
              filters={productReelFilterCriteria}
              title=""
              user={user}
            />
          ) : (
            <div className="flex flex-col">
              {/* <div className="grid grid-cols-4 gap-2 mb-4">
                {modelFilters.map((item, index) => {
                  return (
                    <button
                      key={index}
                      className="px-2 py-0.5 rounded-lg bg-indigo-300 text-indigo-800"
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div> */}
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
