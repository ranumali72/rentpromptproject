import type { Metadata } from "next";
import Container from "@/components/ui/container";
import { fetchSeoData } from "@/services/seo/fetchSeoData";
import { jsonLdHtml } from "@/app/utils/jsonLd";
import MultiModelInterface from "@/components/generate/MultiModelInterface";

const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL ?? "https://rentprompts.com";

// ── Metadata ──────────────────────────────────────────────────────────────────
// Was a brand-inclusive plain title ("… | RentPrompts") which the root template
// doubled, plus no canonical (inherited "/"). Now: absolute title (single brand),
// self-canonical, full OG/Twitter, prod-gated robots.
export async function generateMetadata(): Promise<Metadata> {
  const meta = await fetchSeoData("image-arena");

  const fallbackTitle = "Image Arena — Compare AI Image Models";
  const fallbackDescription =
    "Compare image generations from top AI models side-by-side on RentPrompts — run the same prompt across models and vote for the best result.";
  const fallbackImage =
    "https://assets.rentprompts.com/Group%2048095914-c4de663558c0.webp";
  const canonical = `${SITE_URL}/${meta?.canonicalURL || "generate/image-arena"}`;

  if (process.env.SERVER_ENV === "prod") {
    return {
      title: { absolute: meta?.metaTitle || fallbackTitle },
      description: meta?.metaDescription || fallbackDescription,
      keywords: (Array.isArray(meta?.metaKeywords) && meta.metaKeywords.length > 0
        ? meta.metaKeywords.map((kw: string) => kw.trim()).join(", ")
        : [
            "AI image arena",
            "compare AI image models",
            "image model comparison",
            "Flux vs DALL-E",
            "best AI image generator",
          ]) as any,
      alternates: { canonical },
      openGraph: {
        title: meta?.metaTitle || fallbackTitle,
        description: meta?.metaDescription || fallbackDescription,
        url: canonical,
        siteName: "RentPrompts",
        type: "website",
        images: [
          {
            url: meta?.metaImage?.url || fallbackImage,
            alt: meta?.metaImage?.alt || "RentPrompts Image Arena",
            width: 1200,
            height: 630,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: meta?.metaTitle || fallbackTitle,
        description: meta?.metaDescription || fallbackDescription,
        images: [{ url: meta?.metaImage?.url || fallbackImage }],
      },
      robots: { index: true, follow: true },
    };
  }

  return {};
}

const imageArenaJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "RentPrompts Image Arena",
  url: `${SITE_URL}/generate/image-arena`,
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Web browser",
  description:
    "Compare image generations from top AI models side-by-side and vote for the best result on RentPrompts.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: {
    "@type": "Organization",
    name: "RentPrompts",
    url: "https://rentprompts.com/",
  },
};

export default function ImageArenaPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(imageArenaJsonLd) }}
      />
      {/* sr-only H1 — crawlable primary heading; the arena is a full-screen
          overlay with no room for a visible heading. No visual/layout change. */}
      <h1 className="sr-only">
        Image Arena — Compare AI Image Models on RentPrompts
      </h1>
      <div className="fixed inset-x-0 bottom-0 top-[var(--rp-announcement-h,0px)] z-40 bg-background">
        <Container className="h-full">
          <MultiModelInterface />
        </Container>
      </div>
    </>
  );
}
