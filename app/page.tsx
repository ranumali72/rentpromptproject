import dynamic from "next/dynamic";
import { Metadata } from "next";

// ── Above-fold: static imports (render immediately as server HTML) ──────────
import Hero from "@/components/home/hero";
import { BentoGridSecond } from "@/components/home/FeaturesSection";
import Herobg from "@/components/main/background/herobg";
import { fetchSeoData } from "@/services/seo/fetchSeoData";
import ExploreTabsSection from "@/components/home/ExploreTabsSection";
import SignupDiscountBanner from "@/components/home/SignupDiscountBanner";
import TopEarnerWidget from "@/components/home/TopEarnerWidget";

// ── Loading fallbacks for the dynamic imports below ──────────────────────────
// Each `dynamic(..., { ssr: false })` renders NOTHING while its chunk is
// still downloading. With no fallback, that gap collapses to zero height,
// so the flex-1 <main> in LayoutWrapper shrinks to ~one viewport and the
// footer (its next sibling) flashes into view right under the hero until
// the chunks arrive. These reserve roughly the real section height so the
// page doesn't collapse and the footer stays where it belongs.
const ReelSkeleton = () => (
  <div className="py-8 sm:py-16 md:py-20">
    <div className="max-w-[80rem] mx-auto max-md:px-4 sm:px-6 mb-6 sm:mb-8">
      <div className="h-7 w-56 bg-card/30 animate-pulse rounded-md" />
    </div>
    <div className="max-w-[80rem] mx-auto max-md:px-4 sm:px-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={`h-[350px] w-full bg-card/30 animate-pulse rounded-xl border border-border/50 ${
              i >= 2 ? "hidden lg:block" : ""
            }`}
          />
        ))}
      </div>
    </div>
  </div>
);
const BlockSkeleton = (heightClass: string) => () => (
  <div className={`w-full bg-card/20 animate-pulse rounded-xl ${heightClass}`} />
);

// ── Below-fold: dynamic imports (code-split, reduces initial JS bundle / TBT)
// Each import becomes its own chunk — Framer Motion for each section is NOT
// parsed until React renders that component, so the main thread stays free.
const Steps = dynamic(() => import("@/components/home/Steps"), { ssr: false });
const RappReel = dynamic(() => import("@/components/Rappreel"), { ssr: false, loading: ReelSkeleton });
const ProductReel = dynamic(() => import("@/components/ProductReel"), { ssr: false, loading: ReelSkeleton });
const LatestModelsReel = dynamic(() => import("@/components/home/LatestModelsReel"), { ssr: false, loading: ReelSkeleton });
const ProblemSection = dynamic(() => import("@/components/home/ProblemSection"), { ssr: false });
const FloatingIconsSection = dynamic(() => import("@/components/home/providers"), {
  ssr: false,
  loading: BlockSkeleton("min-h-[500px] md:min-h-[650px]"),
});
const FixesSection = dynamic(() => import("@/components/home/FixesSection"), {
  ssr: false,
  loading: BlockSkeleton("min-h-[400px] md:min-h-[500px]"),
});
const DiffPeople = dynamic(() => import("@/components/home/DiffPeople"), { ssr: false });
const UnfairAdvantageSection = dynamic(() => import("@/components/home/UnfairAdvantageSection"), { ssr: false });
const Counter = dynamic(() => import("@/components/main/counter"), {
  ssr: false,
  loading: BlockSkeleton("min-h-[120px] sm:min-h-[160px]"),
});
const Cta = dynamic(() => import("@/components/home/Cta"), {
  ssr: false,
  loading: BlockSkeleton("min-h-[350px] md:min-h-[450px]"),
});

// export async function generateMetadata(): Promise<Metadata> {
//   process.env.SERVER_ENV === "prod"
//     ? {
//         title: {
//           absolute: "One Stop Generative AI Marketplace | Rentprompts",
//         },
//         keywords: [
//           "Rentprompts",
//           "lease prompt",
//           "lease AI prompt",
//           "prompts",
//           "sell prompts",
//           "buy prompts",
//           "AI prompts",
//           "buy prompt",
//           "sell prompt",
//           "sell Al assets",
//           "generate content",
//           "generate images",
//           "generate audio",
//           "generate video",
//           "generate music",
//           "AI prompts",
//           "monetize AI apps",
//           "create AI apps",
//           "learn and earn",
//           "AI Bounties",
//           "bounty rewards",
//           "All AI Models",
//           "All in one",
//           "gpt-4",
//           "gpt",
//           "flux",
//           "llama",
//           "llama 3.70B",
//           "sdxl",
//           "pulid",
//           "codeformer",
//           "stable audio open",
//           "stable audio",
//           "stable diffusion",
//           "llama vision model",
//           "pay as you go",
//           "relavent AI",
//           "responsible AI",
//           ,
//           "gpt-4o",
//           "gemini",
//           "groq models",
//           "replicate models",
//           "copilot",
//           "AI apps",
//           "Free AI Apps",
//           "Free Prompts",
//           "Free AI Courses",
//           "Free AI Learning Materials",
//           "create content with AI",
//           "Branding and Marketing with AI",
//           "generate lead with AI",
//           "AI in finance",
//           "AI in healthcare",
//           "AI in awareness",
//           "AI for content creation",
//           "AI for automations",
//           "Rent prompts",
//           "lease prompts",
//           "no code AI App builder",
//           "AI Agents",
//           "generate audio",
//           "generate music",
//           "generate images",
//           "edit images",
//           "enhance images",
//           "generate vedio",
//           "generate 3D",
//           "generate text",
//           "text to image",
//           "text to audio",
//           "text to music",
//           "no subscription AI tools",
//           "easy AI tools",
//           "AI use cases",
//           "fast AI prototyping",
//           "fast POCs",
//         ],
//         alternates: {
//           canonical: "/",
//         },
//         description:
//           "Create, Explore and Monetize AI Apps. Generate and Sell Assets, Images, Audio, Video and Prompts. Learn with Community and Earn with AI Bounties ",
//         openGraph: {
//           title: "One Stop Generative AI Marketplace | Rentprompts",
//           description:
//             "Create, Explore and Monetize AI Apps. Generate and Sell Assets, Images, Audio, Video and Prompts. Learn with Community and Earn with AI Bounties.",
//           url: "/",
//           siteName: "Rentprompts",
//           images: [
//             {
//               url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp",
//             },
//           ],
//         },
//         twitter: {
//           card: "summary_large_image",
//         },
//         verification: {
//           google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
//         },
//         robots: {
//           index: true,
//           follow: true,
//         },
//       }
//     : null;
//     }

export async function generateMetadata(): Promise<Metadata> {
  try {
    // Fetch SEO data safely
    const meta = await fetchSeoData("home").catch(() => null);

    // Fallback values (safe defaults)
    const fallbackTitle = "One Stop Generative AI Marketplace | Rentprompts";
    const fallbackDesc =
      "Create, Explore and Monetize AI Apps. Generate and Sell Assets, Images, Audio, Video and Prompts.";
    const fallbackImage =
      "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

    // Only enable metadata in PRODUCTION
    const isProd = process.env.SERVER_ENV === "prod";

    if (!isProd) {
      // Return minimal, safe metadata (no dynamic elements)
      return {
        title: "Rentprompts",
        description: fallbackDesc,
      };
    }

    return {
      title: {
        absolute: meta?.metaTitle || fallbackTitle,
      },
      description: meta?.metaDescription || fallbackDesc,

      // MUST be array, NOT string
      keywords:
        Array.isArray(meta?.metaKeywords) && meta.metaKeywords.length > 0
          ? meta.metaKeywords
          : [],

      alternates: {
        canonical: meta?.canonicalURL || "https://rentprompts.com/",
      },

      openGraph: {
        title: meta?.metaTitle || fallbackTitle,
        description: meta?.metaDescription || fallbackDesc,
        url: meta?.canonicalURL || "https://rentprompts.com/",
        siteName: meta?.ogSiteName || "Rentprompts",
        images: [
          {
            url: meta?.metaImage?.url || fallbackImage,
            alt: meta?.metaImage?.alt || fallbackTitle,
            width: 1200,
            height: 630,
          },
        ],
        type: meta?.ogType || "website",
        locale: meta?.ogLocale || "en_US",
      },

      twitter: {
        card: meta?.twitterCard || "summary_large_image",
        title: meta?.metaTitle || fallbackTitle,
        description: meta?.metaDescription || fallbackDesc,
        images: [meta?.metaImage?.url || fallbackImage],
        site: meta?.twitterSite || "@rentprompts",
      },

      robots: {
        index: true,
        follow: true,
      },
    };
  } catch (error) {
    console.error("Metadata generation error:", error);

    // FINAL fallback — guaranteed safe metadata
    return {
      title: "Rentprompts | Generative AI Marketplace",
      description:
        "Create, Explore and Monetize AI Apps. Generate and Sell Assets, Images, Audio, Video and Prompts.",
      robots: { index: true, follow: true },
    };
  }
}

const Home = () => {
  return (
    <>
      <div className="mt-3 md:mt-5 mb-[38px] md:mb-14 w-full space-y-4">
        <div className="relative space-y-4">



          <ExploreTabsSection />
           <SignupDiscountBanner />
           

           <div className="my-[38px] md:my-14">
        <Counter
          value={286743}
          places={[100000, 10000, 1000, 100, 10, 1]}
          fontSize={150}
          padding={5}
          gap={10}
          textColor="white"
          fontWeight={900}
        />
      </div>

 <ProductReel
            query={{ sort: "trending", limit: 12 }}
            href="/products"
            title="Trending Products"
            subtitle="Explore cutting-edge bundle of images, audio, video, and prompts with no copyright."
            mobileSingleCard
            compactGap
          />
          <TopEarnerWidget />
          <RappReel
            query={{ limit: 12, sort: "trending" }}
            href="/marketplace"
            title="Trending AI Apps"
            subtitle="Save time and costs with optimized AI apps designed for impactful content generation."
            mobileSingleCard
            compactGap
          />
          <FloatingIconsSection />
          <LatestModelsReel />
        </div>
      </div>
     


 {/* <HowSection /> */}

      {/* <ProblemSection /> */}
      {/* <Testimonials /> */}
     

     
      <FixesSection />
    
      {/* <DiffPeople /> */}
      {/* <UnfairAdvantageSection /> */}
      {/* <YourMoveSection /> */}
      {/* <Testimonial /> */}

      

      <div className="my-[38px] md:my-14">
        <Cta isLoggedIn={false} />
      </div>


    </>
  );
};

export default Home;