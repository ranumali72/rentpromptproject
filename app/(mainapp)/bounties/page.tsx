import React from "react";
import Image from "next/image";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../lib/payload-utils";
import Container from "@/components/ui/container";
import CreateBountyForm from "./components/CreateBountyForm";
import BountyFiltersCards from "./components/BountyFiltersCards";
import { Metadata } from "next";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { toast } from "sonner";
import { redirect } from "next/navigation";


export const metadata: Metadata = process.env.SERVER_ENV === 'prod'
  ? { 
      title: {
        absolute: "RentPrompts Bounties - Explore AI Opportunities",
      },
      keywords: [
        "Generative AI Bounties", 
        "AI Projects", 
        "RentPrompts Bounties", 
        "AI Job Listings", 
        "AI Marketplace Jobs", 
        "AI Freelance Opportunities"
      ],
      alternates: {
        canonical: "/bounties",
      },
      description: "Discover the latest AI-related bounty opportunities on RentPrompts. Browse and participate in innovative AI projects.",
      openGraph: {
        title: "RentPrompts Bounties - Explore AI Opportunities",
        description: "Explore the latest AI-related bounty opportunities and freelance projects on RentPrompts.",
        url: "/bounties",
        siteName: "RentPrompts",
        images: [
          {
            url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.png",
            alt: "RentPrompts Bounties Banner",
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: "RentPrompts Bounties - Explore AI Opportunities",
        description: "Browse the latest bounty opportunities in AI and contribute to innovative projects on RentPrompts.",
        images: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.png",
      },
      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
      robots: {
        index: true,
        follow: true,
      },
    } 
  : null;


const Page = async () => {
  const nextCookies = cookies();
  const response = await getServerSideUser(nextCookies);

  if (response.status === 401) {
    toast.error("Session expired. Please log in again.");
    redirect('/sign-in');
    return <div>Loading...</div>;
  }

  const { user } = response;
  if (!user) {
    redirect("/sign-in"); // Redirect to login page
    return null; // Ensure no further
  }
  const myBounties = user?.bounties || [];

  return (
    <>
    

    <Container>
    <CreateBountyForm user={user} />
    <BackgroundBeams className="flex items-center flex-col justify-center px-2 md:px-10 w-full h-full"></BackgroundBeams>
      {/* ---------------------Search Bar and Filters ----------------*/}

      <BountyFiltersCards user={user} myBounties={myBounties} />

      {/* <div className="relative w-11/12 md:w-9/12 mx-auto md:self-center h-full z-10 flex flex-col justify-center items-center bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-3 dark:focus:ring-offset-gray-800 transition-all ">
        <div className="absolute inset-0 flex justify-center items-center rounded">
          <Image
            height={400}
            width={1100}
            src="https://pub-8e6c4510cd754e5f87d370aeac8e4579.r2.dev/Image.png"
            alt=""
            className="object-cover w-full h-full rounded opacity-80 blur-md"
          />
        </div>
        <div className="mx-3 my-7 md:m-7 flex flex-col py-6 md:px-8 text-center gap-1.5 justify-center px-4 w-10/12 h-[80%] items-center rounded bg-[#FFFFFF1F] backdrop-blur-sm z-10">
          <p className="text-white md:text-lg lg:max-w-[70%] mt-6 text-center ">
            Welcome to our Generative AI Bounty Program, where clients with
            challenging AI problems meet skilled engineers ready to provide
            innovative solutions. Submit your AI problem statements and tap into
            our talented community for groundbreaking results. For engineers,
            this is your chance to tackle real-world AI issues, showcase your
            expertise, and earn rewards. Join us to transform challenges into
            opportunities and drive the future of generative AI.
          </p>
        </div>
      </div> */}
    </Container>
    </>
  );
};

export default Page;
