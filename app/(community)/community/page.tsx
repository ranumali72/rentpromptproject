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
      <div className="h-[32rem] w-full rounded-md flex md:items-center md:justify-center bg-background antialiased bg-grid-white/[0.02] relative">
        <Spotlight
          className="-top-40 left-0 md:left-60 md:-top-20"
          fill="white"
        />
        <div className=" p-4 max-w-7xl  mx-auto relative z-10  w-full pt-20 md:pt-0 flex flex-col justify-center items-center">
          <h1 className="text-4xl md:text-7xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 bg-opacity-50">
            <TypewriterEffectSmooth words={words} />
          </h1>
          <div className="m-4 flex justify-center text-center">
            <HoverBorderGradient
              containerClassName="rounded-xl"
              as="button"
              className="dark:bg-black bg-gradient-to-r from-violet-400 to-purple-300 text-2xl text-white dark:text-white flex items-center space-x-2 hover:bg-blue-500 px-10 py-3 hover:text-black"
            >
              <Link href={"#"}>Join Us</Link>
            </HoverBorderGradient>
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-700 to-transparent mb-8 h-[1px] w-full" />
      <div className="flex flex-col w-full mx-auto px-12">
        <div className="text-4xl text-white font-medium">
          Rentprompts members are always first in line
        </div>
        <div className="mx-auto">
          <HoverEffect items={projects} />
        </div>
      </div>
      <div className="relative">
        <GlowingStarsBackground className="absolute -z-10 inset-x-0 -top-[140px] lg-top-[calc(100%-32rem)]" />
        <div className="flex flex-col w-full mx-auto px-12 mt-28 mb-40">
          <div className="text-4xl text-white font-medium">
            Top Builder profiles
          </div>
          <div className="flex flex-row items-center justify-center w-full mt-28">
            <AnimatedTooltip items={people} />
          </div>
        </div>
        <Illustration mouseEnter={false} />
      </div>
      <div className="flex flex-col pb-36 px-4 w-full justify-center items-center gap-5">
        <div className="text-lg sm:text-4xl text-white font-semibold">
          Join Rentprompts Engineer's Community
        </div>
        <div className="m-4 flex justify-center text-center">
          <HoverBorderGradient
            containerClassName="rounded-xl"
            as="button"
            className="dark:bg-black bg-gradient-to-r from-indigo-400 to-cyan-400 text-3xl text-white dark:text-white flex items-center space-x-2 hover:bg-blue-500 px-12 py-4 hover:text-black"
          >
            <Link href={"#"}>Join Us</Link>
          </HoverBorderGradient>
        </div>
      </div>
    </>
  );
};

export default page;
