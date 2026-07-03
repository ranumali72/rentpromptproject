import type { Metadata } from "next";
import { fetchSeoData } from "@/services/seo/fetchSeoData";
import { jsonLdHtml } from "@/app/utils/jsonLd";

const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL ?? "https://rentprompts.com";

// ── Metadata ──────────────────────────────────────────────────────────────────
// The text-arena page.tsx is a large client component, which cannot export
// metadata — so the route inherited the root's generic title and "/" canonical.
// This server-component layout supplies per-route metadata without touching the
// client page at all.
export async function generateMetadata(): Promise<Metadata> {
  const meta = await fetchSeoData("text-arena");

  const fallbackTitle = "Text Arena — Compare AI Text Models | RentPrompts";
  const fallbackDescription =
    "Compare responses from top AI text models side-by-side on RentPrompts — run one prompt across GPT, Gemini, Claude, Llama and more, then pick the best.";
  const fallbackImage =
    "https://assets.rentprompts.com/Group%2048095914-c4de663558c0.webp";
  const canonical = `${SITE_URL}/${meta?.canonicalURL || "generate/text-arena"}`;

  if (process.env.SERVER_ENV === "prod") {
    return {
      title: { absolute: meta?.metaTitle || fallbackTitle },
      description: meta?.metaDescription || fallbackDescription,
      keywords: (Array.isArray(meta?.metaKeywords) && meta.metaKeywords.length > 0
        ? meta.metaKeywords.map((kw: string) => kw.trim()).join(", ")
        : [
            "AI text arena",
            "compare AI text models",
            "LLM comparison",
            "GPT vs Gemini vs Claude",
            "best AI model",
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
            alt: meta?.metaImage?.alt || "RentPrompts Text Arena",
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

const textArenaJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "RentPrompts Text Arena",
  url: `${SITE_URL}/generate/text-arena`,
  applicationCategory: "MultimediaApplication",
  operatingSystem: "Web browser",
  description:
    "Compare responses from top AI text models side-by-side on RentPrompts — run one prompt across multiple models and choose the best.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: {
    "@type": "Organization",
    name: "RentPrompts",
    url: "https://rentprompts.com/",
  },
};

export default function TextArenaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(textArenaJsonLd) }}
      />
      {/* sr-only H1 — crawlable primary heading; the arena tool is full-screen
          with no room for a visible heading. No visual/layout change. */}
      <h1 className="sr-only">
        Text Arena — Compare AI Text Models on RentPrompts
      </h1>
      {children}
    </>
  );
}
