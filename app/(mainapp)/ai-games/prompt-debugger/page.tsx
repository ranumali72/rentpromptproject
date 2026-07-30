import type { Metadata } from "next"

import PromptDebuggerLanding from "@/components/game/promptDebugger/PromptDebuggerLanding"
import { fetchSeoData } from "@/services/seo/fetchSeoData"
import { jsonLdHtml } from "@/app/utils/jsonLd"

const SITE_URL = process.env.NEXT_PUBLIC_SERVER_URL ?? "https://rentprompts.com"

// ── Metadata ──────────────────────────────────────────────────────────────────
// Project-standard pattern (see say-what-you-see/page.tsx): CMS-driven SEO
// with strong fallbacks, an ABSOLUTE title (bypasses the root "%s | RentPrompts"
// template so the brand isn't duplicated), a self-referencing canonical (the
// root layout intentionally has no default canonical of its own beyond "/" —
// every route must set its own, or it de-indexes into the homepage), and full
// Open Graph + Twitter cards.
export async function generateMetadata(): Promise<Metadata> {
  const meta = await fetchSeoData("prompt-debugger")

  const fallbackTitle = "Prompt Debugger — Fix Broken Prompts & Learn AI Prompting | RentPrompts"
  const fallbackDescription =
    "Spot the bug in a broken AI prompt, rewrite it, and watch your score improve in real time. Ten-plus levels of free, hands-on prompt-engineering training that teaches you what actually makes prompts work."
  const fallbackImage = "https://assets.rentprompts.com/Group%2048095914-c4de663558c0.webp"
  const canonical = `${SITE_URL}/${meta?.canonicalURL || "ai-games/prompt-debugger"}`

  if (process.env.SERVER_ENV === "prod") {
    return {
      title: { absolute: meta?.metaTitle || fallbackTitle },
      description: meta?.metaDescription || fallbackDescription,
      keywords: (Array.isArray(meta?.metaKeywords) && meta.metaKeywords.length > 0
        ? meta.metaKeywords.map((kw: string) => kw.trim()).join(", ")
        : [
            "prompt debugger",
            "prompt engineering game",
            "fix AI prompts",
            "learn prompt engineering",
            "AI prompting practice",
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
            alt: meta?.metaImage?.alt || "Prompt Debugger — RentPrompts AI game",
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
// to play). Lives in the initial HTML so crawlers/AI engines classify the
// page correctly — no UI is rendered from this.
const gameJsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoGame",
  name: "Prompt Debugger",
  url: `${SITE_URL}/ai-games/prompt-debugger`,
  description:
    "Spot the bug in a broken AI prompt, rewrite it, and watch your score improve in real time — a free, hands-on prompt-engineering training game on RentPrompts.",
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

export default function PromptDebuggerPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(gameJsonLd) }}
      />
      <PromptDebuggerLanding />
    </>
  )
}
