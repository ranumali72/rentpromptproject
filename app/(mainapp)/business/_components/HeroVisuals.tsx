"use client";
import { SITE_STATS } from "@/lib/siteStats";
import type { JSX } from "react";

import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useInView } from "framer-motion";
import { CountUp, Float, Tilt, usePrefersReducedMotion } from "./motion";
import type { Product } from "../_data";

const CARD_IMAGES: Record<string, string> = {
  "model-apis": "https://assets.rentprompts.com/model-apis-af241b45fab0.webp",
  infrastructure: "https://assets.rentprompts.com/infrastructure-6448cdf538a7.webp",
  hiringant: "https://assets.rentprompts.com/hiringant-195aa573a5fc.webp",
  "edge-ai-box": "https://assets.rentprompts.com/edge-ai-box-457f38cdc9e2.webp",
  "core-ml": "https://assets.rentprompts.com/core-ml-eeec30e8a085.webp",
  content: "https://assets.rentprompts.com/content-ad97dcd9c133.webp",
  "channel-agents": "https://assets.rentprompts.com/channel-agents-cf52f56d901b.webp",
  automations: "https://assets.rentprompts.com/automations-83e6f930da02.webp",
  "ai-studio": "https://assets.rentprompts.com/ai-studio-3399b6e0d534.webp",
  "agentic-ai": "https://assets.rentprompts.com/agentic-ai-4d196a33d928.webp",
  "prepowl": "https://assets.rentprompts.com/prepowl-image-fe1e3a70aff0.webp",
  "talent": "https://assets.rentprompts.com/talent-186fe0278166.webp",
};

const EASE = [0.22, 1, 0.36, 1] as const;
const loop = (duration: number, delay = 0) => ({
  duration,
  ease: "easeInOut" as const,
  repeat: Infinity,
  delay,
});

/* =============================== STAGE ================================== */
function Stage({
  label,
  tag,
  tall,
  accent,
  children,
}: {
  label: string;
  tag: string;
  tall?: boolean;
  accent: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Freeze the scene's many infinite loops when off-screen or when the user
  // prefers reduced motion. reducedMotion="always" makes framer-motion settle
  // every looping transition on its first frame — zero animation cost, no
  // per-scene rewrites; "user" still honours the OS setting while playing.
  const reduced = usePrefersReducedMotion();
  const inView = useInView(ref, { margin: "120px" });
  const playing = !reduced && inView;

  return (
    <Tilt intensity={5} className="relative w-full">
      <MotionConfig reducedMotion={playing ? "user" : "always"}>
      <div
        ref={ref}
        className={`relative overflow-hidden rounded-2xl border border-white/10 ${
          tall ? "aspect-[4/5]" : "aspect-[4/3]"
        }`}
        style={{ background: "linear-gradient(160deg,#160c2a 0%,#0e0620 58%,#0a0414 100%)" }}
      >
        <div
          className="absolute inset-0 opacity-[0.3]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.045) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.045) 1px,transparent 1px)",
            backgroundSize: "32px 32px",
            maskImage: "radial-gradient(ellipse at 50% 35%,#000 40%,transparent 82%)",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 35%,#000 40%,transparent 82%)",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center p-6 max-[520px]:p-4">{children}</div>
        <div className="absolute bottom-5 left-5 right-5 z-[5] flex justify-between font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#f5f1ea]/50">
          <span className="truncate">{label}</span>
          <span style={{ color: accent }}>{tag}</span>
        </div>
      </div>
      </MotionConfig>
    </Tilt>
  );
}

/* =========================== VIDEO STAGE ================================ */
// Premium looping-video frame. Same tilt + grid + label/tag chrome as Stage,
// but the centre is a real <video> rather than a coded scene. The video only
// loads & plays while in view (and never when the user prefers reduced motion),
// so it stays cheap and respectful of the OS accessibility setting.
function VideoStage({
  src,
  label,
  tag,
  tall,
  accent,
  poster,
}: {
  src: string;
  label: string;
  tag: string;
  tall?: boolean;
  accent: string;
  poster?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduced = usePrefersReducedMotion();
  const inView = useInView(ref, { margin: "160px" });
  const [ready, setReady] = useState(false);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);

  // Set the video source only when it enters the viewport
  useEffect(() => {
    if (inView && !videoSrc) {
      setVideoSrc(src);
    }
  }, [inView, videoSrc, src]);

  // Pause off-screen / when reduced-motion is on; resume when back in view.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !videoSrc) return;
    if (inView && !reduced) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [inView, reduced, videoSrc]);

  return (
    <Tilt intensity={5} className="relative w-full">
      {/* soft purple glow behind the frame — premium depth */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-6 -z-10 rounded-[32px] opacity-60 blur-3xl"
        style={{
          background:
            "radial-gradient(60% 60% at 50% 30%, rgba(124,92,222,0.35), transparent 70%)",
        }}
      />
      <div
        ref={ref}
        className={`group relative overflow-hidden rounded-2xl border border-white/10 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)] ${
          tall ? "aspect-[4/5]" : "aspect-[4/3]"
        }`}
        style={{ background: "linear-gradient(160deg,#160c2a 0%,#0e0620 58%,#0a0414 100%)" }}
      >
        {/* video loads while in view; shimmer shows until first frame paints */}
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
          src={videoSrc || undefined}
          muted
          loop
          playsInline
          preload="metadata"
          autoPlay={!reduced}
          poster={poster}
          onLoadedData={() => setReady(true)}
        />

        {/* loading shimmer until the first frame is ready */}
        {!ready && (
          <motion.div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(110deg,transparent 30%,rgba(245,241,234,0.12) 50%,transparent 70%)",
            }}
            animate={{ x: ["-120%", "120%"] }}
            transition={{ duration: 1.4, ease: "linear", repeat: Infinity }}
          />
        )}

        {/* top sheen — gives the panel a glassy, lit feel */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-1/3 opacity-70"
          style={{ background: "linear-gradient(180deg,rgba(255,255,255,0.10),transparent)" }}
        />
        {/* bottom vignette so the label/tag stay legible over any frame */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5"
          style={{ background: "linear-gradient(0deg,rgba(8,4,18,0.85),transparent)" }}
        />
        {/* animated accent scan-line that sweeps down on hover */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px -translate-y-full opacity-0 transition-all duration-[1200ms] ease-out group-hover:translate-y-[var(--scan,40vh)] group-hover:opacity-100"
          style={{ background: `linear-gradient(90deg,transparent,${accent},transparent)` }}
        />

        {/* live pill */}
        <div className="absolute right-4 top-4 z-[5] flex items-center gap-1.5 rounded-full border border-white/10 bg-black/40 px-2.5 py-1 backdrop-blur">
          <Dot c="#4ade80" />
          <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#f5f1ea]/70">
            live
          </span>
        </div>

        {/* label / tag — matches the coded Stage chrome exactly */}
        <div className="absolute bottom-5 left-5 right-5 z-[5] flex justify-between font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#f5f1ea]/65">
          <span className="truncate">{label}</span>
          <span style={{ color: accent }}>{tag}</span>
        </div>
      </div>
    </Tilt>
  );
}

/* shared atoms ----------------------------------------------------------- */
function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-white/10 bg-[#0c0518]/85 backdrop-blur-sm shadow-[0_20px_50px_-26px_rgba(0,0,0,0.9)] ${className}`}>
      {children}
    </div>
  );
}
function Dot({ c }: { c: string }) {
  return (
    <motion.span
      className="inline-block h-2 w-2 rounded-full"
      style={{ background: c, boxShadow: `0 0 8px ${c}` }}
      animate={{ opacity: [1, 0.3, 1] }}
      transition={loop(1.6)}
    />
  );
}
function Equalizer({ color }: { color: string }) {
  return (
    <div className="flex items-end gap-[3px]">
      {[60, 95, 45, 100, 70, 88, 52].map((h, i) => (
        <motion.span
          key={i}
          className="w-1 rounded-sm"
          style={{ background: color, opacity: 0.8 }}
          animate={{ height: [5, (h / 100) * 24, 5] }}
          transition={loop(1.4, i * 0.11)}
        />
      ))}
    </div>
  );
}

/* Premium large hero stat — the undeniable centerpiece.
   For pure numbers we use CountUp for satisfying weighted settle. */
function BigStat({
  value,
  label,
  color = "#f59e0b",
  size = "large",
  countTo,
}: {
  value: string; // fallback / label display
  label: string;
  color?: string;
  size?: "large" | "xl";
  countTo?: number; // if provided, animate count to this (suffix can be in value)
}) {
  const base = size === "xl" ? "text-[68px] sm:text-[78px]" : "text-[56px] sm:text-[64px]";
  return (
    <div className="text-center">
      <div
        className={`${base} font-display leading-[0.88] tracking-[-2.8px] tabular-nums`}
        style={{ color }}
      >
        {countTo !== undefined ? (
          <CountUp to={countTo} duration={1.8} className="tabular-nums" />
        ) : (
          value
        )}
      </div>
      <div className="mt-1 font-mono text-[10px] uppercase tracking-[3.5px] text-[#f5f1ea]/60">
        {label}
      </div>
    </div>
  );
}

/* =============================== SCENES ================================= */

// 1 — Edge AI Box: huge stat + minimal physical box
function EdgeBoxScene() {
  return (
    <div className="relative w-full max-w-[340px]">
      <BigStat value="<10ms" label="LOCAL LATENCY" size="xl" />

      {/* Minimal physical 1U appliance — material + subtle life */}
      <div className="mx-auto mt-5 w-[78%]">
        <div className="relative rounded-md border border-white/10 bg-[#111] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_30px_-10px_rgba(0,0,0,0.6)]">
          {/* top status bar */}
          <div className="mb-2.5 flex items-center justify-between px-1">
            <div className="flex gap-1.5">
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.span
                  key={i}
                  className="h-[5px] w-[5px] rounded-full"
                  style={{ background: "#f59e0b" }}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={loop(1.2, i * 0.16)}
                />
              ))}
            </div>
            <span className="font-mono text-[8px] tracking-[1px] text-[#a78bfa]/70">GPU · ON</span>
          </div>

          {/* vent / activity grid — subtle, not busy */}
          <div className="grid grid-cols-6 gap-1">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="h-2.5 rounded-sm bg-white/8" />
            ))}
          </div>
        </div>
      </div>

      {/* quiet supporting signal */}
      <div className="mt-4 flex justify-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.02] px-3 py-1 text-[10px] font-mono uppercase tracking-[1.5px] text-[#4ade80]">
          0 BYTES LEAVE
        </div>
      </div>
    </div>
  );
}

// 2 — HiringAnt: huge stat + one elegant physical resume + stamp
function HiringScene() {
  return (
    <div className="relative w-full max-w-[320px]">
      <BigStat value="2,400" label="RESUMES SCREENED" size="xl" countTo={2400} />

      {/* One physical paper resume — real paper feel via CSS */}
      <div className="mx-auto mt-5 w-[82%]">
        <div
          className="relative rounded-[2px] border border-[#d4c9b8] bg-[#f8f1e3] p-3.5 text-[#1f1608] shadow-[0_8px_25px_-8px_rgba(0,0,0,0.55),inset_0_1px_0_#fff]"
          style={{ boxShadow: "0 8px 25px -8px rgba(0,0,0,0.55), inset 0 1px 0 #fff, 0 1px 0 rgba(0,0,0,0.1)" }}
        >
          <div className="flex items-baseline justify-between">
            <div>
              <div className="text-[12px] font-semibold tracking-[-0.2px]">Aarav Mehta</div>
              <div className="text-[9px] text-[#3a2f1f]/60">Product · 7y</div>
            </div>
            <motion.div
              initial={{ scale: 0.6, opacity: 0, rotate: -8 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ delay: 0.6, duration: 0.5, ease: EASE }}
              className="rounded-sm bg-[#4ade80] px-2 py-px text-[8px] font-mono font-semibold tracking-[1px] text-black shadow"
            >
              SHORTLIST
            </motion.div>
          </div>
          <div className="my-2 h-px bg-black/10" />
          <div className="text-[9px] leading-tight text-[#3a2f1f]/70">Scaled two 0→1 products. Cut vendor costs 38% with internal tooling.</div>
        </div>
      </div>

      <div className="mt-3 text-center text-[10px] font-mono uppercase tracking-[2px] text-[#4ade80]">9 → 3 days</div>
    </div>
  );
}

// 3 — PrepOwl: huge % + elegant physical progress ring + amber bars
function PrepOwlScene() {
  const R = 32;
  const C = 2 * Math.PI * R;
  return (
    <div className="relative w-full max-w-[300px] text-center">
      <BigStat value="72%" label="SYLLABUS MASTERED" size="xl" countTo={72} />

      {/* Thick physical ring — material, not UI */}
      <div className="mx-auto mt-4">
        <svg width="92" height="92" viewBox="0 0 92 92" className="-rotate-90">
          <circle cx="46" cy="46" r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="9" />
          <motion.circle
            cx="46" cy="46" r={R} fill="none" stroke="#a78bfa" strokeWidth="9" strokeLinecap="round"
            strokeDasharray={C}
            initial={{ strokeDashoffset: C }}
            animate={{ strokeDashoffset: C * (1 - 0.72) }}
            transition={{ duration: 2.2, ease: EASE, repeat: Infinity, repeatDelay: 2.8 }}
          />
        </svg>
      </div>

      {/* 5 physical amber bars that "fill" sequentially */}
      <div className="mx-auto mt-3 flex w-[72%] justify-between">
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            className="h-2.5 w-4 rounded-[1px] bg-[#f59e0b]"
            initial={{ scaleY: 0.25, opacity: 0.4 }}
            animate={{ scaleY: i < 4 ? 1 : [0.25, 1, 0.25], opacity: i < 4 ? 1 : [0.4, 1, 0.4] }}
            transition={{ delay: 0.4 + i * 0.18, duration: 0.6, ease: EASE, repeat: Infinity, repeatDelay: 3.2 }}
            style={{ transformOrigin: "bottom" }}
          />
        ))}
      </div>
    </div>
  );
}

// 4 — AI Studio: huge number + one elegant key
function AIStudioScene() {
  return (
    <div className="relative w-full max-w-[300px] text-center">
      <BigStat value="100" label="MODELS · ONE KEY" size="xl" countTo={100} />

      {/* Beautiful centered physical key (CSS + SVG for premium feel) */}
      <div className="mx-auto mt-5 flex justify-center">
        <svg width="64" height="46" viewBox="0 0 64 46" fill="none" className="text-[#a78bfa]">
          <rect x="4" y="14" width="32" height="18" rx="3" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="48" cy="23" r="9" stroke="currentColor" strokeWidth="2.5" />
          <path d="M48 23l6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          <motion.circle
            cx="48" cy="23" r="3.5"
            fill="#f59e0b"
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={loop(2.4)}
          />
        </svg>
      </div>

      <div className="mt-3 font-mono text-[10px] tracking-[1.5px] text-[#4ade80]">▼ 84% SPEND</div>
    </div>
  );
}

// 5 — Channel Agents: huge stat + one clean reply moment
function ChannelScene() {
  return (
    <div className="relative w-full max-w-[300px] text-center">
      <BigStat value="30s" label="REPLY WINDOW" size="xl" />

      {/* One elegant, minimal "message delivered" on a nice surface */}
      <div className="mx-auto mt-4 w-[82%] rounded-lg border border-white/10 bg-white/[0.015] p-3.5 text-left">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#9892b0]">WhatsApp</span>
        </div>
        <div className="mt-1.5 text-[12px] leading-snug text-[#f5f1ea]">
          Order confirmed. Your slot is Thu 2pm.
        </div>
        <div className="mt-2 text-right">
          <span className="inline-block rounded-full bg-[#4ade80]/90 px-2 py-px text-[9px] font-mono text-black">✓ sent in 11s</span>
        </div>
      </div>

      <div className="mt-3 text-[10px] font-mono uppercase tracking-[1.5px] text-[#a78bfa]">one brain · 3 channels</div>
    </div>
  );
}

// 6 — Model APIs: huge $0 + one precious physical key
function ModelAPIScene() {
  return (
    <div className="relative w-full max-w-[300px] text-center">
      <BigStat value="$0" label="PER MONTH" size="xl" />

      {/* Large, precious feeling key as the anchor object */}
      <div className="mx-auto mt-4">
        <svg width="78" height="56" viewBox="0 0 78 56" fill="none">
          <rect x="6" y="18" width="38" height="20" rx="4" stroke="#a78bfa" strokeWidth="2.8" />
          <circle cx="58" cy="28" r="12" stroke="#a78bfa" strokeWidth="2.8" />
          <path d="M58 28l8 8" stroke="#a78bfa" strokeWidth="2.8" strokeLinecap="round" />
          <motion.circle cx="58" cy="28" r="4" fill="#f59e0b" animate={{ opacity: [0.5, 1, 0.5] }} transition={loop(2.8)} />
        </svg>
      </div>

      <div className="mt-2 text-[10px] font-mono uppercase tracking-[2px] text-[#f5f1ea]/70">∞ CALLS · NEVER EXPIRE</div>
    </div>
  );
}

// 7 — Infrastructure: "GPU" + cluster of real-feeling nodes
function InfraScene() {
  return (
    <div className="relative w-full max-w-[320px] text-center">
      <BigStat value="GPU" label="SERVING & AUTOSCALE" size="large" />

      {/* 4 physical dark nodes */}
      <div className="mx-auto mt-4 grid w-[86%] grid-cols-4 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded border border-white/10 bg-[#0f0a1f] p-2">
            <div className="h-2.5 w-full rounded bg-gradient-to-r from-[#a78bfa]/70 to-[#f59e0b]/70" />
            <div className="mt-1.5 flex justify-between text-[7px] font-mono text-[#9892b0]">
              <span>N{i + 1}</span>
              <motion.span animate={{ opacity: [0.6, 1, 0.6] }} transition={loop(1.8, i * 0.2)} className="text-[#4ade80]">●</motion.span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 text-[10px] font-mono uppercase tracking-[1.5px] text-[#4ade80]">+2 NODES ▲  ·  INSIDE VPC</div>
    </div>
  );
}

// 8 — Agentic AI: supervisor + 3 subs + human escalate
function AgenticScene() {
  return (
    <div className="relative w-full max-w-[320px] text-center">
      <div className="font-mono text-[10px] uppercase tracking-[2px] text-[#a78bfa]">AGENTS, SUPERVISED</div>

      {/* Central supervisor + 3 elegant legs to subs */}
      <div className="relative mx-auto mt-4 h-[92px] w-[220px]">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 rounded-full border border-[#a78bfa]/40 bg-[#160c2a] px-4 py-1 text-sm text-[#f5f1ea]">Supervisor</div>

        {["Research", "Outreach", "Docs"].map((t, i) => (
          <div
            key={i}
            className="absolute top-[58px] flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${22 + i * 28}%` }}
          >
            <div className="h-5 w-px bg-white/20" />
            <div className="mt-1 rounded border border-white/10 bg-white/[0.03] px-2.5 py-px text-[10px] text-[#e8e4f0]">{t}</div>
          </div>
        ))}

        {/* single amber pulse traveling */}
        <motion.div
          className="absolute left-[22%] top-[38px] h-1.5 w-1.5 rounded-full bg-[#f59e0b]"
          animate={{ left: ["22%", "78%", "22%"] }}
          transition={{ duration: 3.2, ease: "easeInOut", repeat: Infinity, repeatDelay: 1.4 }}
          style={{ boxShadow: "0 0 6px #f59e0b" }}
        />
      </div>

      <div className="mt-1 text-[10px] font-mono uppercase tracking-[1.5px] text-[#4ade80]">↑ ESCALATE TO HUMAN</div>
    </div>
  );
}

// 9 — Core ML: huge accuracy + elegant curve with traveling dot
function CoreMLScene() {
  return (
    <div className="relative w-full max-w-[320px] text-center">
      <BigStat value="98.6%" label="ACCURACY" size="xl" />

      <div className="mx-auto mt-3 w-[86%]">
        <svg viewBox="0 0 240 62" className="w-full">
          <line x1="4" y1="54" x2="236" y2="54" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
          <motion.path
            d="M6 48 Q40 42 72 30 Q110 18 150 14 Q190 11 234 8"
            fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round"
            initial={{ pathLength: 0.2 }}
            animate={{ pathLength: [0.2, 1, 0.2] }}
            transition={{ duration: 3.6, ease: EASE, repeat: Infinity, repeatDelay: 1.2 }}
          />
          <motion.circle
            r="3.2" fill="#f5f1ea" stroke="#f59e0b" strokeWidth="1"
            animate={{ cx: [6, 72, 150, 234], cy: [48, 30, 14, 8] }}
            transition={{ duration: 3.6, ease: EASE, repeat: Infinity, repeatDelay: 1.2 }}
          />
        </svg>
      </div>

      <div className="mt-1 text-[10px] font-mono uppercase tracking-[1.5px] text-[#a78bfa]">OWNED WEIGHTS</div>
    </div>
  );
}

// 10 — Content: huge 1,000 + two physical printed assets
function ContentScene() {
  return (
    <div className="relative w-full max-w-[300px] text-center">
      <BigStat value="1,000" label="ASSETS · BY TUESDAY" size="xl" />

      {/* Two elegant printed creative "sheets" */}
      <div className="mx-auto mt-4 flex w-[86%] gap-3">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="relative flex-1 aspect-[4/3] overflow-hidden rounded-sm border border-white/10 bg-gradient-to-br from-[#1a1433] to-[#0c081f]"
          >
            <motion.div
              className="absolute inset-0"
              style={{ background: "linear-gradient(120deg,transparent 30%,rgba(245,241,234,0.25) 50%,transparent 70%)" }}
              animate={{ x: ["-140%", "160%"] }}
              transition={{ duration: 2.8, ease: "linear", repeat: Infinity, delay: i * 0.9 }}
            />
            <div className="absolute bottom-1.5 left-2 text-[8px] font-mono tracking-widest text-[#f5f1ea]/50">
              {i === 0 ? "REEL" : "AD"}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 11 — Automations: LIVE + elegant physical track with traveling token
function AutomationsScene() {
  const steps = ["TRIG", "ENRICH", "DECIDE", "SYNC"];
  return (
    <div className="relative w-full max-w-[320px] text-center">
      <BigStat value="LIVE" label="RUNS OVERNIGHT" size="large" />

      {/* Real track + token */}
      <div className="relative mx-auto mt-4 h-6 w-[82%]">
        <div className="absolute left-0 right-0 top-1/2 h-px -translate-y-1/2 bg-white/15" />
        <motion.div
          className="absolute top-1/2 -mt-1 h-2 w-2 -translate-y-1/2 rounded-full bg-[#f59e0b]"
          style={{ boxShadow: "0 0 8px #f59e0b" }}
          animate={{ left: ["4%", "92%"] }}
          transition={{ duration: 2.8, ease: "easeInOut", repeat: Infinity, repeatDelay: 1.6 }}
        />
        {steps.map((s, i) => (
          <div key={i} className="absolute top-1/2 -translate-y-1/2 text-[8px] font-mono text-[#a78bfa]" style={{ left: `${12 + i * 22}%` }}>
            {s}
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-center gap-2 text-[9px] font-mono text-[#cdc8e0]">
        <span className="rounded border border-white/10 px-1.5 py-px">STRIPE</span>
        <span className="rounded border border-white/10 px-1.5 py-px">SLACK</span>
      </div>
    </div>
  );
}

// 12 — Talent: huge 31K+ + arranging monogram tokens (physical)
function TalentScene() {
  const monograms = ["AK", "RS", "MN", "JP", "TV"];
  return (
    <div className="relative w-full max-w-[300px] text-center">
      <BigStat value={SITE_STATS.members} label="VETTED BUILDERS" size="xl" />

      {/* Physical monogram tokens arranging into community */}
      <div className="mx-auto mt-4 flex w-fit -space-x-2">
        {monograms.map((m, i) => (
          <motion.div
            key={i}
            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0c0518] bg-gradient-to-br from-[#a78bfa] to-[#7c5cde] text-[11px] font-semibold text-[#0a0414] shadow"
            animate={{ y: [0, -3, 0], scale: [1, 0.98, 1] }}
            transition={{ duration: 2.6, ease: "easeInOut", repeat: Infinity, delay: i * 0.12 }}
          >
            {m}
          </motion.div>
        ))}
      </div>

      <div className="mt-3 text-[10px] font-mono uppercase tracking-[1.5px] text-[#4ade80]">PAY ON DELIVERY</div>
    </div>
  );
}

/* ============================= REGISTRY ================================= */
const SCENES: Record<string, () => JSX.Element> = {
  "edge-ai-box": EdgeBoxScene,
  hiringant: HiringScene,
  prepowl: PrepOwlScene,
  "ai-studio": AIStudioScene,
  "channel-agents": ChannelScene,
  "model-apis": ModelAPIScene,
  infrastructure: InfraScene,
  "agentic-ai": AgenticScene,
  "core-ml": CoreMLScene,
  content: ContentScene,
  automations: AutomationsScene,
  talent: TalentScene,
};

export default function HeroVisual({
  item,
  kind,
}: {
  item: Product;
  kind: "products" | "services";
}) {
  const Scene = SCENES[item.slug] ?? AIStudioScene;
  const accent = item.pill ? "#f59e0b" : "#a78bfa";
  const label = item.hero.reel?.label ?? `${kind === "products" ? "Product" : "Service"} / ${`${item.name}${item.nameEm}`.trim()}`;
  const tag = item.hero.reel?.duration ?? "LIVE / DEMO";

  // When a hero video is provided, show the premium looping-video frame instead
  // of the coded scene. Everything else (label, tag, tilt, frame) is identical.
  if (item.hero.heroVideo) {
    const poster = CARD_IMAGES[item.slug];
    return (
      <VideoStage
        src={item.hero.heroVideo.src}
        label={label}
        tag={tag}
        tall={item.hero.tall}
        accent={accent}
        poster={poster}
      />
    );
  }

  return (
    <Stage label={label} tag={tag} tall={item.hero.tall} accent={accent}>
      <Scene />
    </Stage>
  );
}
