
"use client";

import Image from "next/image";
import { PageHeader, SectionDivider } from "../ui/typography";
import { ArrowUpRight, SquareArrowOutUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const features = [
  {
    image: "https://scale.com/_next/image?url=https%3A%2F%2Fsite-assets.plasmic.app%2F62504a0fd5e733c8bd172a6297418a11.png&w=768&q=80",
    label: "Generate",
    description: "Access leading models to effortlessly create text, images, audio, and videos in one place.",
    href: "/generate",
    gradient: "from-blue-500 via-pink-500 to-purple-600"
  },
  {
    image: "https://scale.com/_next/image?url=https%3A%2F%2Fsite-assets.plasmic.app%2Fd0be3da4a4d3d6835d01b62b3cc7a318.png&w=768&q=80",
    label: "Marketplace",
    description: "Discover, buy and sell AI prompts for all your needs.",
    href: "/marketplace",
    gradient: "from-yellow-400 via-blue-400 to-gray-300"
  },
  {
    image: "https://scale.com/_next/image?url=https%3A%2F%2Fsite-assets.plasmic.app%2F62504a0fd5e733c8bd172a6297418a11.png&w=768&q=80",
    label: "Community",
    description: "Explore a dynamic hub where innovation, collaboration, and cutting-edge AI technology converge.",
    href: "/ai-apps",
    gradient: "from-green-400 via-blue-500 to-green-300"
  },
  {
    image: "https://scale.com/_next/image?url=https%3A%2F%2Fsite-assets.plasmic.app%2Fd0be3da4a4d3d6835d01b62b3cc7a318.png&w=768&q=80",
    label: "Bounty",
    description: "Collaborate with AI engineers and bring your use cases to life.",
    href: "/bounty",
    gradient: "from-blue-400 via-gray-300 to-blue-300"
  },
]

export const FeaturesSection = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <div className="mx-4 md:mx-12 my-16 md:my-24">
      <div className="mb-8">
        <PageHeader
          title={"Frontier AI Research"}
          subtitle={
            "SEAL (Safety, Evaluations, and Alignment Lab) is our research initiative through challenging private evaluations and novel research."
          }
          titleLevel={3}
          titleVariant="default"
          className="space-y-1"
        />
      </div>

      {/* Cards Grid - OpenAI Style */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-8 sm:mt-16">
        {features.map((feature, idx) => (
          <div
            key={idx}
            className="group relative overflow-hidden rounded-xl bg-gradient-to-br p-6 border border-white/10 hover:border-white/20 transition-all duration-300 cursor-pointer transform hover:-translate-y-1 hover:shadow-2xl"
            style={{
              background: `linear-gradient(135deg, var(--tw-gradient-stops))`,
            }}
            onMouseEnter={() => setHoveredIndex(idx)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <Link prefetch={true} href={feature.href} className="block h-full">
              {/* Gradient Background */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-90 group-hover:opacity-100 transition-opacity duration-300`} />
              
              {/* Content */}
              <div className="relative z-10 h-full flex flex-col">
                {/* Title */}
                <h3 className="text-white font-bold text-lg mb-2">
                  {feature.label}
                </h3>
                
                {/* Description */}
                <p className="text-white/90 text-sm leading-relaxed mb-4 flex-grow">
                  {feature.description}
                </p>
                
                {/* Arrow Icon - Same theme as AI Studio button */}
                <div className="mt-auto">
                  <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110 shadow-lg">
                    <ArrowUpRight size={18} className="text-white" />
                  </div>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};
