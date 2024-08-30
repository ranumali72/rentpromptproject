"use client";
import React from "react";
import Link from "next/link";
import { EvervaultCard, Icon } from "@/components/ui/evervault-card";

export const BountySection = () => {
  return (
    <div className="pb-24 w-11/12 mx-auto">
      <div className="text-3xl md:text-4xl mx-auto text-white font-medium mb-10">
        Bounties
      </div>
      <Link
        className="p-10 lg:p-14 flex justify-center items-center bg-gradient-to-br from-indigo-600 to-indigo-700 flex-col md:flex-row gap-6 md:gap-0 rounded-md"
        href={"/bounties"}
      >
        <div className="border border-white/[0.2] dark:border-white/[0.2] flex flex-col items-start w-full mx-auto p-4 relative h-[30rem]">
          <Icon className="absolute h-6 w-6 -top-3 -left-3 dark:text-white text-white/[0.3]" />
          <Icon className="absolute h-6 w-6 -bottom-3 -left-3 dark:text-white text-white/[0.3]" />
          <Icon className="absolute h-6 w-6 -top-3 -right-3 dark:text-white text-white/[0.3]" />
          <Icon className="absolute h-6 w-6 -bottom-3 -right-3 dark:text-white text-white/[0.3]" />

          <EvervaultCard text="Explore Bounties" />
        </div>
      </Link>
    </div>
  );
};
