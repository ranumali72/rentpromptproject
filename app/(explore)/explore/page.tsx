

"use client"

import { rentCardData } from "@/constants";
import { Input } from "@/components/ui/input";
import RentReel from "@/components/RentReel";
import FilterComponent from "@/components/ui/filterComponent";
import { useEffect, useState } from "react";
import { modelType } from "@/payload/fields/modelType";
import Container from "@/components/ui/container";


const initialFilters = [
  {
    title: 'Model Type',
    options: [
      { label: 'All', value: 'all', checked: true },
      {
        label: "Text",
        value: "text",
        checked: false
      },
      {
        label: "Music",
        value: "music",
        checked: false
      },
      {
        label: "Video",
        value: "video",
        checked: false
      },
      {
        label: "Image",
        value: "image",
        checked: false
      },
      {
        label: "Three D",
        value: "3d",
        checked: false
      },
    ],
  },
  {
    title: 'Price',
    options: [
      { label: 'Free', value: 'free', checked: false },
      { label: 'Paid', value: 'paid', checked: false },
    ],
  },
];


const RentPlace: React.FC = () => {
  const [filters, setFilters] = useState(initialFilters)
  const [filterCriteria, setFilterCriteria] = useState<{ [key: string]: string[] }>({})

  const handleClearFilters = () => {
    setFilters(initialFilters)
    setFilterCriteria({})
  }

  const handleOptionChange = (sectionTitle: string, optionValue: string, checked: boolean) => {
    const updatedFilters = filters.map((section) => {
      if (section.title === sectionTitle) {
        return {
          ...section,
          options: section.options.map((option) => {
            if (option.value === optionValue) {
              return { ...option, checked }
            }
            if (sectionTitle === 'Model Type' && option.value === 'all') {
              return { ...option, checked: false }
            }
            return option
          }),
        }
      }
      return section
    })

    setFilters(updatedFilters)

    const newFilterCriteria: { [key: string]: string[] } = {}

    updatedFilters.forEach((section) => {
      const activeOptions = section.options.filter((option) => option.checked).map((option) => option.value)
      if (activeOptions.length > 0 && activeOptions[0] !== 'all') {
        newFilterCriteria[section.title.toLowerCase().replace(' ', '')] = activeOptions
      }
    })

    setFilterCriteria(newFilterCriteria)
  }

  return (
    <Container>
      <div>
      <div className="flex min-h-screen">
        <aside className="sticky top-16 hidden md:flex flex-col px-16 w-60 overflow-y-auto ">
          <FilterComponent 
        sections={filters} 
        onClearFilters={handleClearFilters} 
        onOptionChange={handleOptionChange} 
      />
        </aside>

        <main className="flex-1">
          <h1 className="text-lg font-bold px-12 py-4">App Category</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 border-t-2 border-indigo-600 px-6 py-6 items-center justify-between">
            <RentReel href="" query={{}} filters={filterCriteria} className="h-60 md:h-52 lg:h-56"/>
          </div>
        </main>
      </div>
    </div>
    </Container>
  );
}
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
