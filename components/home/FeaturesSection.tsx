
"use client";

import Image from "next/image";
import { PageHeader, SectionDivider } from "../ui/typography";
import { ArrowUpRight, SquareArrowOutUpRight } from "lucide-react";
import { useState } from "react";
import { Carousel, CarouselContent, CarouselItem } from "../ui/carousel";
import Link from "next/link";

const features = [
  {
    image: "https://scale.com/_next/image?url=https%3A%2F%2Fsite-assets.plasmic.app%2F62504a0fd5e733c8bd172a6297418a11.png&w=768&q=80",
    label: "Generate",
    description: "Access leading models to effortlessly create text, images, audio, and videos in one place.",
    href: "/generate",
  },
  {
    image: "https://scale.com/_next/image?url=https%3A%2F%2Fsite-assets.plasmic.app%2Fd0be3da4a4d3d6835d01b62b3cc7a318.png&w=768&q=80",
    label: "Marketplace",
    description: "Discover, buy and sell AI prompts for all your needs.",
    href: "/marketplace",
  },
  {
    image: "https://scale.com/_next/image?url=https%3A%2F%2Fsite-assets.plasmic.app%2F62504a0fd5e733c8bd172a6297418a11.png&w=768&q=80",
    label: "AI Apps",
    description: "Create, share, and monetize AI apps in seconds.",
    href: "/ai-apps",
  },
  {
    image: "https://scale.com/_next/image?url=https%3A%2F%2Fsite-assets.plasmic.app%2Fd0be3da4a4d3d6835d01b62b3cc7a318.png&w=768&q=80",
    label: "Bounty",
    description: "Collaborate with AI engineers and bring your use cases to life.",
    href: "/bounty",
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

      {/* <SectionDivider variant="default" spacing="compact" /> */}

      {/* Cards */}
      <div className="overflow-x-auto">
        <Carousel
          opts={{
            duration: 5,
            align: "start",
            dragFree: true,
            skipSnaps: false,
            // wheelGestures: true,
          }}
        >
          <CarouselContent className="gap-8 mt-16 cursor-grab select-none touch-auto">
            {features.map((feature, idx) => (
              <CarouselItem
                key={idx}
                className="relative  max-w-[500px] rounded-sm bg-card px-2 py-10 border border-border/50 hover:border-border transition-all duration-200 cursor-pointer "
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <Link
                prefetch={true}
                href={feature.href}
                className="flex gap-2 items-center justify-center flex-shrink-0 h-full">
               
                {/* Image */}
                <div className="relative w-full max-w-[80px] aspect-square sm:max-w-[100px] md:max-w-[120px]">
                  <Image
                    src={feature.image}
                    alt={feature.label}
                    fill
                    className="object-cover"
                  />
                </div>

                {/* Text */}
                <div className="h-full">
                  <div>
                    <span className="text-secondary-foreground text-xs sm:text-sm md:text-base font-medium mb-1">
                      {feature.label}
                    </span>
                  </div>
                  <div>
                    <p className="capitalize text-muted-foreground text-lg leading-6 sm:text-xl lg:text-xl lg:leading-[27px] line-clamp-2 xl:line-clamp-3">
                      {feature.description}
                    </p>
                  </div>
                </div>

                {/* Hover Icon */}
                <div
                  className={`absolute ${
                    hoveredIndex === idx ? "bg-primary" : "bg-accent"
                  } p-3 bottom-3 right-3 border-[1px] border-border rounded-full transition-all ease-linear duration-150`}
                >
                  <ArrowUpRight size={20} className="text-primary-foreground" />
                </div>
                 </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </div>
  );
};
