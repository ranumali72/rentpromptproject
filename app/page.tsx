import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";
import Container from "@/components/ui/container";
import { Metadata } from "next";
import Hero from "@/components/home/hero";
import { BentoGridSecond }from "@/components/home/FeaturesSection";
import CurvedLoop from "@/components/home/CurvedLoop";
import Herobg from "@/components/main/background/herobg";
import RotatingText from "@/components/main/RotatingText";
import Why from "@/components/home/Why";
import { HowSection } from "@/components/home/howitworks";
import Counter from "@/components/main/counter";
import { Testimonials } from "@/components/home/testimonials";
import ModelProviders from "@/components/home/ProviderSection";
import TestimonialBg from "@/components/main/background/testimonialbg";
import Cta from "@/components/home/Cta";


// Dynamically import heavy components
const RappReel = dynamic(() => import("@/components/Rappreel"), { ssr: false });
const ProductReel = dynamic(() => import("@/components/ProductReel"), {
  ssr: false,
});

export const metadata: Metadata =
  process.env.SERVER_ENV === "prod"
    ? {
        title: {
          absolute: "One Stop Generative AI Marketplace | Rentprompts",
        },
        keywords: [
          "Rentprompts",
          "lease prompt",
          "lease AI prompt",
          "prompts",
          "sell prompts",
          "buy prompts",
          "AI prompts",
          "buy prompt",
          "sell prompt",
          "sell Al assets",
          "generate content",
          "generate images",
          "generate audio",
          "generate video",
          "generate music",
          "AI prompts",
          "monetize AI apps",
          "create AI apps",
          "learn and earn",
          "AI Bounties",
          "bounty rewards",
          "All AI Models",
          "All in one",
          "gpt-4",
          "gpt",
          "flux",
          "llama",
          "llama 3.70B",
          "sdxl",
          "pulid",
          "codeformer",
          "stable audio open",
          "stable audio",
          "stable diffusion",
          "llama vision model",
          "pay as you go",
          "relavent AI",
          "responsible AI",
          ,
          "gpt-4o",
          "gemini",
          "groq models",
          "replicate models",
          "copilot",
          "AI apps",
          "Free AI Apps",
          "Free Prompts",
          "Free AI Courses",
          "Free AI Learning Materials",
          "create content with AI",
          "Branding and Marketing with AI",
          "generate lead with AI",
          "AI in finance",
          "AI in healthcare",
          "AI in awareness",
          "AI for content creation",
          "AI for automations",
          "Rent prompts",
          "lease prompts",
          "no code AI App builder",
          "AI Agents",
          "generate audio",
          "generate music",
          "generate images",
          "edit images",
          "enhance images",
          "generate vedio",
          "generate 3D",
          "generate text",
          "text to image",
          "text to audio",
          "text to music",
          "no subscription AI tools",
          "easy AI tools",
          "AI use cases",
          "fast AI prototyping",
          "fast POCs",
        ],
        alternates: {
          canonical: "/",
        },
        description:
          "Create, Explore and Monetize AI Apps. Generate and Sell Assets, Images, Audio, Video and Prompts. Learn with Community and Earn with AI Bounties ",
        openGraph: {
          title: "One Stop Generative AI Marketplace | Rentprompts",
          description:
            "Create, Explore and Monetize AI Apps. Generate and Sell Assets, Images, Audio, Video and Prompts. Learn with Community and Earn with AI Bounties.",
          url: "/",
          siteName: "Rentprompts",
          images: [
            {
              url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp",
            },
          ],
        },
        twitter: {
          card: "summary_large_image",
        },
        verification: {
          google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
        },
        robots: {
          index: true,
          follow: true,
        },
      }
    : null;

const Home = async () => {
  const nextCookies = cookies();
  const response = await getServerSideUser(nextCookies);
  const { user } = response;
  return (
    <>
      
      <div className="relative isolate container mx-auto w-full py-32 md:py-32 lg:py-40">
        <Herobg className="absolute left-0 top-80 sm:top-64 lg:top-12 w-full -z-20"/>
        <Hero />
        {/* <CurvedLoop 
            marqueeText="Be ✦ Creative ✦ With ✦ Rent ✦ Prompts ✦"
            speed={3}
            curveAmount={300}
            direction="right"
            interactive={true}
            className="custom-text-style"
        /> */}
      </div>
      <BentoGridSecond />
        <div className="w-full pt-20 md:pt-32 space-y-4 mx-4">
          <div className="relative space-y-4">
            <RappReel
              query={{ limit: 8, sort: "likes" }}
              href="/marketplace"
              title="Trending AI Apps"
              subtitle="Save time and costs with optimized AI apps designed for impactful content generation."
              user={user}
            />
            <ProductReel
              query={{ sort: "-likes", limit: 8 }}
              href="/marketplace"
              title="Trending Products"
              subtitle="Explore cutting-edge bundle of images, audio, video, and prompts with no copyright."
              user={user}
            />
          </div>
        </div>
        <Why />
        <HowSection />
        <Counter
          value={286743}
          places={[100000,10000,1000,100, 10, 1]}
          fontSize={150}
          padding={5}
          gap={10}
          textColor="white"
          fontWeight={900}
        />
        <Testimonials />
        <ModelProviders /> 
        <Cta />   
    </>
  );
};

export default Home;
