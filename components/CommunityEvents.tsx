"use client";

import Link from "next/link";
import React from "react";
import { StickyScroll } from "@/components/ui/sticky-scroll-reveal";
import Image from "next/image";

const cardsData = [
  {
    image: "/img/TechEvents3.jpg",
    description:
      "Learn foundational concepts, architectures, and techniques for building and training deep neural networks.",
  },
  {
    image: "/img/TechEvents7.jpg",
    description:
      "Explore the techniques and principles for crafting effective prompts to guide AI models in generating desired responses.",
  },
  {
    image: "/img/TechEvents1.jpg",
    description:
      "Focuses on optimizing prompts for precise and nuanced AI model outputs.",
  },
];

const content = [
  {
    title: "Collaborative Editing",
    description:
      "Work together in real time with your team, clients, and stakeholders. Collaborate on documents, share ideas, and make decisions quickly. With our platform, you can streamline your workflow and increase productivity.",
    content: (
        <div className="h-full w-full  flex items-center justify-center text-white">
        <Image
          src="/img/TechEvents3.jpg"
          width={500}
          height={500}
          className="h-full w-full object-cover"
          alt="linear board demo"
        />
      </div>
    ),
  },
  {
    title: "Real time changes",
    description:
      "See changes as they happen. With our platform, you can track every modification in real time. No more confusion about the latest version of your project. Say goodbye to the chaos of version control and embrace the simplicity of real-time updates.",
    content: (
      <div className="h-full w-full  flex items-center justify-center text-white">
        <Image
          src="/img/TechEvents7.jpg"
          width={500}
          height={500}
          className="h-full w-full object-cover"
          alt="linear board demo"
        />
      </div>
    ),
  },
  {
    title: "Version control",
    description:
      "Experience real-time updates and never stress about version control again. Our platform ensures that you're always working on the most recent version of your project, eliminating the need for constant manual updates. Stay in the loop, keep your team aligned, and maintain the flow of your work without any interruptions.",
    content: (
        <div className="h-full w-full  flex items-center justify-center text-white">
        <Image
          src="/img/TechEvents1.jpg"
          width={500}
          height={500}
          className="h-full w-full object-cover"
          alt="linear board demo"
        />
      </div>
    ),
  },
  {
    title: "Running out of content",
    description:
      "Experience real-time updates and never stress about version control again. Our platform ensures that you're always working on the most recent version of your project, eliminating the need for constant manual updates. Stay in the loop, keep your team aligned, and maintain the flow of your work without any interruptions.",
    content: (
        <div className="h-full w-full  flex items-center justify-center text-white">
        <Image
          src="/img/TechEvents4.jpg"
          width={500}
          height={500}
          className="h-full w-full object-cover"
          alt="linear board demo"
        />
      </div>
    ),
  },
];

const CommunityEvents = () => {
  return (
    <>
      {/* --------------------Academy Section------------------------ */}
      <div className="w-11/12 mx-auto pb-24">
        <div className="flex items-center justify-between mb-10">
          <div className="text-white text-3xl md:text-4xl font-medium">
            Events
          </div>
          <Link href={"/events"}>
            <button className="bg-gradient-to-r from-indigo-400 to-cyan-400 hover:from-purple-500 hover:to-blue-600 text-white font-semibold py-2 px-4 rounded-full">
              VIEW MORE →
            </button>
          </Link>
        </div>

        <StickyScroll content={content} />
      </div>

      {/* --------------------Academy Section (Variant)------------------------ */}
      <div className="w-11/12 mx-auto pb-24">
        <div className="flex items-center justify-between mb-10">
          <div className="text-white text-3xl md:text-4xl font-medium">
            Events
          </div>
          <Link href={"/events"}>
            <button className="bg-gradient-to-r from-indigo-400 to-cyan-400 hover:from-purple-500 hover:to-blue-600 text-white font-semibold py-2 px-4 rounded-full">
              VIEW MORE →
            </button>
          </Link>
        </div>

        <div className="grid gap-3 md:gap-14 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1">
          {cardsData.map((card, index) => (
            <div
              key={index}
              className="flex flex-col gap-4"
            >
                <div className="rounded-full h-[25rem]">
                    <Image
                        src={card.image}
                        width={300}
                        height={300}
                        className="h-full w-full object-cover rounded-full"
                        alt="linear board demo"
                    />
                </div>
                <div className="text-center text-lg">{card.description}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default CommunityEvents;
