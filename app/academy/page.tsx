"use client";
import { cn } from "@/lib/utils";
import React, { useEffect, useRef, useState } from "react";
import {
  Search,
  BarChart,
  IndianRupee,
  Key,
  Clock,
  Lightbulb,
} from "lucide-react";
import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation";
import { CardStack } from "@/components/ui/card-stack";
import { FlipWords } from "@/components/ui/flip-words";
import coinImage from "../../public/img/coin-png.png";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import axios from "axios";
import { Course } from "@/server/payload-types";
import { Icons } from "@/components/Icons";
import Container from "@/components/ui/container";
import Link from "next/link";
// import coinImage from '../public/img/coin-png.png';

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

const data = [
  {
    title: "Introduction to Propmt Eng",
    description:
      '"Learn to create Deep Learning models in Python from two Machine Learning, Data Science experts. Code templates included."',
    price: "$100",
    participants: 50,
    time: "20 mins",
    level: "Beginner",
  },
  {
    title: "Basic Introduction to Git and Git hub",
    description:
      '"Learn to create Deep Learning models in Python from two Machine Learning, Data Science experts. Code templates included."',
    price: "$150",
    participants: 75,
    time: "45 mins",
    level: "Beginner",
  },
  {
    title: "How to write a propmt easily",
    description:
      '"Learn to create Deep Learning models in Python from two Machine Learning, Data Science experts. Code templates included."',
    price: "$200",
    participants: 100,
    time: "50 mins",
    level: "Beginner",
  },
];

const AcademyPage = () => {
  //--------------------fetching data -----------------------------
  const [course, setcourse] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_SERVER_URL}/api/courses`
        );
        //console.log('Fetch response:', response);
        //console.log('Fetch response:', response.data.docs);
        setcourse(response.data.docs);
        setLoading(false);
      } catch (err) {
        // setError(err.message);
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  //console.log("courses:",setcourse);
  //console.log("data fetched", Courses.title);

  return (
    <>
      <Container>
        <BackgroundGradientAnimation>
          <div className="absolute mt-32 inset-0 items-center justify-center font-bold px-4 pointer-events-none text-3xl text-center md:text-4xl lg:text-7xl">
            <div className="sm:text-5xl text-weight lg:text-6xl mx-auto font-normal text-white dark:text-neutral-400">
              Learn & Become
              <FlipWords words={words} /> <br />
            </div>
            <h1 className="text-xl md:text-3xl py-4 text-cyan-300 md:w-10/12 mx-auto">
              Explore the possibilities and start learning today!
            </h1>
          </div>
        </BackgroundGradientAnimation>


       <div className="w-11/12 mx-auto md:max-w-3xl lg:max-w-6xl justify-center">
       {/*
          <div className="pt-10">
            <h1 className="font-bold text-xl">Courses Available</h1>
            <hr className="border border-white my-2" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-20 gap-5 pt-8">
            {CARDS.map((CARD, index) => (
              <div key={index} className="flex justify-center">
                <CardStack items={CARDS} />
              </div>
            ))}
          </div> */}

          <div className="pt-20">
            {" "}
            <div>
              <h1 className="py-4 font-bold text-xl">View all Courses</h1>
            </div>
            <NavigationMenu>
              <NavigationMenuList>
                <NavigationMenuItem>
                  <NavigationMenuTrigger>Beginner</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid grid-cols-2 md:grid-cols-3 w-auto gap-3 p-4 md:w-[500px]  lg:w-[600px] ">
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
                    <ul className="grid grid-cols-2 md:grid-cols-3 w-auto gap-3 p-4 md:w-[500px]  lg:w-[600px] ">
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
                    <ul className="grid grid-cols-2 md:grid-cols-3 w-auto gap-3 p-4 md:w-[500px] lg:w-[600px] ">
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

          <hr className="border border-white mb-7" />
          {/* {/-------------------------------------------------table------------------------------------------------------/} */}

          {course.map((course: any, index: any) => (
            <div className="px-0 mx-auto min-w-full py-4 overflow-x-scroll md:overflow-hidden rounded-lg pt-2" key={index}>
              <div
                className="md:w-[80%] s:w-[60%] mx-auto  from-indigo-600 to-indigo-700 text-white rounded-xl  
              hover:shadow-lg transition duration-200 shadow-input bg-gradient-to-br  border border-transparent hover:scale-[1.06]
              "
              >
                <div className=" inset-0 flex flex-col justify-between p-4">
                  <div className="flex justify-between">
                  <div className="flex">
                    <p className="text-2xl">{course.cost}</p>
                    <img
                      src={coinImage.src}
                      alt="Coin"
                      style={{ width: "25px", height: "32px" }}
                    />
                  </div>
                  <div className="flex justify-end gap-5">
                    <p className="text-sm mt-1">{course.time}</p>

                    <p className="">{course.level}</p>
                  </div>
                  </div>
                 
                  <div className="flex items-center gap-1 "></div>
                  <h4 className="text-3xl">{course.title}</h4>
                 <div className="flex justify-between items-center">
                 <h4 className="text-sm text-gray-300  overflow-hidden text-ellipsis whitespace-nowrap md:w-[80%]">
                    {course.description}
                  </h4>
                  <div className=" flex justify-end gap-5 z-10">
                    {/* <p className="text-sm">3</p> */}
                    <button className="bg-indigo-900 mb-1 hover:bg-indigo-700 cursor-pointer px-4 rounded-lg py-1">
                      download
                    </button>
                  </div>
                 </div>
                </div>
              </div>
            </div>
          ))}

          <h3 className=" text-center text-xl mt-24 py-2 font-bold">
            Learn and teach generative AI affordably with courses designed to
            enhance skills and share expertise.
          </h3>
          <h1 className="text-center py-4 text-xl font-bold">
            Join now to make AI education accessible to all!
          </h1>
        </div>
      </Container>
    </>
  );
};

export default AcademyPage;
