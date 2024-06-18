import React from "react";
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

const page = () => {
  return (
    <>
      {/* ---------------------- Hero Section --------------------*/}
      <CommunityHeroSec />

      {/* ----------------------  Divider --------------------*/}
      <div className="bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-700 to-transparent mb-8 h-[1px] w-full" />

      {/* ----------------------  Features --------------------*/}
      <CommunityFeatures />

      {/* ----------------------  CommunityMembers --------------------*/}
      <CommunityMembers />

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
        <div className="text-3xl md:text-4xl text-white font-semibold text-center">
          Join Rentprompts Engineer's Community
        </div>
        <div className="m-4 flex justify-center text-center">
          <HoverBorderGradient
            containerClassName="rounded-xl"
            as="button"
            className="dark:bg-black bg-gradient-to-r from-indigo-400 to-cyan-400 text-xl md:text-3xl text-white dark:text-white flex items-center space-x-2 hover:bg-blue-500 px-6 md:px-10 py-1 md:py-3 hover:text-black"
          >
            <Link href={"https://discord.com/invite/NeTSFBuGrJ"} target="_blank">Join Us</Link>
          </HoverBorderGradient>
        </div>
      </div>
    </>
  );
};

export default page;
