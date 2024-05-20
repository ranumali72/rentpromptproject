"use client";
import React from "react";
import { motion } from "framer-motion";
import {HeroHighlight , Highlight} from "@/components/ui/hero-highlight";
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react";
import { FollowerPointerCard } from "@/components/ui/following-pointer";
import { Accordion } from "@/components/ui/accordion";
import { AccordionContent , AccordionItem , AccordionTrigger } from "@/components/ui/accordion";
import Image from "next/image";
import { AuroraBackground } from "@/components/ui/aurora-background";

const categories  = [
  {
   description: "TREND",
  },
  {
   description: "LATEST",
  },
  {
   description: "BUSINESS",
  },
  {
   description: "IT INDUSTRY",
  },
  {
   description: "TECHNOLOGY",
  },
];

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
    image: "/img/blog5.jpg",
    tag1:"technology",
    tag2:"AI",
    authorAvatar: "/img/author.png",
  },
  { 
    id: "2" ,
    slug: "amazing-tailwindcss-grid-layouts",
    author: "Blake Lawit ",
    hash:"Artificial intelligence",
    date: "March 28, 2023",
    time : "20 mins",
    title: "The future of AI and its Impact on jobs and lifestyle",
    description:
      "The future of AI holds the potential for even greater integration into daily life, with advancements in NLPs.",
    image: "/img/blog6.PNG",
    tag1:"technology",
    tag2:"AI",
    authorAvatar: "/img/author.png",
  },
  
  { 
    id: "2" ,
    slug: "amazing-tailwindcss-grid-layouts",
    author: "Blake Lawit ",
    hash:"Artificial intelligence",
    date: "March 28, 2023",
    time : "20 mins",
    title: "The future of AI and its Impact on jobs and lifestyle",
    description:
      "The future of AI holds the potential for even greater integration into daily life, with advancements in NLPs.",
    image: "/img/blog6.PNG",
    tag1:"technology",
    tag2:"AI",
    authorAvatar: "/img/author.png",
  },
  
  { 
    id: "2" ,
    slug: "amazing-tailwindcss-grid-layouts",
    author: "Blake Lawit ",
    hash:"Artificial intelligence",
    date: "March 28, 2023",
    time : "20 mins",
    title: "The future of AI and its Impact on jobs and lifestyle",
    description:
      "The future of AI holds the potential for even greater integration into daily life, with advancements in NLPs.",
    image: "/img/blog6.PNG",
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

const BlogPage = () => {
  return (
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


  <div className="flex flex-wrap">
    <div className=" container max-w-xs ">
<Accordion type="single" collapsible className="">
<div className="flex items-center space-x-8 pr-12">
      <Input type="search" placeholder="Search"  className="w-xl"/>
      </div>
      <div>
        <hr className="mt-4 border-gray-300" />
      {categories.map((categories, index) => (
        <div key={index}>
      <AccordionItem value="item-1" className="text-white text-xl">
      <AccordionTrigger>{categories.description}</AccordionTrigger>
      </AccordionItem>
        </div>
      ))}
    </div>
</Accordion>  
    </div>

    <div className="flex container max-w-5xl">

    <div className="bg-indigo-800 ">
      <div className=" max-w-7xl">
        <div className="">
          <h2 className="text-3xl font-bold  text-white sm:text-4xl">Latest Blogs</h2>

          <div className="grid grid-cols-1 space-x-2 grid-cols-8 text-center py-4 "> 
          <h4 className="bg-gradient-to-r from-violet-200 to-pink-200 font-bold text-indigo-800 rounded-2xl">technology</h4>
          <h4 className="bg-gradient-to-r from-violet-200 to-pink-200 font-bold text-indigo-800 rounded-2xl">community</h4>
          <h4 className="bg-gradient-to-r from-violet-200 to-pink-200 font-bold text-indigo-800 rounded-2xl">guide</h4>
          <h4 className="bg-gradient-to-r from-violet-200 to-pink-200 font-bold text-indigo-800 rounded-2xl">Case Studies</h4>
          <h4 className="bg-gradient-to-r from-violet-200 to-pink-200 font-bold text-indigo-800 rounded-2xl">research</h4>
        </div></div>

        <div className="mx-auto py-12 grid max-w-6xl grid-cols-1 gap-x-8 gap-y-16 border-t border-indigo-300 lg:mx-0 lg:max-w-none lg:grid-cols-2">
        {blogs.map((blogContent, index) => (
            <article key={blogContent.id} className="flex max-w-xl flex-col items-start justify-between border border-indigo-600 rounded-2xl">
            <div className="px-6 py-2 aspect-h-10 overflow-hidden xl:aspect-w-16 xl:aspect-h-10 relative">
                <img src={blogContent.image} alt="" className="rounded-lg max-w-xl h-44"/>
            </div>
             <div className="flex flex-wrap py-2 px-4 mt-4 space-x-4">
            <h1 className="text-sm text-indigo-200 font-bold">{blogContent.date}</h1>
            <h1 className="bg-indigo-600 text-indigo-200 font-bold text-sm rounded-lg"> {blogContent.hash}</h1>
          </div>
              <div className="py-2 px-6">
            <h2 className="font-bold text-lg text-white hover:underline">{`${blogContent.title.substring(0,50) + "..."}`} </h2>
            <h2 className="font-normal text-sm text-indigo-300"> {`${blogContent.description.substring(0,100) + "..."}`} </h2>
          </div>
              <div className="relative px-6 mt-8 flex items-center gap-x-4">
                <img src={blogContent.authorAvatar} alt="" className="h-10 w-10 rounded-full bg-gray-50" />
                <div className="text-sm leading-6">
                  <p className="font-semibold text-indigo-200">{blogContent.author} </p>
                  <p className="text-indigo-200">Founder</p>
                </div>
              </div>
            </article>
          ))}
        </div>

{/*-----2nd blog row ----*/}
<div className="mx-auto py-6 grid max-w-6xl grid-cols-1 gap-x-8 gap-y-16 lg:mx-0 lg:max-w-none lg:grid-cols-3">
        {blogs.map((blogContent, index) => (
            <article key={blogContent.id} className="flex max-w-xl flex-col items-start justify-between border border-indigo-600 rounded-2xl">
            <div className="px-6 py-4 aspect-h-10 overflow-hidden xl:aspect-w-16 xl:aspect-h-10 relative">
                <img src={blogContent.image} alt="" className="rounded-lg max-w-50 h-32"/>
            </div>
            <div className="flex px-6 items-center gap-x-4 text-sm text-indigo-200 font-bold">
                <time dateTime={blogContent.time} className="">
                  {blogContent.date}
                </time>
                  {blogContent.hash}
              </div>
              <div className="py-2 px-6">
            <h2 className="font-bold text-lg text-white hover:underline">{`${blogContent.title.substring(0,50) + "..."}`} </h2>
            <h2 className="font-normal text-sm text-indigo-300"> {`${blogContent.description.substring(0,100) + "..."}`} </h2>
          </div>
              <div className="relative px-6 mt-8 flex items-center gap-x-4">
                <img src={blogContent.authorAvatar} alt="" className="h-10 w-10 rounded-full bg-gray-50" />
                <div className="text-sm leading-6">
                  <p className="font-semibold text-indigo-200">{blogContent.author} </p>
                  <p className="text-gray-600">Founder</p>
                </div>
              </div>
            </article>
          ))}
        </div>


      </div>
    </div>
    </div>

  </div>

  
</>
  );
};

export default BlogPage;
