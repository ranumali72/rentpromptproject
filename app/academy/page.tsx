"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import React from "react";
import { Search } from "lucide-react";
import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation";
import { CardStack } from "@/components/ui/card-stack";
import { BackgroundGradient } from "@/components/ui/background-gradient";
import { FlipWords } from "@/components/ui/flip-words";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import Link from "next/link";
import { IconSTurnDown } from "@tabler/icons-react";
 
const words = ["Better", "Strong", "Advance", "modern"];

export const Highlight = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <span
      className={cn(
        "font-bold bg-indigo-400 text-indigo-800 dark:bg-emerald-700/[0.2] dark:text-emerald-500 border border-white px-1 py-0.5",
        className
      )}
    >
      {children}
    </span>
  );
};

const components: { title: string }[] = [
  {
    title: "Web Development",
  },
  {
    title: "React",
  },
  {
    title: "Python",
  },
  {
    title: "Data Structure",
  },
  {
    title: "Machine Learning",
  },
  {
    title: "Java",
  },
]


const ListItem = React.forwardRef<
  React.ElementRef<"a">,
  React.ComponentPropsWithoutRef<"a">
>(({ className, title, children, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <a
          ref={ref}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            className
          )}
          {...props}
        >
          <div className="text-sm font-medium leading-none">{title}</div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
            {children}
          </p>
        </a>
      </NavigationMenuLink>
    </li>
  )
})
ListItem.displayName = "ListItem"
 
const CARDS = [
  {
    id: 0,
    name: "514+ enrolled",
    designation: "View All available",
    image: "/img/course1.jpg",
    content: (
      <p>
       <Highlight>Web Devlopment</Highlight> 
      </p>
    ),
  },
  {
    id: 1,
    name: "214+ enrolled",
    designation: "View All",
    image: "/img/course1.jpg",
    content: (
      <p>
       <Highlight> Data Structure</Highlight> 
      </p>
    ),
  },
  {
    id: 2,
    name: "121+ enrolled",
    designation: "View All",
    image: "/img/course1.jpg",
    content: (
      <p>
      <Highlight>Machine Learning</Highlight> 
      </p>
    ),
  },
];

const AcademyPage = () => {
    return (
  <>
   <BackgroundGradientAnimation>
      <div className="absolute  inset-0 items-center justify-center font-bold px-4 pointer-events-none text-3xl text-center md:text-4xl lg:text-7xl"> 

         {/*---------------flip words-------------*/}
         <div className="h-24 pt-60 flex justify-center items-center px-4">
      <div className="text-6xl mx-auto font-normal text-white dark:text-neutral-400">
        Become
        <FlipWords words={words} /> <br />
        
      </div>
    </div>
    </div>
    </BackgroundGradientAnimation>

    <div className="container max-w-6xl">
      {/*-----search bar */}
      <div className="flex justify-center items-center pb-24">
      <div className="relative w-1/2">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Search className="h-5 w-5 bg-white" />
        </div>
        <BackgroundGradient>
        <Input
          type="text"
          className="w-full py-2 pl-10 pr-3  rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Search..."
        /></BackgroundGradient>
      </div>
    </div>
      
    {/*  <div className="h-[40rem] flex items-center justify-center w-full">
      <CardStack items={CARDS} />
      </div>
    */}

    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Beginner</NavigationMenuTrigger>
          <NavigationMenuContent>
          <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-3 lg:w-[600px] ">
              {components.map((component) => (
                <ListItem
                  key={component.title}
                  title={component.title}
                >
                </ListItem>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Intermediate</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] ">
              {components.map((component) => (
                <ListItem
                  key={component.title}
                  title={component.title}
                >
                </ListItem>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Advanced</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] ">
              {components.map((component) => (
                <ListItem
                  key={component.title}
                  title={component.title}
                >
                </ListItem>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>

    
    <hr className="border border-white"/>

    <div className="grid gap-2 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 pt-16">
        {CARDS.map((CARD, index) => (
            <CardStack items={CARDS} />
        ))}
      </div>
      
     
    </div>
    
</>
    );
};

export default AcademyPage;