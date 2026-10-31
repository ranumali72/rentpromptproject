"use client";

import { SITE_STATS } from "@/lib/siteStats";
import React from "react";
import { motion } from "framer-motion";

// SITE_STATS values all end in "+", which the card renders as a separate suffix.
const part = (stat: string) => ({ value: stat.slice(0, -1), suffix: "+" });

const STATS = [
  { ...part(SITE_STATS.members), label: "Total Community Members" },
  { ...part(SITE_STATS.paidOutUsd), label: "Paid out to creator" },
  { ...part(SITE_STATS.listings), label: "Prompt in community" },
  { ...part(SITE_STATS.apps), label: "AI App launched" },
  { ...part(SITE_STATS.appRuns), label: "Total App Runs" },
  { ...part(SITE_STATS.models), label: "AI Models" },
  // { value: "$50K", suffix: "+", label: "Earned by Learners Last Month" },
  // { value: "100K", suffix: "+", label: "Prompts in the Community" },
  // { value: "50K", suffix: "+", label: "Prompt Remixes Created" },
  // { value: "10K", suffix: "+", label: "AI Apps Launched" },
  // { value: "5K", suffix: "+", label: "AI Models Added" },
  // { value: "2K", suffix: "+", label: "Products in Marketplace" },
];

export default function CommunityStats() {
  return (
    <section className="py-6 relative overflow-hidden">
      <div className="container px-4 mx-auto mb-16 space-y-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          className="text-secondary-foreground text-[10px] md:text-xs font-black uppercase tracking-[0.3em]"
        >
          The Movement is Real
        </motion.div>
        
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-4xl md:text-7xl font-black tracking-tighter leading-none text-foreground"
        >
          Numbers That Speak
        </motion.h2>
        
        <motion.p 
        
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15 }}
          className="text-muted-foreground text-sm md:text-lg max-w-3xl mx-auto pt-4 leading-relaxed"
        >
          Real people. Real earnings. Real impact. Every day, our community creates, earns, and grows together.
        </motion.p>
      </div>

      {/* Marquee Section */}
      <div className="relative flex overflow-hidden">
        {/* First Marquee Set */}
        <motion.div 
          className="flex whitespace-nowrap gap-8 py-4"
          initial={{ x: 0 }}
          animate={{ x: "-100%" }}
          transition={{ 
            duration: 40, 
            repeat: Infinity, 
            ease: "linear" 
          }}
        >
          {STATS.map((stat, idx) => (
            <StatCard key={idx} stat={stat} />
          ))}
        </motion.div>

        {/* Duplicate Set for Seamless Loop */}
        <motion.div 
          className="flex whitespace-nowrap gap-8 py-4"
          initial={{ x: 0 }}
          animate={{ x: "-100%" }}
          transition={{ 
            duration: 40, 
            repeat: Infinity, 
            ease: "linear" 
          }}
          aria-hidden="true"
        >
          {STATS.map((stat, idx) => (
            <StatCard key={`dup-${idx}`} stat={stat} />
          ))}
        </motion.div>

        {/* Fade Edges */}
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-background to-transparent z-10" />
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-background to-transparent z-10" />
      </div>
    </section>
  );
}

function StatCard({ stat }: { stat: typeof STATS[0] }) {
  return (
    <div className="flex flex-col items-center justify-center min-w-[300px] p-10 rounded-3xl border border-white/5 bg-card/30 backdrop-blur-xl hover:border-white/10 transition-all group">
      <div className="flex items-baseline gap-1">
        <span className="text-5xl font-black text-white group-hover:scale-110 transition-transform duration-500">{stat.value}</span>
        <span className="text-4xl font-black text-secondary-foreground">{stat.suffix}</span>
      </div>
      <div className="text-white/40 text-sm font-medium mt-4 tracking-tight text-center uppercase">
        {stat.label}
      </div>
    </div>
  );
}
