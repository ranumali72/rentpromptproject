"use client";

import { rentCardData } from "@/constants";
import { Input } from "@/components/ui/input";
import RentReel from "@/components/RentReel";
import FilterComponent from "@/components/ui/filterComponent";
import { useEffect, useState } from "react";
import { modelType } from "@/payload/fields/modelType";
import Container from "@/components/ui/container";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import SearchBar from "@/components/ui/searchbar";
import ProductReel from "@/components/ProductReel";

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
  {
    title: "Price",
    options: [
      { label: "Free", value: "free", checked: false },
      { label: "Paid", value: "paid", checked: false },
    ],
  },
];

const RentPlace: React.FC = () => {
  const [filters, setFilters] = useState(initialFilters);
  const [display, setDisplay] = useState(false);
  const [filterCriteria, setFilterCriteria] = useState<{
    [key: string]: string[];
  }>({});

  const handleClearFilters = () => {
    setFilters(initialFilters);
    setFilterCriteria({});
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
        newFilterCriteria[section.title.toLowerCase().replace(" ", "")] =
          activeOptions;
      }
    });
    // {
    //   "modeltype" : [],
    //   "price" : []
    // }

    setFilterCriteria(newFilterCriteria);
  };

  const handleSearch = (query: string) => {
    setFilterCriteria({ ...filterCriteria, name: [query.toLowerCase()] });
  };
  const handleChange = () => {
    if (display) {
      setDisplay(false);
    } else {
      setDisplay(true);
    }
  };

  return (
    <div>
      <div className="w-11/12 mx-auto py-10 md:py-20 md:pt-28 rounded-md overflow-hidden flex flex-col items-center justify-center">
        <BackgroundBeams className="flex items-center flex-col justify-center px-2 md:px-10 w-full h-full"></BackgroundBeams>
        <h2 className="text-white text-4xl md:text-6xl lg:w-[80%] font-bold text-center pt-7 md:pt-0">
        Explore AI-Generated Digital Assets, Prompts, and Applications (Rapps) Marketplace
        </h2>
        <p className="text-white md:text-lg lg:max-w-[80%] mt-6 text-center ">
        Search, buy, and utilize AI-generated digital assets, creative prompts, and innovative applications (Rapps) in our marketplace. Discover top-tier AI resources to enhance your projects effortlessly. Unlock the full potential of AI-driven solutions today!
        </p>
        {/* <div className="flex flex-row  items-center gap-4 mt-8">
          <Button
            size="lg"
            className="text-sm lg:text-xl font-semibold text-primary-muted bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-2 md:py-3 px-4 md:px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none"
            onClick={() => {
              // if (user) {
              //   setIsModalOpen(true);
              //   setIsEditMode(false);
              //   setCurrentBounty(null);
              // } else {
              //   toast.error("Please login to create a bounty");
              // }
            }}
          >
            <p className="px-2">Create a Rapp </p>
            <Plus size={20} />
          </Button>
        </div> */}
      </div>

      
        <div className="w-11/12 mx-auto flex min-h-screen">
          <aside className="sticky top-16 hidden md:flex flex-col px-16 w-60 overflow-y-auto ">
            <FilterComponent
              sections={filters}
              onClearFilters={handleClearFilters}
              onOptionChange={handleOptionChange}
            />
            <Button type="button" onClick={handleChange}>
              {!display ? "Products" : "Rapps"}
            </Button>
          </aside>

          <main className="flex-1">
            <div className="w-full md:w-[50%] md:-mt-6 py-4">
              <SearchBar mainheader={false} onSearch={handleSearch} />
            </div>
            {/* <h1 className="text-lg font-bold px-12 py-4">App Category</h1> */}
            {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 border-t-2 border-indigo-600 px-6 py-6 items-center justify-between"> */}
            {display ? (
              <ProductReel query={{}} title="" />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 border-t-2 border-indigo-600  py-6 items-center justify-between">
                <RentReel
                href=""
                query={{}}
                filters={filterCriteria}
                className="h-60 md:h-52 lg:h-56 max-w-full"
              />
              </div>
            )}
            {/* </div> */}
          </main>
        </div>
      
    </div>
  );
};
export default RentPlace;

// "use client";

// import React, { useState } from "react";
// import Container from "@/components/ui/container";
// import { BackgroundBoxesDemo } from "@/components/ui/backgroundBoxes";
// import Image from 'next/image'
// import { Button } from "@/components/ui/button";
// import ProductList from "@/components/ProductList";
// import { ThemeProvider } from "@/components/ThemeProvider";
// import Header from "@/components/Header";
// import ProductReel from "@/components/ProductReel";
// import Link from "next/link";
// import { GlowingStarsBackground, Illustration } from "@/components/ui/glowing-stars";

// import { ParallaxScroll } from "@/components/ui/parallax-scroll";
// import CarouselCard from "@/components/ui/carouselcard";
// import Filters from "@/components/Filters";
// import ExploreReel from "@/components/ExploreReel";

// import {
//     Popover,
//     PopoverContent,
//     PopoverTrigger,
//   } from "@/components/ui/popover"
// // import { Metadata } from "next";

//   // export const metadata: Metadata = {
//   //   // title: "Services",
//   //   title: {
//   //     absolute:"Explore",
//   //   },

//   interface PageProps {
//     params: {
//       productId: string;
//     };
//   }

// const Page: React.FC<PageProps> = ({ params }) => {
//   const { productId } = params;
//   const [selectedCategory, setSelectedCategory] = useState<string>("image");
//   const [limit, setLimit] = useState(10);

//   const handleFilterChange = (category: string) => {
//     setSelectedCategory(category);
//     // setLimit(newLimit);
//   };

//   return (
//     <Container>
//       <BackgroundBoxesDemo/>
//       <div className="space-y-10 pb-4">
//         <div className="flex flex-cols items-center justify-center">
//         <Filters onFilterChange={handleFilterChange} />
//         </div>
//         <div className="relative isolate px-6 pt-7 lg:px-8">
//         </div>
//         <ExploreReel
//           query={{ category: selectedCategory, limit: 100 }}
//           setUseCategory={(category) => setSelectedCategory(category || 'image')}
//         />
//       </div>
//     </Container>
//   );
// };

// export default Page
