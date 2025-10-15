"use client";

import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import Image from "next/image";
import Link from "next/link";

const CommunityHeroSec = () => {
  return (
    <div className="md:h-full relative w-full flex flex-col items-center justify-center rounded-md px-4 sm:px-4 lg:px-8 pt-12 sm:pt-18 md:pt-16 pb-12 sm:pb-16 my-8 bg-background text-foreground">
      <div className="w-full md:w-11/12 mx-auto rounded-md antialiased bg-[linear-gradient(to_right,hsl(var(--foreground)/0.02)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--foreground)/0.02)_1px,transparent_1px)] bg-[size:26px_26px] xs:bg-[size:28px_28px] sm:bg-[size:32px_32px] relative p-4 sm:p-6 md:p-8">
        <div className="flex flex-col md:flex-row items-center gap-8 sm:gap-10 md:gap-16">
          <div className="space-y-5 sm:space-y-6 relative z-10 w-full md:w-1/2 flex flex-col justify-center items-center text-center md:items-start md:text-left">
            <h1 className="text-[clamp(1.75rem,4.2vw,2.65rem)] sm:text-4xl md:text-6xl font-bold leading-[1.2] sm:leading-[1.1] text-white text-balance">
              Be The Part of Biggest <br />
              <span className=" text-white">
                Generative AI Community
              </span>
            </h1>

            <p className="text-sm sm:text-base leading-relaxed mt-2 max-w-lg sm:max-w-xl text-[hsl(var(--muted-foreground))] text-pretty">
              Immerse yourself in a dynamic environment of innovation and collaboration.
              Our community is focused on advancing generative AI through knowledge
              sharing, skill building, and pioneering projects. Whether you&apos;re
              experienced or just starting, join us to shape the future of generative AI.
            </p>

            <div className="mb-4 mt-6 sm:mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center md:justify-start gap-3 sm:gap-4 w-full">
              <HoverBorderGradient
                containerClassName="rounded-xl !w-full sm:!w-auto"
                as="button"
                className="text-base sm:text-xl md:text-2xl text-[hsl(var(--foreground))] flex items-center justify-center gap-2 w-full sm:w-auto hover:bg-[hsl(var(--primary)/0.1)]"
              >
                <Link
                  href="https://discord.gg/kPkYbzMvN3"
                  target="_blank"
                  className="bg-gradient-to-br from-[hsl(var(--primary))] to-[hsl(var(--accent))] hover:brightness-110 transform hover:scale-105 duration-200 px-5 sm:px-8 md:px-10 py-2.5 md:py-3 rounded-xl font-black text-[hsl(var(--primary-foreground))] shadow-lg w-full sm:w-auto text-center"
                >
                  JOIN US
                </Link>
              </HoverBorderGradient>
            </div>
          </div>

          <div className="w-full md:w-1/2 flex justify-center md:justify-end">
            <Image fill src={""} alt="community" className="w-full max-w-[240px] xs:max-w-[260px] sm:max-w-sm md:max-w-md lg:max-w-lg h-auto" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunityHeroSec;
