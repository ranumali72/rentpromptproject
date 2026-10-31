"use client";

import { SITE_STATS } from "@/lib/siteStats";
import React from "react";
import { motion } from "framer-motion";
import { Target, Gamepad2, ShoppingCart, Briefcase, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const EARN_PATHS = [
  {
    title: "Solve Real Problems, Earn Real Money",
    description: "Companies post challenges they need solved. You solve them, you get paid. From quick wins to complex projects — there's always something for your level.",
    icon: <Target className="w-6 h-6 text-secondary-foreground" />,
    items: [
      { label: "Build a RAG Chatbot", value: "$800" },
      { label: "Create AI Image Classifier", value: "$500" },
      { label: "Fine-tune LLM for Legal Docs", value: "$1,200" },
    ],
    buttonText: "Start Bounty Hunting",
    href: "/bounties",
    color: "primary"
  },
  {
    title: "Play, Compete, Win",
    description: "Jump into AI games and prompt battles where you compete against thousands of builders. Every win puts money in your pocket. Climb the leaderboards and prove you're the best.",
    icon: <Gamepad2 className="w-6 h-6 text-secondary-foreground" />,
    items: [
      { label: "Weekly Prompt Battle", value: "$250 Prize Pool" },
      { label: "AI Arena Challenge", value: "$500 Prize Pool" },
      { label: "Remix Tournament", value: "$180 Prize Pool" },
    ],
    buttonText: "Start Playing",
    href: "/ai-games/say-what-you-see",
    color: "primary"
  },
  {
    title: "Create, Sell, and Earn Joules",
    description: `List your prompts, AI apps, models, and tools on the marketplace. Community members have listed ${SITE_STATS.listingsFull} products — yours could be next. Your work, your rules, your earnings.`,
    icon: <ShoppingCart className="w-6 h-6 text-secondary-foreground" />,
    items: [
      { label: `${SITE_STATS.listingsFull} Products Listed`, value: "Active", valueColor: "text-emerald-400" },
      { label: "AI Models & Tools", value: "Active", valueColor: "text-emerald-400" },
      { label: "Prompt Packs & Courses", value: "Active", valueColor: "text-emerald-400" },
    ],
    buttonText: "Open Your Store",
    href: "/marketplace",
    color: "primary"
  },
  {
    title: "Get Hired By Top Companies",
    description: "Hundreds of AI engineering and builder roles posted by companies actively hiring. Land your next gig and start earning immediately.",
    icon: <Briefcase className="w-6 h-6 text-secondary-foreground" />,
    items: [
      { label: "Prompt Engineer - Remote", value: "$120K" },
      { label: "AI Product Manager", value: "$110K" },
      { label: "ML Engineer - Full-time", value: "$145K" },
    ],
    buttonText: "Browse All Jobs",
    href: "https://hiringant.ai/jobs",
    color: "primary"
  }
];

export default function FourWaysToEarn() {
  return (
    <section className="py-6 md:py-18 relative overflow-hidden">
      <div className="container px-5 mx-auto space-y-8 md:space-y-20">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-2">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-secondary-foreground text-[10px] md:text-xs font-black uppercase tracking-[0.3em]"
          >
            What We Offer
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-6xl font-black tracking-tighter leading-none "
          >
            Four Ways to <br /> <span className="text-secondary-foreground">Earn With AI</span>
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="text-muted-foreground text-xs md:text-sm max-w-lg mx-auto pt-2 leading-relaxed"
          >
            No fluff. Real opportunities. Real money. Pick your path and start earning today.
          </motion.p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-6xl mx-auto">
          {EARN_PATHS.map((path, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group relative p-6 md:p-8 rounded-[2rem] border border-white/10 bg-gradient-to-br from-white/[0.03] to-transparent backdrop-blur-xl shadow-2xl hover:border-white/20 transition-all duration-500 flex flex-col justify-between"
            >
              <div className="space-y-4">
                {/* Icon */}
                <div className={`w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center transition-transform group-hover:scale-110 duration-500`}>
                  {path.icon}
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-black tracking-tight text-white group-hover:text-secondary-foreground transition-colors">
                    {path.title}
                  </h3>
                  <p className="text-muted-foreground text-[13px] leading-relaxed">
                    {path.description}
                  </p>
                </div>

                {/* List Items */}
                <div id="communityStats" className="space-y-2 pt-2">
                  {path.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-white/[0.03] border border-white/5 group-hover:bg-white/[0.06] group-hover:border-white/10 transition-all duration-300">
                      <span className="text-[12px] md:text-[13px] font-medium text-white/60 group-hover:text-white/80 transition-colors">{item.label}</span>
                      <span className={`text-[12px] md:text-[13px] font-bold ${item.valueColor || 'text-secondary-foreground'}`}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Button */}
              <div  className="pt-6">
                <Link
                  href={path.href}
                  {...(index === 0 || index === 3
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                >
                  <Button
                  
                    size="sm"
                    className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white font-black rounded-lg px-6 h-10 shadow-lg transition-all hover:scale-105 active:scale-95"
                  >
                    {path.buttonText} <ArrowRight className="w-3 h-3 ml-2" />
                  </Button>
                </Link>
              </div>

              {/* Decorative Glow */}
              <div className="absolute -z-10 inset-0 opacity-10 group-hover:opacity-30 transition-opacity duration-700 bg-[radial-gradient(circle_at_50%_120%,rgba(124,58,237,0.1),transparent)] rounded-[2rem]" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
