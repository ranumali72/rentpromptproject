"use client";

import { Spotlight } from "@/components/ui/Spotlight";
import { TypewriterEffectSmooth } from "@/components/ui/typewriter-effect";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import Link from "next/link";

const words = [
  {
    text: "Unite",
  },
  {
    text: "With The",
  },
  {
    text: "Community",
    className: "text-muted-foreground dark:text-muted-foreground",
  },
  {
    text: "of",
  },
  {
    text: "AI Enthusiasts.",
  },
];


const CommunityHeroSec = () => {
  return (
    <>
      <div className="h-[36rem] md:h-[38rem] relative w-full flex flex-col items-center justify-center rounded-md">
        <div className="w-11/12 mx-auto rounded-md flex md:items-center md:justify-center antialiased bg-grid-white/[0.02] relative">
          <Spotlight
            className="-top-40 left-0 md:left-60 md:-top-20"
            fill="white"
          />
          <div className="gap-2 sm:p-4 max-w-7xl  mx-auto relative z-10  w-full pt-10 md:pt-20 md:pt-0 flex flex-col justify-center items-center">
            <h1 className="text-7xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
              <TypewriterEffectSmooth  words={words} />
            </h1>
            <div className="text-sm sm:text-base text-center mt-4">
              Immerse yourself in a dynamic environment of innovation and collaboration. Our community is focused on advancing generative AI through knowledge sharing, skill building, and pioneering projects. Whether you&apos;re experienced or just starting, join us to shape the future of AI.
              future of generative AI.
            </div>
            <div className="mx-4 mb-4 mt-10 flex justify-center text-center">
              <HoverBorderGradient
                containerClassName="rounded-xl"
                as="button"
                className="bg-gradient-to-r from-violet-400 to-purple-300 text-xl md:text-3xl text-white flex items-center space-x-2 hover:bg-blue-500 px-6 md:px-10 py-1 md:py-3 hover:text-black"
              >
                <Link
                  href={"https://discord.com/invite/NeTSFBuGrJ"}
                  target="_blank"
                >
                  Join Us
                </Link>
              </HoverBorderGradient>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CommunityHeroSec;
