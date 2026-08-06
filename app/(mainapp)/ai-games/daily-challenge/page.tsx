import type { Metadata } from "next"

import DailyChallengeLanding from "@/components/game/DailyChallengeLanding"
import { fetchSeoData } from "@/services/seo/fetchSeoData"
import { jsonLdHtml } from "@/app/utils/jsonLd"

const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL ?? "https://rentprompts.com"

// ── Metadata ──────────────────────────────────────────────────────────────────
// Project-standard pattern (mirrors ai-games/say-what-you-see/page.tsx):
// CMS-driven SEO with strong fallbacks, an ABSOLUTE title (bypasses the root
// "%s | RentPrompts" template so the brand isn't duplicated), a self-referencing
// canonical (the root layout intentionally has no default canonical — every
// route must set its own), and full OG + Twitter.
export async function generateMetadata(): Promise<Metadata> {
  const meta = await fetchSeoData("daily-challenge")

  const fallbackTitle = "Daily Image Challenge — Free AI Prompt Game | RentPrompts"
  const fallbackDescription =
    "One shared AI image, one attempt, five minutes on the clock. Write the prompt that best recreates today's image — the closest 3 prompts win joules at midnight."
  const fallbackImage =
    "https://assets.rentprompts.com/Group%2048095914-c4de663558c0.webp"
  const canonical = `${SITE_URL}/${meta?.canonicalURL || "ai-games/daily-challenge"}`

  if (process.env.SERVER_ENV === "prod") {
    return {
      title: { absolute: meta?.metaTitle || fallbackTitle },
      description: meta?.metaDescription || fallbackDescription,
      keywords: (Array.isArray(meta?.metaKeywords) && meta.metaKeywords.length > 0
        ? meta.metaKeywords.map((kw: string) => kw.trim()).join(", ")
        : [
            "Daily Image Challenge",
            "AI prompt game",
            "daily AI challenge",
            "one image challenge",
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
            alt: meta?.metaImage?.alt || "Daily Image Challenge — RentPrompts AI game",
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

// Server-rendered structured data describing the game itself (web-based, free
// to play, time-limited daily competition). Lives in the initial HTML so
// crawlers/AI engines classify the page correctly — no UI is rendered from this.
const gameJsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoGame",
  name: "Daily Image Challenge",
  url: `${SITE_URL}/ai-games/daily-challenge`,
  description:
    "A daily prompt-engineering competition: every player gets the same AI-generated image and one five-minute attempt to write the prompt that recreates it. The closest three prompts win joules at midnight.",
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

export default function DailyChallengePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(gameJsonLd) }}
      />
      <DailyChallengeLanding />
    </>
  )
}
