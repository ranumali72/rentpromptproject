"use client";

import Image from "next/image";
import { toast, Toaster } from "sonner";
import reactElementToJSXString from "react-element-to-jsx-string";
import { Spotlight } from "@/components/ui/Spotlight";
import { TypewriterEffectSmooth } from "@/components/ui/typewriter-effect";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import { HoverEffect } from "@/components/ui/card-hover-effect";
import { AnimatedTooltip } from "@/components/ui/animated-tooltip";
import { FollowerPointerCard } from "@/components/ui/following-pointer";

import {
  GlowingStarsBackground,
  Illustration,
} from "@/components/ui/glowing-stars";
import Link from "next/link";
import { Button } from "@/components/ui/button";


import { BrainCircuit, Clock, Code, Database, FileCog, Newspaper, Share2 } from 'lucide-react';
import { CloudCog } from 'lucide-react';
import { Trophy } from 'lucide-react';
import { GraduationCap } from 'lucide-react';
import { Award } from 'lucide-react';
import { CandlestickChart } from 'lucide-react';
import { MessagesSquare } from 'lucide-react';
import { ExternalLink } from 'lucide-react';
import { Users } from 'lucide-react';
import { ArrowRight } from 'lucide-react';
import { Hash } from 'lucide-react';
import { BLOCKED_PAGES } from "next/dist/shared/lib/constants";
import { Description } from "@radix-ui/react-dialog";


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
  { name: 'Blog', icon: <Newspaper/>, description: "Exploring blogs with insights, tips, and inspiration.", href: '#' },
  { name: 'Events', icon: <Trophy/>, description: "Join us for virtual and in-person events, hack nights, workshops and more.",  href: '#' },
  { name: 'Academy', icon: <GraduationCap/>, description: "Empowering learners with comprehensive courses and expert guidance to unlock their full potential.", href: '#' },
  { name: 'Bounties', icon: <Award/>, description: "Explore rewarding opportunities and incentives through our diverse array of bounties.", href: '#' },
  { name: 'Resources', icon: <CandlestickChart/>, description: "Access a wealth of valuable resources curated to empower and inspire your journey.", href: '#' },
  { name: 'Discussion', icon: <MessagesSquare/>, description: "Engage, share insights, and connect with a vibrant community of like-minded individuals on our discussion platform.", href: '#' }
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
      "The future of AI holds the potential for even greater integration into daily life, with advancements in natural language.",
    image: "/img/one.jpg",
    tag1:"technology",
    tag2:"AI",
    authorAvatar: "/manu.png",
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
      "Though India still has much work to do, with a sustained focus on addressing existing bottlenecks and promoting innovation, research.",
    image: "/img/blog2.PNG",
    tag1:"tech",
    tag2:"2030",
    authorAvatar: "/manu.png",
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
      "In the realm of health emergency preparedness, robust digital surveillance systems stand as crucial pillars.",
    image: "/img/blog3.PNG",
    tag1:"current affairs",
    tag2:"News",
    authorAvatar: "/manu.png",
  },
  {
    id:"4",
    slug: "amazing-tailwindcss-grid-layouts",
    author: "Manisha Sharma",
    hash:"leadership",
    date: "Aug 18, 2022",
    time : "45 mins",
    title: "What Andrew Moses taught about leadership",
    description:
      "Learn to internalise this simple message of focussing more on the team than on myself by using ‘we’ a lot more than ‘I’.",
       image: "/img/blog4.PNG",
    tag1:"TeamSpirit",
    tag2:"Leader",
    authorAvatar: "/manu.png",
  },
];

const cardsData = [
  {
    icon: <Code size={60}/>,
    content: 'Frontend',
    description: "Learning frontend languages involves mastering technologies like HTML, CSS, and JavaScript to develop user-facing interfaces for websites and web applications, enabling interaction and visual appeal.",
    },
  {
    icon: <Database size={60}/>,
    content: 'Backend',
    description: "Learning backend languages involves mastering technologies like Python, Java, or Node.js to develop server-side logic, manage databases, and handle user authentication.",
  },
  {
    icon: <Share2 size={60}/>,
    content: 'Data Science',
    description: "Deliver L&D programs that upskill your entire workforce with courses taught by instructors from across the glode in a variety of dynamic formats. ",
  },
  {
    icon: <FileCog size={60}/>,
    content: 'It Ops',
    description:"Learning IT operations involves understanding the management and maintenance of an organization's IT infrastructure, ensuring its smooth functioning and security.",
   },
  {
    icon: <CloudCog size={60}/>,
    content: 'Cloud computing',
    description: "Involves understanding how to use remote servers hosted on the internet to store, manage, and process data, offering scalability, flexibility, and cost-efficiency for businesses and developers.",
  },
  {
    icon: <BrainCircuit size={60}/>,
    content: 'Prompt Eng ',
    description: "Learning prompt engineering involves developing skills to design, implement, and maintain conversational interfaces, such as chatbots or voice assistants.",
  },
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
      {/* ---------------------- Connect with people --------------------*/}
      <div className="py-10">
        <h2 className="w-11/12 mx-auto flex justify-start items-center gap-3 mb-10 text-3xl md:text-4xl font-semibold text-white">
          <div ><Users size={36}/></div>
          <p>Connect With People</p>
        </h2>
        {
          links.map((link, index) => {
            return(
              <div className="w-10/12 mx-auto" key={index}>
                <a href='#' className="flex items-start md:items-center justify-between py-4 px-5 text-white hover:bg-[#1e1b4b]">
                  <div className="flex flex-col md:items-center md:flex-row gap-2 md:gap-5">
                    <div className="flex gap-2 items-center text-md w-[130px]">
                      <div>
                        {link.icon}
                      </div>
                      
                      <div className="font-semibold">
                        {link.name}
                      </div>
                      
                    </div>
                    <div className="text-sm text-[#818cf8]">
                      
                      {link.description}
                    </div>
                  
                  </div>
                  <div>
                    <ExternalLink/>
                  </div>
                </a>
                <hr className="border-[#818cf8]" />
              </div>
            )
          })
        }
      </div>

      {/*------------------------------------Blog Section(Ayushi)-----------------------------------*/}
      
      <div className="py-2 flex flex-wrap">
      <h2 className=" ps-8 w-11/12 mx-auto flex justify-start items-center gap-3 mb-10 text-2xl md:text-4xl font-semibold text-white">
          <div ><Newspaper size={30}/></div>
          <p>Blogs</p>
      </h2>

      <div className="pr-6">
        <button className=" hidden text-sm font-medium text-primary-muted  md:block dark:bg-black bg-gradient-to-r from-indigo-400 to-cyan-400
        border border-transparent text-white rounded-full z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 
        focus:ring-offset-white py-3 px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg
        hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] 
        active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none ">  
        <ArrowRight size={20} />
        </button>
      </div>
      </div>

    <div className="flex flex-wrap justify-center space-x-10">
    {blogs.map((blogContent, index) => (
      <div className="blogContent" key={index}>
    <div className="w-80  mx-auto">
      <FollowerPointerCard
        title={
          <TitleComponent
            title={blogContent.author}
            avatar={blogContent.authorAvatar}
          />
        }
      >
        <div className="relative overflow-hidden rounded-lg border-2 border-muted-foreground transition duration-200 group bg-indigo-700 hover:shadow-xl">
          <div className="w-full aspect-w-16 aspect-h-10 bg-gray-100 rounded-tr-lg rounded-tl-lg overflow-hidden xl:aspect-w-16 xl:aspect-h-10 relative">
            <Image
              src={blogContent.image}
              alt="one"
              layout="fill"
              objectFit="cover"
              className={`group-hover:scale-95 p-3 group-hover:rounded-2xl transform object-cover transition duration-200 `}
            /> 
            <img src={blogContent.image} alt=""/>
          </div>

          <div className=" p-2">
            <h2 className="font-bold mt-4  text-lg text-white hover:underline"> {blogContent.title} </h2>
            <h2 className="font-normal text-sm text-indigo-300">   {blogContent.description}  </h2>
          </div>
  
          <div className="flex flex-wrap pt-6">
            <h2 className="flex pl-2 text-sm font-bold text-indigo-200"><div ><Hash size={18}/></div>
            <p>{blogContent.hash}</p>
            </h2>
          </div>

          <div className="flex flex-wrap">
            <h2 className="flex pl-4 pt-1 text-sm font-bold text-indigo-200">
            <p className="text-indego-200 text-sm">Reading time - {blogContent.time} read</p>
            </h2>
          </div>
          
        <div className="flex flex-wrap space-x-5 pt-6">
          <h2 className="flex pl-3 pt-2  text-sm font-bold text-gray-300 space-x-2">{blogContent.author}</h2>
           <div className="flex pt-2 mb-1 text-sm font-bold text-gray-300 space-x-5"><h1>|</h1>
           <h1>{blogContent.date}</h1> 
          </div>
        </div>
            
        </div>
</FollowerPointerCard>
    </div>
      </div>
    ))}
  </div>


 {/*------------------------------------Academy Section(Ayushi)----------------------------------*/}
 <div className="pt-10 pb-3 flex flex-wrap">
      <h2 className="ps-8 w-11/12 mx-auto flex justify-start items-center gap-3 mb-10 text-2xl md:text-4xl font-semibold text-white">
          <div><GraduationCap size={30}/></div>
          <p>Academy</p>
      </h2>
      <div className="pr-6">
        <button className=" hidden text-sm font-medium text-primary-muted  md:block dark:bg-black bg-gradient-to-r from-indigo-400 to-cyan-400
        border border-transparent text-white rounded-full z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 
        focus:ring-offset-white py-3 px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg
        hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] 
        active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none ">
        <ArrowRight size={20} /> </button>
      </div>
 </div>

 <h1 className="text-lg sm:text-4xl text-white font-semibold text-center mb-16">
        Find the best online training courses
 </h1>

<div className="grid grid-cols-3 gap-x-12 justify-center px-48">
      {cardsData.map((card, index) => ( 
        <div className=" h-64 w-96">
      <div key={index} className="m-4 max-w-lg rounded overflow-hidden hover:bg-indigo-900 ">{card.icon}
          <div className="py-4">
            <div className="font-bold text-violet-300 text-xl mb-2 hover:underline"> {card.content}</div>
            <p className="text-white text-sm px-2 ">{card.description}</p>
          </div>
        </div></div>
      ))}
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

