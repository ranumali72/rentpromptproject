import React from "react";

const features = [
  {
    icon: "💳",
    title: "Buy in your currency. Access everything without friction.",
    desc: "Purchase Joules in INR via UPI or in USD via card. No forex markup. No failed transactions. No minimum spend to get started.",
    highlight:
      "Access the same models global enterprise teams use — without the enterprise billing wall.",
  },
  {
    icon: "∞",
    title: "Every model. One account. Pay only for what you actually run.",
    desc: "GPT-4o, Claude, Gemini, Flux, Sora, Wan — all through one Joule balance. No monthly minimums.",
    highlight:
      "Experiment freely. Switch instantly. Stop paying for access you'll never fully use.",
  },
  {
    icon: "🤝",
    title: "0% commission on everything you earn — and we mean forever.",
    desc: "Marketplace sales, bounty winnings, gig work, battle prizes — we take nothing.",
    highlight:
      "Every Joule you earn is yours.",
  },
  {
    icon: "⚡",
    title: "Raw idea to live, earning product — in a single session.",
    desc: "No-code builder + instant publish + built-in marketplace.",
    highlight:
      "No hosting. No Stripe. No DevOps. No backend. Just your idea.",
  },
  {
    icon: "🎓",
    title: "The only learning that literally funds itself.",
    desc: "Complete an Academy module, earn Joules.",
    highlight:
      "Your education pays for your experimentation.",
  },
  {
    icon: "🔮",
    title: "Agentic listing — live and earning in under 2 minutes.",
    desc: "AI creates your full marketplace listing automatically.",
    highlight:
      "Upload. Go live. Start earning.",
  },
];

const FeatureCard = ({ icon, title, desc, highlight }) => {
  return (
    <div className="bg-card card-border border border-white/[0.07] rounded-2xl p-6 hover:border-white/[0.13] transition-all duration-300">
      
      <div className="text-xl mb-4">{icon}</div>

      <h3 className="text-[#f0ede8] font-semibold text-lg leading-snug mb-3">
        {title}
      </h3>

      <p className="text-[#9e9b96] text-sm leading-relaxed mb-3">
        {desc}
      </p>

      <p className="text-secondary-foreground  text-sm leading-relaxed">
        {highlight}
      </p>
    </div>
  );
};

const UnfairAdvantageSection = () => {
  return (
    <section className=" text-[#f0ede8] px-6 md:px-12 py-16">
      
      {/* Top Label */}
      <p className="text-secondary-foreground text-sm tracking-widest mb-6">
        — THE UNFAIR ADVANTAGE
      </p>

      {/* Heading + Right Text */}
      <div className="grid md:grid-cols-2 gap-10 items-start mb-14">
        
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight">
          Six things no other <br />
          AI platform <br />
          <span className="text-primary">dares to offer.</span>
        </h1>

        <p className="text-[#9e9b96] text-base md:text-lg leading-relaxed">
          We didn’t build another AI tool wrapper. We built the missing economic
          layer for creators and builders who the fragmented AI world forgot to
          design for — and we made it accessible to everyone, everywhere.
        </p>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((item, index) => (
          <FeatureCard key={index} {...item} />
        ))}
      </div>

    </section>
  );
};

export default UnfairAdvantageSection;