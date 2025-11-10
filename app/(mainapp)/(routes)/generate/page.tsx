import React, { Suspense } from "react";
import { Metadata } from "next";
import Loader from "@/components/Loader";
import Container from "@/components/ui/container";
import DynamicSquareBackground from "@/components/landingWiget";
import SolidBento from "@/components/ui/bentogrid";
import HeroBoxes from "@/components/ui/userprofile/heroBox";
import { fetchSeoData } from "@/services/seo/fetchSeoData";

export async function generateMetadata(): Promise<Metadata> {
  const meta = await fetchSeoData("generate");
  if (process.env.SERVER_ENV === "prod") {
    return {
      title: {
        absolute: meta?.metaTitle || "Generate Text, Images, Audio & Video",
      },
      description:
        meta?.metaDescription ||
        "Create text, images, videos, music, and 3D models with AI-powered tools at RentPrompts. No subscriptions, just creativity.",
      alternates: {
        canonical: `${process.env.NEXT_PUBLIC_SERVER_URL}/${
          meta?.canonicalURL || "generate"
        }`,
      },
      keywords: (Array.isArray(meta?.metaKeywords) &&
        meta.metaKeywords.length > 0 &&
        meta.metaKeywords.map((kw: string) => kw.trim())) || [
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
        "Advanced generative tools",
      ],
      openGraph: {
        title:
          meta?.metaTitle ||
          "Generate Text, Images, Audio & Video | Rentprompts",
        description:
          meta?.metaDescription ||
          "Create text, images, videos, music, and 3D models with AI-powered tools at RentPrompts. No subscriptions, just creativity.",
        url: `${process.env.NEXT_PUBLIC_SERVER_URL}/${
          meta?.canonicalURL || "generate"
        }`,
        siteName: "Rentprompt.com",
        images: [
          {
            url:
              meta?.metaImage?.url ||
              "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg",
            alt:
              meta?.metaImage?.alt || "Rentprompts - Generative AI Marketplace",
          },
        ],
      },
      twitter: {
        card: meta?.twitterCard || "summary_large_image",
        title: meta?.metaTitle || "",
        description: meta?.metaDescription || "",
        images: [
          {
            url: meta?.metaImage?.url || "",
            alt: meta?.metaTitle || "",
          },
        ],
      },
      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
    };
  } else {
    return {};
  }
}

export default function GeneratePage() {
  return (
    <>
      {/* <Loader /> */}
      <Container>
        <div className="w-full mx-auto rounded-md overflow-hidden">
          <Suspense
            fallback={<div className="h-96 w-full bg-gray-200 animate-pulse" />}
          >
            <DynamicSquareBackground
              buttonHref="#"
              buttonHref1="#"
              buttonText=""
              buttonText1=""
              description="Your all-in-one AI playground—create text, images, audio, and videos effortlessly with top AI Models, no limits, no subscriptions!"
              tag="AI playground"
              title="Generate"
              image={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/generate_banner.webp`}
              image1=""
            />
          </Suspense>
        </div>

        <div className="mt-8">
          <SolidBento />
        </div>
        <HeroBoxes />
      </Container>
    </>
  );
}
