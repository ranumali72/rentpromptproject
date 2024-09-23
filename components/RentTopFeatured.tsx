"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import RentReel from "@/components/RentReel";
import { User } from "../server/payload-types";

interface RentTopFeaturedProps {
  href?: string;
  user: User | null;
}
const RentTopFeatured = ({ user }: RentTopFeaturedProps) => {
  const scrollContainerRefTopFeatured = useRef(null);

  const scrollLeft = (ref) => {
    if (ref.current) {
      ref.current.scrollBy({ left: -300, behavior: "smooth" });
    }
  };

  const scrollRight = (ref) => {
    if (ref.current) {
      ref.current.scrollBy({ left: 300, behavior: "smooth" });
    }
  };

  return (
    <div className="relative px-4 md:px-8">
      <button
        onClick={() => scrollLeft(scrollContainerRefTopFeatured)}
        className="absolute left-7 sm:left-9 top-1/2 transform -translate-y-1/2 bg-gray-300 p-2 sm:p-3 rounded-full z-10 hover:bg-gray-400 transition-transform transition-colors duration-300 ease-in-out active:scale-90"
        aria-label="Scroll left"
      >
        <ChevronLeft className="h-4 w-4 text-indigo-700" />
      </button>
      <button
        onClick={() => scrollRight(scrollContainerRefTopFeatured)}
        className="absolute right-7 sm:right-9 top-1/2 transform -translate-y-1/2 bg-gray-300 p-2 sm:p-3 rounded-full z-10 hover:bg-gray-400 transition-transform transition-colors duration-300 ease-in-out active:scale-90"
        aria-label="Scroll right"
      >
        <ChevronRight className="h-4 w-4 text-indigo-700" />
      </button>
      <div
        ref={scrollContainerRefTopFeatured}
        className="overflow-x-auto no-scrollbar whitespace-nowrap border-t-2 border-indigo-600 py-6"
      >
        <RentReel
          href=""
          query={{ sort: "desc", limit: 10 }}
          // filters={{ status: ["approved"] }}
          filters={{
            status: ["approved"],
            isFeatured: ["true"],
          }}
          className="inline-block mr-2 w-full lg:w-72 h-48 transition-transform duration-500"
          user={user}
        />
      </div>
    </div>
  );
};

export default RentTopFeatured;
