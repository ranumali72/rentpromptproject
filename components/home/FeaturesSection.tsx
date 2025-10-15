"use client"

import { cn } from "@/lib/utils";
import React from "react";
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
const items = [
  {
    bigNumber:"300+",
    title: "The Dawn of Innovation",
    description: "Explore the birth of groundbreaking ideas and inventions.",
    header: <Skeleton />,
    className: "md:col-span-2",
  },
  {
    bigNumber:"1000+",
    title: "The Digital Revolution",
    description: "Dive into the transformative power of technology.",
    header: <Skeleton />,
    className: "md:col-span-1",
  },
  {
    bigNumber:"100%",
    title: "The Art of Design",
    description: "Discover the beauty of thoughtful and functional design.",
    header: <Skeleton />,
    className: "md:col-span-1",
  },
  {
    bigNumber:"40",
    title: "The Power of Communication",
    description:
      "Understand the impact of effective communication in our lives.",
    header: <Skeleton />,
    className: "md:col-span-2",
  },
];
 
export function BentoGridSecond() {
  return (
    <div className="px-4 sm:px-6">
      <BentoGrid className="max-w-4xl mt-16 md:mt-48 mx-auto md:auto-rows-[20rem]">
        {items.map((item, i) => (
          <BentoGridItem
            key={i}
            bigNumber={item.bigNumber}
            title={item.title}
            description={item.description}
            header={item.header}
            className={item.className}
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



