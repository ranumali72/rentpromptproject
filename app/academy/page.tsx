"use client";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import React from "react";
import { Search, BarChart, IndianRupee } from "lucide-react";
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
} from "@/components/ui/navigation-menu";
import Link from "next/link";
import { IconSTurnDown } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { title } from "process";
import { Description } from "@radix-ui/react-dialog";

const words = ["Better", "Strong", "Advance", "Modern"];

const Highlight = ({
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
    title: "Prompt Eng",
  },
];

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
  );
});
ListItem.displayName = "ListItem";

const Courses = [
  {
    image: "/img/course3.jpg",
    title: "Basics of Deep Neural Networks",
    Description:
      "Learn to create Deep Learning models in Python from two Machine Learning, Data Science experts. Code templates included.",
    status: "Beginner",
    amount: "1,999",
  },
  {
    image: "/img/course2.png",
    title: "Introduction to RAG",
    Description:
      "Create your Retrieval Augmented Generation system and use your own data with a Large Language Model",
    status: "Beginner",
    amount: "2,999",
  },
  {
    image: "/img/course1.png",
    title: "Advanced Generative AI",
    Description:
      "Master generative AI courses and learn to launch & deploy 5+ gen AI apps. Upskill in Gen AI, boost your career and stay ahead.",
    status: "Advance",
    amount: "3,999",
  },
];

const CARDS = [
  {
    id: 0,
    name: "514+ enrolled",
    designation: "Beginner",
    image: "/img/course1.png",
    title: "Basics of",
    content: (
      <p>
        <Highlight>Prompt Engg</Highlight>
      </p>
    ),
  },
  {
    id: 1,
    name: "214+ enrolled",
    designation: "Intermediate",
    image: "/img/course3.jpg",
    title: "Introduction of",
    content: (
      <p>
        <Highlight> Deep Learning</Highlight>
      </p>
    ),
  },
  {
    id: 2,
    name: "121+ enrolled",
    designation: "Advance",
    image: "/img/ml.jpg",
    title: "Algorithms of",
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
          <div className="h-48 pt-60 flex justify-center items-center px-4">
            <div className="sm:text-5xl lg:text-6xl mx-auto font-normal text-white dark:text-neutral-400">
              Become
              <FlipWords words={words} /> <br />
            </div>
          </div>
        </div>
      </BackgroundGradientAnimation>

      <div className="container sm:max-w-xl md:max-w-3xl lg:max-w-6xl justify-center">
        <div className="flex justify-center items-center pb-24">
          <div className="relative w-1/2">
            <div className="absolute inset-y-0 left-0 flex pl-3 pointer-events-none">
              <Search className="h-5 w-5" />
            </div>
            <BackgroundGradient>
              <Input
                type="text"
                className="w-full py-2 pl-10 pr-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Search..."
              />
            </BackgroundGradient>
          </div>
        </div>

        <div className="pt-20">
          <h1 className="font-bold text-xl px-4">Courses Available</h1>
          <hr className="border border-white my-2" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-16 pt-8">
          {CARDS.map((CARD, index) => (
            <div key={index} className="flex justify-center">
              <CardStack items={CARDS} />
            </div>
          ))}
        </div>

        <div className="pt-20">
          {" "}
          {/*           courses card section             */}
          <div>
            <h1 className="py-4 font-bold text-xl px-4">View all Courses</h1>
          </div>
          <NavigationMenu>
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Beginner</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid grid-cols-2 sm:grid-cols-3 w-[400px] gap-3 p-4 md:w-[500px]  lg:w-[600px] ">
                    {components.map((component) => (
                      <ListItem
                        key={component.title}
                        title={component.title}
                      ></ListItem>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Intermediate</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] grid-cols-2  lg:w-[600px] ">
                    {components.map((component) => (
                      <ListItem
                        key={component.title}
                        title={component.title}
                      ></ListItem>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem>
                <NavigationMenuTrigger>Advance</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid grid-cols-3 w-[400px] gap-3 p-4 md:w-[500px] lg:w-[600px] ">
                    {components.map((component) => (
                      <ListItem
                        key={component.title}
                        title={component.title}
                      ></ListItem>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        <hr className="border border-white" />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-8">
          {Courses.map((Course, index) => (
            <div
              key={index}
              className="bg-indigo-900 border border-cyan-400 shadow-md shadow-indigo-600 rounded-2xl overflow-hidden hover:border-violet-500 hover:scale-[1.05] transition-all duration-200"
            >
              <img
                src={Course.image}
                alt="Topic"
                className="w-full h-40 pt-6 px-6 object-cover rounded-lg"
              />
              <div className="py-2 px-6">
                <h3 className="text-lg text-center text-cyan-400 font-semibold mb-2 underline">
                  {Course.title}
                </h3>
                <p className="text-indigo-200 text-sm mb-2">
                  {Course.Description}
                </p>

                <div className="flex flex-wrap justify-between w-full py-2 pb-4">
                  <div className="flex items-center">
                    <BarChart size={20} />
                    <p className="text-sm sm:text-base md:text-lg text-indigo-200  font-bold ml-2">
                      {Course.status}
                    </p>
                  </div>
                  <div className="flex items-center ">
                    <IndianRupee size={16} />
                    <p className="text-sm sm:text-2xl md:text-lg text-indigo-200 font-bold">
                      {Course.amount}
                    </p>
                  </div>
                </div>
                {/*
                <div className="flex justify-center py-2 pb-4">
                  <Button className="bg-gradient-to-r from-indigo-400 to-cyan-400 text-indigo-900 font-bold py-2 rounded-md hover:bg-indigo-900 hover:text-white">
                    Enroll Now
                  </Button>
                </div>
                */}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default AcademyPage;
