"use client";

import Image from "next/image";
import { toast, Toaster } from "sonner";
import reactElementToJSXString from "react-element-to-jsx-string";
import { Spotlight } from "@/components/ui/Spotlight";
import { TypewriterEffectSmooth } from "@/components/ui/typewriter-effect";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { Button } from "@/components/ui/button"
import { AnimatedTooltip } from "@/components/ui/animated-tooltip";
import { FollowerPointerCard } from "@/components/ui/following-pointer";

import {
  GlowingStarsBackground,
  Illustration,
} from "@/components/ui/glowing-stars";
import Link from "next/link";


import { BrainCircuit, Clock, Code, Database, FileCog, Newspaper, Share2 } from 'lucide-react';
import { CloudCog } from 'lucide-react';
import { ArrowRight } from 'lucide-react';
import { Hash } from 'lucide-react';
import { BLOCKED_PAGES } from "next/dist/shared/lib/constants";
import { Description } from "@radix-ui/react-dialog";
import { ConnectWithPeople } from "@/components/ui/ConnectWithPeople";
import { BountySection } from "@/components/ui/Bounty-section";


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

  const blogs =[
  { 
    id: "1" ,
    slug: "amazing-tailwindcss-grid-layouts",
    author: "Blake Lawit ",
    hash:"Artificial intelligence",
    date: "March 28, 2023",
    time : "20 mins",
    title: "The future of AI and its Impact on jobs and lifestyle",
    description:
      "The future of AI holds the potential for even greater integration into daily life, with advancements in NLPs.",
    image: "/img/one.jpg",
    tag1:"technology",
    tag2:"AI",
    authorAvatar: "/img/author.png",
  },
  {
    id:"2",
    slug: "amazing-tailwindcss-grid-layouts",
    author: "Sarah Wight",
    hash:"development",
    date: "Nov 4, 2022",
    time : "25 mins",
    title: "Doubling India's GDP by 2030 : Technology and development",
    description:
      "Though India still has much work to do, with a sustained focus on addressing existing bottlenecks and promoting innovation.",
    image: "/img/one.jpg",
    tag1:"tech",
    tag2:"2030",
    authorAvatar: "/img/author.png",
  },
  { 
    id: "3" ,
    slug: "amazing-tailwindcss-grid-layouts",
    author: "Imani Dunbar",
    hash:"health",
    date: "Nov 1, 2021",
    time : "15 mins",
    title: "Are we prepared for inevitable global health crises?",
    description:
      "In the realm of health emergency preparedness, robust digital surveillance systems stand as crucial pillars and innovations.",
    image: "/img/one.jpg",
    tag1:"current affairs",
    tag2:"News",
    authorAvatar: "/img/author.png",
  },
];

const cardsData = [
  {
    icon: <Code size={60}/>,
    content: 'Frontend',
    description: "Learning frontend languages involves mastering technologies like HTML, CSS, and JavaScript.",
    },
  {
    icon: <Database size={60}/>,
    content: 'Backend',
    description: "Learning backend languages involves mastering technologies like Python, Java, or Node.js to develop.",
  },
  {
    icon: <Share2 size={60}/>,
    content: 'Data Science',
    description: "Deliver L&D programs that upskill your entire workforce with courses taught by instructors.",
  },
  {
    icon: <FileCog size={60}/>,
    content: 'It Ops',
    description:"Learning IT operations involves understanding the management and maintenance of an organization's IT.",
   },
   /*
  {
    icon: <CloudCog size={60}/>,
    content: 'Cloud computing',
    description: "Involves understanding how to use remote servers hosted on the internet to store, manage, and process.",
  },
  {
    icon: <BrainCircuit size={60}/>,
    content: 'Prompt Eng ',
    description: "Learning prompt engineering involves developing skills to design, implement, and maintain.",
  },
  */
];

const TitleComponent = ({
    title,
    avatar,
  }: {
    title: string;
    avatar: string;
  }) => (
    <div className="flex space-x-2 items-center">
      <Image
        src={avatar}
        height="20"
        width="20"
        alt="one"
        className="rounded-full border-2 border-white"
      />
      <p>{title}</p>
    </div>
  );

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
      <ConnectWithPeople/>

{/* ----------------------- Bounties ------------------ */}
      <BountySection/>
     

{/*------------------------------------Blog Section-----------------------------------*/}
<div className="flex flex-wrap lg:px-12 sm:px-4 md:px-8">
      <h2 className="ps-8 w-11/12 md:w-lg sm:w-sm mx-auto px-4 md:px-8 lg:px-12 flex justify-start items-center gap-3 mb-2 text-2xl md:text-4xl font-semibold text-white">
          <div ><Newspaper size={30}/></div>
          <p>Blogs</p>
      </h2>
      <div className="flex">
      <button className="px-2 rounded-xl bg-gradient-to-r from-indigo-400 to-cyan-400 text-white text-sm">
    <div className="flex flex-wrap">
    <h1><Link href={"/blog"}>READ MORE</Link></h1>
     <div className="flex"><ArrowRight /> </div>
    </div>
    </button>
      </div>
</div>

    <div className="mx-auto px-24 md:px-2xl grid max-w-4xl sm:max-w-xl grid-cols-1 sm:mt-16 lg:mx-0 lg:max-w-none lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1">
    {blogs.map((blogContent, index) => (
      <div className="blogContent" key={index}>
    <div className="px-6 h-full">
      <FollowerPointerCard
        title={
          <TitleComponent
            title={blogContent.author}
            avatar={blogContent.authorAvatar}
          />
        }
      >
      <div className="relative overflow-hidden rounded-2xl border-muted-foreground transition duration-200 group bg-gradient-to-br from indigo-600 to-indigo-700 shadow-xl shadow-indigo-900 hover:shadow-black-300">
          <div className="px-8 w-84 aspect-h-10 overflow-hidden xl:aspect-w-16 xl:aspect-h-10 relative">
          <img src={blogContent.image} alt="" className="rounede-xl p-2"/>
          </div>

          <div className="flex flex-wrap py-2 px-4 mt-4 space-x-4">
            <h1 className="text-sm text-indigo-200 font-bold">{blogContent.date}</h1>
            <h1 className="bg-indigo-600 text-indigo-200 font-bold text-sm rounded-lg"> {blogContent.hash}</h1>
          </div>

          <div className="py-2 px-4">
            <h2 className="font-bold text-lg text-white hover:underline"> {blogContent.title} </h2>
            <h2 className="font-normal text-sm text-indigo-300">   {blogContent.description}  </h2>
          </div>

          <div className="py-2 px-4">
            <p className="text-indigo-200 text-sm">Reading time - {blogContent.time} read</p>
          </div>

          <div className="flex flex-wrap py-2 px-4 space-x-4 mt-5">
                <img src={blogContent.authorAvatar} className="h-10 w-10 rounded-full"></img>
                <div className="text-sm leading-6 text-indigo-200">
                  <p className="font-semibold text-indigo-200">{blogContent.author} </p>
                  <p className="text-indigo-200">Founder</p>
                </div>
          </div>
        </div>
    </FollowerPointerCard>
    </div>
      </div>
    ))}
  </div>

{/*------------------------------------Academy Section(Ayushi)----------------------------------*/}
 <h1 className="text-lg mt-32 sm:text-4xl text-white font-semibold text-center mb-16">
        Find the best online training courses
 </h1>

<div className="grid lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 gap-x-12 gap-y-1 lg:px-48 md:px-24 sm:px-12 m-2 mb-24">
      {cardsData.map((card, index) => ( 
        <div className="h-48 w-96 bg-indigo-700">
      <div key={index} className="max-w-lg rounded overflow-hidden px-40 py-2 mt-4">{card.icon}</div>
            <div className="font-bold text-white text-center text-xl hover:underline">{card.content}</div>
            <p className="text-indigo-300 text-sm px-8 py-2">{card.description}</p>
        </div>
      ))}
</div>  

{/*------------------------------------------------Academy Section (2nd design)------------------------------ */}
    <div className="bg-indigo-800 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Training Courses</h2>
        <p className="mt-4 text-lg leading-6 text-white">Transform Your Future with the Power of Knowledge </p>
      </div>
      <div className="mt-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cardsData.map((card, index) => (
            <div key={index} className="relative bg-indigo-700 shadow-lg rounded-lg p-6 text-center border border-indigo-300">
              <div className="absolute inset-x-0 -top-8 px-24 ">
                <div className="bg-indigo-800 p-4 rounded-full border border-indigo-300">
                  {card.icon}
                </div>
              </div>
              <h3 className="text-lg font-medium text-white mt-14">{card.content}</h3>
              <p className="mt-2 px-2 text-justify text-semibold text-indigo-200">{card.description}</p>
            </div>
          ))}
        </div>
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

