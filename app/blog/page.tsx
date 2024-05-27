"use client";
import React from "react";
import Image from "next/image";
import { useState } from "react";
import Sidebar from "../blog/sidebar";
import { Activity, Briefcase, Calendar, Computer, TrendingUp, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { FollowerPointerCard } from "@/components/ui/following-pointer";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import { BackgroundGradient } from "@/components/ui/background-gradient";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { motion } from "framer-motion";
import {HeroHighlight , Highlight} from "@/components/ui/hero-highlight";

const blogs =[
  { 
    id: "1" ,
    slug: "amazing-tailwindcss-grid-layouts",
    author: "Blake Lawit ",
    hash:"Artificial intelligence",
    date: "March 28, 2023",
    time : "20 mins",
    title: "Revolutionize Your AI with Prompt Engineering ",
    description:
      "The future of AI holds the potential for even greater integration into daily life, with advancements in NLPs.",
    image: "/img/blog4.png",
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
    title: "AI - Boon or a bane",
    description:
      "Though India still has much work to do, with a sustained focus on addressing existing bottlenecks and promoting innovation.",
    image: "/img/blog2.png",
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
    title: "Learn from Experts in Real Time",
    description:
      "Enhance your learning experience with personalized guidance and interactive sessions by joining webinars and effective learning sources.",
    image: "/img/blog3.jpg",
    tag1:"current affairs",
    tag2:"News",
    authorAvatar: "/img/two.jpg",
  },
  { 
    id: "4" ,
    slug: "amazing-tailwindcss-grid-layouts",
    author: "Blake Lawit ",
    hash:"Artificial intelligence",
    date: "March 28, 2023",
    time : "20 mins",
    title: "The future of AI and its Impact on jobs",
    description:
      "The future of AI holds the potential for even greater integration into daily life, with advancements in NLPs.",
    image: "/img/course1.jpg",
    tag1:"technology",
    tag2:"AI",
    authorAvatar: "/img/author.png",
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

const App = () => {
  return(
<>    

<AuroraBackground>
      <motion.div
        initial={{ opacity: 0.0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{
          delay: 0.3,
          duration: 0.8,
          ease: "easeInOut",
        }}
        className="relative flex flex-col gap-4 items-center justify-center px-4 w-full"
      >
      </motion.div>
      <motion.h1
        initial={{
          opacity: 0,
          y: 20,
        }}
        animate={{
          opacity: 1,
          y: [20, -5, 0],
        }}
        transition={{
          duration: 0.5,
          ease: [0.4, 0.0, 0.2, 1],
        }}
        className="text-2xl px-4 md:text-4xl lg:text-5xl font-bold text-white dark:text-white max-w-4xl leading-relaxed lg:leading-snug text-center "
      >
        <div>The #1 source for News</div> 
        {" "}
        <Highlight className="text-indigo-800 dark:text-white">
          Read and Explore. 
        </Highlight>
      </motion.h1>
    </AuroraBackground>

   
    <div className="flex bg-indigo-800 lg:space-x-12 sm:space-x-2 lg:px-24 md:px-12 ">
      <Sidebar />
      <div className="flex flex-col">
        <div className="mx-auto py-12 grid grid-cols-1 gap-8 border-t border-indigo-300 lg:mx-0 lg:max-w-4xl lg:grid-cols-2 md:grid-cols-2 sm:grid-cols-1 ">
          {blogs.map((blogContent) => (
            <article
              key={blogContent.id}
              className="flex max-w-lg flex-col justify-between border border-indigo-600 rounded-2xl"
            >
              <div className="justify-center pt-6 aspect-h-10 overflow-hidden xl:aspect-h-10 relative">
                <img
                  src={blogContent.image}
                  alt=""
                  className="rounded-lg w-full h-44 px-8"
                />
              </div>
              <div className="flex flex-wrap py-2 px-8 mt-4 space-x-4">
                <h1 className="text-sm text-indigo-200 font-bold">
                  {blogContent.date}
                </h1>
                <h1 className="bg-indigo-600 text-indigo-200 font-bold text-sm rounded-lg px-2">
                  {blogContent.hash}
                </h1>
              </div>
              <div className="py-2 px-8">
                <h2 className="font-bold text-lg text-white hover:underline">
                  {`${blogContent.title.substring(0, 50)}...`}
                </h2>
                <h2 className="font-normal text-sm text-indigo-300">
                  {`${blogContent.description.substring(0, 100)}...`}
                </h2>
              </div>
              <div className="relative px-8 pt-4 flex items-center gap-x-4">
                <img
                  src={blogContent.authorAvatar}
                  alt=""
                  className="h-10 w-10 rounded-full bg-gray-50"
                />
                <div className="text-sm leading-6">
                  <p className="font-semibold text-indigo-200">
                    {blogContent.author}
                  </p>
                  <p className="text-indigo-200">Founder</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      </div>
    
</>
  );
};
export default App;
