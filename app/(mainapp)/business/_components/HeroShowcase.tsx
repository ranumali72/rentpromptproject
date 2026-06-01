"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePrefersReducedMotion } from "./motion";

/* ─── Timing ─────────────────────────────────────────────────────────────── */
const HOLD_MS = 5200;
const STAGGER = 0.16; // delay between each line appearing

/* ─── Data types ─────────────────────────────────────────────────────────── */
type Role = "kicker" | "stat" | "headline" | "body" | "credit";

interface Line {
  role: Role;
  text: string;
  em?: string; // italic purple suffix
}
interface Story {
  lines: Line[];
  align: "left" | "center" | "right";
  // paddingTop as a percentage of the container — gives vertical variety
  // without ever exceeding the safe zone. Range: 8–52 (keeps content centred-ish).
  vOffset: number;
}

/* ─── Stories ────────────────────────────────────────────────────────────── */
const STORIES: Story[] = [
  {
    align: "left",
    vOffset: 14,
    lines: [
      { role: "kicker",   text: "Cost efficiency" },
      { role: "stat",     text: "$2M" },
      { role: "headline", text: "of work delivered.", em: "Under $1M." },
      { role: "body",     text: "We cut our clients' AI spend in half — every time. Two million dollars of real outcomes for under a million spent." },
      { role: "credit",   text: "50% avg. cost savings · verified across engagements" },
    ],
  },
  {
    align: "center",
    vOffset: 22,
    lines: [
      { role: "kicker",   text: "Speed to production" },
      { role: "stat",     text: "1 week." },
      { role: "headline", text: "A quarter's roadmap,", em: "done in days." },
      { role: "body",     text: "Self-host a finished product in under 24 hours. Hire us and compress months of roadmap into a single sprint." },
      { role: "credit",   text: "Not a quarter. Not a month. One week." },
    ],
  },
  {
    align: "left",
    vOffset: 10,
    lines: [
      { role: "kicker",   text: "Trusted in production" },
      { role: "stat",     text: "40,000+" },
      { role: "headline", text: "businesses & individuals", em: "trust us." },
      { role: "body",     text: "Universities, hospitals, insurers, global groups — all running RentPrompts in production." },
      { role: "credit",   text: "Punjab University · Medanta · Fairfax · Odyssey Group · Aptech" },
    ],
  },
  {
    align: "right",
    vOffset: 18,
    lines: [
      { role: "kicker",   text: "Data sovereignty" },
      { role: "stat",     text: "Zero." },
      { role: "headline", text: "Zero data", em: "leaves your walls." },
      { role: "body",     text: "\"Compliance signed off in 48 hours because nothing left our network. That has literally never happened before.\"" },
      { role: "credit",   text: "— VP Clinical Systems, Medanta · Healthcare" },
    ],
  },
  {
    align: "left",
    vOffset: 26,
    lines: [
      { role: "kicker",   text: "Finished products" },
      { role: "stat",     text: "6+" },
      { role: "headline", text: "products you own,", em: "self-host, and run." },
      { role: "body",     text: "Buy once, plug in on day one. Your cloud or ours. No vendor lock-in. Ever." },
      { role: "credit",   text: "HiringAnt · PrepOwl · ClawBot · Edge AI Box · RentPlace · AI Studio" },
    ],
  },
  {
    align: "center",
    vOffset: 14,
    lines: [
      { role: "kicker",   text: "Quality at scale" },
      { role: "stat",     text: "Human." },
      { role: "headline", text: "Human quality.", em: "Machine speed." },
      { role: "body",     text: "Every output reviewed by real practitioners. Quality first, at volume — humans in the loop exactly where judgment matters." },
      { role: "credit",   text: "No shortcuts. No hallucinations shipped." },
    ],
  },
  {
    align: "right",
    vOffset: 20,
    lines: [
      { role: "kicker",   text: "A real client story" },
      { role: "stat",     text: "On time." },
      { role: "headline", text: "Renewal season.", em: "No overtime." },
      { role: "body",     text: "\"Used to mean emergency hiring and weekend shifts. This year it just happened — quietly, on time, in budget.\"" },
      { role: "credit",   text: "— VP Underwriting, Fairfax Group · Insurance" },
    ],
  },
  {
    align: "left",
    vOffset: 10,
    lines: [
      { role: "kicker",   text: "Model orchestration" },
      { role: "stat",     text: "63+" },
      { role: "headline", text: "AI models,", em: "one interface." },
      { role: "body",     text: "GPT, Claude, Gemini, Llama, Mistral — every frontier model under one layer. Switch without touching your stack." },
      { role: "credit",   text: "Cloud · On-prem · Air-gapped · Your choice" },
    ],
  },
  {
    align: "center",
    vOffset: 24,
    lines: [
      { role: "kicker",   text: "Full AI stack" },
      { role: "stat",     text: "6" },
      { role: "headline", text: "service tracks.", em: "Every AI need covered." },
      { role: "body",     text: "Infrastructure, Agentic AI, Core ML, Content, Automations, Talent on Demand — one partner for the full stack." },
      { role: "credit",   text: "Your cloud · On-prem · White-label · Air-gapped" },
    ],
  },
  {
    align: "right",
    vOffset: 16,
    lines: [
      { role: "kicker",   text: "Builder community" },
      { role: "stat",     text: "31K+" },
      { role: "headline", text: "vetted AI builders.", em: "$233K paid out." },
      { role: "body",     text: "Hire by the hour, by project, or full-time. A community that ships real AI — and gets paid for it." },
      { role: "credit",   text: "Hourly · Project · Full-time · On demand" },
    ],
  },
];

/* ─── Typography scale ───────────────────────────────────────────────────── */
// Every fontSize uses a vw-based preferred that scales naturally on all screens.
// The floor/ceiling are conservative so nothing overflows on 375px or clips on 1440px.
// letterSpacing on stat is 0 — negative tracking was causing left-clip on small screens.
const ROLE_STYLE: Record<Role, React.CSSProperties> = {
  kicker: {
    display: "block",
    fontFamily: "var(--font-mono, monospace)",
    fontSize: "clamp(10px, 1vw, 12px)",
    fontWeight: 400,
    letterSpacing: "0.18em",
    textTransform: "uppercase",
    lineHeight: 1,
    color: "rgba(245,158,11,0.8)",
    marginBottom: "14px",
  },
  stat: {
    display: "block",
    fontFamily: "var(--font-display, Georgia, serif)",
    // 8vw: at 375px → 30px (too small), so floor is 48px. At 1280px → 102px. Ceiling 112px.
    fontSize: "clamp(48px, 8vw, 112px)",
    fontWeight: 300,
    fontStyle: "italic",
    // NO negative letter-spacing — was causing the left-clip bug on small screens
    letterSpacing: "0",
    lineHeight: 0.92,
    background: "linear-gradient(135deg, #ffffff 20%, #c4b5fd 100%)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
    // Ensure the gradient box doesn't clip the text
    paddingBottom: "0.08em",
  },
  headline: {
    display: "block",
    fontFamily: "var(--font-display, Georgia, serif)",
    fontSize: "clamp(18px, 2.6vw, 36px)",
    fontWeight: 400,
    letterSpacing: "-0.02em",
    lineHeight: 1.15,
    color: "#f5f1ea",
    marginTop: "10px",
  },
  body: {
    display: "block",
    fontFamily: "inherit",
    fontSize: "clamp(14px, 1.35vw, 16px)",
    fontWeight: 400,
    lineHeight: 1.7,
    color: "rgba(245,241,234,0.65)",
    marginTop: "18px",
  },
  credit: {
    display: "block",
    fontFamily: "var(--font-mono, monospace)",
    fontSize: "clamp(11px, 0.95vw, 13px)",
    fontWeight: 400,
    letterSpacing: "0.03em",
    lineHeight: 1.65,
    color: "rgba(255,255,255,0.42)",
    marginTop: "14px",
  },
};

/* ─── Component ──────────────────────────────────────────────────────────── */
export default function HeroShowcase() {
  const reduced = usePrefersReducedMotion();
  const [idx, setIdx] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const story = STORIES[idx];
  const buildMs = story.lines.length * STAGGER * 1000 + 500;

  const scheduleNext = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(
      () => setIdx((i) => (i + 1) % STORIES.length),
      reduced ? HOLD_MS : buildMs + HOLD_MS,
    );
  }, [buildMs, reduced]);

  useEffect(() => {
    scheduleNext();
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [idx, scheduleNext]);

  return (
    /*
      KEY LAYOUT DECISION: no `absolute` positioning here at all.
      The component is a normal-flow block with a fixed min-height.
      This means `overflow-hidden` on the parent section cannot clip us
      (overflow-hidden only clips positioned descendants that escape
      the scrollport, not in-flow content).

      We use paddingTop = vOffset% to create vertical variety.
      The inner content block has a max-width and text-align per story.
    */
    <div
      className="relative w-full select-none"
      style={{ minHeight: "clamp(380px, 48vw, 520px)" }}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          /*
            Also not absolute — AnimatePresence with mode="wait" means only
            one child exists at a time so normal flow is fine.
            The exit child is removed before the enter child mounts.
          */
          className="w-full"
          style={{
            paddingTop: `${story.vOffset}%`,
            textAlign: story.align,
            // Constrain text width; at mobile use near-full width
            paddingLeft: story.align === "right"
              ? "clamp(16px, 8vw, 48px)"
              : "clamp(4px, 2vw, 16px)",
            paddingRight: story.align === "left"
              ? "clamp(16px, 8vw, 48px)"
              : "clamp(4px, 2vw, 16px)",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeInOut" }}
        >
          <StoryLines lines={story.lines} align={story.align} reduced={reduced} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ─── StoryLines ─────────────────────────────────────────────────────────── */
// Each line slides up gently from ~20px below its resting position, staggered.
// No blur, no scale — pure opacity + translateY. Feels like a teleprompter, not a pop.
function StoryLines({
  lines,
  align,
  reduced,
}: {
  lines: Line[];
  align: "left" | "center" | "right";
  reduced: boolean;
}) {
  return (
    // Inline-block wrapper so text-align works correctly for all roles
    <div style={{ display: "inline-block", textAlign: align, maxWidth: "100%" }}>
      {lines.map((line, li) => {
        const delay = reduced ? 0 : li * STAGGER;
        const isStat = line.role === "stat";

        return (
          <motion.span
            key={li}
            style={ROLE_STYLE[line.role]}
            initial={{ opacity: 0, y: isStat ? 28 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: isStat ? 0.8 : 0.65,
              delay,
              ease: [0.25, 0.46, 0.45, 0.94], // smooth ease-out, not a spring
            }}
          >
            {line.em ? (
              <>
                {line.text}{" "}
                <em style={{ fontStyle: "italic", fontWeight: 300, color: "#a78bfa" }}>
                  {line.em}
                </em>
              </>
            ) : (
              line.text
            )}
          </motion.span>
        );
      })}
    </div>
  );
}
