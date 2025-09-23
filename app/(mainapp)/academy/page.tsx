
import React, { Suspense } from "react";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../lib/payload-utils";
import { Metadata } from "next";
import HeroSection from "@/components/ui/academy/herosection";
import StagesSection from "@/components/ui/academy/stages";
import CourseSection from "@/components/ui/academy/course";
import WorkshopSection from "@/components/ui/academy/workshop";
import QuoteSection from "@/components/ui/QuoteSection";
import NetworkSection from "@/components/ui/academy/networkppl";
import NewsletterSection from "@/components/ui/newsletter";
import TestimonialsSection from "@/components/ui/academy/testimonials";
import AcademyNavbar from "@/components/ui/academy/AcademyNavbar";


// Define component types to avoid TypeScript errors
type CarouselProps = Record<string, never>;
type LoaderProps = Record<string, never>;
type AcademyChildProps = { user: any };
type FlipWordsProps = { words: string[] };
type BackgroundGradientAnimationProps = { children?: React.ReactNode }; // Adjusted for potential children prop

// Dynamically import components with proper typing and fallback
const Carousel = dynamic<CarouselProps>(() => import("@/components/ui/academy/imageslider"), {
  ssr: true,
  // loading: () => <div className="h-64 w-full bg-gray-200 animate-pulse" />,
});
const Loader = dynamic<LoaderProps>(() => import("@/components/Loader"), {
  ssr: false,
  // loading: () => <div className="h-16 w-16 bg-gray-200 animate-pulse rounded-full mx-auto" />,
});
const AcademyChild = dynamic<AcademyChildProps>(() => import("./components/AcademyChild"), {
  ssr: true,
  // loading: () => <div className="h-32 w-full bg-gray-200 animate-pulse" />,
});
const BackgroundGradientAnimation = dynamic<BackgroundGradientAnimationProps>(
  () => import("@/components/ui/background-gradient-animation").then((mod) => mod.BackgroundGradientAnimation),
  {
    ssr: false,
    // loading: () => <div className="h-96 w-full bg-gradient-to-br from-indigo-600 to-indigo-700" />,
  }
);
const FlipWords = dynamic<FlipWordsProps>(
  () => import("@/components/ui/flip-words").then((mod) => mod.FlipWords),
  {
    ssr: false,
    // loading: () => <span className="text-white">...</span>,
  }
);

const words = ["Better", "Strong", "Advance", "Modern"];

export const metadata: Metadata = process.env.SERVER_ENV === 'prod'
  ? { 
      title: {
        absolute: "Academy - Learn & Advance Your Skills | Rentprompts",
      },
      keywords: [
        "Online Learning Academy", 
        "Generative AI Courses", 
        "AI Education", 
        "Rentprompts Academy", 
        "RentPrompts Academy", 
        "Learn AI Online", 
        "AI Courses", 
        "Learn Generative AI"
      ],
      alternates: {
        canonical: "/academy",
      },
      description: "Join RentPrompts Academy to explore a variety of courses on Generative AI, machine learning, and more. Learn from industry experts and advance your skills.",
      openGraph: {
        title: "Academy - Learn & Advance Your Skills | Rentprompts",
        description: "Explore cutting-edge courses on AI and Generative AI at RentPrompts Academy. Start learning today and advance your career.",
        url: "/academy",
        siteName: "Rentprompts Academy",
        images: [
          {
            url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp",
            alt: "RentPrompts Academy Banner",
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: "Academy - Learn & Advance Your Skills | Rentprompts",
        description: "Unlock your potential with expert-led AI courses at RentPrompts Academy. Explore now.",
        images: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp",
      },
      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
      robots: {
        index: true,
        follow: true,
      },
    }
  : {};

const AcademyPage = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  return (
    <>
    <AcademyNavbar />
      <HeroSection />
      <StagesSection />
      <CourseSection />
      <WorkshopSection />
      <QuoteSection />
      {/* <NetworkSection /> */}
      <NewsletterSection />
      <TestimonialsSection />

      <Container>
        <Loader />

      </Container>
    </>
  );
};

export default AcademyPage;
