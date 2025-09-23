import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { Metadata } from "next";
import { Icons } from "@/components/Icons";
import Link from "next/link";

// Dynamic imports for components to enable lazy loading
const CommunityHeroSec = dynamic(() => import("@/components/CommunityHeroSec"), {
  loading: () => <Loader />,
});
const CommunityFeatures = dynamic(() => import("@/components/CommunityFeatures"), {
  loading: () => <Loader />,
});
import { GlowingEffectDemo } from "@/components/ConnectWithPeople";
import { BountySection } from "@/components/Bounty-section";
const CommunityBlog = dynamic(() => import("@/components/CommunityBlog"), {
  loading: () => <Loader />,
});
const CommunityAcademy = dynamic(() => import("@/components/CommunityAcademy"), {
  loading: () => <Loader />,
});
const CommunityDiscussion = dynamic(() => import("@/components/CommunityDiscussion"), {
  loading: () => <Loader />,
});
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";

// Metadata remains unchanged
export const metadata: Metadata = process.env.SERVER_ENV === 'prod' 
  ? {
      title: {
        absolute:
          "Community - Top Builder Profiles, Bounties, Blogs, Academy, Events, and Discussions | Rentprompts",
      },
      alternates: {
        canonical: "/community",
      },
      keywords: [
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
        "AI Innovation Hub"
      ],
      description:
        "Join the vibrant RentPrompts community! Connect with top builders, participate in bounties, get rewared on solving AI bounties, read our blogs, learn at our academy, attend events, and engage in discussions. RentPrompts members are always first in line.",
      openGraph: {
        title:
          "Join the Rentprompts Community - Top Gen AI Engineers Profiles, Bounties, Blogs, Academy, Events, and Discussions | Rentprompts",
        description:
          "Join the vibrant RentPrompts community! Connect with top builders, participate in bounties, get rewared on solving AI bounties, read our blogs, learn at our academy, attend events, and engage in discussions. RentPrompts members are always first in line.",
        url: "/community",
        images: [
          {
            url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg",
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title:
          "Join the Rentprompts Community - Gen AI Engineers Profiles, Bounties, Blogs, Academy, Events, and Discussions | Rentprompts",
        description:
          "Join the vibrant RentPrompts community! Connect with top builders, participate in bounties, get rewared on solving AI bounties, read our blogs, learn at our academy, attend events, and engage in discussions. RentPrompts members are always first in line.",
        images: [
          {
            url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg",
          },
        ],
      },
      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
    }
  : null;

const Page = async () => {
  return (
    <Container>
      <Loader />
      {/* ---------------------- Hero Section --------------------*/}
      <div className="my-16"><CommunityHeroSec /></div>
      

      {/* ----------------------  Divider --------------------*/}
      <div className="bg-gradient-to-r from-transparent via-[hsl(var(--border))] dark:via-[hsl(var(--border))] to-transparent mb-8 h-[1px] w-full" />


      {/* ----------------------  Features --------------------*/}
      <div className="my-20"><CommunityFeatures /></div>

      {/* ----------------------  CommunityMembers --------------------*/}
      {/* <CommunityMembers sortedUsers={sortedUsers} /> */}

      {/* ---------------------- Connect with people --------------------*/}
       <div className="my-16"><GlowingEffectDemo /></div>

      {/* ----------------------- Bounties ------------------ */}
      <div className="my-16"><BountySection /></div>

      {/*-------------------------Blog Section-------------------------*/}
      <div className="my-16"><CommunityBlog /></div>

      {/*-------------------------Academy Section-----------------------*/}
      <div className="my-16"><CommunityAcademy /></div>

      {/*-------------------------Events Section------------------------*/}
      {/* <CommunityEvents /> */}

      {/*-------------------------Discussion Section--------------------*/}
      <div className="my-16"><CommunityDiscussion /></div>

      {/* --------------------------- Join Commmunity Section--------------------------- */}
      {/* <div className="flex flex-col w-11/12 mx-auto pb-36 py-12 justify-center items-center gap-5">
        <Image
          height={400}
          width={1100}
          src="https://pub-8e6c4510cd754e5f87d370aeac8e4579.r2.dev/Image2.png"
          alt=""
          className="absolute object-cover opacity-20 blur-xl -z-10 w-full h-full"
        />
        <div className="text-3xl md:text-4xl text-white font-semibold text-center">
          Join Rentprompts Engineer&apos;s Community
        </div>
        <div className="text-center">
          Welcome to the premier community for generative AI engineers and
          enthusiasts! Explore a dynamic hub where innovation, collaboration,
          and cutting-edge AI technology converge. Our community is dedicated to
          pushing the boundaries of generative AI, offering a space for
          knowledge sharing, skill development, and groundbreaking AI projects.
          Whether you’re an experienced engineer or new to the field, join us to
          learn, grow, and contribute to the future of generative AI.
        </div>
        <div className="m-4 flex justify-center text-center">
        <HoverBorderGradient
                containerClassName="rounded-xl"
                as="button"
                className="
                 text-xl md:text-2xl text-white flex items-center space-x-2 hover:bg-blue-500"
              >
                <Link href={"https://discord.gg/kPkYbzMvN3"} target="_blank" className="bg-gradient-to-br from-amber-500 to-pink-500 transform hover:scale-105 duration-200  px-6 md:px-10 py-1 md:py-3 rounded-xl font-black">
                  JOIN US
                </Link>
              </HoverBorderGradient>
        </div>
      </div> */}

      <div className="my-16">
      <div className="bg-[hsl(var(--card))] text-lg md:text-xl font-semibold tracking-tight rounded-xl p-6 md:p-12 text-center relative overflow-hidden space-y-3 mx-4 md:mx-8">

      {/* Discord Background Logo */}
      <div className="absolute -bottom-2 right-0 opacity-10">
      <Icons.discord
  size={40}
  className="mb-2 h-96 w-auto -rotate-45 text-[hsl(var(--muted-foreground))]"
  fill="hsl(var(--foreground))"
/>

      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Discord Icon + Text */}

        <h2 className="text-3xl md:text-4xl font-bold">Join Rentprompts Engineer&apos;s Community</h2>

        {/* Description */}
        <p className="mt-4 text-lg max-w-2xl mx-auto">
        Welcome to the premier community for generative AI engineers and
          enthusiasts! Explore a dynamic hub where innovation, collaboration,
          and cutting-edge AI technology converge. Our community is dedicated to
          pushing the boundaries of generative AI, offering a space for
          knowledge sharing, skill development, and groundbreaking AI projects.
          Whether you&apos;re an experienced engineer or new to the field, join us to
          learn, grow, and contribute to the future of generative AI.
        </p>

        <div className="m-4 flex justify-center text-center">
<HoverBorderGradient
  containerClassName="rounded-xl"
  as="button"
  className="text-xl md:text-2xl flex items-center space-x-2 hover:brightness-110"
>
  <Link
    href="https://discord.gg/kPkYbzMvN3"
    target="_blank"
    className="bg-gradient-to-br from-[hsl(var(--primary))] to-[hsl(var(--accent))] transform hover:scale-105 duration-200 px-6 md:px-10 py-1 md:py-3 rounded-xl font-black text-[hsl(var(--primary-foreground))] shadow-lg"
  >
    JOIN US
  </Link>
</HoverBorderGradient>


        </div>
        </div>
      </div>
      </div>
    </Container>
  );
};

export default Page;