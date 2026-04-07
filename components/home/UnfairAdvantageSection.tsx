import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ChevronRight } from "lucide-react";

const features = [
  {
    icon: "💳",
    title: "Buy in your currency. Access everything without friction.",
    desc: "Purchase Joules in INR via UPI or in USD via card. No forex markup. No failed transactions. No minimum spend to get started. Access the same models global enterprise teams use — without the enterprise billing wall.",
    highlight:
      "Access the same models global enterprise teams use — without the enterprise billing wall.",
  },
  {
    icon: "∞",
    title: "Every model. One account. Pay only for what you actually run.",
    desc: "Premium text, image, video and audio models— all through one Joule balance. No monthly minimums. Experiment freely. Switch instantly. Stop paying for access you'll never fully use.",
    highlight:
      "Experiment freely. Switch instantly. Stop paying for access you'll never fully use.",
  },
  {
    icon: "🤝",
    title: "0% commission on everything you earn in rewards — and we mean forever.",
    desc: "Bounties, battles, ai games prizes — we take nothing. Every Joule you earn is yours. Upwork takes 20%. Fiverr takes 20%. We take 0. Today, tomorrow, always.",
    highlight:
      "Every Joule you earn is yours.",
  },
  {
    icon: "⚡",
    title: "Raw idea to live, earning product — in a single session.",
    desc: "No-code builder + instant publish + built-in marketplace. Your AI app is earning before you close the tab. No hosting. No DevOps. No backend. Just your Joules and your idea.",
    highlight:
      "No hosting. No Stripe. No DevOps. No backend. Just your idea.",
  },
  {
    icon: "🎓",
    title: "The only learning that literally funds itself.",
    desc: "Complete an Academy module, earn Joules. Spend those Joules to run the exact models you just learned about — on the same platform, the same session. Your education pays for your experimentation.",
    highlight:
      "Your education pays for your experimentation.",
  },
  {
    icon: "🔮",
    title: "Agentic listing — live and earning in under a minute, no moderators, zero effort.",
    desc: "Our AI understands what you've built and creates your full marketplace listing automatically without moderators. No copywriting. No setup. No upfront cost. Upload. Go live. Start earning. That's the whole process.",
    highlight:
      "Upload. Go live. Start earning.",
  },
];

const FeatureCard = ({ icon, title, desc, highlight }) => {
  return (
    <div className="bg-card card-border border border-white/[0.07] rounded-2xl p-6 hover:border-white/[0.13] transition-all duration-300">
      
      {/* <div className="text-xl mb-4">{icon}</div> */}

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
      {/* <p className="text-secondary-foreground text-sm tracking-widest mb-6">
        — THE UNFAIR ADVANTAGE
      </p> */}

      {/* Heading + Right Text */}
      <div className="grid md:grid-cols-2 gap-10 items-start mb-14">
        
        <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight">
          Six things no other <br />
          AI platform <br />
          <span className="text-violet-400">dares to offer.</span>
        </h1>

        <p className="text-[#9e9b96] text-base md:text-lg leading-relaxed">
         We didn't build another AI tool wrapper. We built the missing economic layer for individuals and businesses who the fragmented AI world forgot to design for — and we made it accessible to everyone, everywhere.
        </p>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((item, index) => (
          <FeatureCard key={index} {...item} />
        ))}
      </div>
      
      {/* Footer */}
      <div className="flex items-center justify-center gap-3 mt-16">
        <p className="text-gray-400 text-base">
          Already have an account?
        </p>
        <Link href="/sign-in">
          <Badge
            className="px-4 py-1.5 text-sm font-medium shadow-sm flex items-center gap-1 cursor-pointer"
            variant="default"
          >
            Sign in <ChevronRight className="h-4 w-4" />
          </Badge>
        </Link>
      </div>

    </section>
  );
};

export default UnfairAdvantageSection;