import React from 'react'
import dynamic from 'next/dynamic'
import { Metadata } from 'next'
import fetchUser from '../../marketplace/fetchUser'
import { fetchSeoData } from '@/services/seo/fetchSeoData'
import { jsonLdHtml } from '@/app/utils/jsonLd'

import { BountyFiltersCards } from "./page.islands";
import { seoMetadataOn, indexRobots } from "@/lib/seo/env";
import { SITE_URL, cmsCanonicalPath } from "@/lib/seo/metadata";
import CrawlableLinks from "@/components/seo/CrawlableLinks";
import { buildCrawlLinks } from "@/lib/seo/crawlLinks";
import { fetchCrawlData } from "@/lib/seo/fetchCrawlData";
const CreateBountyForm = dynamic(
  () => import('@/components/bountysteps/CreateBountyForm'),
  { ssr: true },
)

// ── Metadata ──────────────────────────────────────────────────────────────────
export async function generateMetadata(): Promise<Metadata> {
  const meta = await fetchSeoData('bounties')

  const fallbackTitle = 'Post AI Bounties & Hire Top AI Engineers'
  const fallbackDescription =
    "Unlock AI-driven innovation with RentPrompts' Bounty Platform. Post challenges, set rewards, and crowdsource solutions from a global community of top AI engineers."
  const fallbackImage = 'https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp'
  const fallbackCanonical = cmsCanonicalPath(meta?.canonicalURL, 'bounties')

  if (seoMetadataOn()) {
    return {
      title: { absolute: meta?.metaTitle || fallbackTitle },
      description: meta?.metaDescription || fallbackDescription,
      keywords: (Array.isArray(meta?.metaKeywords) && meta.metaKeywords.length > 0
        ? meta.metaKeywords.map((kw: string) => kw.trim()).join(', ')
        : [
            'AI Bounties',
            'Generative AI Bounties',
            'AI Projects',
            'Rentprompts Studio Bounty',
            'AI Job Listings',
            'AI Freelance Opportunities',
            'Hire AI Engineers',
            'AI Innovation Platform',
          ]) as any,
      alternates: { canonical: fallbackCanonical },
      openGraph: {
        title: meta?.metaTitle || fallbackTitle,
        description: meta?.metaDescription || fallbackDescription,
        url: fallbackCanonical,
        siteName: 'RentPrompts',
        images: [
          {
            url: meta?.metaImage?.url || fallbackImage,
            alt: meta?.metaImage?.alt || 'RentPrompts Bounties Banner',
            width: 1200,
            height: 630,
          },
        ],
      },
      twitter: {
        card: 'summary_large_image',
        title: meta?.metaTitle || fallbackTitle,
        description: meta?.metaDescription || fallbackDescription,
        images: [{ url: meta?.metaImage?.url || fallbackImage }],
      },
      robots: indexRobots(),
    }
  }

  return {}
}

// ── Page ──────────────────────────────────────────────────────────────────────
const Page = async () => {
  // BountyFiltersCards/BountyCard only read `user.id` and whether a user exists, so
  // decode it from the JWT cookie (as the marketplace does) instead of awaiting
  // meapi — that round-trip held this listing's HTML for ~6s for logged-in users.
  const [user, crawlData] = await Promise.all([fetchUser(), fetchCrawlData()])

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'AI Bounties — RentPrompts',
    description:
      "Post challenges, set rewards, and crowdsource AI-driven solutions from a global community of top AI engineers.",
    url: `${SITE_URL}/bounties`,
  }

  return (
    <>
      {/* JSON-LD structured data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
      />

      {/* The bounty list below is a client-only island, so link every bounty in
          the server HTML. */}
      <CrawlableLinks
        heading="AI bounties on RentPrompts"
        links={buildCrawlLinks(crawlData?.bounties, '/bounties')}
      />

      {/* Hero / CTA banner */}
      <CreateBountyForm />

      {/* Bounties listing with filters */}
      <BountyFiltersCards user={user} />
    </>
  )
}

export default Page
