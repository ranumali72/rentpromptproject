import React from "react";
import Image from "next/image";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../lib/payload-utils";
import Container from "@/components/ui/container";
import dynamic from "next/dynamic";
import { Metadata } from "next";
import Loader from "@/components/Loader";

// Dynamically import components to reduce initial bundle size
const CreateBountyForm = dynamic(() => import("./components/CreateBountyForm"), { ssr: true });
const BountyFiltersCards = dynamic(() => import("./components/BountyFiltersCards"), { ssr: true });

export const metadata: Metadata = process.env.SERVER_ENV === 'prod'
  ? { 
      title: {
        absolute: "Accelerate AI Innovation: Post Bounties & Collaborate with Top AI Engineers | Rentprompts",
      },
      keywords: [
        "AI Bounties", 
        "Generative AI Bounties", 
        "AI Projects", 
        "Generative AI Projects", 
        "RentPrompts Bounty", 
        "RentPrompts Bounties", 
        "AI Job Listings", 
        "AI Marketplace Jobs", 
        "AI Freelance Opportunities",
        "AI Gig work",
        "AI Gig works",
        "Earn Money with AI Projects",
        "Submit AI Work",
        "Submit AI Bounties",
        "Submit AI Bounties and Earn",
        "Create AI Bounty",
        "List AI Bounty",
        "Create AI Works",
        "Create AI Projects",
        "Rewarding AI Bounties",
        "Rewarding AI Projects",
        "AI Heckathon",
        "AI Freelancing",
        "Remote AI Work",
        "Remote AI Jobs",
        "Innovate with AI",
        "Automate with AI",
        "Cheapest Platform for AI Projects",
        "Cheapest Platform for AI Bounties",
        "Collaborate with AI Projects",
        "Collaborate with AI Bounties",
        "Hire AI Engineers",
        "Hire AI Engineers for AI Projects",
        "Hire AI Engineers for AI Bounties",
        "AI Usecases",
        "Chatbot Development",
        "Agent Development",
        "Quick AI Development",
        "Innovative AI Platform",
        "AI Problem Solving",
        "Crowdsource AI Solutions",
        "Remote AI Jobs",
        "Freelance AI Projects",
        "Collaborative AI Engineering",
        "AI Innovation Platform",
        "Monetize AI Skills",
        "Enterprise AI Challenges",
        "Generative AI Projects",
        "AI and Human Collaboration",
        "Automate AI Development",
      ],
      alternates: {
        canonical: "/bounties",
      },
      description: "Unlock AI-driven innovation with RentPrompt's Bounty Platform. Post challenges, set rewards, and crowdsource solutions from a global community of top AI engineers to turn ideas into reality—fast, affordable, and collaborative",
      openGraph: {
        title: "Accelerate AI Innovation: Post Bounties & Collaborate with Top AI Engineers | Rentprompts",
        description: "Unlock AI-driven innovation with RentPrompt's Bounty Platform. Post challenges, set rewards, and crowdsource solutions from a global community of top AI engineers to turn ideas into reality—fast, affordable, and collaborative",
        url: "/bounties",
        siteName: "Rentprompts",
        images: [
          {
            url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp",
            alt: "RentPrompts Bounties Banner",
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: "Accelerate AI Innovation: Post Bounties & Collaborate with Top AI Engineers | Rentprompts",
        description: "Unlock AI-driven innovation with RentPrompt's Bounty Platform. Post challenges, set rewards, and crowdsource solutions from a global community of top AI engineers to turn ideas into reality—fast, affordable, and collaborative",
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

const Page = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  const myBounties = user?.bounties || [];

  return (
    <Container>
      <Loader />
      <CreateBountyForm user={user} />
      <BountyFiltersCards user={user} myBounties={myBounties} />


    </Container>
  );
};

export default Page;