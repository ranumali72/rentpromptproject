import React from "react";
import Container from "@/components/ui/container";
import { ConnectWithPeople } from "@/components/ConnectWithPeople";
import { BountySection } from "@/components/Bounty-section";
import CommunityHeroSec from "@/components/CommunityHeroSec";
import CommunityFeatures from "@/components/CommunityFeatures";
import CommunityMembers from "@/components/CommunityMembers";
import CommunityBlog from "@/components/CommunityBlog";
import CommunityAcademy from "@/components/CommunityAcademy";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import CommunityEvents from "@/components/CommunityEvents";
import CommunityDiscussion from "@/components/CommunityDiscussion";
import Link from "next/link";
import Image from "next/image";
import { getPayloadClient } from "@/server/get-payload";
import { notFound } from "next/navigation";
// import { Metadata } from "next";

// export const metadata: Metadata = {
//   title: {
//     absolute: "Community",
//   },
//   description: "Unite With The Community of AI Enthusiasts",
//   openGraph: {
//       images: [
//         {
//           url: "/png/Chroma_Glass_codetoform00004.png",
//         }
//       ] 
//     }
// };


import Loader from "@/components/Loader";
import { Metadata } from "next";


  export const metadata: Metadata = {
    title: {
      absolute: "Community - Top Builder Profiles, Bounties, Blog, Academy, Events, and Discussions",
    },
    description:
      "Join the vibrant RentPrompts community! Connect with top builders, participate in bounties, read our blog, learn at our academy, attend events, and engage in discussions. RentPrompts members are always first in line.",
    openGraph: {
      title: "Join the RentPrompts Community - Top Builder Profiles, Bounties, Blog, Academy, Events, and Discussions",
      description: "Join the vibrant RentPrompts community! Connect with top builders, participate in bounties, read our blog, learn at our academy, attend events, and engage in discussions. RentPrompts members are always first in line.",
      images: [
        {
          url:"https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg" ,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: "Join the RentPrompts Community - Top Builder Profiles, Bounties, Blog, Academy, Events, and Discussions",
      description: "Join the vibrant RentPrompts community! Connect with top builders, participate in bounties, read our blog, learn at our academy, attend events, and engage in discussions. RentPrompts members are always first in line.",
      images: [
        {
          url:"https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg" ,
        },
      ],// Replace with your actual image path
    },
  };

const page = async () => {
  const payload = await getPayloadClient();

  const { docs: users }: any = await payload.find({
    collection: "users",
    where: {
      products: {
        not_equals: null,
      },
    },
    // fields: ["id", "user_name", "email", "generalInformation.profession", "role"],
  });

  if (!users || users.length === 0) return notFound();

  const filteredUsers = users.filter(
    (user) => user.products && user.products.length > 0
  );

  // Sort users by the number of products in descending order
  const sortedUsers = filteredUsers
    .sort((a, b) => {
      const aProducts = a.products ? a.products.length : 0;
      const bProducts = b.products ? b.products.length : 0;
      return bProducts - aProducts;
    })
    .slice(0, 6);

  return (
    <Container>
    <Loader />
      {/* ---------------------- Hero Section --------------------*/}
      <CommunityHeroSec />

      {/* ----------------------  Divider --------------------*/}
      <div className="bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-700 to-transparent mb-8 h-[1px] w-full" />

      {/* ----------------------  Features --------------------*/}
      <CommunityFeatures />

      {/* ----------------------  CommunityMembers --------------------*/}
      <CommunityMembers sortedUsers={sortedUsers} />

      {/* ---------------------- Connect with people --------------------*/}
      <ConnectWithPeople />

      {/* ----------------------- Bounties ------------------ */}
      <BountySection />

      {/*-------------------------Blog Section-------------------------*/}
      <CommunityBlog />

      {/*-------------------------Academy Section-----------------------*/}
      <CommunityAcademy />

      {/*-------------------------Events Section------------------------*/}
      <CommunityEvents />

      {/*-------------------------Discussion Section--------------------*/}
      <CommunityDiscussion />

      {/* --------------------------- Join Commmunity Section--------------------------- */}
      <div className="flex flex-col w-11/12 mx-auto pb-36 py-12 justify-center items-center gap-5">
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
              enthusiasts! Explore a dynamic hub where innovation,
              collaboration, and cutting-edge AI technology converge. Our
              community is dedicated to pushing the boundaries of generative AI,
              offering a space for knowledge sharing, skill development, and
              groundbreaking AI projects. Whether you’re an experienced engineer
              or new to the field, join us to learn, grow, and contribute to the
              future of generative AI.
        </div>
        <div className="m-4 flex justify-center text-center">
          <HoverBorderGradient
            containerClassName="rounded-xl"
            as="button"
            className="dark:bg-black bg-gradient-to-r from-indigo-400 to-cyan-400 text-2xl md:text-3xl text-white dark:text-white flex items-center space-x-2 hover:bg-blue-500 px-10 py-1 py-3 hover:text-black"
          >
            <Link
              href={"https://discord.gg/kPkYbzMvN3"}
              target="_blank"
            >
              Join Us
            </Link>
          </HoverBorderGradient>
        </div>
      </div>
    </Container>
  );
};

export default page;
