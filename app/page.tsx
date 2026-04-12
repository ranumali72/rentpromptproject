import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";
import { Metadata } from "next";
import Hero from "@/components/home/hero";
import { BentoGridSecond } from "@/components/home/FeaturesSection";
import Herobg from "@/components/main/background/herobg";
import Why from "@/components/home/Why";
import { HowSection } from "@/components/home/howitworks";
import Counter from "@/components/main/counter";
import { Testimonials } from "@/components/home/testimonials";

import Cta from "@/components/home/Cta";
import FloatingIconsSection from "@/components/home/providers";
import { fetchSeoData } from "@/services/seo/fetchSeoData";
import Testimonial from "@/components/aboutus/testimonial";
import DiffPeople from "@/components/home/DiffPeople";
import FixesSection from "@/components/home/FixesSection";
import ProblemSection from "@/components/home/ProblemSection";
import Steps from "@/components/home/Steps";
import UnfairAdvantageSection from "@/components/home/UnfairAdvantageSection";
import YourMoveSection from "@/components/home/YourMoveSection";

// Dynamically import heavy components
const RappReel = dynamic(() => import("@/components/Rappreel"), { ssr: false });
const ProductReel = dynamic(() => import("@/components/ProductReel"), {
  ssr: false,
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

const R2_BASE = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || "https://testassets.rentprompts.com";

const Home = async () => {
  const nextCookies = cookies();
  const response = await getServerSideUser(nextCookies);
  const { user } = response;
  return (
    <>
      <div className="relative isolate container mx-auto w-full pt-32 pb-[38px] md:pt-32 md:pb-20 lg:pt-40 lg:pb-24">
        <Herobg className="absolute left-0 top-[21.5rem] sm:top-64 lg:top-24 w-full -z-20" />
        <Hero isLoggedIn={Boolean(user)} />
      </div>
      <div className="my-[38px] md:my-14">
        <BentoGridSecond />
      </div>
      
      <div className="my-[38px] md:my-14 w-full space-y-4">
        <div className="relative space-y-4">
            <Steps />
          <RappReel
            query={{ limit: 8, sort: "likes" }}
            href="/marketplace"
            title="Trending AI Apps"
            subtitle="Save time and costs with optimized AI apps designed for impactful content generation."
            user={user}
            mobileSingleCard
          />
          <ProductReel
            query={{ sort: "-likes", limit: 8 }}
            href="/products"
            title="Trending Prompts & Media"
            subtitle="Explore cutting-edge bundle of images, audio, video, and prompts with no copyright."
            user={user}
            mobileSingleCard
          />
        </div>
      </div>
     


 {/* <HowSection /> */}
     
 {/* <Why /> */}
      <ProblemSection />
      {/* <Testimonials /> */}
      <FloatingIconsSection />

     
      <FixesSection videoUrls={{
        card2: `${R2_BASE}/cursorful-video-2-5217f41d72ca.mp4`,
        card3: `${R2_BASE}/video-1775739902179-d8b261035818.mp4`,
        card4: `${R2_BASE}/cursorful-video-1775812846355-50923088530c.mp4`,
      }} />
    
      <DiffPeople />
      <UnfairAdvantageSection />
      {/* <YourMoveSection /> */}
      {/* <Testimonial /> */}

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

      <div className="my-[38px] md:my-14">
        <Cta isLoggedIn={Boolean(user)} />
      </div>


    </>
  );
};

export default Home;