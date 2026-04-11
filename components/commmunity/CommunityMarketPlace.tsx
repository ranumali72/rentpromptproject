"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Bot, Zap, Palette, FlaskConical, Lightbulb } from "lucide-react";

const CoinIcon = () => (
  <Image
    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
    alt="coins"
    width={16}
    height={16}
    className="inline-block ml-1 mb-0.5"
  />
);

const products = [
  { icon: Bot, name: "GPT-4 Mega Prompt Bundle",  by: "@aiko_prompts", sales: 840, price: "29", color: "text-blue-400" },
  { icon: Zap, name: "AI Content Engine v2",       by: "@raj_v",        sales: 620, price: "49", color: "text-yellow-400" },
  { icon: Palette, name: "Visual Prompt Toolkit",      by: "@maya_lab",     sales: 510, price: "19", color: "text-purple-400" },
  { icon: FlaskConical, name: "Research AI Assistant",      by: "@vikram_k",     sales: 380, price: "39", color: "text-emerald-400" },
  { icon: Lightbulb, name: "Startup Idea Generator",     by: "@priya_m",      sales: 290, price: "15", color: "text-orange-400" },
];

const CommunityMarketPlace = () => {

  useEffect(() => {
    const fadeEls = document.querySelectorAll(".fade-up");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          observer.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    fadeEls.forEach((el) => observer.observe(el));
  }, []);

  return (
    <section className="text-foreground container mx-auto px-4 pb-6 md:pb-12">
      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">

        {/* LEFT CONTENT */}
        <div>
          <span className="text-3xl md:text-4xl font-medium text-secondary-foreground">
            Marketplace
          </span>

          <h2 className="text-4xl md:text-5xl font-bold mt-4 leading-tight ">
            Sell Your Creations,<br />Keep the Profits
          </h2>

          <p className="text-muted-foreground mt-6 max-w-lg">
            List your prompts, AI apps, models, and tools. Your work, your rules,
            your earnings — with thousands of buyers browsing every single day.
          </p>

          {/* STATS */}
          <div className="grid grid-cols-2 gap-4 mt-10">
            {[
              { value: "2,000+", label: "Products Listed" },
              { value: "5,000+", label: "AI Models Added" },
              { value: "10,000+", label: "AI Apps Launched" },
              { value: "500K+",  label: "Total App Runs" },
            ].map((s, i) => (
              <div key={i} className="bg-secondary border border-border rounded-xl p-5">
                <strong className="block text-2xl font-bold text-secondary-foreground">
                  {s.value}
                </strong>
                <span className="text-xs text-muted-foreground">{s.label}</span>
              </div>
            ))}
          </div>

          {/* BUTTON */}
          <div className="mt-10">
            <Link href="/dashboard">
              <Button
                size="lg"
                variant="gradient"
                className="inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 px-10 py-4 text-base rounded-xl hover:scale-105 cursor-pointer"
              >
                Start Selling
              </Button>
            </Link>
          </div>
        </div>

        {/* RIGHT PRODUCT LIST */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          {products.map((p, i) => (
            <div
              key={i}
              className={`flex items-center gap-4 p-5 hover:bg-secondary transition-colors duration-200
                ${i < products.length - 1 ? "border-b border-border" : ""}`}
            >
              <div className="w-10 h-10 rounded-lg bg-secondary/50 border border-border flex items-center justify-center flex-shrink-0 group-hover:border-primary/50 transition-colors duration-300">
                <p.icon className={`w-5 h-5 ${p.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <h5 className="font-semibold text-sm text-secondary-foreground truncate group-hover:text-primary transition-colors duration-300">{p.name}</h5>
                <span className="text-xs text-muted-foreground">by {p.by} • {p.sales} sales</span>
              </div>
              <div className="flex items-center gap-1 font-bold text-secondary-foreground flex-shrink-0">
                {p.price} <CoinIcon />
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default CommunityMarketPlace;
