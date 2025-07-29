"use client";

import React, { useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { User } from "../../../../server/payload-types";
import RentReel  from "@/components/RentReel";


// // Use SSR-enabled dynamic import with fallback
// const RentReel = dynamic(() => import("@/components/RentReel"), {
//   // loading: () => (
//   //   <div className="w-full lg:w-72 h-48 bg-gray-200 animate-pulse rounded-xl" />
//   // ),
//   ssr: true,
// });

interface RentPageClientProps {
  href?: string;
  user: User | null;
}

const RentPageClient = ({ user }: RentPageClientProps) => {
  const [sortingString] = useState("isFeatured");

  const scrollContainerRefTopFeatured = useRef<HTMLDivElement>(null);
  const scrollContainerRefNewestApp = useRef<HTMLDivElement>(null);

  const scroll = useCallback(
    (ref: React.RefObject<HTMLDivElement>, direction: "left" | "right") => {
      if (ref.current) {
        ref.current.scrollBy({
          left: direction === "left" ? -300 : 300,
          behavior: "smooth",
        });
      }
    },
    []
  );

  return (
    <div>
      <Section
        title="Featured AI Apps"
        description="Highlighted and top-performing AI Applications."
        scrollContainerRef={scrollContainerRefTopFeatured}
        sortingString={sortingString}
        user={user}
        onScroll={scroll}
      />

      <Section
        title="Latest AI Apps"
        description="Newly launched AI-powered solutions."
        scrollContainerRef={scrollContainerRefNewestApp}
        sortingString={null}
        user={user}
        onScroll={scroll}
      />
    </div>
  );
};

interface SectionProps {
  title: string;
  description: string;
  scrollContainerRef: React.RefObject<HTMLDivElement>;
  sortingString?: string | null;
  user: User | null;
  onScroll: (
    ref: React.RefObject<HTMLDivElement>,
    direction: "left" | "right"
  ) => void;
}

const Section = ({
  title,
  description,
  scrollContainerRef,
  sortingString,
  user,
  onScroll,
}: SectionProps) => (
  <section className="px-4 md:px-8 py-4">
    <div className="flex flex-col mb-4">
      <h2 className="text-3xl font-bold">{title}</h2>
      <p className="text-gray-400 text-sm">{description}</p>
    </div>
    <div className="relative">
      <ScrollButton
        direction="left"
        onClick={() => onScroll(scrollContainerRef, "left")}
      />
      <ScrollButton
        direction="right"
        onClick={() => onScroll(scrollContainerRef, "right")}
      />

      <div
        ref={scrollContainerRef}
        className="overflow-x-auto no-scrollbar whitespace-nowrap border-t-2 border-indigo-600 py-6 px-2 space-x-4 scroll-smooth"
        aria-label={`${title} AI apps`}
      >
        <RentReel
          query={{ limit: 10 }}
          sort={sortingString || undefined}
          className="inline-block w-full lg:w-72 md:h-48 h-56 transform transition duration-200 hover:scale-105 hover:shadow-xl"
          user={user}
          rentReelFilterCriteria={{}}
        />
      </div>
    </div>
  </section>
);

const ScrollButton = React.memo(
  ({
    direction,
    onClick,
  }: {
    direction: "left" | "right";
    onClick: () => void;
  }) => (
    <button
      onClick={onClick}
      className={`absolute ${
        direction === "left" ? "left-3 sm:left-6" : "right-3 sm:right-6"
      } top-1/2 -translate-y-1/2 bg-gray-200 hover:bg-gray-300 p-2 sm:p-3 rounded-full z-10 shadow transition-transform active:scale-90`}
      aria-label={`Scroll ${direction}`}
    >
      {direction === "left" ? (
        <ChevronLeft className="h-4 w-4 text-indigo-700" />
      ) : (
        <ChevronRight className="h-4 w-4 text-indigo-700" />
      )}
    </button>
  )
);
ScrollButton.displayName = "ScrollButton";

export default RentPageClient;
