"use client";

import { HoverEffect } from "@/components/ui/card-hover-effect";

export const projects = [
  {
    title: "Stay ahead of the curve",
    description: "Discuss the latest trends and breakthroughs in generative AI",
    content:
      "We provide the strategic insights and tools needed to turn your concepts into revenue-generating opportunities. From market analysis to business planning, we help you navigate the path from idea to income, ensuring your vision becomes a successful and sustainable enterprise.",
  },
  {
    title: "Colloborate & create",
    description:
      "Share knowledge and expertise with fellow Gen AI Engineers/builders",
    content:
      "Harness the power of collective intelligence on our platform, where creating and collaborating with fellow Gen AI Engineers drives progress. Share your knowledge and expertise, exchange innovative ideas, and work together on cutting-edge generative AI projects. Our community-driven environment fosters creativity, enhances skills, and drives innovation.",
  },
  {
    title: "Monetize your ideas",
    description:
      "Launch your original ideas into the market successfully with our expert insights.",
    content:
      "Unlock the future with our platform, your ultimate resource for generative AI. Our platform empowers you to boost efficiency, ignite creativity, and lead in innovation. Plus, members of RentPrompts enjoy exclusive benefits like access to all models, priority bounties, sponsorships, and weekly free credits.",
  },
  {
    title: "No Commission on AI Bounties",
    description:
      "Keep every Joule you earn on AI bounties; RentPrompts never takes a cut.",
    content:
      "You keep 100% of your earnings. With RentPrompts, there's no middleman taking a share of your AI bounty rewards. More rewards, zero cuts.",
  },
  {
    title: "Unlimited Proposals",
    description:
      "Pitch your AI solutions without limits or credit worries. Your next big project is just one click away.",
    content:
      "Don't hold back. Members can submit unlimited proposals to clients, collaborators, and bounty boards without worrying about quotas or credits.",
  },
  {
    title: "Learn and Earn",
    description:
      "Master prompt engineering with zero-cost courses and monetize your skills instantly.",
    content:
      "Learn prompt engineering through practical challenges and monetize what you master. Courses are free, opportunities are limitless.",
  },
];

const CommunityHeroSec = () => {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 md:pb-24">
      <div className="text-2xl sm:text-3xl md:text-4xl text-[hsl(var(--foreground))] font-medium mb-8 text-center md:text-left">
        RentPrompts members are always first in line
      </div>
      <div className="mx-auto z-10">
        <HoverEffect
          items={projects}
          className="bg-[hsl(var(--card))] text-foreground shadow-md rounded-2xl gap-4 sm:gap-5 md:gap-6"
        />
      </div>
    </div>
  );
};

export default CommunityHeroSec;
