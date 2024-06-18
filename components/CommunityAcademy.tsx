"use client";

import {
  Network,
  BrainCog,
  BrainCircuit,
  DatabaseBackup,
  Bot,
  BarChartBig,
} from "lucide-react";
import Link from "next/link";

const cardsData = [
  {
    icon: <Network size={60} />,
    content: "Basics of Deep Nueral Networking",
    description:
      "Learn foundational concepts, architectures, and techniques for building and training deep neural networks.",
  },
  {
    icon: <BrainCog size={60} />,
    content: "Basics of Prompt Engineering",
    description:
      "Explore the techniques and principles for crafting effective prompts to guide AI models in generating desired responses.",
  },
  {
    icon: <BrainCircuit size={60} />,
    content: "Advance Prompt Engineering",
    description:
      "Learn cutting-edge techniques to craft precise and effective prompts, optimizing the performance of generative AI models.",
  },
  {
    icon: <DatabaseBackup size={60} />,
    content: "Retrieval Augmented Generation",
    description:
      "Learn how to enhance generative models by integrating powerful retrieval mechanisms, improving accuracy and relevance in AI outputs.",
  },

  {
    icon: <Bot size={60} />,
    content: "AI Assistants / Agents",
    description:
      "Discover how AI Assistants/Agents streamline tasks and enhance productivity through intelligent, natural language interactions.",
  },
  {
    icon: <BarChartBig size={60} />,
    content: "Agent graph",
    description:
      "Explore the interconnected web of AI agents and their dynamic interactions in the 'Agent Graph' video.",
  },
];

const CommunityAcademy = () => {
  return (
    <>
      {/* --------------------Academy Section------------------------ */}
      <div className="w-11/12 mx-auto pb-24">
        <div className="flex items-center justify-between mb-10">
          <div className="text-white text-3xl md:text-4xl font-medium">
            Academy
          </div>
          <Link href={"/academy"}>
            <button className="bg-gradient-to-r from-indigo-400 to-cyan-400 hover:from-purple-500 hover:to-blue-600 text-white font-semibold py-2 px-4 rounded-full">
              VIEW MORE →
            </button>
          </Link>
        </div>

        <div className="grid gap-3 md:gap-6 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1">
          {cardsData.map((card, index) => (
            <div
              key={index}
              className="rounded-lg border border-muted-foreground hover:border-gray-300 p-3 shadow-2xl hover:shadow-black-300"
            >
              <div className="group relative cursor-pointer flex justify-center shadow-2xl">
                <div className="h-52 pt-7 group-hover:opacity-0">
                  {card.icon}
                </div>
                <div className="absolute inset-0 bg-gradient-to-b group-hover:from-black/70 group-hover:via-black/60 group-hover:to-black/70"></div>
                <div className="absolute inset-0 flex flex-col gap-2 translate-y-[60%] items-center justify-center px-4 text-center duration-500 group-hover:translate-y-0">
                  <div className="font-bold text-white text-xl font-dmserif">
                    {card.content}
                  </div>
                  <p className="text-indigo-300 text-lg italic opacity-0 group-hover:opacity-100">
                    {card.description}
                  </p>
                  <Link href={"/academy"}>
                    <button className="rounded-full bg-primary-foreground py-2 px-3.5 font-com text-sm capitalize text-white opacity-0 group-hover:opacity-100 shadow shadow-black/60">
                      See More
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default CommunityAcademy;
