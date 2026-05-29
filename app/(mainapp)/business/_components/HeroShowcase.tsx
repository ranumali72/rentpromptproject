"use client";

import { motion } from "framer-motion";
import { Icons } from "@/components/Icons";
import { Aurora, Float, Tilt } from "./motion";

const EASE = [0.22, 1, 0.36, 1] as const;
const CX = 200;
const CY = 200;
const R = 132;

const NODES = [
  { label: "GPT", angle: -90 },
  { label: "Claude", angle: -30 },
  { label: "Llama", angle: 30 },
  { label: "Flux", angle: 90 },
  { label: "Whisper", angle: 150 },
  { label: "Veo", angle: 210 },
];

function pos(angle: number, radius = R) {
  const rad = (angle * Math.PI) / 180;
  return { x: CX + radius * Math.cos(rad), y: CY + radius * Math.sin(rad) };
}

export default function HeroShowcase() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[520px]">
      <Aurora className="opacity-80" />

      {/* node graph */}
      <Tilt intensity={6} className="relative h-full w-full">
        <svg viewBox="0 0 400 400" className="h-full w-full">
          <defs>
            <radialGradient id="hs-core" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#c4b5fd" />
              <stop offset="60%" stopColor="#7c5cde" />
              <stop offset="100%" stopColor="#4c1d95" />
            </radialGradient>
            <linearGradient id="hs-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(167,139,250,0.05)" />
              <stop offset="100%" stopColor="rgba(167,139,250,0.5)" />
            </linearGradient>
          </defs>

          {/* dotted orbit ring */}
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            stroke="rgba(245,241,234,0.10)"
            strokeWidth={1}
            strokeDasharray="2 7"
          />

          {/* connection lines + travelling pulses */}
          {NODES.map((n, i) => {
            const p = pos(n.angle);
            return (
              <g key={n.label}>
                <line
                  x1={CX}
                  y1={CY}
                  x2={p.x}
                  y2={p.y}
                  stroke="url(#hs-line)"
                  strokeWidth={1.4}
                />
                <motion.circle
                  r={2.6}
                  fill="#f59e0b"
                  initial={{ cx: CX, cy: CY, opacity: 0 }}
                  animate={{
                    cx: [CX, p.x],
                    cy: [CY, p.y],
                    opacity: [0, 1, 1, 0],
                  }}
                  transition={{
                    duration: 2.4,
                    ease: "easeInOut",
                    repeat: Infinity,
                    delay: i * 0.4,
                  }}
                />
              </g>
            );
          })}

          {/* satellite nodes */}
          {NODES.map((n, i) => {
            const p = pos(n.angle);
            return (
              <g key={`node-${n.label}`}>
                <motion.circle
                  cx={p.x}
                  cy={p.y}
                  r={4}
                  fill="#a78bfa"
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.3 }}
                />
                <circle cx={p.x} cy={p.y} r={11} fill="rgba(167,139,250,0.10)" />
              </g>
            );
          })}

          {/* pulsing core rings */}
          {[0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx={CX}
              cy={CY}
              r={34}
              fill="none"
              stroke="rgba(167,139,250,0.35)"
              strokeWidth={1.2}
              initial={{ scale: 0.6, opacity: 0.6 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 3, repeat: Infinity, delay: i * 1, ease: "easeOut" }}
              style={{ transformOrigin: `${CX}px ${CY}px` }}
            />
          ))}
          <circle cx={CX} cy={CY} r={36} fill="url(#hs-core)" />
          <circle cx={CX} cy={CY} r={36} fill="none" stroke="rgba(245,241,234,0.25)" strokeWidth={1} />
        </svg>

        {/* node labels (HTML for crisp type) */}
        {NODES.map((n) => {
          const p = pos(n.angle, R);
          return (
            <span
              key={`lbl-${n.label}`}
              className="absolute font-mono text-[10px] tracking-wide text-[#cdc8e0]"
              style={{
                left: `${(p.x / 400) * 100}%`,
                top: `${(p.y / 400) * 100}%`,
                transform: "translate(-50%, -180%)",
              }}
            >
              {n.label}
            </span>
          );
        })}

        {/* core logo */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <Icons.logo className="h-8 w-8 fill-[#f5f1ea]" />
        </div>
      </Tilt>

      {/* floating glass cards */}
      <Float className="absolute -left-2 top-6 max-[420px]:hidden" duration={6}>
        <GlassCard>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#4ade80] shadow-[0_0_8px_#4ade80]" />
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#9892b0]">All systems green</span>
          </div>
          <div className="mt-1.5 font-display text-2xl text-[#f5f1ea]">
            63 <span className="text-[13px] text-[#cdc8e0]">models live</span>
          </div>
        </GlassCard>
      </Float>

      <Float className="absolute -right-3 top-1/3 max-[420px]:hidden" duration={7} delay={0.6}>
        <GlassCard>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#a78bfa]">Channel Agent</div>
          <div className="mt-1 max-w-[150px] rounded-lg rounded-tl-sm bg-white/[0.06] px-2.5 py-1.5 text-[11px] leading-snug text-[#e8e4f0]">
            Booked your demo for Thursday 2pm ✓
          </div>
          <div className="mt-1 text-right font-mono text-[9px] text-[#9892b0]">replied in 12s</div>
        </GlassCard>
      </Float>

      <Float className="absolute -bottom-1 left-6 max-[420px]:hidden" duration={6.5} delay={1.1}>
        <GlassCard>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#9892b0]">Paid to builders</div>
          <div className="mt-1 flex items-end gap-2">
            <span className="font-display text-2xl text-[#f59e0b]">$233K</span>
            <span className="mb-1 font-mono text-[10px] text-[#4ade80]">▲ live</span>
          </div>
          <div className="mt-2 flex gap-1">
            {[40, 70, 55, 90, 65, 100].map((h, i) => (
              <motion.span
                key={i}
                className="w-1.5 rounded-sm bg-[#a78bfa]/70"
                initial={{ height: 4 }}
                animate={{ height: [4, h * 0.18, 4] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.15 }}
                style={{ display: "block" }}
              />
            ))}
          </div>
        </GlassCard>
      </Float>
    </div>
  );
}

function GlassCard({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="rounded-xl border border-white/10 bg-[#160c2a]/80 px-3.5 py-3 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md"
    >
      {children}
    </motion.div>
  );
}
