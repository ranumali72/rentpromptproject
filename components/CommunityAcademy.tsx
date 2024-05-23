"use client";

import {
  BrainCircuit,
  Code,
  Database,
  FileCog,
  Share2,
  CloudCog,
} from "lucide-react";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";

import Link from "next/link";

const cardsData = [
  {
    icon: <Code size={60}/>,
    content: 'Frontend',
    description: "Learning frontend languages involves technologies like HTML, CSS, and JS.",
    },
  {
    icon: <Database size={60}/>,
    content: 'Backend',
    description: "Learning backend languages involves Python, Java, or Node.js to develop.",
  },
  {
    icon: <Share2 size={60}/>,
    content: 'Data Science',
    description: "Deliver L&D programs that upskill your entire workforce with courses.",
  },
  {
    icon: <FileCog size={60}/>,
    content: 'It Ops',
    description:"Learning IT operations involves management and maintenance.",
   },
   
  {
    icon: <CloudCog size={60}/>,
    content: 'Cloud computing',
    description: "Involves understanding how to use remote servers hosted on the internet to store.",
  },
  {
    icon: <BrainCircuit size={60}/>,
    content: 'Prompt Eng ',
    description: "Learning prompt engineering involves developing skills to design and train.",
  },
];

const CourseCardsData = [
  {
    icon: <Code size={60}/>,
    content: 'Frontend',
    description: "Learning frontend languages involves technologies like HTML, CSS, and JS.",
    },
  {
    icon: <Database size={60}/>,
    content: 'Backend',
    description: "Learning backend languages involves Python, Java, or Node.js to develop.",
  },
  {
    icon: <Share2 size={60}/>,
    content: 'Data Science',
    description: "Deliver L&D programs that upskill your entire workforce with courses.",
  },
  {
    icon: <FileCog size={60}/>,
    content: 'It Ops',
    description:"Learning IT operations involves management and maintenance.",
   },
   
];

const CommunityAcademy = () => {
  return (
    <>
    {/* --------------------Academy Section------------------------ */}
    <div className="w-11/12 mx-auto py-12">
      <Link href={"/academy"}>
        <h1 className="text-3xl font-extrabold text-white md:text-4xl mb-12">
          Academy
        </h1>
      </Link>

      <div className="grid gap-3 md:gap-6  lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1">
            {cardsData.map((card, index) => ( 
              <div className="h-58 bg-indigo-700 flex flex-col gap-3 p-5 items-center justify-center">
                  <div key={index} className="max-w-lg rounded ">
                    {card.icon}
                  </div>  
                  <div className="font-bold text-white text-xl hover:underline">{card.content}</div>
                  <p className="text-indigo-300 text-sm">{card.description}</p>
              </div>
            ))}
      </div>
    </div>

      {/*------------------------Course Cards Section------------------------------ */}
      {/* <div className="bg-indigo-800 py-12 w-11/12 mx-auto">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
            Training Courses
          </h2>
          <p className="mt-4 text-lg leading-6 text-white">
            Transform Your Future with the Power of Knowledge{" "}
          </p>
        </div>
        <div className="mt-16 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 gap-16 lg:gap-6 md:grid-cols-2 lg:grid-cols-4">
            {CourseCardsData.map((card, index) => (
              <div
                key={index}
                className="relative bg-indigo-700 shadow-lg rounded-lg p-6 text-center border border-indigo-300"
              >
                <div className="absolute inset-x-0 -top-11 w-[6rem] mx-auto">
                  <div className="bg-indigo-800 p-4 rounded-full flex justify-center items-center border border-indigo-300">
                    {card.icon}
                  </div>
                </div>
                <h3 className="text-lg font-medium text-white mt-14">
                  {card.content}
                </h3>
                <p className="mt-2 px-2 text-semibold text-indigo-200">
                  {card.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div> */}



    {/* --------------------------- Join Commmunity Section--------------------------- */}
      <div className="flex flex-col w-11/12 mx-auto pb-36 py-12 justify-center items-center gap-5">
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

export default CommunityAcademy;
