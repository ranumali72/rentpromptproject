import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { Metadata } from "next";
import Hero from "@/components/home/hero";
import { FeaturesSection } from "@/components/home/FeaturesSection";

// Dynamically import heavy components
const HeroSlider = dynamic(() => import("@/components/home/heroSlider"), {
  ssr: false,
});
const RappReel = dynamic(() => import("@/components/Rappreel"), { ssr: false });
const ProductReel = dynamic(() => import("@/components/ProductReel"), {
  ssr: false,
});
const WhoWeAre = dynamic(() => import("@/components/home/whoweare"), {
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
  console.log("user>>", user);
  return (
    <>
    {/* <Loader/> */}
      <div className="md:min-h-screen flex justify-center">
        <Hero />
      </div>
      {/* <div className="relative  bg-background mb-2 md:mb-4">
        <HeroSlider />
      </div> */}
      
      <Container>
        <div className="px-0 md:px-4">
          <FeaturesSection />
        </div>
      </Container>

      <Container>
        <Loader />
        <div className="space-y-8 sm:space-y-12">
          <div className="relative space-y-8 sm:space-y-12">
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
          <WhoWeAre />
        </div>
      </Container>
    </>
  );
};

export default Home;
