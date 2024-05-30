"use client";

import { HoverEffect } from "@/components/ui/card-hover-effect";

export const projects = [
  {
    title: "Stay ahead of the curve",
    description:
      "Discuss the latest trends and breakthroughs in generative AI",
    link: "https://stripe.com",
  },
  {
    title: "Colloborate & create",
    description:
      "Share knowledge and expertise with fellow prompt engineers/builders",
    link: "https://netflix.com",
  },
  {
    title: "Community Driven",
    description:
      "Leverage the collective wisdom of our community to overcome challenges",
    link: "https://google.com",
  },
];

const CommunityHeroSec = () => {
  return (
    <div className="flex flex-col w-11/12 mx-auto">
      <div className="text-3xl md:text-4xl text-white font-medium">
        Rentprompts members are always first in line
      </div>
      <div className="mx-auto z-10">
        <HoverEffect items={projects} />
      </div>
    </div>
  );
};

export default CommunityHeroSec;
