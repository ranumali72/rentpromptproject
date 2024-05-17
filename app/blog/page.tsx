import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils";
import React from "react";
import Image from "next/image";
import { BentoGrid , BentoGridItem } from "@/components/ui/bento-grid";
import { motion } from "framer-motion";
import { HeroHighlight, Highlight } from "@/components/ui/hero-highlight";
import {
  IconArrowWaveRightUp,
  IconBoxAlignRightFilled,
  IconBoxAlignTopLeft,
  IconClipboardCopy,
  IconFileBroken,
  IconSignature,
  IconTableColumn,
} from "@tabler/icons-react";

import { Accordion } from "@/components/ui/accordion";
import { AccordionContent , AccordionItem , AccordionTrigger } from "@/components/ui/accordion";

import { IconCategory2 } from "@tabler/icons-react";
import { TrendingUp , RotateCcw , Building2,  Computer, Search } from 'lucide-react';
import { Description } from "@radix-ui/react-dialog";

const Skeleton = () => (
  <div className="flex flex-1 w-full h-full min-h-[6rem] rounded-xl bg-gradient-to-br from-neutral-200 dark:from-neutral-900 dark:to-neutral-800 to-neutral-100"></div>
);
  const items = [
    { 
      image: "/img/blog2.PNG",
      title: "The Dawn of Innovation",
      description: "Explore the birth of groundbreaking ideas and inventions.",
      icon: <IconClipboardCopy className="h-4 w-4 text-white" />,
    },
    {
      title: "The Digital Revolution", 
      description: "Dive into the transformative power of technology.",
      header: <Skeleton />,
      icon: <IconFileBroken className="h-4 w-4 text-neutral-500" />,
    },
    {
      title: "The Art of Design",
      description: "Discover the beauty of thoughtful and functional design.",
      header: <Skeleton />,
      icon: <IconSignature className="h-4 w-4 text-neutral-500" />,
    },
    {
      title: "The Power of Communication",
      description: "Understand the impact of effective communication in our lives.",
      header: <Skeleton />,
      icon: <IconTableColumn className="h-4 w-4 text-neutral-500" />,
    },
    {
      title: "The Pursuit of Knowledge",
      description: "Join the quest for understanding and enlightenment.",
      header: <Skeleton />,
      icon: <IconArrowWaveRightUp className="h-4 w-4 text-neutral-500" />,
    },
    {
      title: "The Joy of Creation",
      description: "Experience the thrill of bringing ideas to life.",
      header: <Skeleton />,
      icon: <IconBoxAlignTopLeft className="h-4 w-4 text-neutral-500" />,
    },
    {
      
      image: "/img/blog4.PNG",
      title: "The Spirit of Adventure",
      description: "Embark on exciting journeys and thrilling discoveries.",
      header: <Skeleton />,
      icon: <IconBoxAlignRightFilled className="h-4 w-4 text-neutral-500" />,
    },
  ];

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

const posts = [
  {
    id: 1,
    title: 'Boost your conversion rate',
    href: '#',
    description:
      'Illo sint voluptas. Error voluptates culpa eligendi. Hic vel totam vitae illo. Non aliquid explicabo necessitatibus unde. Sed exercitationem placeat consectetur nulla deserunt vel. Iusto corrupti dicta.',
    date: 'Mar 16, 2020',
    datetime: '2020-03-16',
    category: { title: 'Marketing', href: '#' },
    author: {
      name: 'Michael Foster',
      role: 'Co-Founder / CTO',
      href: '#',
      imageUrl:
        'https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    },
    image: '/img/blog2.PNG',
  },
  {
    id: 1,
    title: 'Boost your conversion rate',
    href: '#',
    description:
      'Illo sint voluptas. Error voluptates culpa eligendi. Hic vel totam vitae illo. Non aliquid explicabo necessitatibus unde. Sed exercitationem placeat consectetur nulla deserunt vel. Iusto corrupti dicta.',
    date: 'Mar 16, 2020',
    datetime: '2020-03-16',
    category: { title: 'Marketing', href: '#' },
    author: {
      name: 'Michael Foster',
      role: 'Co-Founder / CTO',
      href: '#',
      imageUrl:
        'https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    },
    image: '/img/blog2.PNG',
  },
  {
    id: 1,
    title: 'Boost your conversion rate',
    href: '#',
    description:
      'Illo sint voluptas. Error voluptates culpa eligendi. Hic vel totam vitae illo. Non aliquid explicabo necessitatibus unde. Sed exercitationem placeat consectetur nulla deserunt vel. Iusto corrupti dicta.',
    date: 'Mar 16, 2020',
    datetime: '2020-03-16',
    category: { title: 'Marketing', href: '#' },
    author: {
      name: 'Michael Foster',
      role: 'Co-Founder / CTO',
      href: '#',
      imageUrl:
        'https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    },
    image: '/img/blog2.PNG',
  },

  // More posts...
]

const BlogPage = () => {
    return (
<div>

<HeroHighlight>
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
        className="text-2xl px-4 md:text-4xl lg:text-5xl font-bold text-neutral-700 dark:text-white max-w-4xl leading-relaxed lg:leading-snug text-center mx-auto "
      >
        With insomnia, nothing&apos;s real. Everything is far away. Everything
        is a{" "}
        <Highlight className="text-black dark:text-white">
          copy, of a copy, of a copy.
        </Highlight>
      </motion.h1>
</HeroHighlight>
   

     



    <div className="flex flex-wrap space-x-16 px-24">
{/*
    <div className="bg-white py-24 sm:py-32">
        
         <div className="mx-auto max-w-lg px-6 lg:px-8">
        
        <div className="mx-auto max-w-lg lg:mx-0">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">From the blog</h2>
          <p className="mt-2 text-lg leading-8 text-gray-600">
            Learn how to grow your business with our expert advice.
          </p>
        </div>
    */}
        <div className="grid max-w-xl grid-cols-2 gap-x-4 gap-y-16 sm:mt- sm:pt- lg:mx-0 lg:max-w-none lg:grid-cols-2">
          {posts.map((post) => (
            <article key={post.id} className="flex max-w-sm flex-col items-start justify-between shadow-sm shadow-indigo-300">
             {/*  <div className="p-2 w-sm h-sm rounded rounded-lg">
              <Image
              src={post.image}
              alt="one"
              layout="fill"
              objectFit="cover"
              className={` `}
            /> 
               </div>
          */}
              <div className="flex items-center gap-x-4 text-xs">
                <time dateTime={post.datetime} className="text-gray-500">
                  {post.date}
                </time>
                <a
                  href={post.category.href}
                  className="relative z-10 rounded-full bg-gray-50 px-3 py-1.5 font-medium text-white hover:bg-gray-100"
                >
                  {post.category.title}
                </a>
              </div>
              <div className="group relative">
                <h3 className="mt-3 text-lg font-semibold leading-6 text-white group-hover:text-gray-600">
                  <a href={post.href}>
                    <span className="absolute inset-0" />
                    {post.title}
                  </a>
                </h3>
                <p className="mt-5 line-clamp-3 text-sm leading-6 text-white">{post.description}</p>
              </div>
              <div className="relative mt-8 flex items-center gap-x-4">
                <img src={post.author.imageUrl} alt="" className="h-10 w-10 rounded-full bg-gray-50" />
                <div className="text-sm leading-6">
                  <p className="font-semibold text-gray-900">
                    <a href={post.author.href}>
                      <span className="absolute inset-0" /> 
                      {post.author.name}
                    </a>
                  </p>
                  <p className="text-gray-600">{post.author.role}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
    


{/*-------------bentogrid code--------------
      <BentoGrid className="max-w-5xl mx-auto">
      {items.map((item, i) => (
        <BentoGridItem
          key={i}
          title={item.title}
          description={item.description}
          header={item.header}
          icon={item.icon}
          className={i === 3 || i === 6 ? "md:col-span-2" : ""}
        />
      ))}
    </BentoGrid>
    --------------------*/}
  
    
<div className="flex">
<Accordion type="single" collapsible className="w-full">
<div className="flex w-full max-w-lg items-center space-x-1 pr-12">
      <Input type="search" placeholder="Search" />
      <Button type="submit"><Search /> </Button>
      </div>
      <div>
        
      {categories.map((categories, index) => (
        <div key={index}>
            {/*
          <span className="mr-2">{categories.icon}</span>
          <span>{categories.description}</span>
      */}
       <AccordionItem value="item-1">
        <AccordionTrigger>{categories.description}</AccordionTrigger>
      </AccordionItem>
        </div>
      ))}
    </div>
</Accordion>

    </div></div>

    </div>
    );
  };
export default BlogPage



{/*

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils";
import React from "react";
import Image from "next/image";
import { BentoGrid , BentoGridItem } from "@/components/ui/bento-grid";
import {
  IconArrowWaveRightUp,
  IconBoxAlignRightFilled,
  IconBoxAlignTopLeft,
  IconClipboardCopy,
  IconFileBroken,
  IconSignature,
  IconTableColumn,
} from "@tabler/icons-react";

import { Accordion } from "@/components/ui/accordion";
import { AccordionContent , AccordionItem , AccordionTrigger } from "@/components/ui/accordion";

import { IconCategory2 } from "@tabler/icons-react";
import { TrendingUp , RotateCcw , Building2,  Computer, Search } from 'lucide-react';
import { Description } from "@radix-ui/react-dialog";

const Skeleton = () => (
  <div className="flex flex-1 w-full h-full min-h-[6rem] rounded-xl bg-gradient-to-br from-neutral-200 dark:from-neutral-900 dark:to-neutral-800 to-neutral-100"></div>
);
  const items = [
    { 
      img:"",
      title: "The Dawn of Innovation",
      description: "Explore the birth of groundbreaking ideas and inventions.",
      header:<Skeleton />,
      icon: <IconClipboardCopy className="h-4 w-4 text-white" />,
    },
    {
      title: "The Digital Revolution", 
      description: "Dive into the transformative power of technology.",
      header: <Skeleton />,
      icon: <IconFileBroken className="h-4 w-4 text-neutral-500" />,
    },
    {
      title: "The Art of Design",
      description: "Discover the beauty of thoughtful and functional design.",
      header: <Skeleton />,
      icon: <IconSignature className="h-4 w-4 text-neutral-500" />,
    },
    {
      title: "The Power of Communication",
      description: "Understand the impact of effective communication in our lives.",
      header: <Skeleton />,
      icon: <IconTableColumn className="h-4 w-4 text-neutral-500" />,
    },
    {
      title: "The Pursuit of Knowledge",
      description: "Join the quest for understanding and enlightenment.",
      header: <Skeleton />,
      icon: <IconArrowWaveRightUp className="h-4 w-4 text-neutral-500" />,
    },
    {
      title: "The Joy of Creation",
      description: "Experience the thrill of bringing ideas to life.",
      header: <Skeleton />,
      icon: <IconBoxAlignTopLeft className="h-4 w-4 text-neutral-500" />,
    },
    {
      
      image: "/img/blog4.PNG",
      title: "The Spirit of Adventure",
      description: "Embark on exciting journeys and thrilling discoveries.",
      header: <Skeleton />,
      icon: <IconBoxAlignRightFilled className="h-4 w-4 text-neutral-500" />,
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


const BlogPage = () => {
    return (
<div>
    <div className=" mt-6 mb-12 justify-items-center text-4xl text-white font-bold border-b-2 border-indigo-300 text-center">
    <h1>BLOGS</h1>
    </div>

    <div className="flex flex-wrap">
     
    <BentoGrid className="max-w-5xl mx-auto">
      {items.map((item, i) => (
        <BentoGridItem
          key={i}
          title={item.title}
          description={item.description}
          header={item.header}
          icon={item.icon}
          className={i === 3 || i === 6 ? "md:col-span-2" : ""}
        />
      ))}
    </BentoGrid>

<div className="flex">

<Accordion type="single" collapsible className="w-full ">
<div className="flex w-full max-w-lg items-center space-x-1 pr-12">
      <Input type="search" placeholder="Search" />
      <Button type="submit"><Search /> </Button>
      </div>
      <div>

      {categories.map((categories, index) => (
        <div key={index}>
           
       <AccordionItem value="item-1">
        <AccordionTrigger>{categories.description}</AccordionTrigger>
      </AccordionItem>
        </div>
      ))}
    </div>
</Accordion>

    </div></div>

    </div>
    );
  };


export default BlogPage


*/}