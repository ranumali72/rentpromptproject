"use client";

import { useEffect, useState } from "react";
import Container from "@/components/ui/container";
import { BackgroundBeams } from "@/components/ui/background-beams";
import SearchBar from "@/components/ui/searchbar";
import ProductReel from "@/components/ProductReel";
import RentReel from "@/components/RentReel";
import FilterComponent from "@/components/ui/filterComponent";
import Loader from "@/components/Loader";

const initialFilters = [
  {
    title: "Model Type",
    options: [
      { label: "All", value: "all", checked: true },
      { label: "Text", value: "text", checked: false },
      { label: "Music", value: "music", checked: false },
      { label: "Video", value: "video", checked: false },
      { label: "Image", value: "image", checked: false },
      { label: "Three D", value: "3d", checked: false },
    ],
  },
  // {
  //   title: "Price",
  //   options: [
  //     { label: "Free", value: "free", checked: false },
  //     { label: "Paid", value: "paid", checked: false },
  //   ],
  // },
];
interface RentPlaceProps {
    user: any;
  }

const RentPlace: React.FC<RentPlaceProps> = ({user}) => {
  const [filters, setFilters] = useState(initialFilters);
  const [displayProducts, setDisplayProducts] = useState(false); // Default to Rapps
  const [filterCriteria, setFilterCriteria] = useState<{ [key: string]: string[] }>({});
//   const [user, setUser] = useState();
  const [callCount, setCallCount] = useState(0);
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const displayProductsParam = params.get('displayProducts');
      if (displayProductsParam === 'true') {
        setDisplayProducts(true);
      }
    }
  }, []);

  const handleClearFilters = () => {
    setFilters(initialFilters);
    setFilterCriteria({});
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

    const newFilterCriteria: { [key: string]: string[] } = {};

    updatedFilters.forEach((section) => {
      const activeOptions = section.options
        .filter((option) => option.checked)
        .map((option) => option.value);
      if (activeOptions.length > 0 && activeOptions[0] !== "all") {
        newFilterCriteria[section.title.toLowerCase().replace(" ", "")] = activeOptions;
      }
    });

    setFilterCriteria(newFilterCriteria);
  };

  const handleSearch = (query: string) => {
    setFilterCriteria({ ...filterCriteria, name: [query.toLowerCase()] });
  };

  const handleToggleDisplay = () => {
    setDisplayProducts((prevDisplayProducts) => {
      const newDisplayProducts = !prevDisplayProducts;

      // Update the URL without refreshing the page
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        if (newDisplayProducts) {
          url.searchParams.set('displayProducts', 'true');
        } else {
          url.searchParams.delete('displayProducts');
        }
        window.history.replaceState({}, '', url.toString());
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
              <ProductReel query={{}} title="" user={user}/>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 border-t-2 border-indigo-600 py-6 items-center justify-between">
                <RentReel
                  href=""
                  query={{}}
                  filters={filterCriteria}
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


