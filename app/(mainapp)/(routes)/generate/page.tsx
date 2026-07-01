import { Metadata } from "next";
import Container from "@/components/ui/container";
import { fetchSeoData } from "@/services/seo/fetchSeoData";
import { jsonLdHtml } from "@/app/utils/jsonLd";
import GeneratePageContent from "@/components/generate/GeneratePageContent";

const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL ?? "https://rentprompts.com";

// Invisible structured data describing the generation tool itself (free,
// web-based, multi-model). Server-rendered, no UI is produced from this.
const generateAppJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "RentPrompts Generate",
  url: `${SITE_URL}/generate`,
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Web browser",
  description:
    "Generate text, images, video, audio, music and 3D with 60+ AI models in one place — no subscription required.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  publisher: {
    "@type": "Organization",
    name: "RentPrompts",
    url: "https://rentprompts.com/",
  },
};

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

async function getCachedReels() {
  try {
    const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || process.env.NEXT_PUBLIC_SERVER_URL || "";
    const res = await fetch(`${API_URL}/api/featured-reels?where[isActive][equals]=true&sort=order&depth=1&limit=50`, {
      next: { revalidate: 300 }
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.docs || [];
  } catch (error) {
    console.error("Failed to fetch featured reels:", error);
    return [];
  }
}

async function getCachedTrending() {
  try {
    const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || process.env.NEXT_PUBLIC_SERVER_URL || "";
    const res = await fetch(`${API_URL}/api/community-generations/gallery?page=1&limit=15&status=published&sort=-likes`, {
      next: { revalidate: 60 }
    });
    if (!res.ok) return [];
    const data = await res.json();
    
    return data.docs || [];
  } catch (error) {
    console.error("Failed to fetch trending generations:", error);
    return [];
  }
}

export default async function GeneratePage() {
  // Fetch data concurrently on the server
  const [initialReels, initialTrending] = await Promise.all([
    getCachedReels(),
    getCachedTrending(),
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(generateAppJsonLd) }}
      />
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
        
         <GeneratePageContent 
           initialReels={initialReels} 
           initialTrending={initialTrending} 
         />

      </Container>
    </>
  );
}
