"use client";

import React from "react";
import { Badge } from "../ui/badge";

const stages = [
  {
    years: "0-3 Yrs",
    title: "of Experience",
    desc: "Stand out early by leveraging AI as your competitive edge.",
  },
  {
    years: "3-9 Yrs",
    title: "of Experience",
    desc: "Lead AI-driven projects and deliver impactful solutions.",
  },
  {
    years: "10+ Yrs",
    title: "of Experience",
    desc: "Manage AI teams and drive organizational transformation.",
  },
];

const StagesSection = () => (
  <section className="w-full bg-transparent py-16 pb-12">
    <div className="max-w-[1400px] mx-auto px-6">
    
      <div className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground">
        AI FOR EVERYONE
      </div>
      <h2 className="heading-2 mb-8 text-secondary-foreground">
        Who is Academy for?
      </h2>
      <div className="bg-card border-border border-[0.5px] text-card-foreground rounded-2xl md:rounded-3xl flex flex-row items-stretch justify-between p-0 min-h-[560px] relative overflow-hidden">
        <img
          src="https://testassets.rentprompts.com/1760118944722-0199cf43-9630-776c-802f-b4162640d12a-71fb36264133.webp?2025-10-10T18%3A04%3A50.595Z"
          alt="Academy Stages Group"
          className="absolute contrast-125 brightness-75 md:brightness-125 left-0 top-0 w-full h-full object-cover z-[1] rounded-2xl md:rounded-3xl brightness-[0.85] grayscale-[0.2]"
        />
        <div className="flex flex-col md:flex-row w-full z-[2] relative">
          {stages.map((stage, idx) => (
            <div
              key={stage.years}
              className={`flex-1 px-6 md:px-8 py-10 md:py-14 flex flex-col justify-end items-start min-h-[280px] md:min-h-[350px] backdrop-blur-[0.5px] relative ${
                idx < stages.length - 1 ? 'border-b md:border-b-0 md:border-r border-white/15' : ''
              }`}
            >
              <h3 className="text-3xl md:text-4xl font-bold text-secondary-foreground mb-2 " style={{ textShadow: '0 4px 6px rgba(0, 0, 0, 0.7)' }}>{stage.years}</h3>
              <p className="text-lg md:text-xl font-bold font-semibold text-secondary-foreground mb-4 md:mb-5 text-shadow-lg" style={{ textShadow: '0 4px 6px rgba(0, 0, 0, 0.7)' }}>{stage.title}</p>
              <p className="text-lg md:text-xl text-muted-foreground font-bold leading-relaxed text-shadow-lg" style={{ textShadow: '0 4px 6px rgba(0, 0, 0, 0.7)' }}>{stage.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default StagesSection;