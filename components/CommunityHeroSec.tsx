"use client";

import { Spotlight } from "@/components/ui/Spotlight";
import { TypewriterEffectSmooth } from "@/components/ui/typewriter-effect";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import { SparklesCore } from "@/components/ui/sparkles";
import Link from "next/link";

const words = [
  {
    text: "Join",
  },
  {
    text: "our",
  },
  {
    text: "Community",
    className: "text-muted-foreground dark:text-muted-foreground",
  },
  {
    text: "to",
  },
  {
    text: "drive",
  },
  {
    text: "innovation.",
  },
];

const CommunityHeroSec = () => {
  return (
    <>
      <div className="h-[38rem] relative w-full flex flex-col items-center justify-center rounded-md">
        {/* <div className="w-full absolute -inset-[36px] h-screen">
          <SparklesCore
            id="tsparticlesfullpage"
            background="transparent"
            minSize={0.6}
            maxSize={1.4}
            particleDensity={100}
            className="w-full h-full"
            particleColor="#FFFFFF"
          />
        </div> */}
        <div className="w-11/12 mx-auto rounded-md flex md:items-center md:justify-center antialiased bg-grid-white/[0.02] relative">
          <Spotlight
            className="-top-40 left-0 md:left-60 md:-top-20"
            fill="white"
          />
          <div className="gap-2 p-4 max-w-7xl  mx-auto relative z-10  w-full pt-20 md:pt-0 flex flex-col justify-center items-center">
            <h1 className="text-7xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
              <TypewriterEffectSmooth words={words} />
            </h1>
            <div className="text-xl text-center mt-4">
              At Rentprompts, we believe that a strong, supportive community is
              essential for driving innovation and adoption. We provide a
              platform for our users to connect, share knowledge, and
              collaborate on projects. Our community is dedicated to creating a
              safe and inclusive space for users to learn, grow, and thrive.
            </div>
            <div className="mx-4 mb-4 mt-10 flex justify-center text-center">
              <HoverBorderGradient
                containerClassName="rounded-xl"
                as="button"
                className="bg-gradient-to-r from-violet-400 to-purple-300 text-xl md:text-3xl text-white flex items-center space-x-2 hover:bg-blue-500 px-6 md:px-10 py-1 md:py-3 hover:text-black"
              >
                <Link href={"#"}>Join Us</Link>
              </HoverBorderGradient>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CommunityHeroSec;
