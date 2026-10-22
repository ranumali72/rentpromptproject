"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import HorizontalScrollContainer from "@/components/ui/HorizontalScrollContainer";

// ── Static placeholder data ──────────────────────────────────────────────
// TODO: swap for real API data (ai-apps / models / products) once available.

type ShowcaseItem = {
  id: string;
  title: string;
  description: string;
  gradient: string;
  href: string;
  videoUrl: string;
  poster?: string;
};

const GENERATE_ITEMS: ShowcaseItem[] = [
  {
    id: "gen-1",
    title: "Qwen Image 2.1",
    description: "Generate sharp, photorealistic AI images from text prompts with Qwen Image 2.1.",
    gradient: "from-primary/30 via-primary/10 to-transparent",
    href: "/generate/image/qwen21-image-to-image",
    videoUrl: "https://assets.rentprompts.com/qwen%20image%202-93fcdccb4223.mp4",
  },
  {
    id: "gen-2",
    title: "Creator Marketplace",
    description: "Buy, sell and rent AI prompts, apps and digital products from top creators.",
    gradient: "from-chart-1/30 via-chart-1/10 to-transparent",
    href: "/marketplace",
    videoUrl: "https://assets.rentprompts.com/Creator%20Marketplace-14e6bc4e5652.mp4",
  },
  {
    id: "gen-3",
    title: "AI Games",
    description: "Play and build AI-powered games, and earn rewards while you learn.",
    gradient: "from-chart-2/30 via-chart-2/10 to-transparent",
    href: "/ai-games",
    videoUrl: "https://assets.rentprompts.com/Ai%20games-7e5ea4400d81.mp4",
  },
  {
    id: "gen-4",
    title: "All in one Generate",
    description: "Create AI images, videos and audio in one place with the best generation models.",
    gradient: "from-chart-3/30 via-chart-3/10 to-transparent",
    href: "/generate",
    videoUrl: "https://assets.rentprompts.com/All%20in%20one%20generate-9b8938275f12.mp4",
  },
  {
    id: "gen-5",
    title: "Compare Arena",
    description: "Compare top AI models side by side and pick the best output for your prompt.",
    gradient: "from-chart-4/30 via-chart-4/10 to-transparent",
    href: "/generate/image-arena",
    videoUrl: "https://assets.rentprompts.com/Compare%20Arena-de4da4c7912e.mp4",
  },
  {
    id: "gen-6",
    title: "All AI Models",
    description: "Browse every AI image, video and voice model, with pricing and live examples.",
    gradient: "from-chart-5/30 via-chart-5/10 to-transparent",
    href: "/generate/all-models",
    videoUrl: "https://assets.rentprompts.com/Alien_explorer_selecting_weapon_20260925190943_gwr_video_mvp-df5b60da1f23.mp4",
  },
];

const ShowcaseCard = ({ item, priority = false }: { item: ShowcaseItem; priority?: boolean }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);

  // Only play the video once its card is actually visible — with ~9 cards
  // sharing the same clip, autoplaying all of them at once on load stalls
  // decode/bandwidth and some never render a frame. Off-screen cards stay
  // paused (and never fetch more than metadata) until scrolled into view.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    // The video is server-rendered, so its loadeddata event can fire before
    // React hydrates and attaches onLoadedData — the card would then stay
    // opacity-0 forever. Catch up on mount.
    if (video.readyState >= 2) setIsVideoReady(true);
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
          preload={priority ? "auto" : "none"}
          onLoadedData={() => setIsVideoReady(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            isVideoReady ? "opacity-100" : "opacity-0"
          }`}
        />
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
          {GENERATE_ITEMS.map((item, index) => (
            <div
              key={item.id}
              className="flex-none w-[85vw] max-w-[340px] first:ml-4 last:mr-4 sm:w-[420px] sm:max-w-none sm:first:ml-0 sm:last:mr-0"
            >
              <ShowcaseCard item={item} priority={index < 3} />
            </div>
          ))}
        </HorizontalScrollContainer>
      </div>
    </section>
  );
};

export default ExploreTabsSection;
