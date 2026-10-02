import type { Metadata } from "next"

import SayWhatYouSeeLanding from "@/components/game/SayWhatYouSeeLanding"
import AiGamesFaq from "@/components/game/AiGamesFaq"
import { SWYS_FAQ_ITEMS } from "@/components/game/sayWhatYouSeeFaqData"
import { fetchSeoData } from "@/services/seo/fetchSeoData"
import { jsonLdHtml } from "@/app/utils/jsonLd"

const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL ?? "https://rentprompts.com"

// ── Metadata ──────────────────────────────────────────────────────────────────
// Project-standard pattern: CMS-driven SEO with strong fallbacks, an ABSOLUTE
// title (bypasses the root "%s | RentPrompts" template so the brand isn't
// duplicated), a self-referencing canonical (the root layout intentionally has
// no default canonical — every route must set its own), and full OG + Twitter.
export async function generateMetadata(): Promise<Metadata> {
  const meta = await fetchSeoData("say-what-you-see")

  const fallbackTitle = "Say What You See — AI Image Prompt Game | RentPrompts"
  const fallbackDescription =
    "Play Say What You See on RentPrompts: study an AI-generated image, write the prompt that recreates it, and earn joules for accuracy. A free prompt-engineering game."
  const fallbackImage =
    "https://assets.rentprompts.com/Group%2048095914-c4de663558c0.webp"
  const canonical = `${SITE_URL}/${meta?.canonicalURL || "ai-games/say-what-you-see"}`

  if (process.env.SERVER_ENV === "prod") {
    return {
      title: { absolute: meta?.metaTitle || fallbackTitle },
      description: meta?.metaDescription || fallbackDescription,
      keywords: (Array.isArray(meta?.metaKeywords) && meta.metaKeywords.length > 0
        ? meta.metaKeywords.map((kw: string) => kw.trim()).join(", ")
        : [
            "Say What You See",
            "AI prompt game",
            "image prompt challenge",
            "prompt engineering game",
            "guess the AI prompt",
            "free AI game",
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
            alt: meta?.metaImage?.alt || "Say What You See — RentPrompts AI game",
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
    }
  }

  // Non-prod (beta/preview/staging): inherit the root layout's noindex,nofollow.
  return {}
}

// Server-rendered structured data describing the game itself (web-based,
// free to play). Lives in the initial HTML so crawlers/AI engines classify the
// page correctly — no UI is rendered from this.
const gameJsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoGame",
  name: "Say What You See",
  url: `${SITE_URL}/ai-games/say-what-you-see`,
  description:
    "Study an AI-generated image, write the prompt that recreates it, and earn joules for accuracy — a free prompt-engineering game on RentPrompts.",
  applicationCategory: "GameApplication",
  operatingSystem: "Web browser",
  gamePlatform: "Web",
  image: "https://assets.rentprompts.com/Group%2048095914-c4de663558c0.webp",
  publisher: {
    "@type": "Organization",
    name: "RentPrompts",
    url: "https://rentprompts.com/",
  },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
  },
}

// Generated from the same data as the visible accordion so the markup always
// matches on-page content.
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: SWYS_FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: { "@type": "Answer", text: item.answer },
  })),
}

export default function SayWhatYouSeePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(gameJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(faqJsonLd) }}
      />
      <SayWhatYouSeeLanding />
      <AiGamesFaq
        idPrefix="swys"
        items={SWYS_FAQ_ITEMS}
        title="Say What You See: Frequently Asked Questions"
        intro="Who can play, how scoring works, and what skills the game builds."
      />
    </>
  )
}
