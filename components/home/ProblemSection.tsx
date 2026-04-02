import React from "react";

const cards = [
  {
    icon: "🛰️",
    title: "Subscription overload is silently bleeding you",
    desc: "Multiple tools, multiple bills, multiple logins — yet you still can't do everything you need in one session.",
    tag: "Average creator maintains 5+ paid subscriptions",
  },
  {
    icon: "🗂️",
    title: "You build everywhere. You own nothing.",
    desc: "Work is scattered across platforms. No single home, no way to track or monetize effectively.",
    tag: "Scattered creation never compounds into income",
  },
  {
    icon: "📉",
    title: "You pay for everything. You actually use very little.",
    desc: "Most tools go underutilized. You pay for full access but barely scratch the surface.",
    tag: "Most users utilize less than 30%",
  },
  {
    icon: "🏆",
    title: "Your best creation makes everyone money — except you.",
    desc: "Your work powers others but doesn't pay you. Skills are undervalued and unrewarded.",
    tag: "Skills and creations never become income",
  },
];

export default function ProblemSection() {
  return (
    <section className="w-full bg-gradient-to-b from-black via-[#050816] to-black text-white px-6 md:px-16 py-20">
      
      {/* HEADER */}
      <div className="max-w-5xl">
        <p className="text-xs tracking-widest text-secondary-foreground uppercase mb-4">
          — Why AI feels broken right now
        </p>

        <h2 className="text-3xl md:text-5xl font-bold leading-tight">
          AI is powerful. But it's{" "}
          <span className="text-primary">
            not accessible to all
          </span>{" "}
          — it's fragmented, expensive, and hard to manage.
        </h2>

        <p className="text-gray-400 mt-6 max-w-3xl">
          You pay for multiple tools, create in different places, and still don’t fully utilize them — and your best work earns nothing.
        </p>
      </div>

      {/* GRID */}
      <div className="mt-16 card-border border-gray-800 rounded-2xl overflow-hidden">
        
        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {cards.map((card, i) => (
            <div
              key={i}
              className={`
                p-8 bg-card border-gray-800
                ${i % 2 === 0 ? "md:border-r" : ""}
                ${i < 2 ? "border-b" : ""}
                transition
              `}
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
              <p className="text-gray-400 text-sm leading-relaxed mb-4">
                {card.desc}
              </p>

              {/* TAG */}
              <span className="inline-block text-xs px-3 py-1 rounded-md border border-gray-700 text-secondary-foreground"> 
                {card.tag}
              </span>
            </div>
          ))}
        </div>

        {/* BOTTOM FULL WIDTH CARD */}
        <div className="border-t border-gray-800 p-8 bg-card  transition">
          
          <h3 className="font-semibold mb-3">
            USD billing and API access — the wall every builder hits when they want to experiment.
          </h3>

          <p className="text-gray-400 text-sm leading-relaxed mb-6 max-w-4xl">
            International payments, forex markup, and friction make experimentation expensive. Builders face unnecessary barriers before even starting.
          </p>

          {/* TAGS */}
          <div className="flex flex-wrap gap-2">
            {[
              "USD-only billing",
              "International cards required",
              "Forex markup",
              "Minimum spend limits",
              "API experimentation cost",
            ].map((tag, i) => (
              <span
                key={i}
                className="text-xs px-3 py-1 rounded-md border border-gray-700 text-secondary-foreground"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}