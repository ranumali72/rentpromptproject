"use client";

import { HoverEffect } from "@/components/ui/card-hover-effect";

export const projects = [
  {
    title: "Stay ahead of the curve",
    description: "Discuss the latest trends and breakthroughs in generative AI",
    link: "#",
  },
  {
    title: "Colloborate & create",
    description: "Share knowledge and expertise with fellow prompt engineers/builders",
    link: "#",
  },
  {
    title: "Monitize your ideas",
    description: "Launch your original ideas into the market successfully with our expert insights and robust support system.",
    link: "#",
  },
];

const CommunityHeroSec = () => {
  return (
    <div className="flex flex-col w-11/12 mx-auto">
      <div className="text-xl sm:text-2xl md:text-4xl text-white font-medium">
        Rentprompts members are always first in line
      </div>
      <div className="mx-auto z-10">
        <HoverEffect items={projects} />
      </div>
    </div>
  );
};

export default CommunityHeroSec;
