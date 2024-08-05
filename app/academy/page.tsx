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
          </div>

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

          <hr className="border border-white" />
          {/* {/-------------------------------------------------table------------------------------------------------------/} */}
          <div className="px-0 mx-auto w-full py-4 overflow-x-scroll md:overflow-hidden rounded-lg">
            <table className="min-w-full bg-gradient-to-r  bg-indigo-900 text-white">
              <thead>
                <tr>
                  <th className="py-2 px-4 border">Title</th>
                  <th className="py-2 px-4 border">Price</th>
                  <th className="py-2 px-2 border">Participants</th>
                  <th className="py-2 px-4 border">Time</th>
                  <th className="py-2 px-4 border">Level</th>
                  <th className="py-2 px-4 border">Purchase</th>
                  {/* <th className="py-2 px-4 border">Action</th> */}
                </tr>
              </thead>
              <tbody>
                {course.map((course: any, index: any) => (
                  <tr key={index}>
                    <td className="py-2 px-4 border"> {course.title} </td>
                    <td className="py-4  px-4 border flex justify-center align-bottom gap-1">
                      {course.cost}
                      <img
                        src={coinImage.src}
                        alt=""
                        style={{
                          width: "20px",
                          height: "22px",
                          paddingTop: "3px",
                        }}
                        className=""
                      />
                      {/* <span className="text-5xl font-extrabold px-4 mt-8 flex items-center">
               <img src={coinImage.src} alt="Coin" style={{ width: '45px', height: '50px'}} />
        </span> */}
                    </td>
                    <td className="py-2 px-4 border text-center"> 32 </td>
                    <td className="py-2 px-4 border text-center">
                      {" "}
                      {course.time}{" "}
                    </td>
                    <td className="py-2 px-4 border text-center">
                      {" "}
                      {course.level}
                    </td>
                    <td className="py-2 px-4 border text-center">
                      <button className="cursor-pointer bg-indigo-600 hover:bg-indigo-800 px-5 py-1 rounded-md">
                        Download
                      </button>
                    </td>

                    {/* <td className="py-2 px-4 border">
                  <button className="bg-indigo-500 text-white py-1 px-2 rounded-lg">
                    Start
                  </button>
                </td> */}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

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
