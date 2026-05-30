"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Icons } from "@/components/Icons";
import { Aurora, Float, Tilt, CountUp } from "./motion";

const EASE = [0.22, 1, 0.36, 1] as const;
const CX = 200;
const CY = 200;
const R = 132;

interface ModelNode {
  label: string;
  angle: number;
  color: string;
  name: string;
  stats: string;
  detail: string;
  status: string;
}

const NODES: ModelNode[] = [
  { 
    label: "GPT", 
    angle: -90, 
    color: "#10b981", 
    name: "GPT-4o API Node", 
    stats: "99.98% Uptime", 
    detail: "Latency: 240ms", 
    status: "Active Telemetry" 
  },
  { 
    label: "Claude", 
    angle: -30, 
    color: "#f97316", 
    name: "Claude 3.5 Sonnet", 
    stats: "150 tokens/sec", 
    detail: "200K Context Size", 
    status: "Peak Capacity" 
  },
  { 
    label: "Llama", 
    angle: 30, 
    color: "#6366f1", 
    name: "Llama 3.1 70B", 
    stats: "82 tokens/sec", 
    detail: "On-Prem Serving", 
    status: "Service Nominal" 
  },
  { 
    label: "Flux", 
    angle: 90, 
    color: "#06b6d4", 
    name: "Flux.1 Dev On-Prem", 
    stats: "1.2s Generation", 
    detail: "High-Fidelity UI", 
    status: "Idle Standby" 
  },
  { 
    label: "Whisper", 
    angle: 150, 
    color: "#38bdf8", 
    name: "Whisper Large v3", 
    stats: "99.4% Word Accuracy", 
    detail: "Fast Transcription", 
    status: "Ready State" 
  },
  { 
    label: "Veo", 
    angle: 210, 
    color: "#ec4899", 
    name: "Veo Video Generator", 
    stats: "4K Cinematic Render", 
    detail: "Multimodal Video", 
    status: "Active Queue" 
  },
];

function pos(angle: number, radius = R) {
  const rad = (angle * Math.PI) / 180;
  return { x: CX + radius * Math.cos(rad), y: CY + radius * Math.sin(rad) };
}

export default function HeroShowcase() {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);
  const [activeSystemTab, setActiveSystemTab] = useState<boolean>(false);

  const activeNode = NODES.find((n) => n.label === hoveredNode);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[520px]">
      {/* Aurora glow filter - constrained to zero colorful background glows as per guidelines */}
      <Aurora className="opacity-0" />

      {/* Sheen style inject */}
      <style dangerouslySetInnerHTML={{ __html: `
        .glass-sheen {
          position: relative;
          overflow: hidden;
        }
        .glass-sheen::after {
          content: '';
          position: absolute;
          top: -50%;
          left: -60%;
          width: 220%;
          height: 220%;
          background: linear-gradient(
            45deg,
            transparent 45%,
            rgba(255, 255, 255, 0.03) 48%,
            rgba(255, 255, 255, 0.12) 50%,
            rgba(255, 255, 255, 0.03) 52%,
            transparent 55%
          );
          transform: rotate(15deg);
          animation: sheenSweep 6s infinite ease-in-out;
        }
        @keyframes sheenSweep {
          0% { transform: translate(-100%, -100%) rotate(15deg); }
          100% { transform: translate(100%, 100%) rotate(15deg); }
        }
        .cursor-blink {
          animation: blink 1s step-end infinite;
        }
        @keyframes blink {
          50% { opacity: 0; }
        }
      `}} />

      {/* node graph */}
      <Tilt intensity={6} className="relative h-full w-full">
        <svg viewBox="0 0 400 400" className="h-full w-full select-none">
          <defs>
            <radialGradient id="hs-core" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#c4b5fd" />
              <stop offset="60%" stopColor="#7c5cde" />
              <stop offset="100%" stopColor="#4c1d95" />
            </radialGradient>
            
            {/* Core glowing brand color radial gradient */}
            {NODES.map((n) => (
              <radialGradient key={`grad-${n.label}`} id={`hs-core-${n.label}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="40%" stopColor={n.color} />
                <stop offset="100%" stopColor="#0a0414" />
              </radialGradient>
            ))}

            <linearGradient id="hs-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(167,139,250,0.02)" />
              <stop offset="100%" stopColor="rgba(167,139,250,0.4)" />
            </linearGradient>

            {/* Custom Neon Glow Filters */}
            {NODES.map((n) => (
              <filter key={`glow-${n.label}`} id={`filter-glow-${n.label}`} x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            ))}
          </defs>

          {/* FAINT SCHEMATIC HUD GRID BACKGROUND (Ultra-Premium Vibe) */}
          <g opacity={0.035}>
            {/* Grid Lines */}
            <line x1={0} y1={CY} x2={400} y2={CY} stroke="#ffffff" strokeWidth={1} />
            <line x1={CX} y1={0} x2={CX} y2={400} stroke="#ffffff" strokeWidth={1} />
            {/* Crosshair ticks */}
            <path d={`M ${CX - 150} ${CY - 5} L ${CX - 150} ${CY + 5} M ${CX + 150} ${CY - 5} L ${CX + 150} ${CY + 5} M ${CX - 5} ${CY - 150} L ${CX + 5} ${CY - 150} M ${CX - 5} ${CY + 150} L ${CX + 5} ${CY + 150}`} stroke="#ffffff" strokeWidth={1} />
            {/* Faint Concentric Circles */}
            <circle cx={CX} cy={CY} r={65} fill="none" stroke="#ffffff" strokeWidth={0.8} strokeDasharray="3 9" />
            <circle cx={CX} cy={CY} r={R + 32} fill="none" stroke="#ffffff" strokeWidth={0.8} strokeDasharray="4 12" />
          </g>

          {/* DENSE SLOW-ROTATING HUD Ticks Outer Ring */}
          <motion.circle
            cx={CX}
            cy={CY}
            r={R - 35}
            fill="none"
            stroke="rgba(167,139,250,0.12)"
            strokeWidth={1.2}
            strokeDasharray="2 12 6 8 3 15"
            animate={{ rotate: 360 }}
            transition={{ duration: 34, ease: "linear", repeat: Infinity }}
            style={{ transformOrigin: `${CX}px ${CY}px` }}
          />

          {/* Counter-rotating HUD Ticks Inner Ring */}
          <motion.circle
            cx={CX}
            cy={CY}
            r={54}
            fill="none"
            stroke="rgba(167,139,250,0.15)"
            strokeWidth={1.2}
            strokeDasharray="4 8 20 6"
            animate={{ rotate: -360 }}
            transition={{ duration: 24, ease: "linear", repeat: Infinity }}
            style={{ transformOrigin: `${CX}px ${CY}px` }}
          />

          {/* ACTIVE GLOWING ORBIT RADAR SWEEP (Traces main circle track) */}
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            stroke="rgba(245,241,234,0.06)"
            strokeWidth={1}
            strokeDasharray="1 6"
          />
          <motion.circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            stroke={activeNode ? activeNode.color : "rgba(167,139,250,0.35)"}
            strokeWidth={1.8}
            strokeDasharray="80 300"
            animate={{ strokeDashoffset: [0, -380] }}
            transition={{ duration: 5.5, ease: "linear", repeat: Infinity }}
            style={{ transformOrigin: `${CX}px ${CY}px`, filter: activeNode ? `drop-shadow(0 0 6px ${activeNode.color}66)` : "none" }}
          />

          {/* CONNECTION LINES + GLOWING NEON PARTICLE FLOWS */}
          {NODES.map((n, i) => {
            const p = pos(n.angle);
            const isHovered = hoveredNode === n.label;
            
            return (
              <g key={n.label}>
                {/* Underneath Glowing Shadow line */}
                {isHovered && (
                  <line
                    x1={CX}
                    y1={CY}
                    x2={p.x}
                    y2={p.y}
                    stroke={n.color}
                    strokeWidth={4.5}
                    opacity={0.18}
                    className="transition-all duration-300"
                  />
                )}

                {/* Primary Connection Line */}
                <line
                  x1={CX}
                  y1={CY}
                  x2={p.x}
                  y2={p.y}
                  stroke={isHovered ? n.color : "url(#hs-line)"}
                  strokeWidth={isHovered ? 2.2 : 1.2}
                  className="transition-all duration-300"
                />

                {/* Idle Traveling Pulses */}
                {!isHovered && (
                  <motion.circle
                    r={2.4}
                    fill="#f59e0b"
                    initial={{ cx: CX, cy: CY, opacity: 0 }}
                    animate={{
                      cx: [CX, p.x],
                      cy: [CY, p.y],
                      opacity: [0, 1, 1, 0],
                    }}
                    transition={{
                      duration: 2.2,
                      ease: "easeInOut",
                      repeat: Infinity,
                      delay: i * 0.35,
                    }}
                  />
                )}

                {/* Accelerated High-Frequency Glowing Core-to-Node Particles (Active state on Hover) */}
                {isHovered && (
                  <>
                    <motion.circle
                      r={3.5}
                      fill={n.color}
                      initial={{ cx: CX, cy: CY, opacity: 0 }}
                      animate={{
                        cx: [CX, p.x],
                        cy: [CY, p.y],
                        opacity: [0, 1, 1, 0],
                      }}
                      transition={{
                        duration: 0.8,
                        ease: "easeOut",
                        repeat: Infinity,
                        delay: 0,
                      }}
                      style={{ filter: `drop-shadow(0 0 4px ${n.color})` }}
                    />
                    <motion.circle
                      r={2.8}
                      fill="#ffffff"
                      initial={{ cx: CX, cy: CY, opacity: 0 }}
                      animate={{
                        cx: [CX, p.x],
                        cy: [CY, p.y],
                        opacity: [0, 1, 1, 0],
                      }}
                      transition={{
                        duration: 0.8,
                        ease: "easeOut",
                        repeat: Infinity,
                        delay: 0.35,
                      }}
                    />
                  </>
                )}
              </g>
            );
          })}

          {/* SATELLITE NODES */}
          {NODES.map((n, i) => {
            const p = pos(n.angle);
            const isHovered = hoveredNode === n.label;

            return (
              <g
                key={`node-${n.label}`}
                onMouseEnter={() => setHoveredNode(n.label)}
                onMouseLeave={() => setHoveredNode(null)}
                className="cursor-pointer group"
              >
                {/* Transparent hit area for hover tolerance */}
                <circle cx={p.x} cy={p.y} r={22} fill="transparent" />

                {/* Concentric Halo Outer Ring */}
                <motion.circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? 16 : 11}
                  fill="none"
                  stroke={isHovered ? n.color : "rgba(167,139,250,0.15)"}
                  strokeWidth={1.5}
                  animate={{ scale: isHovered ? [1, 1.15, 1] : 1 }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                  className="transition-all duration-300"
                />

                {/* Middle translucent accent sphere */}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isHovered ? 8 : 6}
                  fill={isHovered ? `${n.color}26` : "rgba(167,139,250,0.06)"}
                  className="transition-all duration-300"
                />

                {/* Core active satellite dot */}
                <motion.circle
                  cx={p.x}
                  cy={p.y}
                  r={4}
                  fill={isHovered ? "#ffffff" : n.color}
                  animate={{ opacity: isHovered ? 1 : [0.5, 1, 0.5] }}
                  transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.3 }}
                  style={{ filter: isHovered ? `drop-shadow(0 0 6px ${n.color})` : "none" }}
                  className="transition-colors duration-300"
                />
              </g>
            );
          })}

          {/* PULSING FUSION REACTOR CORE RINGS */}
          {[0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx={CX}
              cy={CY}
              r={34}
              fill="none"
              stroke={activeNode ? activeNode.color : "rgba(167,139,250,0.3)"}
              strokeWidth={1.2}
              initial={{ scale: 0.6, opacity: 0.6 }}
              animate={{ scale: 2.3, opacity: 0 }}
              transition={{ duration: 2.8, repeat: Infinity, delay: i * 0.9, ease: "easeOut" }}
              style={{ transformOrigin: `${CX}px ${CY}px` }}
              className="transition-colors duration-500"
            />
          ))}

          {/* Deep Core circular gradient plate */}
          <circle cx={CX} cy={CY} r={37} fill="url(#hs-core)" className="transition-all duration-500" style={{ fill: activeNode ? `url(#hs-core-${activeNode.label})` : "url(#hs-core)" }} />
          <circle cx={CX} cy={CY} r={37} fill="none" stroke="rgba(245,241,234,0.22)" strokeWidth={1} />
        </svg>

        {/* Crisp HTML Node labels */}
        {NODES.map((n) => {
          const p = pos(n.angle, R);
          const isHovered = hoveredNode === n.label;

          return (
            <span
              key={`lbl-${n.label}`}
              className="absolute font-mono text-[10px] tracking-widest text-[#cdc8e0] font-semibold transition-all duration-300 pointer-events-none"
              style={{
                left: `${(p.x / 400) * 100}%`,
                top: `${(p.y / 400) * 100}%`,
                transform: isHovered ? "translate(-50%, -200%) scale(1.08)" : "translate(-50%, -180%)",
                color: isHovered ? n.color : "#cdc8e0",
                textShadow: isHovered ? `0 0 10px ${n.color}66` : "none",
              }}
            >
              {n.label}
            </span>
          );
        })}

        {/* INTERACTIVE FUSION CORE TELEMETRY PANEL (Overlaid HTML) */}
        <div 
          onMouseEnter={() => setHoveredNode(null)}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center pointer-events-none"
        >
          <AnimatePresence mode="wait">
            {!activeNode ? (
              // Default state: Fills standard RentPrompts core logo
              <motion.div
                key="logo-core"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.25 }}
                className="flex items-center justify-center p-4 bg-[#0a0414]/90 border border-white/10 rounded-full h-15 w-15 shadow-[0_0_20px_rgba(0,0,0,0.8)]"
              >
                <Icons.logo className="h-7 w-7 fill-[#f5f1ea]" />
              </motion.div>
            ) : (
              // Active Hover state: Expands to show live telemetry dashboard inside the core
              <motion.div
                key="hud-core"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="flex flex-col justify-center p-3 text-center border bg-[#0c051a]/95 rounded-2xl h-[106px] w-[106px] shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-md pointer-events-none"
                style={{ borderColor: `${activeNode.color}40`, boxShadow: `0 0 25px -5px ${activeNode.color}33` }}
              >
                <span className="text-[7.5px] font-mono tracking-widest uppercase opacity-60 font-semibold" style={{ color: activeNode.color }}>
                  {activeNode.status}
                </span>
                <span className="mt-1.5 font-display text-[12px] font-bold text-white tracking-tight leading-none truncate">
                  {activeNode.name}
                </span>
                <span className="mt-2 font-mono text-[9px] font-semibold text-neutral-300 leading-none">
                  {activeNode.stats}
                </span>
                <span className="mt-1.5 font-mono text-[8px] text-neutral-500 leading-none">
                  {activeNode.detail}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Tilt>

      {/* FLOATING GLASS CARDS WITH METALLIC SHEENS */}
      
      {/* 1. All Systems Green status Card */}
      <Float className="absolute -left-3 top-5 max-[420px]:hidden z-30" duration={6}>
        <div 
          onClick={() => setActiveSystemTab(!activeSystemTab)}
          className="cursor-pointer"
        >
          <GlassCard cardId="systems" hoveredCard={hoveredCard} setHoveredCard={setHoveredCard}>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#4ade80] shadow-[0_0_10px_#4ade80]" />
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#9892b0]">All systems green</span>
            </div>
            
            <AnimatePresence mode="wait">
              {!activeSystemTab ? (
                <motion.div 
                  key="sys-live"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="mt-1.5 font-display text-2xl text-[#f5f1ea]"
                >
                  <CountUp to={63} /> <span className="text-[13px] text-[#cdc8e0]">models live</span>
                </motion.div>
              ) : (
                <motion.div 
                  key="sys-detail"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="mt-1.5 font-mono text-[9.5px] leading-tight text-[#4ade80]"
                >
                  🌐 8 global regions active<br />
                  ⚡ Gateway Latency: 42ms
                </motion.div>
              )}
            </AnimatePresence>
          </GlassCard>
        </div>
      </Float>

      {/* 2. Channel Agent Live message Card */}
      <Float className="absolute -right-3 top-1/3 max-[420px]:hidden z-30" duration={7} delay={0.6}>
        <GlassCard cardId="agent" hoveredCard={hoveredCard} setHoveredCard={setHoveredCard}>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#a78bfa]">Channel Agent</div>
          <div className="mt-1.5 max-w-[155px] rounded-lg rounded-tl-sm bg-white/[0.04] border border-white/5 px-2.5 py-1.5 text-[11px] leading-snug text-[#e8e4f0] font-sans">
            Booked your demo for Thursday 2pm ✓
          </div>
          <div className="mt-1 flex items-center justify-between font-mono text-[9px] text-[#9892b0]">
            <span className="text-emerald-500 opacity-80 flex items-center gap-0.5">
              ● <span className="cursor-blink">typing...</span>
            </span>
            <span>replied in 12s</span>
          </div>
        </GlassCard>
      </Float>

      {/* 3. Paid to Builders Chart Card */}
      <Float className="absolute -bottom-2 left-6 max-[420px]:hidden z-30" duration={6.5} delay={1.1}>
        <GlassCard cardId="builders" hoveredCard={hoveredCard} setHoveredCard={setHoveredCard}>
          <div className="font-mono text-[10px] uppercase tracking-wider text-[#9892b0]">Paid to builders</div>
          <div className="mt-1 flex items-end gap-2">
            <span className="font-display text-2xl text-[#f59e0b] font-medium">
              $<CountUp to={233} />K
            </span>
            <span className="mb-1 font-mono text-[10px] text-[#4ade80] flex items-center gap-0.5">▲ live</span>
          </div>
          <div className="mt-2.5 flex gap-1 h-5 items-end justify-between">
            {[40, 70, 55, 90, 65, 100].map((h, i) => {
              const isHovered = hoveredCard === "builders";
              return (
                <motion.span
                  key={i}
                  className="w-1.5 rounded-xs transition-colors duration-300"
                  style={{
                    display: "block",
                    backgroundColor: isHovered ? "#f59e0b" : "rgba(167, 139, 250, 0.65)",
                  }}
                  initial={{ height: 4 }}
                  animate={{ height: isHovered ? [4, h * 0.28, 4] : [4, h * 0.18, 4] }}
                  transition={{ duration: isHovered ? 1.0 : 1.8, repeat: Infinity, delay: i * 0.12 }}
                />
              );
            })}
          </div>
        </GlassCard>
      </Float>
    </div>
  );
}

interface GlassCardProps {
  children: React.ReactNode;
  cardId: string;
  hoveredCard: string | null;
  setHoveredCard: (id: string | null) => void;
}

function GlassCard({ children, cardId, hoveredCard, setHoveredCard }: GlassCardProps) {
  const isHovered = hoveredCard === cardId;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: EASE }}
      onMouseEnter={() => setHoveredCard(cardId)}
      onMouseLeave={() => setHoveredCard(null)}
      className={`glass-sheen rounded-2xl border bg-[#0a0414]/80 px-4 py-3.5 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)] backdrop-blur-md transition-all duration-300 hover:scale-[1.04] ${
        isHovered 
          ? "border-white/20 shadow-[0_25px_55px_-15px_rgba(167,139,250,0.15)] bg-[#0f071f]/85" 
          : "border-white/10"
      }`}
    >
      {children}
    </motion.div>
  );
}
