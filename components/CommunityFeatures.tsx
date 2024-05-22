"use client";

import { HoverEffect } from "@/components/ui/card-hover-effect";

export const projects = [
  {
    title: "Member support",
    description:
      "Receive direct, private 1:1 support and assistance from our dedicated team of experts.",
    link: "https://stripe.com",
  },
  {
    title: "Early feature access",
    description:
      "Replit Core members get early access to new features and cutting-edge tools before public release.",
    link: "https://netflix.com",
  },
  {
    title: "Builder community",
    description:
      "Connect, collaborate, and learn from your fellow builders. Join a community of creators and developers.",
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
