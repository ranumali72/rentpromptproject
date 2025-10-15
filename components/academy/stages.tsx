"use client";

import React from "react";

const stages = [
  {
    years: "1-3 Yrs",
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
        AI FOR ALL STAGES
      </div>
      <h2 className="heading-2 mb-8 text-secondary-foreground">
        Who is Academy for?
      </h2>
      <div className="card-border-enhanced bg-card text-card-foreground rounded-2xl md:rounded-3xl flex flex-col md:flex-row items-stretch justify-between p-0 min-h-[420px] relative overflow-hidden">
        <img
          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/stages-group.png`}
          alt="Academy Stages Group"
          className="absolute left-0 top-0 w-full h-full object-cover z-[1] rounded-2xl md:rounded-3xl brightness-[0.85] grayscale-[0.2]"
          onError={(e) => { 
            (e.target as HTMLImageElement).src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/course_card-a7118f19d978.webp`;
          }}
        />
        <div className="flex flex-col md:flex-row w-full z-[2] relative">
          {stages.map((stage, idx) => (
            <div
              key={stage.years}
              className={`flex-1 px-6 md:px-8 py-10 md:py-14 flex flex-col justify-end items-start min-h-[280px] md:min-h-[350px] backdrop-blur-[0.5px] relative ${
                idx < stages.length - 1 ? 'border-b md:border-b-0 md:border-r border-white/15' : ''
              }`}
            >
              <div className="text-3xl md:text-4xl font-bold text-secondary-foreground mb-2">{stage.years}</div>
              <div className="text-base md:text-lg font-semibold text-secondary-foreground mb-4 md:mb-5">{stage.title}</div>
              <div className="text-sm md:text-base text-muted-foreground font-normal leading-relaxed">{stage.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default StagesSection;