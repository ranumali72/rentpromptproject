"use client";
import React from "react";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import Link from "next/link";
import { EvervaultCard, Icon } from "@/components/ui/evervault-card";

export const BountySection = () => {
  const BottomGradient = () => {
    return (
      <>
        <span className="group-hover/btn:opacity-100 block transition duration-500 opacity-0 absolute h-px w-full -bottom-px inset-x-0 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
        <span className="group-hover/btn:opacity-100 blur-sm block transition duration-500 opacity-0 absolute h-px w-1/2 mx-auto -bottom-px inset-x-10 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />
      </>
    );
  };

  return (
    <div className="pb-24 w-11/12 mx-auto">
      <div className="text-3xl md:text-4xl mx-auto text-white font-medium mb-10">
        Bounties
      </div>
      <div className="py-10 md:py-20 lg:p-14 flex justify-center items-center bg-gradient-to-br from-indigo-600 to-indigo-700 flex-col md:flex-row gap-6 md:gap-0 rounded-md">
        <div className="border border-white/[0.2] dark:border-white/[0.2] flex flex-col items-start w-full mx-auto p-4 relative h-[30rem]">
          <Icon className="absolute h-6 w-6 -top-3 -left-3 dark:text-white text-white/[0.3]" />
          <Icon className="absolute h-6 w-6 -bottom-3 -left-3 dark:text-white text-white/[0.3]" />
          <Icon className="absolute h-6 w-6 -top-3 -right-3 dark:text-white text-white/[0.3]" />
          <Icon className="absolute h-6 w-6 -bottom-3 -right-3 dark:text-white text-white/[0.3]" />

          <EvervaultCard text="Explore Bounties" />
        </div>
        {/* <div className="md:w-[50%] flex gap-3 flex-col items-center justify-center px-4 md:px-8 py-3 md:py-8"> */}
          {/* <h2 className="text-3xl md:text-4xl text-white font-semibold text-center">
            Want to Explore Bounties
          </h2>
          <div className="hidden md:flex justify-center text-center">
            <HoverBorderGradient
              containerClassName="rounded-xl"
              as="button"
              className="dark:bg-black bg-gradient-to-l from-indigo-300 to-indigo-700 text-xl md:text-2xl text-white dark:text-white flex items-center space-x-2 hover:bg-blue-500 transition-all duration-200 px-6 md:px-4 py-1 md:py-2 hover:text-black"
            >
              <Link href={"/bounties"}>Explore Now</Link>
              <BottomGradient />
            </HoverBorderGradient>
          </div> */}
        {/* </div> */}

        {/* <p className="md:w-[50%] text-xl font-normal rounded text-justify border-slate-800 h-full px-4 md:pl-4 md:pr-16 py-3 md:py-8">
          Bounties are the easiest way to exchange Cycles for various types of
          work on RentPrompts. Do you have a new product idea, need help coding
          a side project, or want to integrate an API? Post a Bounty! You’ll be
          able to review applications and select the developer (which we call a
          Bounty Hunter) to code the solution (which we call the “work”) for
          you. When you post a Bounty, RentPrompts will deduct Cycles from your
          account to hold until completion of the project.
        </p> */}
      </div>
    </div>
  );
};
