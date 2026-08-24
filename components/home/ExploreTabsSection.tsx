import Link from "next/link";
import {
  ChevronRight,
  Sparkles,
  Wand2,
  Bot,
  Video,
  ImageIcon,
  Music4,
  Boxes,
  ShoppingBag,
  BookOpen,
  Palette,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import HorizontalScrollContainer from "@/components/ui/HorizontalScrollContainer";

// ── Static placeholder data ──────────────────────────────────────────────
// TODO: swap for real API data (ai-apps / models / products) once available.

type ShowcaseItem = {
  id: string;
  title: string;
  description: string;
  tag?: string;
  icon: React.ElementType;
  gradient: string;
  href: string;
  videoUrl: string;
};

// Placeholder background video — swap per item with real clips once available.
const PLACEHOLDER_VIDEO_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

const GENERATE_ITEMS: ShowcaseItem[] = [
  {
    id: "gen-1",
    title: "Faceless Studio",
    description: "A complete faceless channel from a single topic.",
    tag: "NEW",
    icon: Video,
    gradient: "from-primary/30 via-primary/10 to-transparent",
    href: "/ai-apps",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "gen-2",
    title: "Image Generator",
    description: "Turn a simple prompt into studio-quality images.",
    icon: ImageIcon,
    gradient: "from-chart-1/30 via-chart-1/10 to-transparent",
    href: "/ai-apps",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "gen-3",
    title: "AI Voiceover",
    description: "Generate natural sounding voiceovers in seconds.",
    tag: "40% OFF",
    icon: Music4,
    gradient: "from-chart-2/30 via-chart-2/10 to-transparent",
    href: "/ai-apps",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "gen-4",
    title: "Auto Video Editor",
    description: "Script to edited video, fully automated.",
    icon: Wand2,
    gradient: "from-chart-3/30 via-chart-3/10 to-transparent",
    href: "/ai-apps",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "gen-5",
    title: "AI Agent Builder",
    description: "Build and deploy custom AI agents, no code needed.",
    tag: "NEW",
    icon: Bot,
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
    icon: Boxes,
    gradient: "from-chart-5/30 via-chart-5/10 to-transparent",
    href: "/marketplace",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "mp-2",
    title: "Trending Prompts",
    description: "Hand picked prompts from top creators this week.",
    tag: "HOT",
    icon: Sparkles,
    gradient: "from-primary/30 via-primary/10 to-transparent",
    href: "/marketplace",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "mp-3",
    title: "Digital Products",
    description: "Templates, presets and assets ready to use today.",
    icon: ShoppingBag,
    gradient: "from-chart-1/30 via-chart-1/10 to-transparent",
    href: "/products",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "mp-4",
    title: "AI Academy Courses",
    description: "Learn to build and sell with AI, step by step.",
    tag: "40% OFF",
    icon: BookOpen,
    gradient: "from-chart-2/30 via-chart-2/10 to-transparent",
    href: "/ai-academy",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
  {
    id: "mp-5",
    title: "Design Presets",
    description: "Curated style presets for consistent, on-brand output.",
    icon: Palette,
    gradient: "from-chart-3/30 via-chart-3/10 to-transparent",
    href: "/products",
    videoUrl: PLACEHOLDER_VIDEO_URL,
  },
];

const ALL_ITEMS: ShowcaseItem[] = [...GENERATE_ITEMS, ...MODELS_PRODUCTS_ITEMS];

const ShowcaseCard = ({ item }: { item: ShowcaseItem }) => {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className="group/card block h-full overflow-hidden rounded-2xl border border-border/60 bg-card transition-colors hover:border-border"
    >
      <div
        className={`relative flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br ${item.gradient} sm:h-48`}
      >
        <video
          src={item.videoUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />

        {item.tag && (
          <Badge
            variant="default"
            className="absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold"
          >
            {item.tag}
          </Badge>
        )}
        <Icon className="relative h-12 w-12 text-white/90 transition-transform duration-300 group-hover/card:scale-110" />
      </div>

      <div className="space-y-1 p-4">
        <h3 className="text-sm font-bold uppercase tracking-wide text-foreground">
          {item.title}
        </h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {item.description}
        </p>
        <span className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-primary opacity-0 transition-opacity duration-200 group-hover/card:opacity-100">
          Try now <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
};

// Card width is tuned so exactly 3 cards sit inside the max-w-7xl row on
// desktop (3 * 370 + 2 * 16 gap ≈ 1142px), with a peek of the 4th card
// hinting there's more to scroll.
const CARD_WIDTH = 370;

const ExploreTabsSection = () => {
  return (
    <section className="py-8 sm:py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        

        <HorizontalScrollContainer
          cardWidth={CARD_WIDTH}
          gap={16}
          showGradients
          showScrollButtons
          className="relative"
        >
          {ALL_ITEMS.map((item) => (
            <div
              key={item.id}
              className="flex-none w-[85vw] max-w-[300px] sm:w-[370px] sm:max-w-none"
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
