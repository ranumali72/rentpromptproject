"use client";

import Image from "next/image";
import { toast, Toaster } from "sonner";
import reactElementToJSXString from "react-element-to-jsx-string";
import { Spotlight } from "@/components/ui/Spotlight";
import { TypewriterEffectSmooth } from "@/components/ui/typewriter-effect";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { AnimatedTooltip } from "@/components/ui/animated-tooltip";
import {
  GlowingStarsBackground,
  Illustration,
} from "@/components/ui/glowing-stars";
import Link from "next/link";
import { Button } from "@/components/ui/button";

import { Newspaper } from "lucide-react";
import { Trophy } from "lucide-react";
import { GraduationCap } from "lucide-react";
import { Award } from "lucide-react";
import { CandlestickChart } from "lucide-react";
import { MessagesSquare } from "lucide-react";
import { ExternalLink } from "lucide-react";
import { Users } from "lucide-react";

const words = [
  {
    text: "Join",
  },
  {
    text: "our",
  },
  {
    text: "core",
  },
  {
    text: "Community.",
    className: "text-muted-foreground dark:text-muted-foreground",
  },
];

export const projects = [
  {
    title: "Member support",
    description:
      "Receive direct, private 1:1 support and assistance from our dedicated team of experts.",
    link: "https://stripe.com",
  },
  {
    title: "Early feature access",
    description:
      "Replit Core members get early access to new features and cutting-edge tools before public release.",
    link: "https://netflix.com",
  },
  {
    title: "Builder community",
    description:
      "Connect, collaborate, and learn from your fellow builders. Join a community of creators and developers.",
    link: "https://google.com",
  },
];

const people = [
  {
    id: 1,
    name: "John Doe",
    designation: "Software Engineer",
    image: "/img/1.png",
  },
  {
    id: 2,
    name: "Robert Johnson",
    designation: "Product Manager",
    image: "/img/2.png",
  },
  {
    id: 3,
    name: "Jane Smith",
    designation: "Data Scientist",
    image: "/img/3.png",
  },
  {
    id: 4,
    name: "Emily Davis",
    designation: "UX Designer",
    image: "/img/4.png",
  },
  {
    id: 5,
    name: "Tyler Durden",
    designation: "Soap Developer",
    image: "/img/5.png",
  },
  {
    id: 6,
    name: "Dora",
    designation: "The Explorer",
    image: "/img/1.png",
  },
];

const links = [
  {
    name: "Blog",
    icon: <Newspaper />,
    description: "Exploring blogs with insights, tips, and inspiration.",
    href: "#",
  },
  {
    name: "Events",
    icon: <Trophy />,
    description:
      "Join us for virtual and in-person events, hack nights, workshops and more.",
    href: "#",
  },
  {
    name: "Academy",
    icon: <GraduationCap />,
    description:
      "Empowering learners with comprehensive courses and expert guidance to unlock their full potential.",
    href: "#",
  },
  {
    name: "Bounties",
    icon: <Award />,
    description:
      "Explore rewarding opportunities and incentives through our diverse array of bounties.",
    href: "#",
  },
  {
    name: "Resources",
    icon: <CandlestickChart />,
    description:
      "Access a wealth of valuable resources curated to empower and inspire your journey.",
    href: "#",
  },
  {
    name: "Discussion",
    icon: <MessagesSquare />,
    description:
      "Engage, share insights, and connect with a vibrant community of like-minded individuals on our discussion platform.",
    href: "#",
  },
];

const page = () => {
  const copy = (button: any) => {
    if (button.code) {
      copyToClipboard(button.code);
      return;
    }
    let buttonString = reactElementToJSXString(button.component);

    if (buttonString) {
      const textToCopy = buttonString;
      copyToClipboard(textToCopy);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        console.log("Text copied to clipboard:", text);
        toast.success("Copied to clipboard");
      })
      .catch((err) => {
        console.error("Error copying text to clipboard:", err);
        toast.error("Error copying to clipboard");
      });
  };

  return (
    <>
      <div className="h-[32rem] w-11/12 mx-auto rounded-md flex md:items-center md:justify-center bg-background antialiased bg-grid-white/[0.02] relative">
        <Spotlight
          className="-top-40 left-0 md:left-60 md:-top-20"
          fill="white"
        />
        <div className=" p-4 max-w-7xl  mx-auto relative z-10  w-full pt-20 md:pt-0 flex flex-col justify-center items-center">
          <h1 className="text-7xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
            <TypewriterEffectSmooth words={words} />
          </h1>
          <div className="m-4 flex justify-center text-center">
            <HoverBorderGradient
              containerClassName="rounded-xl"
              as="button"
              className="dark:bg-black bg-gradient-to-r from-violet-400 to-purple-300 text-xl md:text-3xl text-white dark:text-white flex items-center space-x-2 hover:bg-blue-500 px-6 ;md:px-10 py-1 md:py-3 hover:text-black"
            >
              <Link href={"#"}>Join Us</Link>
            </HoverBorderGradient>
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-700 to-transparent mb-8 h-[1px] w-full" />
        <div className="flex flex-col w-11/12 mx-auto">
          <div className="text-3xl md:text-4xl text-white font-medium">
            Rentprompts members are always first in line
          </div>
          <div className="mx-auto z-10">
            <HoverEffect items={projects} />
          </div>
        </div>
        <div className="relative">
          <GlowingStarsBackground className="absolute -z-10 inset-x-0 -top-[140px] lg-top-[calc(100%-32rem)]" />
          <div className="flex flex-col w-11/12 mx-auto mt-28 mb-10">
            <div className="text-3xl md:text-4xl text-white font-medium">
              Top Builder Profiles
            </div>
            <div className="flex flex-row items-center justify-center w-full mt-20">
              <AnimatedTooltip items={people} />
            </div>
          </div>
          <Illustration mouseEnter={false} />
        </div>

      {/* ---------------------- Connect with people --------------------*/}
        <div className=" pb-16 w-11/12 mx-auto">
          <h2 className="flex justify-start items-center gap-3 mb-10 text-3xl md:text-4xl font-semibold text-white">
            <div>
              <Users size={36} />
            </div>
            <p>Connect With People</p>
          </h2>
          {links.map((link, index) => {
            return (
              <div className="md:w-10/12 mx-auto" key={index}>
                <a
                  href="#"
                  className="flex items-start md:items-center justify-between py-4 px-5 text-white hover:bg-[#1e1b4b]"
                >
                  <div className="flex flex-col md:items-center md:flex-row gap-2 md:gap-5">
                    <div className="flex gap-2 items-center text-md w-[130px]">
                      <div>{link.icon}</div>

                      <div className="font-semibold text-xl">{link.name}</div>
                    </div>
                    <div className="text-base text-[#818cf8]">
                      {link.description}
                    </div>
                  </div>
                  <div>
                    <ExternalLink />
                  </div>
                </a>
                <hr className="border-[#818cf8]" />
              </div>
            );
          })}
        </div>

      {/* ----------------------- Bounties ------------------ */}
      <div className="w-11/12 mx-auto py-28 flex flex-col md:flex-row gap-10">
        
        <div className="w-[50%] flex flex-col items-center justify-center">
          <div className="text-3xl md:text-4xl text-white font-semibold">Want to Explore Bounties</div>
          <div className="m-4 flex justify-center text-center">
            <HoverBorderGradient
              containerClassName="rounded-xl"
              as="button"
              className="dark:bg-black bg-gradient-to-r from-indigo-400 to-cyan-400 text-xl md:text-3xl text-white dark:text-white flex items-center space-x-2 hover:bg-blue-500 px-6 md:px-10 py-1 md:py-3 hover:text-black"
            >
              <Link href={"/bounties"}>Explore Now</Link>
            </HoverBorderGradient>
          </div>
        </div>

        <div className="w-[50%] bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all text-center mt-5 md:mt-0  border-slate-800 md:self-end h-full px-4 md:px-8 py-8">
        Bounties are the easiest way to exchange Cycles for various types of work on RentPrompts. Do you have a new product idea, need help coding a side project, or want to integrate an API? Post a Bounty! You’ll be able to review applications and select the developer (which we call a Bounty Hunter) to code the solution (which we call the “work”) for you. When you post a Bounty, RentPrompts will deduct Cycles from your account to hold until completion of the project.
        </div>
      
      </div>

      <div className="flex flex-col w-11/12 mx-auto pb-36 pt-5 justify-center items-center gap-5">
        <div className="text-3xl md:text-4xl text-white font-semibold">
          Join Rentprompts Engineer's Community
        </div>
        <div className="m-4 flex justify-center text-center">
          <HoverBorderGradient
            containerClassName="rounded-xl"
            as="button"
            className="dark:bg-black bg-gradient-to-r from-indigo-400 to-cyan-400 text-xl md:text-3xl text-white dark:text-white flex items-center space-x-2 hover:bg-blue-500 px-6 md:px-10 py-1 md:py-3 hover:text-black"
          >
            <Link href={"#"}>Join Us</Link>
          </HoverBorderGradient>
        </div>
      </div>
    </>
  );
};

export default page;
