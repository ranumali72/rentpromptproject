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
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 md:pb-24 text-foreground">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 sm:gap-6 mb-8 sm:mb-12 text-center md:text-left">
        <div className="text-[clamp(2rem,5vw,3rem)] sm:text-4xl md:text-5xl font-semibold tracking-tight">
          Academy
        </div>
        <Link prefetch href="/academy">
          <button className="w-full sm:w-auto bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] text-[hsl(var(--primary-foreground))] font-semibold py-2.5 px-5 rounded-full text-sm sm:text-base md:text-lg hover:scale-105 transition-transform">
            VIEW MORE →
          </button>
        </Link>
      </div>

      {/* Cards Grid */}
      <div className="grid gap-5 sm:gap-6 md:gap-8 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 overflow-visible relative z-0">
        {cardsData.map((card, index) => (
          <div
            key={index}
            className="relative flex flex-col justify-center overflow-visible rounded-xl pt-2 will-change-transform"
          >
            <div className="group flex relative cursor-pointer overflow-hidden bg-[hsl(var(--card))] px-6 md:px-3 pt-6 pb-10 sm:pb-12 min-h-[20rem] md:min-h-[22rem] shadow-xl ring-1 ring-[hsl(var(--border))] transition-transform duration-300 hover:scale-[1.015] hover:shadow-2xl sm:mx-auto sm:max-w-sm sm:rounded-xl sm:px-10 justify-center my-auto">
              <span className="absolute top-6 z-0 h-20 w-20 rounded-full bg-[hsl(var(--muted))] transition-all duration-300 group-hover:scale-[10]"></span>
              <div className="flex flex-col items-center relative z-10 max-w-md">
                <div className="grid h-20 w-20 place-items-center p-2 rounded-full bg-[hsl(var(--muted))] transition-all duration-300 group-hover:bg-[hsl(var(--primary))]">
                  <div className="text-foreground">{card.icon}</div>
                </div>
                <div className="mt-2 font-bold text-center text-foreground text-xl font-dmserif">
                  {card.content}
                </div>
                <div className="space-y-6 pt-2 text-center leading-7 text-[hsl(var(--muted-foreground))] transition-all duration-300 group-hover:text-[hsl(var(--foreground))]">
                  <p className="h-fit text-sm sm:text-base">{card.description}</p>
                </div>
                <div className="pt-6 text-base font-semibold">
                  <Link
                    prefetch
                    href="/academy"
                    className="text-[hsl(var(--primary))] transition-all duration-300 group-hover:text-foreground"
                  >
                    See more →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommunityAcademy;
