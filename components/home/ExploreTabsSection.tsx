"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import HorizontalScrollContainer from "@/components/ui/HorizontalScrollContainer";

// ── Static placeholder data ──────────────────────────────────────────────
// TODO: swap for real API data (ai-apps / models / products) once available.

type ShowcaseItem = {
  id: string;
  title: string;
  description: string;
  tag?: string;
  gradient: string;
  href: string;
  videoUrl: string;
  poster?: string;
};

// Placeholder background video — swap per item with real clips once available.
const PLACEHOLDER_VIDEO_URL ="https://assets.rentprompts.com/seedance_2_5_explore_image-e11df8090a9a.mp4"

const GENERATE_ITEMS: ShowcaseItem[] = [
  {
    id: "gen-1",
    title: "Faceless Studio",
    description: "A complete faceless channel from a single topic.",
    tag: "NEW",
    gradient: "from-primary/30 via-primary/10 to-transparent",
    href: "/ai-apps",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "gen-2",
    title: "Image Generator",
    description: "Turn a simple prompt into studio-quality images.",
    gradient: "from-chart-1/30 via-chart-1/10 to-transparent",
    href: "/ai-apps",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "gen-3",
    title: "AI Voiceover",
    description: "Generate natural sounding voiceovers in seconds.",
    tag: "40% OFF",
    gradient: "from-chart-2/30 via-chart-2/10 to-transparent",
    href: "/ai-apps",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "gen-4",
    title: "Auto Video Editor",
    description: "Script to edited video, fully automated.",
    gradient: "from-chart-3/30 via-chart-3/10 to-transparent",
    href: "/ai-apps",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "gen-5",
    title: "AI Agent Builder",
    description: "Build and deploy custom AI agents, no code needed.",
    tag: "NEW",
    gradient: "from-chart-4/30 via-chart-4/10 to-transparent",
    href: "/ai-apps",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
];

const MODELS_PRODUCTS_ITEMS: ShowcaseItem[] = [
  {
    id: "mp-1",
    title: "All AI Models",
    description: "Explore every generation model available on the platform.",
    gradient: "from-chart-5/30 via-chart-5/10 to-transparent",
    href: "/marketplace",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "mp-2",
    title: "Trending Prompts",
    description: "Hand picked prompts from top creators this week.",
    tag: "HOT",
    gradient: "from-primary/30 via-primary/10 to-transparent",
    href: "/marketplace",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "mp-3",
    title: "Digital Products",
    description: "Templates, presets and assets ready to use today.",
    gradient: "from-chart-1/30 via-chart-1/10 to-transparent",
    href: "/products",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "mp-4",
    title: "AI Academy Courses",
    description: "Learn to build and sell with AI, step by step.",
    tag: "40% OFF",
    gradient: "from-chart-2/30 via-chart-2/10 to-transparent",
    href: "/ai-academy",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "mp-5",
    title: "Design Presets",
    description: "Curated style presets for consistent, on-brand output.",
    gradient: "from-chart-3/30 via-chart-3/10 to-transparent",
    href: "/products",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
];

const ALL_ITEMS: ShowcaseItem[] = [...GENERATE_ITEMS, ...MODELS_PRODUCTS_ITEMS];

const ShowcaseCard = ({ item }: { item: ShowcaseItem }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);

  // Only play the video once its card is actually visible — with ~9 cards
  // sharing the same clip, autoplaying all of them at once on load stalls
  // decode/bandwidth and some never render a frame. Off-screen cards stay
  // paused (and never fetch more than metadata) until scrolled into view.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      // 200px rootMargin so the video starts loading/playing a little before
      // it actually scrolls into view, instead of popping in late.
      { threshold: 0.3, rootMargin: "200px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <Link
      href={item.href}
      // max-md overrides cancel the global mobile `.bg-card { margin; padding }`
      // rule in layout.css, which otherwise insets the image and widens the gap.
      className="group/card block h-full overflow-hidden bg-card transition-opacity hover:opacity-90 max-md:!m-0 max-md:!p-0"
    >
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-gradient-to-br ${item.gradient}`}
      >
        {/* The video stays opacity-0 (instead of relying on the gradient
            showing "through" it) because an unloaded <video> paints an opaque
            black frame by default — it would otherwise hide the gradient
            placeholder rather than let it show behind. */}
        <video
          ref={videoRef}
          src={item.videoUrl}
          poster={item.poster}
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedData={() => setIsVideoReady(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            isVideoReady ? "opacity-100" : "opacity-0"
          }`}
        />

        {item.tag && (
          <Badge
            variant="default"
            className="absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold"
          >
            {item.tag}
          </Badge>
        )}
      </div>

      <div className="space-y-1 bg-card p-4 max-md:!m-0">
        <h3 className="text-sm font-bold uppercase tracking-wide text-foreground transition-colors duration-200 group-hover/card:text-foreground/80">
          {item.title}
        </h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {item.description}
        </p>
      </div>
    </Link>
  );
};

// Card width is tuned so exactly 3 cards sit inside the max-w-7xl row on
// desktop (3 * 420 + 2 * 8 gap ≈ 1276px), edge to edge with a thin gutter
// instead of rounded, spaced-out tiles.
const CARD_WIDTH = 420;

const ExploreTabsSection = () => {
  return (
    <section className="pt-12 sm:pt-14 md:pt-10 pb-0">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        

        <HorizontalScrollContainer
          cardWidth={CARD_WIDTH}
          gap={8}
          mobileGap={10}
          showGradients
          showScrollButtons
          matchMarketplaceGridCardWidth
          scrollButtonTopClass="top-[92px] sm:top-[118px]"
          className="relative"
        >
          {ALL_ITEMS.map((item) => (
            <div
              key={item.id}
              className="flex-none w-[85vw] max-w-[340px] first:ml-4 last:mr-4 sm:w-[420px] sm:max-w-none sm:first:ml-0 sm:last:mr-0"
            >
              <ShowcaseCard item={item} />
            </div>
          ))}
        </HorizontalScrollContainer>
      </div>
    </section>
  );
};

export default ExploreTabsSection;
