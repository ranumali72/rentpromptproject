import type { Metadata } from "next"
import { fetchSeoData } from "@/services/seo/fetchSeoData"
import { jsonLdHtml } from "@/app/utils/jsonLd"

import { AiGamesHub } from "./page.islands";
import { seoMetadataOn, indexRobots } from "@/lib/seo/env";
import { SITE_URL, cmsCanonicalPath } from "@/lib/seo/metadata";
// ── Metadata ──────────────────────────────────────────────────────────────────
// Mirrors the project-standard pattern (see bounties/marketplace): CMS-driven SEO
// with strong fallbacks, an ABSOLUTE title (bypasses the root "%s | RentPrompts"
// template so the brand is not duplicated), a self-referencing canonical (the root
// layout's default canonical is "/" — every route MUST override it or it
// de-indexes into the homepage), and full Open Graph + Twitter cards.
export async function generateMetadata(): Promise<Metadata> {
  const meta = await fetchSeoData("ai-games")

  const fallbackTitle = "AI Games — Play Free, Compete & Earn"
  const fallbackDescription =
    "Play free AI games on RentPrompts: take on image prompt challenges, battle head-to-head in prompt arenas, remix community prompts, and climb the global leaderboard to earn joules and rank up."
  const fallbackImage =
    "https://assets.rentprompts.com/Group%2048095914-c4de663558c0.webp"
  const canonical = cmsCanonicalPath(meta?.canonicalURL, "ai-games")

  if (seoMetadataOn()) {
    return {
      title: { absolute: meta?.metaTitle || fallbackTitle },
      description: meta?.metaDescription || fallbackDescription,
      keywords: (Array.isArray(meta?.metaKeywords) && meta.metaKeywords.length > 0
        ? meta.metaKeywords.map((kw: string) => kw.trim()).join(", ")
        : [
            "AI games",
            "free AI games",
            "prompt battle",
            "AI image challenge",
            "Say What You See",
            "prompt remix",
            "AI games leaderboard",
            "play AI games online",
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
            alt: meta?.metaImage?.alt || "RentPrompts AI Games",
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
      robots: indexRobots(),
    }
  }

  // Non-prod (beta/preview/staging): inherit the root layout's noindex,nofollow.
  return {}
}

// AiGamesHub is a large client component (Framer Motion + leaderboard fetch).
// Dynamic import keeps it out of the initial page bundle.

// Build server-rendered structured data so crawlers/AI engines understand the
// page as a collection of playable AI games (the interactive grid is hydrated
// client-side, but these signals are always in the initial HTML).

const games = [
  {
    name: "Prompt Debugger",
    url: `${SITE_URL}/ai-games/prompt-debugger`,
    description:
      "Spot the bug in a broken AI prompt, rewrite it, and watch your score improve in real time.",
  },
  {
    name: "Say What You See",
    url: `${SITE_URL}/ai-games/say-what-you-see`,
    description:
      "Reverse engineer the prompt from an AI image and earn joules for accuracy.",
  },
  {
    name: "Prompt Battle",
    url: `${SITE_URL}/generate/ai-chat/prompt-battle`,
    description:
      "Compete head-to-head, collect votes, and climb the creator rankings.",
  },
  {
    name: "Remix",
    url: `${SITE_URL}/generate/ai-chat?mode=remix`,
    description:
      "Remix top prompts, build on community ideas, and earn passive rewards.",
  },
]

const collectionJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "AI Games",
  url: `${SITE_URL}/ai-games`,
  description:
    "Play free AI games on RentPrompts: image prompt challenges, prompt battles, and remixes with a global leaderboard.",
  isPartOf: { "@type": "WebSite", name: "RentPrompts", url: `${SITE_URL}/` },
  mainEntity: {
    "@type": "ItemList",
    itemListElement: games.map((game, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: game.url,
      name: game.name,
      description: game.description,
    })),
  },
}

export default function AiGamesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(collectionJsonLd) }}
      />
      {/* The hub below renders only in the browser; this is the page's one <h1> for crawlers
          and screen readers. Its visible twin in AiGamesHub is a styled <p>. */}
      <h1 className="sr-only">AI Games Hub — Play Free, Compete and Earn</h1>
      <AiGamesHub />
    </>
  )
}
