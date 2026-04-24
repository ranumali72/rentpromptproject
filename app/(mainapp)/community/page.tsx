import React from "react";
import dynamic from "next/dynamic";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { Metadata } from "next";
import { Icons } from "@/components/Icons";
import Link from "next/link";

// Dynamic imports for components to enable lazy loading
const CommunityHeroSec = dynamic(
  () => import("@/components/commmunity/CommunityHeroSec"),
  {
    loading: () => <Loader />,
  }
);
const CommunityEngagement = dynamic(
  () => import("@/components/commmunity/CommunityEngagement"),
  {
    loading: () => <Loader />,
  }
);
const FourWaysToEarn = dynamic(
  () => import("@/components/commmunity/FourWaysToEarn"),
  {
    loading: () => <Loader />,
  }
);
const CommunityStats = dynamic(
  () => import("@/components/commmunity/CommunityStats"),
  {
    loading: () => <Loader />,
  }
);
const CommunityFeatures = dynamic(
  () => import("@/components/commmunity/CommunityFeatures"),
  {
    loading: () => <Loader />,
  }
);
const CommunityCTA = dynamic(
  () => import("@/components/commmunity/CommunityCTA"),
  {
    loading: () => <Loader />,
  }
);
import { GlowingEffectDemo } from "@/components/commmunity/ConnectWithPeople";
import { BountySection } from "@/components/Bounty-section";
import { fetchSeoData } from "@/services/seo/fetchSeoData";
// import AICreativeGame from "@/components/commmunity/AICreativeGame";
import CommunityMarketPlace from "@/components/commmunity/CommunityMarketPlace";
const CommunityBlog = dynamic(
  () => import("@/components/commmunity/CommunityBlog"),
  {
    loading: () => <Loader />,
  }
);
const CommunityAcademy = dynamic(
  () => import("@/components/commmunity/CommunityAcademy"),
  {
    loading: () => <Loader />,
  }
);
const CommunityDiscussion = dynamic(
  () => import("@/components/commmunity/CommunityDiscussion"),
  {
    loading: () => <Loader />,
  }
);

// Metadata remains unchanged
export async function generateMetadata(): Promise<Metadata> {
  const meta = await fetchSeoData("community");
  if (process.env.SERVER_ENV === "prod") {
    return {
      title: {
        absolute:
          meta?.metaTitle ||
          "Community - Top Builder Profiles, Bounties, Blogs, Academy, Events, and Discussions | Rentprompts",
      },
      alternates: {
        canonical: `${process.env.NEXT_PUBLIC_SERVER_URL}/${
          meta?.canonicalURL || "community"
        } `,
      },
      keywords: (Array.isArray(meta?.metaKeywords) &&
        meta.metaKeywords.length > 0 &&
        meta.metaKeywords.map((kw: string) => kw.trim())) || [
        "AI Community Collaboration",
        "Human in AI Collaboration",
        "Join AI Builder Community",
        "AI Community Network",
        "Gen AI Community Network",
        "AI Collaboration Projects",
        "Connect with AI Engineers",
        "AI Developer Networking",
        "Expert AI Engineers",
        "Expert Gen AI Engineers",
        "AI Builder Profiles",
        "AI Expert Profiles",
        "Top AI Engineers",
        "Prompt Engineers",
        "Prompt Engineering",
        "Learn Prompt Engineering",
        "AI Professionals Network",
        "AI Learning Platform",
        "AI Skill Development",
        "AI Academy for Engineers",
        "Learn Generative AI",
        "AI Online Courses",
        "AI Workshops and Training",
        "AI Community Events",
        "AI Discussion Forums",
        "AI Conferences and Events",
        "Showcase AI Skills",
        "AI Hackathons",
        "AI Competitions",
        "AI Bounty Programs",
        "Solve Bounties and earn Rewards",
        "Freelancing in AI",
        "AI Jobs",
        "Hire AI Engineers",
        "Hire Prompt Engineer",
        "Bounties for AI Projects",
        "Rewarding AI Challenges",
        "Earn with AI Skills",
        "AI Solutions",
        "Generative AI Solutions",
        "AI Development Community",
        "Advanced AI Techniques",
        "Industrial AI Applications",
        "Business AI Solutions",
        "AI Innovation Hub",
      ],
      description:
        meta?.metaDescription ||
        "Join the vibrant RentPrompts community! Connect with top builders, participate in bounties, get rewarded on solving AI bounties, read our blogs, learn at our academy, attend events, and engage in discussions. RentPrompts members are always first in line.",
      openGraph: {
        title:
          meta?.metaTitle ||
          "Join the Rentprompts Community - Top Gen AI Engineers Profiles, Bounties, Blogs, Academy, Events, and Discussions | Rentprompts",
        description:
          meta?.metaDescription ||
          "Join the vibrant RentPrompts community! Connect with top builders, participate in bounties, get rewarded on solving AI bounties, read our blogs, learn at our academy, attend events, and engage in discussions. RentPrompts members are always first in line.",
        url: `${process.env.NEXT_PUBLIC_SERVER_URL}/${
          meta?.canonicalURL || "community"
        } `,
        images: [
          {
            url:
              meta?.metaImage?.url ||
              "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg",
            alt: meta?.metaTitle || "Rentprompts - Generative AI Marketplace",
          },
        ],
      },
      twitter: {
        card: meta?.twitterCard || "summary_large_image",
        title:
          meta?.metaTitle ||
          "Join the Rentprompts Community - Gen AI Engineers Profiles, Bounties, Blogs, Academy, Events, and Discussions | Rentprompts",
        description:
          meta?.metaDescription ||
          "Join the vibrant RentPrompts community! Connect with top builders, participate in bounties, get rewarded on solving AI bounties, read our blogs, learn at our academy, attend events, and engage in discussions. RentPrompts members are always first in line.",
        images: [
          {
            url:
              meta?.metaImage?.url ||
              "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg",
          },
        ],
      },
      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
    };
  } else {
    return {};
  }
}

const Page = async () => {
  return (
    <Container>
      {/* ---------------------- Hero Section --------------------*/}
      <div className="my-10 md:my-16">
        <CommunityHeroSec />
      </div>

      {/* ---------------------- Community Engagement (Battle/Remix/Leaderboard) --------------------*/}
      <div className="my-12 md:my-24">
        <CommunityEngagement />
      </div>

      {/* ---------------------- Four Ways to Earn Section --------------------*/}
      <div className="my-10 md:my-16">
        <FourWaysToEarn />
      </div>

      {/* ---------------------- Community Stats Marquee --------------------*/}
      <div className="my-10 md:my-16">
        <CommunityStats />
      </div>

      {/* ----------------------- Bounties ------------------ */}
      {/* <div className="my-16">
        <BountySection />
      </div> */}

      {/*-------------------------Blog Section-------------------------*/}
      {/* <div className="my-16">
        <CommunityBlog />
      </div> */}

      {/*-------------------------AI Creative Game Section-------------------------*/}
      {/* <div className="my-16">
        <AICreativeGame />
      </div> */}

    {/*-------------------------Academy Section-----------------------*/}
       <div className="my-18">
        <CommunityAcademy />
      </div>
      {/*-------------------------Community Market Place Section-------------------------*/}
      <div className="my-18">
        <CommunityMarketPlace />
      </div>

     

      {/*-------------------------Events Section------------------------*/}
      {/* <CommunityEvents /> */}

      {/*-------------------------Discussion Section--------------------*/}
      {/* <div className="my-16">
        <CommunityDiscussion />
      </div> */}

      {/* ---------------------- Final CTA Section --------------------*/}
      <div className="my-2">
        <CommunityCTA />
      </div>
    </Container>
  );
};

export default Page;
