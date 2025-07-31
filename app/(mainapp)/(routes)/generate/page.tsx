import { Metadata } from "next";
import dynamic from "next/dynamic";
import Loader from "@/components/Loader";
import Container from "@/components/ui/container";
import DynamicSquareBackground from "@/components/landingWiget";

import SolidBento from "@/components/ui/bentogrid";
import HeroBoxes from "@/components/ui/userprofile/heroBox";

// Dynamically import heavy components with SSR disabled for better performance
// const SolidBento = dynamic(() => import("@/components/ui/bentogrid"), { ssr: false });
// const HeroBoxes = dynamic(() => import("@/components/ui/userprofile/heroBox"), { ssr: false });

export const metadata: Metadata =
  process.env.SERVER_ENV === "prod"
    ? {
        title: "Generate Text, Images, Audio & Video | Rentprompts",
        description:
          "Create text, images, videos, music, and 3D models with AI-powered tools at RentPrompts. No subscriptions, just creativity.",
        alternates: {
          canonical: "/generate",
        },
        keywords: [
          "AI content generation",
          "generative AI",
          "text generation",
          "image generation",
          "video production",
          "music generation",
          "3D model creation",
          "creative AI tools",
          "Innovative content tools",
          "Next-gen AI tools",
          "Creative AI solutions",
          "AI lab for creators",
          "Effortless AI content",
          "Advanced generative tools"
        ],
        openGraph: {
          title: "Generate Text, Images, Audio & Video | Rentprompts",
          description:
            "Create text, images, videos, music, and 3D models with AI-powered tools at RentPrompts. No subscriptions, just creativity.",
          url: "/generate",
          siteName: "Rentprompt.com",
          images: [
            {
              url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg",
            },
          ],
        },
        verification: {
          google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
        },
      }
    : {};

export default function GeneratePage() {
  return (
    <>
      <Loader />
      <Container>
        <DynamicSquareBackground
          buttonHref="#"
          buttonHref1="#"
          buttonText=""
          buttonText1=""
          description="Your all-in-one AI playground—create text, images, audio, and videos with top AI models."
          tag="AI playground"
          title="Generate"
          image={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/generate_banner.webp`}
          image1=""
        />
        <div className="mt-8">
          <SolidBento />
        </div>
        <HeroBoxes />
      </Container>
    </>
  );
}