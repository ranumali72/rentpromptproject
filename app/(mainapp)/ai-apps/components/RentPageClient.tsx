"use client";

import React, { useRef, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { User } from "../../../../server/payload-types";
// import RentReel  from "@/components/RentReel";


// // Use SSR-enabled dynamic import with fallback
const RentReel = dynamic(() => import("@/components/RentReel"), {
  loading: () => (
    <div className="w-full lg:w-72 h-48  rounded-xl" />
  ),
  ssr: true,
});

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
    <div className="space-y-8">
      {/* Top Featured Section */}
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

const Section = ({ title, description, scrollContainerRef, sortingString, user, onScroll }: SectionProps) => (
  <div className="">
    <div className="flex flex-col px-4 md:px-8 py-4">
    <h2 className="text-3xl font-bold text-secondary-foreground">{title}</h2>
    <p className="text-muted-foreground">{description}</p>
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
        className="overflow-x-auto no-scrollbar whitespace-nowrap border-t-2 border-border/80 py-6 px-2 space-x-4 flex "
        aria-label={`${title} AI apps`}
      >
        <RentReel
          query={{ limit: 10 }}
          sort={sortingString || undefined}
          className="flex-none w-[280px] min-w-[280px] horizontal-scroll-item"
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
        direction === "left" ? "left-7 sm:left-9" : "right-7 sm:right-9"
      } top-1/2 -translate-y-1/2 bg-gray-300 p-2 sm:p-3 rounded-full z-20 hover:bg-gray-400 active:scale-90`}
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
