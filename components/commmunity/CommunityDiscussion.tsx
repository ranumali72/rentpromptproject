"use client";

import Link from "next/link";
import React from "react";
import CountUp from "react-countup";
import { motion } from "framer-motion";
import { Users, PenLine, HeartHandshake } from "lucide-react";

const cardsData = [
  {
    icon: <Users size={50} className="text-[hsl(var(--muted-foreground))]" />,
    number: 2000,
    suffix: "+",
    description: "Active Members",
  },
  {
    icon: <PenLine size={50} className="text-[hsl(var(--muted-foreground))]" />,
    number: 3500,
    suffix: "+",
    description: "Posts",
  },
  {
    icon: <HeartHandshake size={50} className="text-[hsl(var(--muted-foreground))]" />,
    number: 20,
    suffix: "+",
    description: "Partners",
  },
];

const CommunityDiscussion = () => {
  return (
    <div className="mx-auto max-w-6xl py-10 px-4 sm:px-8 rounded-xl bg-background text-foreground">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="flex flex-row items-center justify-between gap-4 sm:gap-6 mb-8 sm:mb-10"
      >
        <h2 className="text-3xl md:text-4xl font-medium text-[hsl(var(--foreground))]">
          Discussion
        </h2>
        <Link href="https://discord.gg/kPkYbzMvN3" target="_blank" className="shrink-0">
          <button
            className="bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] text-[hsl(var(--primary-foreground))] font-semibold py-2 px-4 rounded-full text-sm md:text-md transition-transform transform hover:scale-105 hover:brightness-110 shadow-md"
          >
            Start a discussion →
          </button>
        </Link>
      </motion.div>

      {/* Cards */}
      <div className="grid gap-5 sm:gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {cardsData.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: index * 0.2 }}
            className="flex flex-col sm:flex-row gap-4 p-6 justify-center sm:justify-start items-center sm:items-start text-center sm:text-left rounded-lg backdrop-blur-md shadow-xl hover:shadow-2xl transition-all bg-[hsl(var(--card)/0.3)] border border-[hsl(var(--border))]"
          >
            <div className="p-4 rounded-full">{item.icon}</div>
            <div>
              <div className="text-4xl sm:text-5xl font-bold bg-gradient-to-br from-[hsl(var(--primary))] to-[hsl(var(--accent))] bg-clip-text text-[hsl(var(--secondary-foreground))]">
                <CountUp start={0} end={item.number} duration={2} suffix={item.suffix} />
              </div>
              <div className="text-base sm:text-lg text-[hsl(var(--muted-foreground))] tracking-wide">
                {item.description}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CommunityDiscussion;
