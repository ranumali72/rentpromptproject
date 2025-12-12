import React, { Suspense } from "react";
import { Metadata } from "next";
import Loader from "@/components/Loader";
import Container from "@/components/ui/container";
import DynamicSquareBackground from "@/components/landingWiget";
import SolidBento from "@/components/ui/bentogrid";
import HeroBoxes from "@/components/ui/userprofile/heroBox";
import { fetchSeoData } from "@/services/seo/fetchSeoData";
import GeneratePageContent from "@/components/generate/GeneratePageContent";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const meta = await fetchSeoData("generate");

    const title =
      meta?.metaTitle || "Generate Text, Images, Audio & Video | RentPrompts";

    const description =
      meta?.metaDescription ||
      "Create text, images, videos, music, and 3D models with AI-powered tools at RentPrompts.";

    const canonicalBase = process.env.NEXT_PUBLIC_SERVER_URL || "";

    const canonicalUrl = `${canonicalBase}/${meta?.canonicalURL || "generate"}`;

    const metaImageUrl =
      meta?.metaImage?.url ||
      "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg";

    const metaImageAlt =
      meta?.metaImage?.alt || "Rentprompts - Generative AI Marketplace";

    const keywords =
      Array.isArray(meta?.metaKeywords) && meta.metaKeywords.length > 0
        ? meta.metaKeywords.map((k: string) => k.trim())
        : [
            "AI content generation",
            "generative AI",
            "text generation",
            "image generation",
            "video production",
          ];

    return {
      title: { absolute: title },
      description,
      alternates: {
        canonical: canonicalUrl,
      },
      keywords,
      openGraph: {
        title,
        description,
        url: canonicalUrl,
        siteName: "RentPrompts.com",
        images: [{ url: metaImageUrl, alt: metaImageAlt }],
      },
      twitter: {
        card: meta?.twitterCard || "summary_large_image",
        title,
        description,
        images: [{ url: metaImageUrl, alt: title }],
      },
      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
    };
  } catch (err) {
    console.error("Metadata fetch failed:", err);

    // 🔥 SAFE fallback so production never crashes
    return {
      title: "Generate - RentPrompts",
      description: "Create content using AI tools.",
    };
  }
}

export default function GeneratePage() {
  return (
    <>
      <Container>
        {/* <div className="w-full mx-auto rounded-md overflow-hidden">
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
        <HeroBoxes /> */}
        
         <GeneratePageContent />
         <HeroBoxes/>

      </Container>
    </>
  );
}
