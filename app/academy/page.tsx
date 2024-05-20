"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import React from "react";

import { Boxes } from "@/components/ui/background-boxes";
import { Search } from "lucide-react";

const courses = [
    {
      title: 'NLP Course',
      description: 'This course will teach you about natural language processing using libraries from the HF ecosystem.',
      image: '/img/course1.jpg'
    },
    {
      title: 'Deep RL Course',
      description: 'This course will teach you about deep reinforcement learning using libraries from the HF ecosystem.',
      image: '/img/course2.PNG'
    },
    {
      title: 'Community Computer Vision Course',
      description: 'This course will teach you about computer vision using libraries from the HF ecosystem.',
      image: '/img/course3.PNG'
    },
    {
      title: 'Audio Course',
      description: 'This course will teach you about audio processing using libraries from the HF ecosystem.',
      image: '/img/course1.jpg'
    },
  ];

const AcademyPage = () => {
    return (
  <>
{/*-----------background

    <div className="h-96 relative w-full overflow-hidden bg-indigo-800 flex flex-col items-center justify-center rounded-lg">
      <div className="absolute inset-0 w-full h-full bg-indigo-800 z-20 [mask-image:radial-gradient(transparent,white)] pointer-events-none" />

      <Boxes />
      <h1 className={cn("md:text-4xl text-4xl text-white relative z-20")}>
        Upgrade Yourselg
      </h1>
      <p className="text-center mt-2 text-neutral-300 relative z-20">
        Framer motion is the best animation library ngl
      </p>
    </div>

    ---------------*/}


    <div className="container mx-auto px-4 py-8">

    {/*
    <div className=" justify-center px-80 py-32 space-x-4">
    <Input className="max-w-2xl" placeholder="Search any courses" />
    </div>
*/}

    <div className="flex justify-center items-center py-32">
      <div className="relative w-1/2">
        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
          <Search className="h-5 w-5 text-gray-500" />
        </div>
        <Input
          type="text"
          className="w-full py-2 pl-10 pr-3 border border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Search..."
        />
      </div>
    </div>

    <div className="grid grid-cols-1 gap-5 lg:grid-cols-7 text-xl py-6">
    <h1 className="bg-gradient-to-r from-indigo-400 to-cyan-400 text-white text-center font-bold">Web Devlopment</h1>
    <h1 className="bg-gradient-to-r from-indigo-400 to-cyan-400 text-white text-center font-bold">Machine Learning</h1>
    <h1 className="bg-gradient-to-r from-indigo-400 to-cyan-400 text-white text-center font-bold">Prompt Eng</h1>
    <h1 className="bg-gradient-to-r from-indigo-400 to-cyan-400 text-white text-center font-bold">Full Stack</h1>
    <h1 className="bg-gradient-to-r from-indigo-400 to-cyan-400 text-white text-center font-bold">UI/UX</h1>
    <h1 className="bg-gradient-to-r from-indigo-400 to-cyan-400 text-white text-center font-bold">Git /Git Hub</h1>
    <h1 className="bg-gradient-to-r from-indigo-400 to-cyan-400 text-white text-center font-bold">UI/UX</h1>
    </div>

      

{/*--------course cards */}
      <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2">
        {courses.map((course, index) => (
          <div key={index} className="bg-white text-indigo-800 rounded-lg shadow-lg shadow-indigo-900 overflow-hidden">
            <img src={course.image} alt={course.title} className="opacity-75 w-full h-48 object-cover" />
            <div className="p-4">
              <h2 className="text-xl font-bold mb-2">{course.title}</h2>
              <p className="text-gray-700">{course.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>

    
</>
    );
};

export default AcademyPage;