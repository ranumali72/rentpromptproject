"use client";

import {
  Award,
  ExternalLink,
  GraduationCap,
  MessagesSquare,
  Newspaper,
  Trophy,
} from "lucide-react";
import { GlowingEffect } from "@/components/ui/glowing-effect";
import Link from "next/link";

export function GlowingEffectDemo() {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 md:pb-24">
      <h2 className="text-3xl md:text-4xl font-medium text-secondary-foreground mb-10">
        Connect With Community
      </h2>
      <ul className="grid grid-cols-1 grid-rows-none gap-5 sm:gap-6 md:gap-8 md:grid-cols-12 max-sm:max-h-fit md:grid-rows-3 lg:gap-8 xl:max-h-[34rem] xl:grid-rows-2 justify-self-center">
        <GridItem
          area="md:[grid-area:1/1/2/7] xl:[grid-area:1/1/2/5]"
          icon={<Award className="h-10 w-10 text-foreground" />}
          title="Bounties"
          description="Explore rewarding opportunities and incentives through our diverse array of bounties."
          href="https://rentprompts.ai/bounties"
        />

        <GridItem
          area="md:[grid-area:1/7/2/13] xl:[grid-area:2/1/3/5]"
          icon={<Newspaper className="h-10 w-10 text-foreground" />}
          title="Blog"
          description="Exploring blogs with insights, tips, and inspiration."
          href="/blog"
        />

        <GridItem
          area="md:[grid-area:2/1/3/7] xl:[grid-area:1/5/3/8]"
          icon={<GraduationCap className="h-10 w-10 text-foreground" />}
          title="Academy"
          description="Empowering learners with comprehensive courses and expert guidance to unlock their full potential."
          href="/ai-academy"
          target="_blank"
          rel="noopener noreferrer"
        />

        <GridItem
          area="md:[grid-area:2/7/3/13] xl:[grid-area:1/8/2/13]"
          icon={<Trophy className="h-10 w-10 text-foreground" />}
          title="Events"
          description="Join us for virtual and in-person events, hack nights, workshops and more."
          href="https://discord.gg/kPkYbzMvN3"
        />

        <GridItem
          area="md:[grid-area:3/1/4/13] xl:[grid-area:2/8/3/13]"
          icon={<MessagesSquare className="h-10 w-10 text-foreground" />}
          title="Discussion"
          description="Engage, share insights, and connect with a vibrant community of like-minded individuals on our discussion platform."
          href="https://discord.gg/kPkYbzMvN3"
        />
      </ul>
    </div>
  );
}

interface GridItemProps {
  area: string;
  icon: React.ReactNode;
  title: string;
  description: React.ReactNode;
  href: string;
  target?: string;
  rel?: string;
}

const GridItem = ({ area, icon, title, description, href, target, rel }: GridItemProps) => {
  return (
    <Link className={`min-h-[12rem] list-none ${area}`} href={href} target={target} rel={rel}>
      <div className="relative h-full rounded-xl border bg-card border-border md:p-2 transform hover:scale-105 duration-200">
        <GlowingEffect
          spread={40}
          glow={true}
          disabled={false}
          proximity={64}
          inactiveZone={0.01}
        />
        <div className="relative flex h-full flex-col gap-5 overflow-hidden rounded-xl bg-card p-4 sm:p-5 md:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="w-fit rounded-lg">{icon}</div>
            <ExternalLink className="w-5 h-5 shrink-0 text-muted-foreground" />
          </div>
          <div className="space-y-3 text-left">
            <h3
              className="pt-0.5 text-lg/[1.5rem] sm:text-xl/[1.75rem] md:text-2xl/[1.875rem] font-semibold font-sans -tracking-4 text-balance bg-clip-text text-[hsl(var(--secondary-foreground))]"
              style={{
                backgroundImage:
                  "linear-gradient(to bottom right, hsl(var(--primary)), hsl(var(--accent)))",
              }}
            >
              {title}
            </h3>

            <p className="[&_b]:md:font-semibold [&_strong]:md:font-semibold font-sans text-sm/[1.45rem] sm:text-base/[1.6rem] text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
      </div>
    </Link>
  );
};
