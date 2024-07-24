"use client";

import { Spotlight } from "@/components/ui/Spotlight";
import { TypewriterEffectSmooth } from "@/components/ui/typewriter-effect";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import Link from "next/link";

const words = [
  {
    text: "Join the",
  },
  {
    text: "Leading",
  },
  {
    text: "Generative AI",
    className: "text-muted-foreground dark:text-muted-foreground",
  },
  {
    text: "Engineering",
  },
  {
    text: "Community.",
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
              <TypewriterEffectSmooth words={words} />
            </h1>
            <div className="text-sm sm:text-base text-center mt-4">
              Welcome to the premier community for generative AI engineers and
              enthusiasts! Explore a dynamic hub where innovation,
              collaboration, and cutting-edge AI technology converge. Our
              community is dedicated to pushing the boundaries of generative AI,
              offering a space for knowledge sharing, skill development, and
              groundbreaking AI projects. Whether you’re an experienced engineer
              or new to the field, join us to learn, grow, and contribute to the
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
