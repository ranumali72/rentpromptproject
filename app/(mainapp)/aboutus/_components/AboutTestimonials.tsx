"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const SLIDES = [
  {
    tag: "HiringAnt",
    quote: "We closed three SaaS subscriptions the month we deployed. Time-to-first-interview went from nine days to under three.",
    em: "nine days to under three",
    author: "Priya R.",
    role: "Head of Talent",
    company: "Recruiting firm, Bangalore",
    location: "Bangalore, India",
    initials: "PR",
    accent: "#a78bfa",
    bg: "linear-gradient(145deg, #2a1060 0%, #4a1b8a 50%, #120530 100%)",
  },
  {
    tag: "PrepOwl",
    quote: "800 students got personalised roadmaps without us hiring a single new mentor. Weekly active rate jumped past 70%.",
    em: "Weekly active rate jumped past 70%",
    author: "Vikram K.",
    role: "Founder",
    company: "UPSC Coaching Institute",
    location: "Delhi, India",
    initials: "VK",
    accent: "#818cf8",
    bg: "linear-gradient(145deg, #1a2060 0%, #2a3488 50%, #0d1240 100%)",
  },
  {
    tag: "AI Studio",
    quote: "My CFO finally has the dashboard she'd been asking for since 2024 — every model call, every team, every dollar.",
    em: "every model call, every team, every dollar",
    author: "Amrita T.",
    role: "VP Engineering",
    company: "Fintech (Series B)",
    location: "Mumbai, India",
    initials: "AT",
    accent: "#c4b5fd",
    bg: "linear-gradient(145deg, #3b1060 0%, #5b2088 50%, #1f0840 100%)",
  },
  {
    tag: "WhatsApp Agent",
    quote: "Our reply window went from four hours to under thirty seconds. Conversion on warm leads is up 38%.",
    em: "Conversion on warm leads is up 38%",
    author: "Rohan J.",
    role: "Ops Lead",
    company: "D2C Wellness Brand",
    location: "Pune, India",
    initials: "RJ",
    accent: "#a78bfa",
    bg: "linear-gradient(145deg, #0d2248 0%, #1a3870 50%, #071220 100%)",
  },
  {
    tag: "White-label",
    quote: "Eleven days to launch the whole stack under our own brand. Our agency now sells AI hiring as a product line.",
    em: "Eleven days to launch",
    author: "Diego L.",
    role: "Founder",
    company: "Recruitment Agency",
    location: "Mexico City, Mexico",
    initials: "DL",
    accent: "#f59e0b",
    bg: "linear-gradient(145deg, #3a1c06 0%, #5e2e08 50%, #1c0e02 100%)",
  },
  {
    tag: "Full stack",
    quote: "Moving off per-seat tools cut our AI spend by 84%. Same output. Same team. Smaller invoice.",
    em: "cut our AI spend by 84%",
    author: "Sneha K.",
    role: "COO",
    company: "Sales Agency",
    location: "Pune, India",
    initials: "SK",
    accent: "#a78bfa",
    bg: "linear-gradient(145deg, #2a1060 0%, #3e1878 50%, #140830 100%)",
  },
  {
    tag: "Telegram",
    quote: "Runs our 12,000-member community — moderation, payments, drips. Three full-time roles we never had to hire.",
    em: "Three full-time roles we never had to hire",
    author: "James B.",
    role: "Community Lead",
    company: "Crypto Education",
    location: "London, UK",
    initials: "JB",
    accent: "#818cf8",
    bg: "linear-gradient(145deg, #0e1c44 0%, #1a2e6a 50%, #07101e 100%)",
  },
  {
    tag: "Self-host",
    quote: "Compliance signed off in 48 hours. That has literally never happened in my career before.",
    em: "never happened in my career before",
    author: "Elena H.",
    role: "CTO",
    company: "Healthtech (Series A)",
    location: "Berlin, Germany",
    initials: "EH",
    accent: "#c4b5fd",
    bg: "linear-gradient(145deg, #1e0e3a 0%, #361860 50%, #100820 100%)",
  },
  {
    tag: "Model APIs",
    quote: "One key. Eleven providers. Saved us six weeks of integration work and our billing is finally legible.",
    em: "six weeks of integration work",
    author: "Nikhil P.",
    role: "Staff Engineer",
    company: "Media Tech",
    location: "Bangalore, India",
    initials: "NP",
    accent: "#a78bfa",
    bg: "linear-gradient(145deg, #180e4a 0%, #281878 50%, #0c0828 100%)",
  },
  {
    tag: "Outreach Agent",
    quote: "It books more qualified meetings overnight than my SDR team does in a week. And it never asks for a raise.",
    em: "books more qualified meetings overnight",
    author: "Marc S.",
    role: "Co-founder",
    company: "B2B SaaS",
    location: "Berlin, Germany",
    initials: "MS",
    accent: "#818cf8",
    bg: "linear-gradient(145deg, #102048 0%, #1c3070 50%, #081020 100%)",
  },
  {
    tag: "Content Studio",
    quote: "We briefed on a Monday and had a thousand on-brand creatives by Tuesday afternoon. Our agency couldn't believe it — neither could we.",
    em: "a thousand on-brand creatives by Tuesday",
    author: "Director of Growth",
    role: "Director of Growth Marketing",
    company: "Quantic · Technology",
    location: "India",
    initials: "QT",
    accent: "#f59e0b",
    bg: "linear-gradient(145deg, #32180a 0%, #502808 50%, #180c02 100%)",
  },
  {
    tag: "Agentic Workflows",
    quote: "Renewal season used to mean emergency hiring and weekend shifts. This year it just happened — quietly, on time, in budget.",
    em: "just happened",
    author: "VP, Underwriting",
    role: "VP, Underwriting Operations",
    company: "Fairfax Group · Insurance",
    location: "Global",
    initials: "FF",
    accent: "#a78bfa",
    bg: "linear-gradient(145deg, #1e0e38 0%, #341858 50%, #0e081e 100%)",
  },
  {
    tag: "Talent on Demand",
    quote: "The bounty model is the part we didn't think we'd love. We post the brief, see proposals, pick the strongest, and pay only when it lands.",
    em: "pay only when it lands",
    author: "COO",
    role: "Chief Operating Officer",
    company: "Mid-market SaaS · Series B",
    location: "Singapore",
    initials: "SX",
    accent: "#c4b5fd",
    bg: "linear-gradient(145deg, #28106a 0%, #3c1c90 50%, #140838 100%)",
  },
];

function Quote({ text, em }: { text: string; em: string }) {
  const idx = text.indexOf(em);
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <em className="not-italic italic text-[#a78bfa]">{em}</em>
      {text.slice(idx + em.length)}
    </>
  );
}

export default function AboutTestimonials() {
  const [idx, setIdx] = useState(0);
  const total = SLIDES.length;

  const next = useCallback(() => setIdx((p) => (p + 1) % total), [total]);
  const prev = useCallback(() => setIdx((p) => (p - 1 + total) % total), [total]);

  useEffect(() => {
    const t = setInterval(next, 7500);
    return () => clearInterval(t);
  }, [next]);

  const s = SLIDES[idx];

  return (
    <div className="mt-12 overflow-hidden rounded-[20px] border border-white/10">
      <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr]">
        {/* ======== LEFT: person card ======== */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`left-${idx}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="relative flex min-h-[400px] flex-col overflow-hidden lg:min-h-[460px]"
            style={{ background: s.bg }}
          >
            {/* subtle dot grid overlay */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,0.3) 1px, transparent 1px)",
                backgroundSize: "22px 22px",
              }}
            />

            {/* large initials — photo placeholder */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center select-none">
              <span
                aria-hidden
                className="font-display font-semibold leading-none text-white"
                style={{ fontSize: "clamp(110px, 18vw, 200px)", opacity: 0.07 }}
              >
                {s.initials}
              </span>
            </div>

            {/* accent glow bottom-right */}
            <div
              className="pointer-events-none absolute -bottom-16 -right-16 h-56 w-56 rounded-full blur-[90px] opacity-35"
              style={{ background: s.accent }}
            />

            {/* bottom gradient scrim */}
            <div className="absolute bottom-0 left-0 right-0 h-56 bg-gradient-to-t from-black/75 via-black/40 to-transparent" />

            {/* person info */}
            <div className="absolute bottom-0 left-0 right-0 p-7">
              {/* product tag chip */}
              <span
                className="mb-4 inline-flex items-center rounded-full px-2.5 py-[3px] font-mono text-[9.5px] uppercase tracking-[0.14em]"
                style={{
                  background: `${s.accent}1a`,
                  border: `1px solid ${s.accent}40`,
                  color: s.accent,
                }}
              >
                {s.tag}
              </span>

              <div className="font-display text-[20px] font-medium leading-tight text-white">
                {s.author}
              </div>
              <div className="mt-1 text-[13px] font-normal text-white/55">
                {s.role}
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-white/35">
                <svg
                  viewBox="0 0 24 24"
                  width="10"
                  height="10"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path d="M12 21s-8-7.5-8-12a8 8 0 0 1 16 0c0 4.5-8 12-8 12z" />
                  <circle cx="12" cy="9" r="2.5" />
                </svg>
                {s.location}
              </div>

              {/* nav row */}
              <div className="mt-5 flex items-center gap-2.5">
                <button
                  onClick={prev}
                  aria-label="Previous testimonial"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/50 transition-colors hover:border-white/50 hover:text-white"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="13"
                    height="13"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                  >
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                  </svg>
                </button>

                <button
                  onClick={next}
                  aria-label="Next testimonial"
                  className="flex h-9 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 font-mono text-[11px] uppercase tracking-[0.12em] text-white backdrop-blur-sm transition-all hover:bg-white/20 hover:border-white/40"
                >
                  Next
                  <svg
                    viewBox="0 0 24 24"
                    width="11"
                    height="11"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.5}
                  >
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </button>

                <span className="ml-1 font-mono text-[10px] tabular-nums text-white/25">
                  {String(idx + 1).padStart(2, "0")}&nbsp;/&nbsp;{String(total).padStart(2, "0")}
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* ======== RIGHT: quote card ======== */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`right-${idx}`}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="relative flex flex-col justify-center overflow-hidden bg-[#0e0820] p-10 lg:p-14"
          >
            {/* open quote mark */}
            <span
              aria-hidden
              className="pointer-events-none absolute -top-6 left-8 select-none font-display italic leading-none text-[#a78bfa]/10"
              style={{ fontSize: "clamp(120px, 16vw, 180px)" }}
            >
              &ldquo;
            </span>

            {/* quote text */}
            <p className="relative z-[1] font-display text-[clamp(18px,2vw,26px)] font-normal leading-[1.48] tracking-[-0.01em] text-[#f5f1ea]">
              <Quote text={s.quote} em={s.em} />
            </p>

            {/* attribution */}
            <div className="relative z-[1] mt-8 border-l-2 border-[#a78bfa]/30 pl-4">
              <div className="text-[13.5px] font-medium text-[#cdc8e0]">
                {s.company}
              </div>
            </div>

            {/* close quote mark */}
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-10 right-8 select-none font-display italic leading-none text-[#a78bfa]/10"
              style={{ fontSize: "clamp(120px, 16vw, 180px)" }}
            >
              &rdquo;
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
