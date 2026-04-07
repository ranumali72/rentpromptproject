"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ChevronRight } from "lucide-react";

const features = [
  {
    step: "01",
    label: "PAYMENTS",
    chip: "INR + USD",
    title: "Buy in your currency. Access everything without friction.",
    desc: "Purchase Joules in INR via UPI or in USD via card. No forex markup. No failed transactions. No minimum spend to get started. Access the same models global enterprise teams use without the enterprise billing wall.",
    highlight:
      "No forex markup. No failed transactions. No minimum spend to get started.",
    accent: "#164a9d",
    glow: "rgba(22,74,157,0.2)",
    surface:
      "linear-gradient(180deg, rgba(6,4,18,0.98) 0%, rgba(7,28,82,0.94) 46%, rgba(22,90,196,0.82) 100%)",
  },
  {
    step: "02",
    label: "ALL MODELS",
    chip: "PAY PER RUN",
    title: "Every model. One account. Pay only for what you actually run.",
    desc: "Premium text, image, video, and audio models all through one Joule balance. No monthly minimums. Experiment freely. Switch instantly. Stop paying for access you will never fully use.",
    highlight:
      "Experiment freely. Switch instantly. Stop paying for access you will never fully use.",
    accent: "#1c68d5",
    glow: "rgba(28,104,213,0.2)",
    surface:
      "linear-gradient(180deg, rgba(6,4,18,0.98) 0%, rgba(9,34,96,0.94) 44%, rgba(33,112,223,0.82) 100%)",
  },
  {
    step: "03",
    label: "0% TAKE",
    chip: "FOREVER",
    title: "0% commission on everything you earn in rewards — and we mean forever.",
    desc: "Bounties, battles, AI games prizes, we take nothing. Every Joule you earn is yours. Upwork takes 20 percent. Fiverr takes 20 percent. We take 0, today, tomorrow, always.",
    highlight: "Every Joule you earn is yours.",
    accent: "#4472dd",
    glow: "rgba(68,114,221,0.22)",
    surface:
      "linear-gradient(180deg, rgba(6,4,18,0.98) 0%, rgba(18,40,103,0.94) 44%, rgba(76,119,227,0.82) 100%)",
  },
  {
    step: "04",
    label: "SHIP FAST",
    chip: "ONE SESSION",
    title: "Raw idea to live, earning product — in a single session.",
    desc: "No-code builder, instant publish, and a built-in marketplace. Your AI app can be earning before you close the tab. No hosting. No DevOps. No backend. Just your Joules and your idea.",
    highlight: "No hosting. No DevOps. No backend. Just your idea.",
    accent: "#7a73df",
    glow: "rgba(122,115,223,0.22)",
    surface:
      "linear-gradient(180deg, rgba(6,4,18,0.98) 0%, rgba(35,38,104,0.94) 46%, rgba(123,115,223,0.82) 100%)",
  },
  {
    step: "05",
    label: "LEARN + RUN",
    chip: "FUNDS ITSELF",
    title: "The only learning that literally funds itself.",
    desc: "Complete an Academy module, earn Joules. Spend those Joules to run the exact models you just learned about on the same platform, in the same session. Your education pays for your experimentation.",
    highlight: "Your education pays for your experimentation.",
    accent: "#b36ae0",
    glow: "rgba(179,106,224,0.24)",
    surface:
      "linear-gradient(180deg, rgba(6,4,18,0.98) 0%, rgba(55,35,108,0.94) 46%, rgba(178,108,224,0.84) 100%)",
  },
  {
    step: "06",
    label: "AUTO-LIST",
    chip: "UNDER 1 MIN",
    title: "Agentic listing — live and earning in under a minute.",
    desc: "Our AI understands what you built and creates your marketplace listing automatically. No moderators. No copywriting. No setup. No upfront cost. Upload, go live, start earning. That is the whole process.",
    highlight: "Upload. Go live. Start earning.",
    accent: "#e266d7",
    glow: "rgba(226,102,215,0.24)",
    surface:
      "linear-gradient(180deg, rgba(6,4,18,0.98) 0%, rgba(83,34,108,0.94) 46%, rgba(226,102,215,0.86) 100%)",
  },
];

function FeaturePanel({ feature }) {
  return (
    <article
      className="group relative min-h-[360px] min-w-[88vw] snap-start overflow-hidden rounded-[30px] border border-white/10 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_30px_80px_-50px_rgba(0,0,0,0.95)] transition-transform duration-300 hover:scale-[1.01] sm:min-w-[72vw] md:min-w-[680px] md:p-7 xl:min-w-[760px]"
      style={{ background: feature.surface }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at top right, ${feature.glow}, transparent 42%)`,
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,rgba(255,255,255,0.1),transparent)]" />
      <div className="pointer-events-none absolute inset-y-8 left-[168px] hidden w-px bg-white/8 md:block" />
      <div className="pointer-events-none absolute right-6 top-4 text-[96px] font-semibold tracking-[-0.12em] text-white/5 md:text-[132px]">
        {feature.step}
      </div>

      <div className="relative z-10 grid h-full gap-6 md:grid-cols-[150px_1fr] md:gap-7">
        <div className="flex h-full flex-col justify-between rounded-[22px] border border-white/10 bg-black/20 p-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/35">
              {feature.label}
            </span>
            <div className="mt-5 text-6xl font-semibold leading-none tracking-[-0.08em] text-white/15">
              {feature.step}
            </div>
          </div>

          <span
            className="inline-flex w-fit rounded-full border px-3 py-1.5 text-[11px] font-semibold"
            style={{
              borderColor: `${feature.accent}55`,
              background: `${feature.accent}18`,
              color: feature.accent,
            }}
          >
            {feature.chip}
          </span>
        </div>

        <div className="flex h-full flex-col">
          <div className="flex items-start justify-between gap-4">
            <h3 className="max-w-[18ch] text-2xl font-semibold leading-[1.02] tracking-[-0.05em] text-[#f0ede8] md:text-[2.15rem]">
              {feature.title}
            </h3>
            <span
              className="hidden rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] md:inline-flex"
              style={{
                borderColor: `${feature.accent}40`,
                background: `${feature.accent}14`,
                color: feature.accent,
              }}
            >
              {feature.label}
            </span>
          </div>

          <p className="mt-5 max-w-[62ch] text-sm leading-relaxed text-white/58 md:text-base">
            {feature.desc}
          </p>

          <div className="mt-auto pt-6">
            <div className="rounded-[22px] border border-white/10 bg-black/20 p-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/35">
                Why It Matters
              </div>
              <p className="mt-2 text-[15px] leading-relaxed text-[#f0ede8] md:text-base">
                {feature.highlight}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

const UnfairAdvantageSection = () => {
  return (
    <section className="relative overflow-hidden bg-background px-6 py-24 text-[#f0ede8] md:px-12 lg:px-16">
      <div className="pointer-events-none absolute left-8 top-24 h-64 w-64 rounded-full bg-violet-700/8 blur-3xl" />
      <div className="pointer-events-none absolute bottom-8 right-8 h-72 w-72 rounded-full bg-cyan-500/8 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        <div className="grid gap-10 md:grid-cols-[1.05fr_0.95fr] md:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/35">
              The Unfair Advantage
            </p>
            <h2 className="mt-4 text-3xl font-semibold leading-[0.98] tracking-[-0.06em] text-[#f0ede8] md:text-5xl lg:text-6xl">
              Six things no other
              <br />
              AI platform
              <br />
              <span className="text-violet-400">dares to offer.</span>
            </h2>
          </div>

          <div className="space-y-4">
            <p className="max-w-xl text-base leading-relaxed text-white/58 md:text-lg">
              We didn&apos;t build another AI tool wrapper. We built the missing
              economic layer for individuals and businesses who the fragmented AI
              world forgot to design for.
            </p>
            <p className="max-w-xl text-sm leading-relaxed text-white/38 md:text-base">
              Horizontal by design, because this section is meant to feel like a
              sequence of unfair advantages unfolding one after another instead of
              another repeating card grid.
            </p>
          </div>
        </div>

        <div className="mt-10 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">
            <span className="h-2 w-2 rounded-full bg-violet-400" />
            Horizontal Story Rail
          </div>
          <p className="hidden text-sm text-white/38 md:block">
            Swipe across all six advantages
          </p>
        </div>

        <div className="-mx-6 mt-6 overflow-x-auto no-scrollbar px-6 pb-5 md:-mx-12 md:px-12 lg:-mx-16 lg:px-16">
          <div className="flex w-max min-w-full gap-5 snap-x snap-mandatory">
            {features.map((feature) => (
              <FeaturePanel key={feature.step} feature={feature} />
            ))}
          </div>
        </div>

        <div className="mt-12 flex items-center justify-center gap-3">
          <p className="text-base text-white/42">Already have an account?</p>
          <Link href="/sign-in">
            <Badge
              className="flex cursor-pointer items-center gap-1 px-4 py-1.5 text-sm font-medium shadow-sm"
              variant="default"
            >
              Sign in <ChevronRight className="h-4 w-4" />
            </Badge>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default UnfairAdvantageSection;
