import React from "react";

const topCards = [
  {
    icon: "⚡",
    title: "Every tool. One tab. Use only what you run.",
    desc: "Access all AI models in one place. Compare, experiment, and pay only per use. No wasted subscriptions.",
  },
  {
    icon: "🏠",
    title: "Create once. Your work finally has a home.",
    desc: "Build prompts, apps, and workflows. Publish instantly and earn without switching platforms.",
  },
  {
    icon: "💰",
    title: "Your creation earns. Your skills charge what they're worth.",
    desc: "List your work, earn per usage, and monetize your skills with zero commission.",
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
        <p className="text-xs tracking-widest text-secondary-foreground uppercase mb-4">
          — The Fix
        </p>

        <h2 className="text-3xl md:text-5xl font-bold leading-tight">
          RentPrompts fixes all of this.{" "}
          <span className="text-primary">At once. In Joules.</span>
        </h2>

        <p className="text-gray-400 mt-6 max-w-3xl">
         One platform where you access all tools in one place, create in one place, and make real money on your best work — through battles, remixes, marketplace listings, enterprise bounties, and monetizing your skills. 
        </p>
       
        <span className="text-secondary-foreground font-bold">
          Buy in Joules. Spend in Joules. Earn in Joules. Cash out in your currency.  
        </span>
     
      </div>

      {/* TOP CARDS */}
      <div className="mt-16 border border-gray-800 rounded-2xl overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3">
          
          {topCards.map((card, i) => (
            <div
              key={i}
              className={`p-8 card-border border-gray-800 hover:bg-[#0b1220] transition
              ${i !== 2 ? "md:border-r" : ""}`}
            >
              {/* ICON */}
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-blue-500/10 text-primary mb-4">
                {card.icon}
              </div>

              {/* TITLE */}
              <h3 className="font-semibold mb-3">
                {card.title}
              </h3>

              {/* DESC */}
              <p className="text-gray-400 text-sm leading-relaxed">
                {card.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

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
              Joules are universal credits to access, build, and earn across the platform.
              Buy, spend, earn, and withdraw — all in one seamless system.
            </p>
          </div>

          {/* RIGHT ACTIONS */}
          <div className="space-y-4">
            
            {actions.map((action, i) => (
              <div
                key={i}
                className="flex items-start gap-4 p-4 rounded-xl bg-card card-border border-gray-800 "
              >
                {/* TAG */}
                <span className="text-xs font-semibold px-3 py-1 rounded-md bg-primary/10 text-secondary-foreground">
                  {action.label}
                </span>

                {/* TEXT */}
                <p className="text-gray-300 text-sm">
                  {action.text}
                </p>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}