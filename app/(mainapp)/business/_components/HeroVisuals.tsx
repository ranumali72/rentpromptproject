"use client";

import { useRef } from "react";
import { motion, MotionConfig, useInView } from "framer-motion";
import { Float, Tilt, usePrefersReducedMotion } from "./motion";
import type { Product } from "../_data";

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
        <div className="absolute inset-0 flex items-center justify-center p-7 max-[520px]:p-5">{children}</div>
        <div className="absolute bottom-5 left-5 right-5 z-[5] flex justify-between font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#f5f1ea]/50">
          <span className="truncate">{label}</span>
          <span style={{ color: accent }}>{tag}</span>
        </div>
      </div>
      </MotionConfig>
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

/* =============================== SCENES ================================= */

// 1 — Edge AI Box: physical appliance, blinking LEDs, latency + air-gap
function EdgeBoxScene() {
  return (
    <div className="relative w-full max-w-[330px]">
      <Card className="overflow-hidden p-5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#9892b0]">Edge node · rack 1U</span>
          <Dot c="#4ade80" />
        </div>
        {/* device face */}
        <div className="relative mt-4 rounded-lg border border-white/10 bg-gradient-to-b from-[#1a1140] to-[#0a0414] p-4">
          <div className="flex items-center justify-between">
            <div className="flex gap-1.5">
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.span
                  key={i}
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: "#f59e0b" }}
                  animate={{ opacity: [0.25, 1, 0.25] }}
                  transition={loop(1.1, i * 0.18)}
                />
              ))}
            </div>
            <span className="font-mono text-[9px] text-[#a78bfa]">GPU · ON</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {Array.from({ length: 9 }).map((_, i) => (
              <motion.span
                key={i}
                className="h-3 rounded-sm bg-[#a78bfa]/25"
                animate={{ opacity: [0.2, 0.7, 0.2] }}
                transition={loop(2, i * 0.12)}
              />
            ))}
          </div>
        </div>
        <div className="mt-3 flex items-end justify-between">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-wider text-[#9892b0]">latency</div>
            <div className="font-display text-2xl text-[#f59e0b]">
              &lt;10<span className="text-[11px] text-[#cdc8e0]">ms</span>
            </div>
          </div>
          <Equalizer color="#f59e0b" />
        </div>
      </Card>

      <Float className="absolute -right-4 -top-4" duration={6}>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#160c2a]/90 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#4ade80] shadow-lg backdrop-blur">
          🛡 0 bytes leave
        </span>
      </Float>
      <Float className="absolute -bottom-3 left-2" duration={7} delay={0.8}>
        <span className="rounded-full border border-white/10 bg-[#160c2a]/90 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#a78bfa] shadow-lg backdrop-blur">
          air-gap ready
        </span>
      </Float>
    </div>
  );
}

// 2 — HiringAnt: candidate ranking + shortlist + booked slot
function HiringScene() {
  const rows = [
    { n: "A. Mehta", s: 96, on: true },
    { n: "R. Iyer", s: 91, on: true },
    { n: "S. Khan", s: 88, on: false },
    { n: "J. Park", s: 84, on: false },
  ];
  return (
    <div className="relative w-full max-w-[330px]">
      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#9892b0]">2,400 screened</span>
          <span className="rounded-full bg-[#a78bfa]/15 px-2 py-0.5 font-mono text-[9px] text-[#a78bfa]">ranking…</span>
        </div>
        <div className="space-y-2">
          {rows.map((r, i) => (
            <motion.div
              key={r.n}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.5, duration: 0.5, ease: EASE, repeat: Infinity, repeatDelay: 3 }}
              className="flex items-center gap-2.5 rounded-lg border border-white/5 bg-white/[0.03] px-2.5 py-2"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#a78bfa] to-[#7c5cde] text-[10px] font-semibold text-[#0a0414]">
                {r.n[0]}
              </span>
              <span className="flex-1 text-[12px] text-[#e8e4f0]">{r.n}</span>
              <div className="h-1 w-12 overflow-hidden rounded-full bg-white/10">
                <motion.span
                  className="block h-full rounded-full bg-[#a78bfa]"
                  initial={{ width: 0 }}
                  animate={{ width: `${r.s}%` }}
                  transition={{ delay: 0.3 + i * 0.5, duration: 0.8, ease: EASE, repeat: Infinity, repeatDelay: 3 }}
                />
              </div>
              {r.on && (
                <span className="rounded-full bg-[#4ade80]/15 px-1.5 py-0.5 font-mono text-[8px] uppercase text-[#4ade80]">
                  shortlist
                </span>
              )}
            </motion.div>
          ))}
        </div>
      </Card>

      <Float className="absolute -bottom-5 -right-3" duration={6.5}>
        <Card className="px-3.5 py-2.5">
          <div className="font-mono text-[9px] uppercase tracking-wider text-[#9892b0]">interview booked</div>
          <div className="mt-0.5 text-[12px] font-semibold text-[#f5f1ea]">Thu · 2:00 PM ✓</div>
        </Card>
      </Float>
    </div>
  );
}

// 3 — PrepOwl: progress ring + study plan + streak
function PrepOwlScene() {
  const R = 26;
  const C = 2 * Math.PI * R;
  return (
    <div className="relative w-full max-w-[330px]">
      <Card className="p-5">
        <div className="flex items-center gap-4">
          <svg width="72" height="72" viewBox="0 0 72 72" className="-rotate-90">
            <circle cx="36" cy="36" r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="6" />
            <motion.circle
              cx="36" cy="36" r={R} fill="none" stroke="#a78bfa" strokeWidth="6" strokeLinecap="round"
              strokeDasharray={C}
              initial={{ strokeDashoffset: C }}
              animate={{ strokeDashoffset: C * (1 - 0.72) }}
              transition={{ duration: 1.6, ease: EASE, repeat: Infinity, repeatType: "reverse", repeatDelay: 1.5 }}
            />
          </svg>
          <div>
            <div className="font-display text-3xl text-[#f5f1ea]">72%</div>
            <div className="text-[11px] text-[#9892b0]">syllabus mastered</div>
          </div>
        </div>
        <div className="mt-4 space-y-1.5">
          {["Adaptive mock · Calculus", "Weak area · Probability", "Next: Mock test 12"].map((t, i) => (
            <div key={t} className="flex items-center gap-2 text-[11.5px] text-[#cdc8e0]">
              <motion.span
                className="flex h-4 w-4 items-center justify-center rounded-full"
                style={{ background: i < 2 ? "#a78bfa" : "rgba(255,255,255,0.1)" }}
                animate={i < 2 ? {} : { scale: [1, 1.2, 1] }}
                transition={loop(1.6)}
              >
                {i < 2 && (
                  <svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="#0a0414" strokeWidth="3.5">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                )}
              </motion.span>
              {t}
            </div>
          ))}
        </div>
      </Card>
      <Float className="absolute -right-3 -top-4" duration={6}>
        <Card className="flex items-center gap-2 px-3 py-2">
          <span className="font-mono text-[9px] uppercase tracking-wider text-[#9892b0]">streak</span>
          <div className="flex gap-1">
            {[1, 1, 1, 1, 1, 0, 0].map((d, i) => (
              <span key={i} className="h-3 w-1.5 rounded-sm" style={{ background: d ? "#f59e0b" : "rgba(255,255,255,0.12)" }} />
            ))}
          </div>
        </Card>
      </Float>
    </div>
  );
}

// 4 — AI Studio: model grid + spend going down + one key
function AIStudioScene() {
  const models = ["GPT-4o", "Claude", "Llama 3", "Mistral", "Qwen", "Gemini"];
  return (
    <div className="relative w-full max-w-[340px]">
      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#9892b0]">63 models · 1 key</span>
          <Dot c="#4ade80" />
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {models.map((m, i) => (
            <motion.div
              key={m}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-2 text-center text-[10.5px] text-[#e8e4f0]"
              animate={{ borderColor: ["rgba(255,255,255,0.1)", "rgba(167,139,250,0.5)", "rgba(255,255,255,0.1)"] }}
              transition={loop(2.4, i * 0.3)}
            >
              {m}
            </motion.div>
          ))}
        </div>
        <div className="mt-3 rounded-lg bg-white/[0.03] p-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] uppercase tracking-wider text-[#9892b0]">monthly spend</span>
            <span className="font-mono text-[10px] text-[#4ade80]">▼ 84%</span>
          </div>
          <svg viewBox="0 0 200 40" className="mt-1 h-9 w-full">
            <motion.path
              d="M0 8 C40 6 60 22 100 26 C140 30 160 34 200 36"
              fill="none" stroke="#a78bfa" strokeWidth="2"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
              transition={{ duration: 2, ease: EASE, repeat: Infinity, repeatType: "reverse", repeatDelay: 1 }}
            />
          </svg>
        </div>
      </Card>
    </div>
  );
}

// 5 — Channel Agents: 3 messaging channels, streaming bubbles
function ChannelScene() {
  const chans = [
    { name: "WhatsApp", c: "#25D366", msg: "Order confirmed ✓" },
    { name: "Instagram", c: "#E1306C", msg: "DM'd the price list" },
    { name: "Telegram", c: "#229ED9", msg: "Booked a call" },
  ];
  return (
    <div className="relative w-full max-w-[340px]">
      <div className="grid grid-cols-3 gap-2">
        {chans.map((ch, i) => (
          <Float key={ch.name} duration={5.5 + i} delay={i * 0.5}>
            <Card className="p-2.5">
              <div className="mb-2 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: ch.c }} />
                <span className="truncate font-mono text-[8.5px] uppercase tracking-wider text-[#9892b0]">{ch.name}</span>
              </div>
              <motion.div
                className="rounded-lg rounded-tl-sm px-2 py-1.5 text-[9.5px] leading-snug text-white"
                style={{ background: ch.c }}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.4, duration: 0.5, repeat: Infinity, repeatDelay: 3.5 }}
              >
                {ch.msg}
              </motion.div>
              <div className="mt-1.5 flex gap-0.5">
                {[0, 1, 2].map((d) => (
                  <motion.span
                    key={d}
                    className="h-1 w-1 rounded-full bg-[#9892b0]"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={loop(1, d * 0.18 + i * 0.2)}
                  />
                ))}
              </div>
            </Card>
          </Float>
        ))}
      </div>
      <Float className="absolute -bottom-6 left-1/2 -translate-x-1/2" duration={6}>
        <Card className="whitespace-nowrap px-3.5 py-2">
          <span className="font-mono text-[10px] text-[#a78bfa]">⚡ replied in 12s · one brain</span>
        </Card>
      </Float>
    </div>
  );
}

// 6 — Model APIs: 2x2 modality tiles
function ModelAPIScene() {
  const tiles = [
    { t: "Text", c: "#a78bfa", d: "M4 7V4h16v3M9 20h6M12 4v16" },
    { t: "Image", c: "#f59e0b", d: "M3 3h18v18H3zM9 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM21 15l-5-5L5 21" },
    { t: "Audio", c: "#4ade80", d: "M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v4" },
    { t: "Video", c: "#22d3ee", d: "M2 5h14v14H2zM22 8l-6 4 6 4V8z" },
  ];
  return (
    <div className="relative w-full max-w-[320px]">
      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#9892b0]">one key</span>
          <span className="rounded-full bg-[#4ade80]/15 px-2 py-0.5 font-mono text-[9px] text-[#4ade80]">$0 / mo</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {tiles.map((t, i) => (
            <motion.div
              key={t.t}
              className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] p-2.5"
              animate={{ y: [0, -3, 0] }}
              transition={loop(3, i * 0.3)}
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: `${t.c}22`, color: t.c }}>
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d={t.d} />
                </svg>
              </span>
              <span className="text-[12px] text-[#e8e4f0]">{t.t}</span>
            </motion.div>
          ))}
        </div>
      </Card>
      <Float className="absolute -right-4 -top-4" duration={6}>
        <Card className="px-3 py-2">
          <span className="font-mono text-[10px] text-[#a78bfa]">∞ calls · never expire</span>
        </Card>
      </Float>
    </div>
  );
}

// 7 — Infrastructure: GPU cluster grid + utilisation + autoscale
function InfraScene() {
  return (
    <div className="relative w-full max-w-[330px]">
      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#9892b0]">GPU cluster · ap-south-1</span>
          <Dot c="#4ade80" />
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
              key={i}
              className="flex h-9 flex-col justify-end overflow-hidden rounded-md border border-white/10 bg-white/[0.03] p-1"
              animate={{ borderColor: ["rgba(255,255,255,0.1)", "rgba(167,139,250,0.4)", "rgba(255,255,255,0.1)"] }}
              transition={loop(3, i * 0.18)}
            >
              <motion.span
                className="w-full rounded-sm bg-gradient-to-t from-[#a78bfa] to-[#f59e0b]"
                animate={{ height: [`${20 + (i % 4) * 12}%`, `${55 + (i % 5) * 8}%`, `${20 + (i % 4) * 12}%`] }}
                transition={loop(2.6, i * 0.15)}
              />
            </motion.div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between text-[11px] text-[#cdc8e0]">
          <span className="font-mono text-[10px] text-[#9892b0]">autoscaling</span>
          <span className="text-[#4ade80]">+2 nodes ▲</span>
        </div>
      </Card>
      <Float className="absolute -bottom-4 -left-3" duration={6.5}>
        <Card className="px-3 py-2">
          <span className="font-mono text-[10px] text-[#a78bfa]">◆ inside your VPC</span>
        </Card>
      </Float>
    </div>
  );
}

// 8 — Agentic AI: orchestrator → sub-agents, escalate to human
function AgenticScene() {
  const subs = [
    { x: "8%", y: "78%", t: "Research" },
    { x: "50%", y: "86%", t: "Outreach" },
    { x: "82%", y: "70%", t: "Docs" },
  ];
  return (
    <div className="relative h-full w-full max-w-[330px]">
      <svg viewBox="0 0 300 220" className="absolute inset-0 h-full w-full">
        {subs.map((s, i) => {
          const x = (parseFloat(s.x) / 100) * 300;
          const y = (parseFloat(s.y) / 100) * 220;
          return (
            <g key={i}>
              <line x1="150" y1="55" x2={x} y2={y} stroke="rgba(167,139,250,0.3)" strokeWidth="1.4" />
              <motion.circle
                r="3" fill="#f59e0b"
                animate={{ cx: [150, x], cy: [55, y], opacity: [0, 1, 0] }}
                transition={loop(2.2, i * 0.5)}
              />
            </g>
          );
        })}
      </svg>
      <div className="absolute left-1/2 top-[10%] -translate-x-1/2">
        <Card className="px-3 py-2 text-center">
          <div className="font-mono text-[8.5px] uppercase tracking-wider text-[#a78bfa]">orchestrator</div>
          <div className="text-[11px] font-semibold text-[#f5f1ea]">Supervisor agent</div>
        </Card>
      </div>
      {subs.map((s) => (
        <div key={s.t} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: s.x, top: s.y }}>
          <Card className="px-2.5 py-1.5">
            <span className="text-[10px] text-[#e8e4f0]">{s.t}</span>
          </Card>
        </div>
      ))}
      <Float className="absolute right-0 top-[40%]" duration={6}>
        <Card className="px-2.5 py-1.5">
          <span className="font-mono text-[9px] text-[#4ade80]">↑ escalate to human</span>
        </Card>
      </Float>
    </div>
  );
}

// 9 — Core ML: training loss curve + epoch + accuracy
function CoreMLScene() {
  return (
    <div className="relative w-full max-w-[330px]">
      <Card className="p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#9892b0]">training run</span>
          <motion.span
            className="font-mono text-[10px] text-[#a78bfa]"
            animate={{ opacity: [1, 0.4, 1] }} transition={loop(1.4)}
          >
            epoch 24/30
          </motion.span>
        </div>
        <svg viewBox="0 0 220 90" className="w-full">
          <line x1="0" y1="88" x2="220" y2="88" stroke="rgba(255,255,255,0.1)" />
          <motion.path
            d="M2 10 C30 30 50 55 80 64 C120 76 160 82 218 85"
            fill="none" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round"
            initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
            transition={{ duration: 2.4, ease: EASE, repeat: Infinity, repeatType: "reverse", repeatDelay: 0.8 }}
          />
          <motion.circle r="3.5" fill="#f5f1ea"
            animate={{ cx: [2, 80, 218], cy: [10, 64, 85] }}
            transition={{ duration: 2.4, ease: EASE, repeat: Infinity, repeatType: "reverse", repeatDelay: 0.8 }}
          />
        </svg>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-mono text-[10px] text-[#9892b0]">val loss ↓ 0.042</span>
          <span className="font-display text-lg text-[#a78bfa]">98.6%<span className="ml-1 text-[10px] text-[#cdc8e0]">acc</span></span>
        </div>
      </Card>
      <Float className="absolute -right-3 -top-4" duration={6}>
        <Card className="px-3 py-2"><span className="font-mono text-[10px] text-[#a78bfa]">owned weights</span></Card>
      </Float>
    </div>
  );
}

// 10 — Content: asset grid generating in
function ContentScene() {
  const items = [0, 1, 2, 3, 4, 5];
  return (
    <div className="relative w-full max-w-[330px]">
      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#9892b0]">render queue</span>
          <span className="rounded-full bg-[#a78bfa]/15 px-2 py-0.5 font-mono text-[9px] text-[#a78bfa]">generating…</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {items.map((i) => (
            <motion.div
              key={i}
              className="relative aspect-[3/4] overflow-hidden rounded-lg border border-white/10"
              style={{ background: "linear-gradient(140deg,#241552,#0e0620)" }}
              animate={{ opacity: [0.35, 1, 0.35] }}
              transition={loop(2.6, i * 0.35)}
            >
              <motion.span
                className="absolute inset-0"
                style={{ background: "linear-gradient(110deg,transparent 30%,rgba(245,241,234,0.18) 50%,transparent 70%)" }}
                animate={{ x: ["-120%", "120%"] }}
                transition={{ duration: 1.6, ease: "linear", repeat: Infinity, delay: i * 0.3 }}
              />
              <span className="absolute bottom-1 left-1.5 font-mono text-[8px] text-[#cdc8e0]/70">
                {["reel", "ad", "post", "video", "story", "banner"][i]}
              </span>
            </motion.div>
          ))}
        </div>
      </Card>
      <Float className="absolute -bottom-5 -right-3" duration={6.5}>
        <Card className="px-3.5 py-2">
          <div className="font-display text-lg text-[#f59e0b]">1,000<span className="ml-1 text-[10px] text-[#cdc8e0]">by Tuesday</span></div>
        </Card>
      </Float>
    </div>
  );
}

// 11 — Automations: pipeline with travelling token + integrations
function AutomationsScene() {
  const steps = ["Trigger", "Enrich", "Decide", "Sync"];
  return (
    <div className="relative w-full max-w-[340px]">
      <Card className="p-4">
        <span className="font-mono text-[10px] uppercase tracking-widest text-[#9892b0]">workflow · live</span>
        <div className="relative mt-4 flex items-center justify-between">
          <div className="absolute left-3 right-3 top-1/2 h-px -translate-y-1/2 bg-white/10" />
          <motion.span
            className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-[#f59e0b]"
            style={{ boxShadow: "0 0 10px #f59e0b" }}
            animate={{ left: ["6%", "92%"] }}
            transition={loop(3)}
          />
          {steps.map((s, i) => (
            <div key={s} className="relative z-[2] flex flex-col items-center gap-1.5">
              <motion.span
                className="flex h-8 w-8 items-center justify-center rounded-full border bg-[#0c0518] text-[#a78bfa]"
                animate={{ borderColor: ["rgba(255,255,255,0.15)", "rgba(167,139,250,0.7)", "rgba(255,255,255,0.15)"] }}
                transition={loop(3, i * 0.75)}
              >
                <span className="text-[10px]">{i + 1}</span>
              </motion.span>
              <span className="font-mono text-[8.5px] text-[#9892b0]">{s}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {["HubSpot", "Stripe", "Slack", "Salesforce"].map((t) => (
            <span key={t} className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[9px] text-[#cdc8e0]">
              {t}
            </span>
          ))}
        </div>
      </Card>
      <Float className="absolute -right-3 -top-4" duration={6}>
        <Card className="px-3 py-2"><span className="font-mono text-[10px] text-[#4ade80]">runs overnight</span></Card>
      </Float>
    </div>
  );
}

// 12 — Talent: builder network connecting to a brief
function TalentScene() {
  const people = ["AK", "RS", "MN", "JP", "TV"];
  return (
    <div className="relative w-full max-w-[330px]">
      <Card className="p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-widest text-[#9892b0]">31K+ builders</span>
          <Dot c="#4ade80" />
        </div>
        <div className="mb-3 flex -space-x-2">
          {people.map((p, i) => (
            <motion.span
              key={p}
              className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0c0518] bg-gradient-to-br from-[#a78bfa] to-[#7c5cde] text-[11px] font-semibold text-[#0a0414]"
              animate={{ y: [0, -4, 0] }}
              transition={loop(2.6, i * 0.2)}
            >
              {p}
            </motion.span>
          ))}
          <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0c0518] bg-white/10 text-[10px] text-[#cdc8e0]">+9k</span>
        </div>
        <div className="space-y-1.5">
          {[
            { t: "Proposal · ML engineer", on: true },
            { t: "Proposal · Automation dev", on: true },
          ].map((r, i) => (
            <motion.div
              key={r.t}
              className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.03] px-2.5 py-1.5"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.4, duration: 0.5, repeat: Infinity, repeatDelay: 3 }}
            >
              <span className="text-[11px] text-[#e8e4f0]">{r.t}</span>
              <span className="font-mono text-[8px] uppercase text-[#4ade80]">new</span>
            </motion.div>
          ))}
        </div>
      </Card>
      <Float className="absolute -bottom-4 -right-3" duration={6.5}>
        <Card className="px-3 py-2"><span className="font-mono text-[10px] text-[#a78bfa]">pay on delivery</span></Card>
      </Float>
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
  return (
    <Stage label={label} tag={tag} tall={item.hero.tall} accent={accent}>
      <Scene />
    </Stage>
  );
}
