import React from 'react'
import { cookies } from 'next/headers'
import dynamic from 'next/dynamic'
import { Metadata } from 'next'
import { getServerSideUser } from '@/lib/payload-utils'
import { fetchSeoData } from '@/services/seo/fetchSeoData'
import { jsonLdHtml } from '@/app/utils/jsonLd'

const CreateBountyForm = dynamic(
  () => import('@/components/bountysteps/CreateBountyForm'),
  { ssr: true },
)
const BountyFiltersCards = dynamic(
  () => import('@/components/bountysteps/BountyFiltersCards'),
  { ssr: false },
)

// ── Metadata ──────────────────────────────────────────────────────────────────
export async function generateMetadata(): Promise<Metadata> {
  const meta = await fetchSeoData('bounties')

  const fallbackTitle =
    'Accelerate AI Innovation: Post Bounties & Collaborate with Top AI Engineers | RentPrompts'
  const fallbackDescription =
    "Unlock AI-driven innovation with RentPrompts' Bounty Platform. Post challenges, set rewards, and crowdsource solutions from a global community of top AI engineers."
  const fallbackImage = 'https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp'
  const fallbackCanonical = `${process.env.NEXT_PUBLIC_SERVER_URL}/${meta?.canonicalURL || 'bounties'}`

  if (process.env.SERVER_ENV === 'prod') {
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
      robots: { index: true, follow: true },
    }
  }

  return {}
}

// ── Page ──────────────────────────────────────────────────────────────────────
const Page = async () => {
  const nextCookies = cookies()
  const response = await getServerSideUser(nextCookies)
  const user = ('user' in response ? response.user : null) as any

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'AI Bounties — RentPrompts',
    description:
      "Post challenges, set rewards, and crowdsource AI-driven solutions from a global community of top AI engineers.",
    url: `${process.env.NEXT_PUBLIC_SERVER_URL}/bounties`,
  }

  return (
    <>
      {/* JSON-LD structured data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}
      />

      {/* Hero / CTA banner */}
      <CreateBountyForm />

      {/* Bounties listing with filters */}
      <BountyFiltersCards user={user} />
    </>
  )
}

export default Page
