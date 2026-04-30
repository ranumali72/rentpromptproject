"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookOpen, Wrench, GraduationCap } from "lucide-react";

/* ─── Card data ─────────────────────────────────────────── */
const CARDS = [
  {
    badge: "New Course",
    title: "Prompt Engineering Mastery",
    desc: "From basics to advanced techniques — craft prompts that deliver results.",
    meta: "4.9 ★ · 3,200 students",
    featured: false,
  },
  {
    badge: "Workshop",
    title: "AI Agents & Automation",
    desc: "Build autonomous agents that think, plan, and execute tasks end to end.",
    meta: "Live · 2 hrs · Limited seats",
    featured: false,
  },
  {
    badge: "Bestseller",
    title: "Generative AI Fundamentals",
    desc: "Understand how LLMs, diffusion models, and RAG systems really work.",
    meta: "4.8 ★ · 8,500 students",
    featured: true,
  },
];

/* ─── Resting offsets for the stacked look ──────────────── */
const CARD_OFFSETS = [
  { top: "0px",  left: "2%",  rotate: "-3deg" },
  { top: "48px", left: "6%",  rotate: "2deg"  },
  { top: "96px", left: "4%",  rotate: "-1deg" },
];

/* ─── Component ─────────────────────────────────────────── */
const CommunityAcademy = () => {
  // Bestseller (index 2) starts on top
  const [activeIdx, setActiveIdx] = useState(2);

  const handleCardClick = (idx: number) => {
    // If tapping the active card → cycle to the next one
    setActiveIdx((prev) => (prev === idx ? (idx + 1) % CARDS.length : idx));
  };

  return (
    <section className="container mx-auto px-4 pb-6 md:pb-12">
      <span className="text-secondary-foreground uppercase text-3xl md:text-4xl font-medium">
        AI Academy
      </span>

      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">

        {/* ── CARDS COLUMN ── */}
        <div className="order-2 lg:order-1">

          {/* ════════════════════════════════════════════════
              Unified card stack — click/tap on ALL devices
              ════════════════════════════════════════════════ */}

          {/* Desktop wrapper — wider fixed height */}
          <div className="hidden lg:block relative h-[360px]">
            {CARDS.map((card, i) => {
              const offset = CARD_OFFSETS[i];
              const isActive = i === activeIdx;
              return (
                <div
                  key={i}
                  onClick={() => handleCardClick(i)}
                  style={{
                    position: "absolute",
                    top: isActive ? "80px" : offset.top,
                    left: isActive ? "10%" : offset.left,
                    width: "72%",
                    zIndex: isActive ? 30 : 10 - i,
                    transform: isActive
                      ? "rotate(0deg) scale(1.05)"
                      : `rotate(${offset.rotate}) scale(1)`,
                    transition:
                      "top 0.42s cubic-bezier(0.34,1.56,0.64,1), left 0.42s cubic-bezier(0.34,1.56,0.64,1), transform 0.42s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s ease",
                    boxShadow: isActive
                      ? "0 24px 60px rgba(0,0,0,0.55)"
                      : "0 4px 18px rgba(0,0,0,0.3)",
                    cursor: "pointer",
                  }}
                  className={`${
                    card.featured
                      ? "bg-secondary border border-border/60"
                      : "bg-card border border-border"
                  } rounded-xl p-6`}
                >
                  <div className="text-white text-xs font-bold tracking-widest uppercase mb-3">
                    {card.badge}
                  </div>
                  <h4 className="text-secondary-foreground text-lg font-bold mb-2">
                    {card.title}
                  </h4>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {card.desc}
                  </p>
                  <div className="mt-4 text-sm font-semibold text-primary">
                    {card.meta}
                  </div>
                </div>
              );
            })}

            {/* Dot indicators — desktop */}
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: "6px", height: "16px" }}>
              {CARDS.map((_, i) => (
                <div
                  key={i}
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveIdx(i)}
                  style={{
                    width: i === activeIdx ? "14px" : "6px",
                    height: "6px",
                    borderRadius: "9999px",
                    flexShrink: 0,
                    transition: "width 0.3s ease, background-color 0.3s ease",
                    background: i === activeIdx
                      ? "hsl(var(--primary))"
                      : "rgba(148,163,184,0.35)",
                    cursor: "pointer",
                  }}
                />
              ))}
            </div>
          </div>

          {/* Mobile / Tablet wrapper */}
          <div className="lg:hidden relative h-[310px]">
            {CARDS.map((card, i) => {
              const offset = CARD_OFFSETS[i];
              const isActive = i === activeIdx;
              return (
                <div
                  key={i}
                  onClick={() => handleCardClick(i)}
                  style={{
                    position: "absolute",
                    top: isActive ? "60px" : offset.top,
                    left: isActive ? "4%" : offset.left,
                    width: "88%",
                    zIndex: isActive ? 30 : 10 - i,
                    transform: isActive
                      ? "rotate(0deg) scale(1.04)"
                      : `rotate(${offset.rotate}) scale(1)`,
                    transition:
                      "top 0.42s cubic-bezier(0.34,1.56,0.64,1), left 0.42s cubic-bezier(0.34,1.56,0.64,1), transform 0.42s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s ease",
                    boxShadow: isActive
                      ? "0 20px 50px rgba(0,0,0,0.55)"
                      : "0 4px 14px rgba(0,0,0,0.3)",
                    cursor: "pointer",
                  }}
                  className={`${
                    card.featured
                      ? "bg-secondary border border-border/60"
                      : "bg-card border border-border"
                  } rounded-xl p-5`}
                >
                  <div className="text-white text-xs font-bold tracking-widest uppercase mb-2">
                    {card.badge}
                  </div>
                  <h4 className="text-secondary-foreground text-base font-bold mb-1">
                    {card.title}
                  </h4>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {card.desc}
                  </p>
                  <div className="mt-3 text-sm font-semibold text-primary">
                    {card.meta}
                  </div>
                </div>
              );
            })}

            {/* Dot indicators — mobile (tiny) */}
            <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: "6px", height: "16px" }}>
              {CARDS.map((_, i) => (
                <div
                  key={i}
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveIdx(i)}
                  style={{
                    width: i === activeIdx ? "14px" : "6px",
                    height: "6px",
                    borderRadius: "9999px",
                    flexShrink: 0,
                    transition: "width 0.3s ease, background-color 0.3s ease",
                    background: i === activeIdx
                      ? "hsl(var(--primary))"
                      : "rgba(148,163,184,0.35)",
                    cursor: "pointer",
                  }}
                />
              ))}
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
