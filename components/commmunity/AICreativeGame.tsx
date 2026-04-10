"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Swords, Shuffle, Zap } from "lucide-react";

const CoinIcon = () => (
  <Image
    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
    alt="coins"
    width={18}
    height={18}
    className="inline-block ml-1 mb-0.5"
  />
);

const CARD_BASE = "bg-card border border-border rounded-xl p-6 transition duration-300 ease-out";

const AICreativeGame = () => {
  return (
    <section className="container mx-auto px-4 pb-6 md:pb-12">
            <span className="text-secondary-foreground uppercase text-3xl md:text-4xl font-medium  ">
            AI Creative Games
          </span>
      <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">

        {/* ── CARDS COLUMN — Desktop: left side | Mobile: below text (order-2) ── */}
        <div className="order-2 lg:order-1">

          {/* ── DESKTOP (lg+): overlapping hover animation ── */}
          <div className="hidden lg:block relative h-[380px] group">

            {/* CARD 1 */}
            <div className={`absolute w-[280px] ${CARD_BASE}
              rotate-[-3deg]
              group-hover:-translate-x-2 group-hover:-translate-y-2 group-hover:rotate-[-5deg]`}>
              <div className="text-white text-xs font-bold tracking-widest uppercase mb-3">Live Now</div>
              <h4 className="text-secondary-foreground text-lg font-bold mb-2">The Prompt Duel</h4>
              <p className="text-muted-foreground text-sm">Head-to-head creative battle. Best prompt wins the round.</p>
              <div className="mt-4 text-xl font-bold text-secondary-foreground flex items-center gap-1">
                Prize: <span className="flex items-center gap-1 ml-1">500 <CoinIcon /></span>
              </div>
            </div>

            {/* CARD 2 */}
            <div className={`absolute top-[60px] left-[50px] w-[280px] ${CARD_BASE}
              rotate-[2deg]
              group-hover:translate-x-2 group-hover:translate-y-1 group-hover:rotate-[3deg]`}>
              <div className="text-white text-xs font-bold tracking-widest uppercase mb-3">Weekly</div>
              <h4 className="text-secondary-foreground text-lg font-bold mb-2">Remix Challenge</h4>
              <p className="text-muted-foreground text-sm">Take an existing prompt and make it extraordinary.</p>
              <div className="mt-4 text-xl font-bold text-secondary-foreground flex items-center gap-1">
                Prize: <span className="flex items-center gap-1 ml-1">1,200 <CoinIcon /></span>
              </div>
            </div>

            {/* CARD 3 */}
            <div className={`absolute top-[120px] left-[20px] w-[280px] bg-secondary border border-border/60 rounded-xl p-6 transition duration-300 ease-out
              rotate-[-1deg]
              group-hover:translate-y-2 group-hover:rotate-[-2deg]`}>
              <div className="text-white text-xs font-bold tracking-widest uppercase mb-3">Featured</div>
              <h4 className="text-secondary-foreground text-lg font-bold mb-2">AI Creative Sprint</h4>
              <p className="text-muted-foreground text-sm">Solve a creative challenge in 60 mins. Fast, fun, lucrative.</p>
              <div className="mt-4 text-xl font-bold text-secondary-foreground flex items-center gap-1">
                Prize Pool: <span className="flex items-center gap-1 ml-1">3,000 <CoinIcon /></span>
              </div>
            </div>
          </div>

          {/* ── MOBILE (< lg): same overlapping stacked design, full width ── */}
          <div className="lg:hidden relative h-[320px]">

            {/* CARD 1 */}
            <div className={`absolute w-[88%] left-[2%] ${CARD_BASE} rotate-[-3deg]`}>
              <div className="text-white text-xs font-bold tracking-widest uppercase mb-2">Live Now</div>
              <h4 className="text-secondary-foreground text-base font-bold mb-1">The Prompt Duel</h4>
              <p className="text-muted-foreground text-sm">Head-to-head creative battle. Best prompt wins the round.</p>
              <div className="mt-3 text-lg font-bold text-secondary-foreground flex items-center gap-1">
                Prize: <span className="flex items-center gap-1 ml-1">500 <CoinIcon /></span>
              </div>
            </div>

            {/* CARD 2 */}
            <div className={`absolute top-[45px] left-[6%] w-[88%] ${CARD_BASE} rotate-[2deg]`}>
              <div className="text-white text-xs font-bold tracking-widest uppercase mb-2">Weekly</div>
              <h4 className="text-secondary-foreground text-base font-bold mb-1">Remix Challenge</h4>
              <p className="text-muted-foreground text-sm">Take an existing prompt and make it extraordinary.</p>
              <div className="mt-3 text-lg font-bold text-secondary-foreground flex items-center gap-1">
                Prize: <span className="flex items-center gap-1 ml-1">1,200 <CoinIcon /></span>
              </div>
            </div>

            {/* CARD 3 — top / most visible */}
            <div className={`absolute top-[90px] left-[4%] w-[88%] bg-secondary border border-border/60 rounded-xl p-6 transition duration-300 ease-out rotate-[-1deg]`}>
              <div className="text-white text-xs font-bold tracking-widest uppercase mb-2">Featured</div>
              <h4 className="text-secondary-foreground text-base font-bold mb-1">AI Creative Sprint</h4>
              <p className="text-muted-foreground text-sm">Solve a creative challenge in 60 mins. Fast, fun, lucrative.</p>
              <div className="mt-3 text-lg font-bold text-secondary-foreground flex items-center gap-1">
                Prize Pool: <span className="flex items-center gap-1 ml-1">3,000 <CoinIcon /></span>
              </div>
            </div>
          </div>

        </div>

        {/* ── TEXT CONTENT — Desktop: right side | Mobile: top (order-1) ── */}
        <div className="order-1 lg:order-2">

          {/* <span className="text-secondary-foreground uppercase text-xs tracking-widest font-bold opacity-70">
            AI Creative Games
          </span> */}

          <h2 className="text-4xl lg:text-5xl font-extrabold text-secondary-foreground mt-4 leading-tight">
            Solve Creative <br />
            Challenges <span className="text-white">Earn.</span>
          </h2>

          <p className="text-muted-foreground mt-6 max-w-md leading-relaxed">
            Compete in weekly prompt battles, remix challenges, and AI creative
            sprints. Every competition is a real earning opportunity — and a
            chance to prove you're among the best.
          </p>

          {/* FEATURES */}
          <div className="mt-8 space-y-5">
            {[
              { icon: Swords, title: "Prompt Battles", desc: "Go head-to-head with creators worldwide. Vote-based, fair, transparent.", color: "text-blue-400" },
              { icon: Shuffle, title: "Remix Challenges", desc: "Take community prompts and transform them creatively.", color: "text-purple-400" },
              { icon: Zap, title: "Creative Sprints", desc: "Time-boxed creative AI challenges with instant coin prizes.", color: "text-yellow-400" },
            ].map((f, i) => (
              <div key={i} className="flex gap-4 group/item">
                <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl bg-secondary/50 border border-border group-hover/item:border-primary/50 transition-colors duration-300">
                  <f.icon className={`w-5 h-5 ${f.color}`} />
                </div>
                <div>
                  <h5 className="text-secondary-foreground font-semibold text-sm group-hover/item:text-primary transition-colors duration-300">{f.title}</h5>
                  <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* BUTTON */}
          <Link href="/generate/ai-chat?mode=battle">
            <Button
              size="lg"
              variant="gradient"
              className="inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 mt-8 px-10 py-4 text-base rounded-xl hover:scale-105 cursor-pointer"
            >
              Enter the Arena
            </Button>
          </Link>

        </div>

      </div>
    </section>
  );
};

export default AICreativeGame;
