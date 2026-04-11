"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookOpen, Wrench, GraduationCap } from "lucide-react";

const CARD_BASE =
  "bg-card border border-border rounded-xl p-6 transition duration-300 ease-out";

const CommunityAcademy = () => {
  return (
    <section className="container mx-auto px-4 pb-6 md:pb-12">
      <span className="text-secondary-foreground uppercase text-3xl md:text-4xl font-medium">
        AI Academy
      </span>

      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">

        {/* ── CARDS COLUMN ── */}
        <div className="order-2 lg:order-1">

          {/* ── DESKTOP (lg+): overlapping hover animation ── */}
          <div className="hidden lg:block relative h-[380px] group">

            {/* CARD 1 */}
            <div
              className={`absolute w-[280px] ${CARD_BASE}
              rotate-[-3deg]
              group-hover:-translate-x-2 group-hover:-translate-y-2 group-hover:rotate-[-5deg]`}
            >
              <div className="text-white text-xs font-bold tracking-widest uppercase mb-3">
                New Course
              </div>
              <h4 className="text-secondary-foreground text-lg font-bold mb-2">
                Prompt Engineering Mastery
              </h4>
              <p className="text-muted-foreground text-sm">
                From basics to advanced techniques — craft prompts that deliver
                results.
              </p>
              <div className="mt-4 text-sm font-semibold text-primary">
                4.9 ★ &nbsp;· &nbsp;3,200 students
              </div>
            </div>

            {/* CARD 2 */}
            <div
              className={`absolute top-[60px] left-[50px] w-[280px] ${CARD_BASE}
              rotate-[2deg]
              group-hover:translate-x-2 group-hover:translate-y-1 group-hover:rotate-[3deg]`}
            >
              <div className="text-white text-xs font-bold tracking-widest uppercase mb-3">
                Workshop
              </div>
              <h4 className="text-secondary-foreground text-lg font-bold mb-2">
                AI Agents & Automation
              </h4>
              <p className="text-muted-foreground text-sm">
                Build autonomous agents that think, plan, and execute tasks end
                to end.
              </p>
              <div className="mt-4 text-sm font-semibold text-primary">
                Live · 2 hrs &nbsp;· &nbsp;Limited seats
              </div>
            </div>

            {/* CARD 3 — Featured */}
            <div
              className={`absolute top-[120px] left-[20px] w-[280px] bg-secondary border border-border/60 rounded-xl p-6 transition duration-300 ease-out
              rotate-[-1deg]
              group-hover:translate-y-2 group-hover:rotate-[-2deg]`}
            >
              <div className="text-white text-xs font-bold tracking-widest uppercase mb-3">
                Bestseller
              </div>
              <h4 className="text-secondary-foreground text-lg font-bold mb-2">
                Generative AI Fundamentals
              </h4>
              <p className="text-muted-foreground text-sm">
                Understand how LLMs, diffusion models, and RAG systems really
                work.
              </p>
              <div className="mt-4 text-sm font-semibold text-primary">
                4.8 ★ &nbsp;· &nbsp;8,500 students
              </div>
            </div>
          </div>

          {/* ── MOBILE (< lg): stacked design, full width ── */}
          <div className="lg:hidden relative h-[320px]">

            {/* CARD 1 */}
            <div className={`absolute w-[88%] left-[2%] ${CARD_BASE} rotate-[-3deg]`}>
              <div className="text-white text-xs font-bold tracking-widest uppercase mb-2">
                New Course
              </div>
              <h4 className="text-secondary-foreground text-base font-bold mb-1">
                Prompt Engineering Mastery
              </h4>
              <p className="text-muted-foreground text-sm">
                From basics to advanced techniques — craft prompts that deliver
                results.
              </p>
              <div className="mt-3 text-sm font-semibold text-primary">
                4.9 ★ · 3,200 students
              </div>
            </div>

            {/* CARD 2 */}
            <div className={`absolute top-[45px] left-[6%] w-[88%] ${CARD_BASE} rotate-[2deg]`}>
              <div className="text-white text-xs font-bold tracking-widest uppercase mb-2">
                Workshop
              </div>
              <h4 className="text-secondary-foreground text-base font-bold mb-1">
                AI Agents & Automation
              </h4>
              <p className="text-muted-foreground text-sm">
                Build autonomous agents that think, plan, and execute tasks end
                to end.
              </p>
              <div className="mt-3 text-sm font-semibold text-primary">
                Live · 2 hrs · Limited seats
              </div>
            </div>

            {/* CARD 3 — top / most visible */}
            <div
              className={`absolute top-[90px] left-[4%] w-[88%] bg-secondary border border-border/60 rounded-xl p-6 transition duration-300 ease-out rotate-[-1deg]`}
            >
              <div className="text-white text-xs font-bold tracking-widest uppercase mb-2">
                Bestseller
              </div>
              <h4 className="text-secondary-foreground text-base font-bold mb-1">
                Generative AI Fundamentals
              </h4>
              <p className="text-muted-foreground text-sm">
                Understand how LLMs, diffusion models, and RAG systems really
                work.
              </p>
              <div className="mt-3 text-sm font-semibold text-primary">
                4.8 ★ · 8,500 students
              </div>
            </div>
          </div>
        </div>

        {/* ── TEXT CONTENT ── */}
        <div className="order-1 lg:order-2">
          <h2 className="text-4xl lg:text-5xl font-extrabold text-secondary-foreground mt-4 leading-tight">
            Learn AI Skills. <br />
            Level Up. <span className="text-white">Earn More.</span>
          </h2>

          <p className="text-muted-foreground mt-6 max-w-md leading-relaxed">
            From beginner-friendly courses to expert-led live workshops — the
            RentPrompts Academy gives you the skills to build, compete, and earn
            in the AI economy.
          </p>

          {/* FEATURES */}
          <div className="mt-8 space-y-5">
            {[
              {
                icon: BookOpen,
                title: "Structured Courses",
                desc: "Self-paced, in-depth courses on prompt engineering, RAG, AI agents, and more.",
                color: "text-blue-400",
              },
              {
                icon: Wrench,
                title: "Hands-on Workshops",
                desc: "Live sessions with real-world projects. Build things that matter.",
                color: "text-purple-400",
              },
              {
                icon: GraduationCap,
                title: "Expert Instructors",
                desc: "Learn from top practitioners who ship AI products daily.",
                color: "text-yellow-400",
              },
            ].map((f, i) => (
              <div key={i} className="flex gap-4 group/item">
                <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl bg-secondary/50 border border-border group-hover/item:border-primary/50 transition-colors duration-300">
                  <f.icon className={`w-5 h-5 ${f.color}`} />
                </div>
                <div>
                  <h5 className="text-secondary-foreground font-semibold text-sm group-hover/item:text-primary transition-colors duration-300">
                    {f.title}
                  </h5>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* BUTTONS */}
          <div className="flex flex-wrap gap-4 mt-8">
            <Link href="/ai-academy#courses" target="_blank" rel="noopener noreferrer">
              <Button
                size="lg"
                variant="gradient"
                className="inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 px-8 py-4 text-base rounded-xl hover:scale-105 cursor-pointer"
              >
                Explore Courses
              </Button>
            </Link>
            <Link href="/ai-academy#workshops" target="_blank" rel="noopener noreferrer">
              <Button
                size="lg"
                variant="outline"
                className="inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 px-8 py-4 text-base rounded-xl hover:scale-105 cursor-pointer"
              >
                Explore Workshops
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CommunityAcademy;
