"use client";
import { useEffect, useState } from "react";
import Container from "@/components/ui/container";
import { BackgroundBeams } from "@/components/ui/background-beams";
import SearchBar from "@/components/ui/searchbar";
import ProductReel from "@/components/ProductReel";
import RentReel from "@/components/RentReel";
import FilterComponent from "@/components/ui/filterComponent";
import Loader from "@/components/Loader";

const initialFilters = {
  all: [
    {
      title: "Model Type",
      options: [
        { label: "All", value: "all", checked: true },
        { label: "Featured", value: "isFeatured", checked: false },
        { label: "Image", value: "image", checked: false },
        { label: "Music", value: "music", checked: false },
        { label: "Text", value: "text", checked: false },
        { label: "Three D", value: "3d", checked: false },
        { label: "Video", value: "video", checked: false },
      ],
    },
    
  ],
  productsOnly: [
    {
      title: "products",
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

interface RentPlaceProps {
    user: any;
}

const RentPlace: React.FC<RentPlaceProps> = ({ user }) => {
  const [filters, setFilters] = useState(initialFilters.productsOnly);
  const [displayProducts, setDisplayProducts] = useState(false); // Default to Rapps
  const [rentReelFilterCriteria, setRentReelFilterCriteria] = useState<{
    [key: string]: string[];
  }>({});
  const [productReelFilterCriteria, setProductReelFilterCriteria] = useState<{
    [key: string]: string[];
  }>({});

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

  const handleClearFilters = () => {
    setFilters(displayProducts ? initialFilters.productsOnly : initialFilters.all);
    setRentReelFilterCriteria({});
    setProductReelFilterCriteria({});
  };
//   useEffect(() => {
//     if (callCount >= 3) return; // Prevent further API calls after 3 attempts

//     const fetchUserData = async () => {
//       try {
//         const response = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}/api/users/me`);
//         const data = await response.json();

//         if (!data) throw new Error("Invalid User Data");

//         setUser(data.user);
//         setCallCount(prevCount => prevCount + 1); // Increment call count on successful call
//       } catch (error) {
//         console.error(error);
//         setCallCount(prevCount => prevCount + 1); // Increment call count on error
//       }
//     };

//     fetchUserData();
//   }, [callCount]);

  const handleOptionChange = (sectionTitle: string, optionValue: string, checked: boolean) => {
    const updatedFilters = filters.map((section) => {
      if (section.title === sectionTitle) {
        return {
          ...section,
          options: section.options.map((option) => {
            if (option.value === optionValue) {
              return { ...option, checked };
            }
            if (sectionTitle === "products" && option.value === "all") {
              return { ...option, checked: false };
            }
            if (sectionTitle === "Model Type" && option.value === "all") {
              return { ...option, checked: false };
            }
            return option;
          }),
        };
      }
      return section;
    });

    setFilters(updatedFilters);

    let newRentReelFilterCriteria: { [key: string]: string[] } = {};
    let newProductReelFilterCriteria: { [key: string]: any } = {};

    const isAllSelected = updatedFilters.some((section) =>
      section.options.some((option) => option.value === "all" && option.checked)
    );

    if (isAllSelected) {
      // Reset filters to show all items
      setRentReelFilterCriteria({});
      setProductReelFilterCriteria({});
    } else {
      updatedFilters.forEach((section) => {
        updatedFilters.forEach((section) => {
          if (section.title === "Model Type") {
            const activeOptions = section.options
              .filter((option) => option.checked)
              .map((option) => option.value);
        
            newRentReelFilterCriteria = {}; //reset needed
        
            if (activeOptions.length > 0) {
              // Check if isFeatured is selected
              if (activeOptions.includes("isFeatured")) {
                newRentReelFilterCriteria["isFeatured"] = ["true"];
              }
        
              // Add model type filters if isFeatured is not selected
              const modelTypes = activeOptions.filter((option) => option !== "isFeatured");
        
              if (modelTypes.length > 0) {
                newRentReelFilterCriteria["modeltype"] = modelTypes;
              }
            }
          }
        });
        

        if (section.title === "products") {
          const activeOptions = section.options
            .filter((option) => option.checked)
            .map((option) => option.value);

          if (activeOptions.length > 0) {
            newProductReelFilterCriteria = {};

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
              (option) => option !== "free" && option !== "paid" && option !== "isFeatured"
            );
          
            // Add categories to filter criteria if any are selected
            if (categories.length > 0) {
              newProductReelFilterCriteria["category"] = categories;
            }
          }
        }
      });
    }
    setRentReelFilterCriteria(newRentReelFilterCriteria);
    setProductReelFilterCriteria(newProductReelFilterCriteria);
  };

  const handleSearch = (query: string) => {
    setRentReelFilterCriteria({ ...rentReelFilterCriteria, name: [query.toLowerCase()] });
    setProductReelFilterCriteria({ ...productReelFilterCriteria, name: [query.toLowerCase()] });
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
      <Loader />
        <div className="w-11/12 mx-auto md:mt-10 py-4 md:py-20 md:pt-28 rounded-md overflow-hidden flex flex-col items-center justify-center">
          <BackgroundBeams className="flex items-center -z-10 flex-col justify-center px-2 md:px-10 w-full h-full"></BackgroundBeams>
          <h2 className="text-white text-3xl md:text-6xl lg:w-[80%] font-bold text-center pt-7 md:pt-0">
            Explore AI-Generated Digital Assets, Prompts, and Applications (Rapps) Marketplace
          </h2>
          <p className="text-white md:text-lg lg:max-w-[80%] mt-6 text-center">
            Search, buy, and utilize AI-generated digital assets, creative prompts, and innovative applications (Rapps) in our marketplace. Discover top-tier AI resources to enhance your projects effortlessly. Unlock the full potential of AI-driven solutions today!
          </p>
        </div>

        <div className="w-11/12 mx-auto flex min-h-screen">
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
            <div className="flex flex-row gap-2">
            <div className="w-full md:w-[50%] md:-mt-6 py-4">
              <SearchBar mainheader={false} onSearch={handleSearch} />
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
              <ProductReel query={{limit:0}} filters={productReelFilterCriteria}  title="" user={user}/>

          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 border-t-2 border-indigo-600 py-6 items-center justify-between">
              <RentReel
                href=""
                query={{limit:0}}
                filters={rentReelFilterCriteria} 
                className="h-60 md:h-52 lg:h-56 max-w-full"
                user={user}
                   
                />
              </div>
            )}
          </main>
        </div>
    </Container>
  );
};

export default RentPlace;
