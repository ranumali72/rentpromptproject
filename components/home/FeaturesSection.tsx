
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
  const containerRef = useRef<HTMLDivElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  // Marquee-style continuous scroll using transform
  useEffect(() => {
    const container = containerRef.current;
    const scroller = scrollerRef.current;
    if (!container || !scroller) return;

    let animationFrameId = 0;
    let currentTranslateX = 0;
    const speed = 0.8; // pixels per frame @ ~60fps; tune for taste

    // Duplicate children if only one set was rendered (we already render 2x in JSX, this is safety)
    const firstSetWidth = scroller.scrollWidth / 2;

    const animate = () => {
      if (!isPaused) {
        currentTranslateX -= speed;
        if (Math.abs(currentTranslateX) >= firstSetWidth) {
          currentTranslateX = 0; // seamless reset
        }
        scroller.style.transform = `translateX(${currentTranslateX}px)`;
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPaused]);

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
      <div
        className="overflow-hidden"
        ref={containerRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div ref={scrollerRef} className="flex gap-8 mt-16 will-change-transform">
          {features.concat(features).map((feature, idx) => (
            <div
              key={idx}
              className="relative max-w-[500px] rounded-sm bg-card px-2 py-10 border border-border/50 hover:border-border transition-all duration-200 cursor-pointer flex-shrink-0"
              onMouseEnter={() => { setHoveredIndex(idx % features.length); setIsPaused(true); }}
              onMouseLeave={() => { setHoveredIndex(null); setIsPaused(false); }}
            >
              <Link prefetch={true} href={feature.href} className="flex gap-2 items-center justify-center flex-shrink-0 h-full">
                {/* Image */}
                <div className="relative w-full max-w-[80px] aspect-square sm:max-w-[100px] md:max-w-[120px]">
                  <Image src={feature.image} alt={feature.label} fill className="object-cover" />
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
                <div className={`absolute ${hoveredIndex === (idx % features.length) ? "bg-primary" : "bg-accent"} p-3 bottom-3 right-3 border-[1px] border-border rounded-full transition-all ease-linear duration-150`}>
                  <ArrowUpRight size={20} className="text-primary-foreground" />
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
