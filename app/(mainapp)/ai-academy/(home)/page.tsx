import React, { Suspense } from "react";
import { seoMetadataOn, indexRobots } from "@/lib/seo/env";
import dynamic from "next/dynamic";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../lib/payload-utils";
import { Metadata } from "next";
import { fetchSeoData } from "@/services/seo/fetchSeoData";
import { jsonLdHtml } from "@/app/utils/jsonLd";
import { ACADEMY_CAROUSEL } from "@/components/academy/VideoReelCarousel";

// Above fold — SSR (SEO ke liye)
import HeroSection from "@/components/academy/herosection";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import Lightning from "@/components/academy/lighting";

import { VideoReelCarousel, TestimonialsSection } from "./page.islands";
import { SITE_URL, cmsCanonicalPath } from "@/lib/seo/metadata";
import CrawlableLinks from "@/components/seo/CrawlableLinks";
import { buildCrawlLinks } from "@/lib/seo/crawlLinks";
import { fetchCrawlData } from "@/lib/seo/fetchCrawlData";
// Below fold — lazy loaded with dynamic imports
const StagesSection = dynamic(() => import("@/components/academy/stages"));
const CourseSection = dynamic(() => import("@/components/academy/course"));
const WorkshopSection = dynamic(() => import("@/components/academy/workshop"));
const QuoteSection = dynamic(() => import("@/components/academy/QuoteSection").then(m => ({ default: m.QuoteSection })));
const Forbusiness = dynamic(() => import("@/components/academy/ForBusiness"));
const AcademyCta = dynamic(() => import("@/components/academy/AcademyCta"));
const AcademyFooter = dynamic(() => import("@/components/academy/AcademyFooter"));

export async function generateMetadata(): Promise<Metadata> {
  const meta = await fetchSeoData("ai-academy");
  if (seoMetadataOn()) {
    return {
      title: {
        absolute: meta?.metaTitle || "Academy - Learn & Advance Your Skills | Rentprompts",
      },
      keywords: (Array.isArray(meta?.metaKeywords) &&
        meta.metaKeywords.length > 0 &&
        meta.metaKeywords.map((kw: string) => kw.trim())) || [
          "Online Learning Academy",
          "Generative AI Courses",
          "AI Education",
          "Rentprompts Academy",
          "RentPrompts Academy",
          "Learn AI Online",
          "AI Courses",
          "Learn Generative AI",
        ],
      alternates: {
        canonical: cmsCanonicalPath(meta?.canonicalURL, "ai-academy"),
      },
      description:
        meta?.metaDescription ||
        "Join RentPrompts Academy to explore a variety of courses on Generative AI, machine learning, and more. Learn from industry experts and advance your skills.",
      openGraph: {
        title: meta?.metaTitle || "Academy - Learn & Advance Your Skills | Rentprompts",
        description:
          meta?.metaDescription ||
          "Explore cutting-edge courses on AI and Generative AI at RentPrompts Academy. Start learning today and advance your career.",
        url: cmsCanonicalPath(meta?.canonicalURL, "ai-academy"),
        siteName: "Rentprompts Academy",
        images: [
          {
            url: meta?.metaImage?.url || "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg",
            alt: meta?.metaImage?.alt || "Rentprompts - Generative AI Marketplace",
          },
        ],
      },
      twitter: {
        card: meta?.twitterCard || "summary_large_image",
        title: meta?.metaTitle || "Academy - Learn & Advance Your Skills | Rentprompts",
        description:
          meta?.metaDescription ||
          "Unlock your potential with expert-led AI courses at RentPrompts Academy. Explore now.",
        images: [
          {
            url: meta?.metaImage?.url || "",
            alt: meta?.metaTitle || "",
          },
        ],
      },
      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
      robots: indexRobots(),
    };
  } else {
    return {};
  }
}


// Invisible structured data classifying this as the AI Academy education hub.
// Server-rendered; produces no UI.
const academyJsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "RentPrompts AI Academy",
  url: `${SITE_URL}/ai-academy`,
  description:
    "Learn AI tools, workflows, prompt engineering and automation through courses, workshops and expert guides at RentPrompts AI Academy.",
  isPartOf: { "@type": "WebSite", name: "RentPrompts", url: `${SITE_URL}/` },
};

const AcademyPage = async () => {
  const crawlData = await fetchCrawlData();
  // const nextCookies = cookies();
  // const { user } = await getServerSideUser(nextCookies);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(academyJsonLd) }}
      />
      {/* Course and workshop cards render client-side; link them in the server HTML. */}
      <CrawlableLinks
        heading="AI Academy courses and workshops"
        links={[
          ...buildCrawlLinks(crawlData?.courses, "/ai-academy/course"),
          ...buildCrawlLinks(crawlData?.workshops, "/ai-academy/workshop"),
        ]}
      />
      <AcademyNavbar />
      <div
        style={{ width: "100%", height: "100vh", position: "absolute" }}
        className="bg-transparent right-0"
      >
        <Lightning hue={260} xOffset={-0.25} speed={1} intensity={1} size={1} />
        <div className="absolute bottom-0 z-40 inset-x-0 h-8 bg-gradient-to-t from-background via-background to-transparent w-full pointer-events-none" />
      </div>

      <HeroSection />
      <Suspense fallback={null}><StagesSection /></Suspense>
      <Suspense fallback={null}><CourseSection /></Suspense>
      <Suspense fallback={null}><WorkshopSection /></Suspense>
      <Suspense fallback={null}><QuoteSection /></Suspense>
      <Suspense fallback={null}><VideoReelCarousel reels={ACADEMY_CAROUSEL} /></Suspense>
      <Suspense fallback={null}><TestimonialsSection /></Suspense>
      <Suspense fallback={null}><Forbusiness /></Suspense>
      <Suspense fallback={null}><AcademyCta /></Suspense>
      <Suspense fallback={null}><AcademyFooter /></Suspense>
    </>
  );
};

export default AcademyPage;
