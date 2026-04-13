"use client"

import { cn } from "@/lib/utils";
import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BentoGrid, BentoGridItem } from "../ui/bento-grid";
import {
  IconClipboardCopy,
  IconFileBroken,
  IconSignature,
  IconTableColumn,
} from "@tabler/icons-react";
import GlareHover from "../ui/GlareHover";

import { PageHeader } from "../ui/typography";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import Link from "next/link";

const Skeleton = () => (
  <div className="flex flex-1 w-full h-full min-h-[6rem] rounded-xl"></div>
);

type FeatureItem = {
  bigNumber: string;
  title: string;
  description: string;
  className: string;
  href: string;
};

function MobileBentoCard({ item }: { item: FeatureItem }) {
  return (
    <Link href={item.href} className="block h-full">
      <div className="relative h-full min-h-[14.5rem] overflow-hidden rounded-[26px] border border-white/10 bg-black/80 p-5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.03),0_28px_80px_-46px_rgba(0,0,0,0.82)]">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.04),rgba(255,255,255,0.01)_40%,transparent_72%)]" />
        <div className="relative z-10 flex h-full flex-col items-start justify-end pb-1">
          <div className="text-[2.65rem] font-bold leading-none tracking-[-0.04em] text-white">
            {item.bigNumber}
          </div>
          <div className="mt-2 max-w-[18ch] text-[18px] font-bold leading-tight text-white">
            {item.title}
          </div>
          <p className="mt-1 max-w-[24ch] text-[16px] leading-relaxed text-white/55">
            {item.description}
          </p>
        </div>
      </div>
    </Link>
  );
}

function MobileBentoCarousel({ items }: { items: FeatureItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  React.useEffect(() => {
    if (isPaused || items.length <= 1) return undefined;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, 3000);

    return () => window.clearInterval(timer);
  }, [isPaused, items.length]);

  const activeItem = items[activeIndex];

  return (
    <div
      className="md:hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      onTouchCancel={() => setIsPaused(false)}
    >
      <div className="relative mx-auto h-[13rem] w-full max-w-md [perspective:1200px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ rotateY: 88, opacity: 0, scale: 0.96, x: 24 }}
            animate={{ rotateY: 0, opacity: 1, scale: 1, x: 0 }}
            exit={{ rotateY: -88, opacity: 0, scale: 0.96, x: -24 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 [transform-style:preserve-3d] [backface-visibility:hidden]"
          >
            <MobileBentoCard item={activeItem} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-3 flex items-center justify-center gap-1.5">
        {items.map((_, index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              index === activeIndex ? "w-6 bg-white/80" : "w-1.5 bg-white/30"
            )}
          />
        ))}
      </div>
    </div>
  );
}

export function BentoGridSecond() {
  const [modelCount, setModelCount] = useState<string>("...");

  React.useEffect(() => {
    const getModelCount = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/getAllModel?limit=1`,
          { cache: "no-store" }
        );
        const data = await res.json();
        if (data?.pagination?.totalDocs) {
          setModelCount(`${data.pagination.totalDocs}+`);
        } else {
          setModelCount("12+"); // Fallback
        }
      } catch (error) {
        console.error("Error fetching model count:", error);
        setModelCount("12+"); // Fallback
      }
    };
    getModelCount();
  }, []);

  const items: FeatureItem[] = [
    {
      bigNumber: "8147+",
      title: "Live AI apps & prompts",
      description: "Explore the World of groundbreaking ideas flowing.",
      className: "md:col-span-1 pb-9 md:pb-10",
      href: "/ai-apps",
    },
    {
      bigNumber: "$233K+",
      title: "Paid out to creators",
      description: "The transformative power.",
      className: "md:col-span-1 pb-9 md:pb-10",
      href: "/dashboard",
    },

    {
      bigNumber: "31K+",
      title: "Builders in community",
      description: "The impact of Growth with Togetherness.",
      className: "md:col-span-1 pb-9 md:pb-10",
      href: "/community",
    },
    {
      // bigNumber: modelCount,
      bigNumber: "63+",
      title: "AI Models",
      description: "Every model you'll ever need, in one place.",
      className: "md:col-span-1 pb-9 md:pb-10",
      href: "/generate",
    },
  ];

  return (
    <div className="px-4 pt-[17px] sm:px-6">
      <MobileBentoCarousel items={items} />

      <BentoGrid className="hidden max-w-7xl mx-auto md:grid md:auto-rows-[12rem] md:grid-cols-4">
        {items.map((item, i) => (
          <BentoGridItem
            key={i}
            bigNumber={item.bigNumber}
            title={item.title}
            titleClassName="!mb-1 !mt-0.5 truncate whitespace-nowrap text-[15px] md:text-[1.05rem]"
            description={item.description}
            className={item.className}
            href={item.href}
            centered={false}
          />
        ))}
      </BentoGrid>
    </div>
  );
}

// "use client";

// import Image from "next/image";
// import { PageHeader, SectionDivider } from "../ui/typography";
// import { ArrowUpRight, SquareArrowOutUpRight } from "lucide-react";
// import { useEffect, useRef, useState } from "react";
// import Link from "next/link";

// const features = [
//   {
//     image: "https://scale.com/_next/image?url=https%3A%2F%2Fsite-assets.plasmic.app%2F62504a0fd5e733c8bd172a6297418a11.png&w=768&q=80",
//     label: "Generate",
//     description: "Access leading models to effortlessly create text, images, audio, and videos in one place.",
//     href: "/generate",
//     gradient: "from-blue-500 via-pink-500 to-purple-600"
//   },
//   {
//     image: "https://scale.com/_next/image?url=https%3A%2F%2Fsite-assets.plasmic.app%2Fd0be3da4a4d3d6835d01b62b3cc7a318.png&w=768&q=80",
//     label: "Marketplace",
//     description: "Discover, buy and sell AI prompts for all your needs.",
//     href: "/marketplace",
//     gradient: "from-yellow-400 via-blue-400 to-gray-300"
//   },
//   {
//     image: "https://scale.com/_next/image?url=https%3A%2F%2Fsite-assets.plasmic.app%2F62504a0fd5e733c8bd172a6297418a11.png&w=768&q=80",
//     label: "Community",
//     description: "Explore a dynamic hub where innovation, collaboration, and cutting-edge AI technology converge.",
//     href: "/ai-apps",
//     gradient: "from-green-400 via-blue-500 to-green-300"
//   },
//   {
//     image: "https://scale.com/_next/image?url=https%3A%2F%2Fsite-assets.plasmic.app%2Fd0be3da4a4d3d6835d01b62b3cc7a318.png&w=768&q=80",
//     label: "Bounty",
//     description: "Collaborate with AI engineers and bring your use cases to life.",
//     href: "/bounty",
//     gradient: "from-blue-400 via-gray-300 to-blue-300"
//   },
// ]

// const defaultAchievements = [
//   { label: "Companies Supported", value: "300+" },
//   { label: "Projects Finalized", value: "800+" },
//   { label: "Happy Customers", value: "99%" },
//   { label: "Recognized Awards", value: "10+" },
// ];

// export const FeaturesSection = () => {
//   const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
//   const achievements = defaultAchievements
//   return (
//     <>
//       <div className="relative overflow-hidden rounded-xl bg-muted p-10 md:p-16">
//           <div className="mt-4 flex flex-wrap justify-between gap-10 text-center">
//             {achievements.map((item, idx) => (
//               <div className="flex flex-col gap-4" key={item.label + idx}>
//                 <p>{item.label}</p>
//                 <span className="text-4xl font-semibold md:text-5xl">
//                   {item.value}
//                 </span>
//               </div>
//             ))}
//           </div>
//           <div className="pointer-events-none absolute -top-1 right-1 z-10 hidden h-full w-full bg-[linear-gradient(to_right,hsl(var(--muted-foreground))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--muted-foreground))_1px,transparent_1px)] [mask-image:linear-gradient(to_bottom_right,#000,transparent,transparent)] bg-[size:80px_80px] opacity-15 md:block"></div>
//         </div>
//     <div className="mx-4 md:mx-12 my-16 md:my-24">
//       <div className="mb-8">
//         <PageHeader
//           title={"Frontier AI Research"}
//           subtitle={
//             "SEAL (Safety, Evaluations, and Alignment Lab) is our research initiative through challenging private evaluations and novel research."
//           }
//           titleLevel={3}
//           titleVariant="default"
//           className="space-y-1"
//         />
//       </div>

//       {/* Cards Grid - OpenAI Style */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-8 sm:mt-16">
//         {features.map((feature, idx) => (
//           <div
//             key={idx}
//             className="group relative overflow-hidden rounded-xl bg-gradient-to-br p-6 border border-white/10 hover:border-white/20 transition-all duration-300 cursor-pointer transform hover:-translate-y-1 hover:shadow-2xl"
//             style={{
//               background: `linear-gradient(135deg, var(--tw-gradient-stops))`,
//             }}
//             onMouseEnter={() => setHoveredIndex(idx)}
//             onMouseLeave={() => setHoveredIndex(null)}
//           >
//             <Link prefetch={true} href={feature.href} className="block h-full">
//               {/* Gradient Background */}
//               <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-90 group-hover:opacity-100 transition-opacity duration-300`} />
              
//               {/* Content */}
//               <div className="relative z-10 h-full flex flex-col">
//                 {/* Title */}
//                 <h3 className="text-white font-bold text-lg mb-2">
//                   {feature.label}
//                 </h3>
                
//                 {/* Description */}
//                 <p className="text-white/90 text-sm leading-relaxed mb-4 flex-grow">
//                   {feature.description}
//                 </p>
                
//                 {/* Arrow Icon - Same theme as AI Studio button */}
//                 <div className="mt-auto">
//                   <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110 shadow-lg">
//                     <ArrowUpRight size={18} className="text-white" />
//                   </div>
//                 </div>
//               </div>
//             </Link>
//           </div>
//         ))}
//       </div>
//     </div>
//     </>
//   );
// };
