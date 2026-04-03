import React from "react";
import { BentoGrid, BentoGridItem } from "../ui/bento-grid";

const topCards = [
  {
    icon: "⚡",
    title: "Every tool. One tab. Use only what you run.",
    desc: "GPT-4o, Gork-4, Gemini, Flux, Kling, Wan, Runway, Veo-3 — every model in one place. Compare, experiment, switch mid-session. No new accounts. No wasted subscriptions. Pay per use in Joules — with full visibility so nothing ever goes to waste.",
  },
  {
    icon: "🏠",
    title: "Create once. Your work finally has a home.",
    desc: "Build prompts, apps, agents, workflows, and courses in one Studio. Publish to the marketplace in a click. Your entire AI body of work — organized, live, and earning — without jumping between platforms ever again.",
  },
  {
    icon: "💰",
    title: "Your creation earns. Your skills charge what they're worth.",
    desc: "List your work and earn every time it's used. Win battles, remixes, play AI games and earn. Monetize your skills through gig work with zero commission. Your best work earns permanently, automatically, passively, while you sleep.",
  },
];

const actions = [
  {
    label: "BUY",
    text: "Purchase credits via UPI or card. No forex. No failed transactions.",
  },
  {
    label: "SPEND",
    text: "Run AI models, buy assets, and explore — one balance for everything.",
  },
  {
    label: "EARN",
    text: "Sell prompts, apps, and services. Earn instantly with 0% commission.",
  },
  {
    label: "CASH OUT",
    text: "Withdraw earnings anytime directly to your bank account.",
  },
];

export default function FixesSection() {
  return (
    <section className="w-full bg-gradient-to-b from-black via-[#050816] to-black text-white px-6 md:px-16 py-20">
      
      {/* HEADER */}
      <div className="max-w-5xl">
        

        <h2 className="text-3xl md:text-5xl font-bold leading-tight">
          RentPrompts fixes all of this.{" "}
          <span className="text-primary">At once. In Joules.</span>
        </h2>

        <p className="text-gray-400 mt-6 max-w-3xl">
         One platform where you access all tools in one place, create in one place, and make real money on your best work.  
        </p>
       
        <span className="text-secondary-foreground font-bold">
          Buy in Joules. Spend in Joules. Earn in Joules. Cash out in your currency.  
        </span>
     
      </div>

      {/* TOP CARDS */}
      <BentoGrid className="mt-16 md:grid-cols-3 md:auto-rows-auto gap-6 max-w-none">
        {topCards.map((card, i) => (
          <BentoGridItem
            key={i}
            centered={false}
            title={card.title}
            description={card.desc}
            className="md:col-span-1"
          />
        ))}
      </BentoGrid>

      {/* BOTTOM SECTION */}
      <div className="mt-10 card-border border-gray-800 rounded-2xl p-8">
        
        <div className="grid md:grid-cols-2 gap-10 items-center">
          
          {/* LEFT */}
          <div>
            <div className="w-14 h-14 rounded-full border border-primary flex items-center justify-center text-primary text-xl mb-4">
              J
            </div>

            <h3 className="text-2xl font-bold mb-4">
              Joules — one currency that runs it all.
            </h3>

            <p className="text-gray-400 leading-relaxed">
             Joules are RentPrompts' universal AI credits. Access every model and tool in Joules. Buy them in INR via UPI or in USD via card — no forex friction, no failed transactions, no minimum spend. Earn them back by selling, winning, and building. Cash out anytime directly to your bank, in your currency. 
            </p>
          </div>

          {/* RIGHT ACTIONS */}
          <BentoGrid className="md:grid-cols-2 grid-cols-1 md:auto-rows-min gap-4 max-w-none">
            {actions.map((action, i) => (
              <BentoGridItem
                key={i}
                centered={false}
                title={action.label}
                description={action.text}
                className="md:col-span-1 py-6 md:py-8"
              />
            ))}
          </BentoGrid>

        </div>
      </div>
    </section>
  );
}