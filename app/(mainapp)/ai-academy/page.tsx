import React from "react";
import Loader from "@/components/Loader";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../lib/payload-utils";
import { Metadata } from "next";
import HeroSection from "@/components/academy/herosection";
import StagesSection from "@/components/academy/stages";
import CourseSection from "@/components/academy/course";
import WorkshopSection from "@/components/academy/workshop";
import { QuoteSection } from "@/components/academy/QuoteSection";
import TestimonialsSection from "@/components/academy/testimonials";
import AcademyNavbar from "@/components/academy/AcademyNavbar";
import AcademyFooter from "@/components/academy/AcademyFooter";
import Lightning from "@/components/academy/lighting";
import Forbusiness from "@/components/academy/ForBusiness";
import AcademyCta from "@/components/academy/AcademyCta";
import { fetchSeoData } from "@/services/seo/fetchSeoData";
import VideoReelCarousel, { ACADEMY_CAROUSEL } from "@/components/academy/VideoReelCarousel";

// const ListItem = React.forwardRef<
//   React.ElementRef<"a">,
//   React.ComponentPropsWithoutRef<"a">
// >(({ className, title, children, ...props }, ref) => {
//   return (
//     <li>
//       <NavigationMenuLink asChild>
//         <a
//           ref={ref}
//           className={cn(
//             "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
//             className
//           )}
//           {...props}
//         >
//           <div className="text-sm font-medium leading-none">{title}</div>
//           <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
//             {children}
//           </p>
//         </a>
//       </NavigationMenuLink>
//     </li>
//   );
// });
// ListItem.displayName = "ListItem";

export async function generateMetadata(): Promise<Metadata> {
  const meta = await fetchSeoData("ai-academy");
  if (process.env.SERVER_ENV === "prod") {
    return {
      title: {
        absolute:
          meta?.metaTitle ||
          "Academy - Learn & Advance Your Skills | Rentprompts",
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
        canonical: `${process.env.NEXT_PUBLIC_SERVER_URL}/${meta?.canonicalURL || "ai-academy"
          }`,
      },
      description:
        meta?.metaDescription ||
        "Join RentPrompts Academy to explore a variety of courses on Generative AI, machine learning, and more. Learn from industry experts and advance your skills.",
      openGraph: {
        title:
          meta?.metaTitle ||
          "Academy - Learn & Advance Your Skills | Rentprompts",
        description:
          meta?.metaDescription ||
          "Explore cutting-edge courses on AI and Generative AI at RentPrompts Academy. Start learning today and advance your career.",
        url: `${process.env.NEXT_PUBLIC_SERVER_URL}/${meta?.canonicalURL || "ai-academy"
          }`,
        siteName: "Rentprompts Academy",
        images: [
          {
            url:
              meta?.metaImage?.url ||
              "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg",
            alt:
              meta?.metaImage?.alt || "Rentprompts - Generative AI Marketplace",
          },
        ],
      },
      twitter: {
        card: meta?.twitterCard || "summary_large_image",
        title:
          meta?.metaTitle ||
          "Academy - Learn & Advance Your Skills | Rentprompts",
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
      robots: {
        index: true,
        follow: true,
      },
    };
  } else {
    return {};
  }
}

const AcademyPage = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  return (
    <>
      <AcademyNavbar />
      <div
        style={{ width: "100%", height: "100vh", position: "absolute" }}
        className="bg-transparent right-0"
      >
        <Lightning hue={260} xOffset={-0.25} speed={1} intensity={1} size={1} />
        <div className="absolute bottom-0 z-40 inset-x-0 h-8 bg-gradient-to-t from-background via-background to-transparent w-full pointer-events-none" />
      </div>

      {/* <Loader /> */}
      <HeroSection />
      <StagesSection />
      <CourseSection />
      <WorkshopSection />
      <QuoteSection />
      <VideoReelCarousel reels={ACADEMY_CAROUSEL} />
      <TestimonialsSection />
      <Forbusiness />
      <AcademyCta />
      <AcademyFooter />
    </>
  );
};

export default AcademyPage;
