"use client"

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

// ─── Joules Coin — animated, no border ───────────────────────────────────────
function JLogo({ size = 20, glow = "#7c3aed", spinDuration = 8, className = "" }: {
  size?: number;
  glow?: string;
  spinDuration?: number;
  className?: string;
}) {
  return (
    <motion.span
      className={cn("inline-flex items-center justify-center flex-shrink-0", className)}
      animate={{
        rotate: [0, 360],
        filter: [
          `drop-shadow(0 0 ${Math.round(size * 0.3)}px ${glow}88)`,
          `drop-shadow(0 0 ${Math.round(size * 0.55)}px ${glow}ee)`,
          `drop-shadow(0 0 ${Math.round(size * 0.3)}px ${glow}88)`,
        ],
      }}
      transition={{
        rotate: { duration: spinDuration, repeat: Infinity, ease: "linear" },
        filter: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
      }}
    >
      <Image
        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
        alt="Joules"
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="object-contain"
      />
    </motion.span>
  );
}

// ─── Reusable 3D Tilt Card ────────────────────────────────────────────────────
function TiltCard({
  children,
  className,
  glowColor = "#7c3aed",
  floatDelay = 0,
  floatAmp = 7,
  surfaceClassName,
  disableTilt = false,
}: {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
  floatDelay?: number;
  floatAmp?: number;
  surfaceClassName?: string;
  disableTilt?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 180, damping: 24 });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 180, damping: 24 });
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      ref={ref}
      style={
        disableTilt
          ? { transformStyle: "preserve-3d" }
          : { rotateX, rotateY, transformStyle: "preserve-3d" }
      }
      animate={disableTilt ? { y: 0 } : { y: hovered ? -10 : [0, -floatAmp, 0] }}
      transition={
        disableTilt
          ? { duration: 0 }
          : hovered
            ? { duration: 0.3, ease: "easeOut" }
            : { duration: 4.5 + floatDelay, delay: floatDelay, repeat: Infinity, ease: "easeInOut" }
      }
      onMouseMove={
        disableTilt
          ? undefined
          : (e) => {
              const r = ref.current?.getBoundingClientRect();
              if (!r) return;
              mx.set((e.clientX - r.left) / r.width - 0.5);
              my.set((e.clientY - r.top) / r.height - 0.5);
            }
      }
      onMouseEnter={disableTilt ? undefined : () => setHovered(true)}
      onMouseLeave={
        disableTilt
          ? undefined
          : () => {
              mx.set(0);
              my.set(0);
              setHovered(false);
            }
      }
      className={cn("relative overflow-hidden rounded-2xl cursor-default", className)}
    >
      {/* Glass surface */}
      <div
        className={cn(
          "absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.07] via-white/[0.03] to-transparent",
          surfaceClassName
        )}
      />
      {/* Animated border + glow */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none transition-all duration-500"
        style={{
          boxShadow: hovered
            ? `0 0 0 1px ${glowColor}80, 0 24px 60px -12px ${glowColor}45, inset 0 0 40px -18px ${glowColor}25`
            : `0 0 0 1px rgba(255,255,255,0.08), 0 8px 32px -8px rgba(0,0,0,0.5)`,
        }}
      />
      {/* Hover top radial */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-500"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(ellipse at 50% -10%, ${glowColor}28, transparent 65%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

// ─── Visual 1: Command Center — floating model tiles ─────────────────────────
function CommandCenterVisual() {
  const models = [
    { name: "GPT-4o",   color: "#10a37f", symbol: "✦", pos: "top-1 left-1"   },
    { name: "Gemini",   color: "#4285f4", symbol: "◆", pos: "top-1 right-1"  },
    { name: "Flux",     color: "#f59e0b", symbol: "◈", pos: "bottom-2 left-1" },
    { name: "Runway",   color: "#ec4899", symbol: "◉", pos: "bottom-2 right-1"},
    { name: "Kling",    color: "#8b5cf6", symbol: "⊕", pos: "top-1/2 left-0 -translate-y-1/2" },
  ];

  return (
    <div className="relative w-full h-full min-h-[150px] flex items-center justify-center">
      {/* Central workspace panel */}
      <motion.div
        className="relative z-10 rounded-xl border border-cyan-500/30 backdrop-blur-sm px-4 py-3 text-center"
        style={{ background: "linear-gradient(135deg, rgba(6,182,212,0.12), rgba(6,182,212,0.04))" }}
        animate={{ boxShadow: ["0 0 0px #06b6d400", "0 0 28px #06b6d435", "0 0 0px #06b6d400"] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        <div className="text-cyan-400 text-[10px] font-mono font-semibold tracking-widest mb-1">AI WORKSPACE</div>
        <div className="flex gap-1.5 items-center justify-center">
          {["⬛","⬛","⬛"].map((_, i) => (
            <motion.div key={i} className="w-5 h-1.5 rounded-full bg-cyan-500/40"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.5, delay: i * 0.4, repeat: Infinity }} />
          ))}
        </div>
        <div className="text-white/30 text-[9px] mt-1 font-mono">active session</div>
      </motion.div>

      {/* Orbiting model tiles */}
      {models.map((m, i) => (
        <motion.div
          key={m.name}
          className={`absolute rounded-lg border backdrop-blur-sm px-2 py-1.5 flex items-center gap-1.5 ${m.pos}`}
          style={{
            background: `linear-gradient(135deg, ${m.color}18, ${m.color}08)`,
            borderColor: m.color + "40",
          }}
          animate={{ y: [0, -(i % 2 === 0 ? 5 : 7), 0], x: [0, (i % 3 === 0 ? 3 : -3), 0] }}
          transition={{ duration: 3.5 + i * 0.5, delay: i * 0.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <span style={{ color: m.color }} className="text-xs">{m.symbol}</span>
          <span className="text-white/65 text-[10px] font-medium">{m.name}</span>
        </motion.div>
      ))}

      {/* Connection lines from center to tiles */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-20" viewBox="0 0 300 150">
        {[[150,75,30,20],[150,75,260,20],[150,75,30,125],[150,75,260,125],[150,75,10,75]].map(([x1,y1,x2,y2], i) => (
          <motion.line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke="#06b6d4" strokeWidth="0.8" strokeDasharray="4 3"
            animate={{ strokeDashoffset: [0, -14] }}
            transition={{ duration: 2.5, delay: i * 0.3, repeat: Infinity, ease: "linear" }} />
        ))}
      </svg>
    </div>
  );
}

// ─── Visual 2: Studio Hub — assets arriving into one home ────────────────────
function StudioHubVisual() {
  const assets = [
    { name: "Prompts",   color: "#6366f1", symbol: "✦", count: "12", fromX: -90, fromY: -20 },
    { name: "Agents",    color: "#f59e0b", symbol: "◉", count: "7",  fromX:  90, fromY: -20 },
    { name: "Workflows", color: "#3b82f6", symbol: "⟳", count: "5",  fromX: -80, fromY:  35 },
    { name: "Courses",   color: "#ec4899", symbol: "◈", count: "2",  fromX:  80, fromY:  35 },
    { name: "Apps",      color: "#10a37f", symbol: "⬡", count: "4",  fromX:   0, fromY: -55 },
  ];

  return (
    <div className="relative w-full h-full min-h-[150px] flex items-center justify-center">
      {/* Central Studio glass card */}
      <motion.div
        className="relative z-10 rounded-xl border backdrop-blur-sm px-4 py-2.5 text-center"
        style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.2), rgba(124,58,237,0.07))", borderColor: "#7c3aed45" }}
        animate={{ boxShadow: ["0 0 0px #7c3aed00", "0 0 22px #7c3aed50", "0 0 0px #7c3aed00"] }}
        transition={{ duration: 2.8, repeat: Infinity }}
      >
        <div className="text-violet-300 text-[10px] font-mono font-bold tracking-widest">⬡ YOUR STUDIO</div>
        <motion.div
          className="text-white/35 text-[9px] mt-0.5 font-medium"
          animate={{ opacity: [0.35, 0.75, 0.35] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          all your work, one home
        </motion.div>
      </motion.div>

      {/* Asset glass chips flying in toward studio */}
      {assets.map((a, i) => (
        <motion.div
          key={a.name}
          className="absolute rounded-lg border backdrop-blur-sm px-2.5 py-1.5 flex items-center gap-1.5"
          style={{
            background: `linear-gradient(135deg, ${a.color}18, ${a.color}08)`,
            borderColor: a.color + "40",
          }}
          animate={{
            x: [a.fromX, a.fromX * 0.18, 0, a.fromX],
            y: [a.fromY, a.fromY * 0.18, 0, a.fromY],
            opacity: [0, 1, 0.85, 0],
            scale: [0.7, 1, 0.85, 0.7],
          }}
          transition={{
            duration: 3.5,
            delay: i * 0.55,
            repeat: Infinity,
            ease: "easeInOut",
            times: [0, 0.35, 0.65, 1],
          }}
        >
          <span style={{ color: a.color }} className="text-xs">{a.symbol}</span>
          <span className="text-white/70 text-[10px] font-medium">{a.name}</span>
          <span
            className="text-[9px] px-1 rounded font-bold"
            style={{ background: a.color + "25", color: a.color }}
          >
            {a.count}
          </span>
        </motion.div>
      ))}

      {/* Publish badge appearing */}
      <motion.div
        className="absolute bottom-0 right-4 rounded-lg border border-emerald-500/40 backdrop-blur-sm px-2 py-1 flex items-center gap-1"
        style={{ background: "linear-gradient(135deg, rgba(16,163,127,0.18), rgba(16,163,127,0.06))" }}
        animate={{ opacity: [0, 1, 1, 0], y: [6, 0, 0, -4] }}
        transition={{ duration: 3, delay: 1.2, repeat: Infinity, times: [0, 0.2, 0.75, 1] }}
      >
        <span className="text-emerald-400 text-[9px]">✓</span>
        <span className="text-emerald-300 text-[9px] font-semibold">Published</span>
      </motion.div>
    </div>
  );
}

// ─── Visual 3: Earnings — marketplace listing + sale notifications ────────────
function EarningsVisual() {
  const sales = [
    { amount: "+$299", user: "user_4821", delay: 0    },
    { amount: "+$299", user: "user_2047", delay: 1.4  },
    { amount: "+$299", user: "user_9103", delay: 2.8  },
  ];

  return (
    <div className="relative w-full h-full min-h-[150px] flex items-center justify-center gap-4">

      {/* LEFT — Marketplace listing glass card */}
      <motion.div
        className="relative rounded-xl border backdrop-blur-sm p-3 flex-shrink-0 w-32"
        style={{ background: "linear-gradient(135deg, rgba(245,158,11,0.14), rgba(245,158,11,0.05))", borderColor: "#f59e0b40" }}
        animate={{ boxShadow: ["0 0 0px #f59e0b00", "0 0 18px #f59e0b35", "0 0 0px #f59e0b00"] }}
        transition={{ duration: 3, repeat: Infinity }}
      >
        {/* Listing header */}
        <div className="text-[9px] text-amber-400/70 font-mono font-semibold tracking-wider mb-1.5">LISTED</div>
        <div className="text-white/75 text-[11px] font-semibold leading-tight mb-1">AI Copywriting Prompt</div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-amber-300 font-bold text-sm">$299</span>
          <span className="text-white/35 text-[9px]">★ 4.9</span>
        </div>

        {/* 0% commission badge */}
        <motion.div
          className="rounded-md px-1.5 py-0.5 text-center"
          style={{ background: "linear-gradient(135deg, rgba(16,163,127,0.25), rgba(16,163,127,0.1))", border: "1px solid rgba(16,163,127,0.4)" }}
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <span className="text-emerald-300 text-[9px] font-bold">0% Commission</span>
        </motion.div>

        {/* Joules coin rolling in corner */}
        <div className="absolute -top-2 -right-2">
          <JLogo size={18} glow="#f59e0b" spinDuration={5} />
        </div>
      </motion.div>

      {/* RIGHT — Sale notification toasts floating up */}
      <div className="relative flex flex-col gap-0 w-28 h-full flex items-end justify-center overflow-hidden">
        {sales.map((s, i) => (
          <motion.div
            key={i}
            className="absolute rounded-lg border backdrop-blur-sm px-2.5 py-1.5 w-full"
            style={{
              background: "linear-gradient(135deg, rgba(16,163,127,0.18), rgba(16,163,127,0.06))",
              borderColor: "rgba(16,163,127,0.4)",
            }}
            animate={{ y: [32, 0, -32], opacity: [0, 1, 0] }}
            transition={{ duration: 2.2, delay: s.delay, repeat: Infinity, ease: "easeInOut" }}
          >
            <div className="flex items-center gap-1.5">
              <span className="text-emerald-400 text-[10px]">✓</span>
              <span className="text-emerald-300 font-bold text-[11px]">{s.amount}</span>
            </div>
            <div className="text-white/30 text-[8px] mt-0.5">{s.user}</div>
          </motion.div>
        ))}

        {/* Live earnings counter */}
        <motion.div
          className="absolute bottom-0 w-full rounded-lg border border-amber-400/30 backdrop-blur-sm px-2 py-1.5 text-center"
          style={{ background: "linear-gradient(135deg, rgba(245,158,11,0.14), rgba(245,158,11,0.05))" }}
        >
          <div className="text-[8px] text-white/35 font-mono mb-0.5">TOTAL EARNED</div>
          <motion.div
            className="text-amber-300 font-bold text-xs"
            animate={{ opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            $14,970
          </motion.div>
        </motion.div>
      </div>

    </div>
  );
}

// ─── Joules Power Core — realistic 3D coin ───────────────────────────────────
function JoulesCore() {
  const [hovered, setHovered] = useState(false);

  const normalShadow = [
    "0 0 0 7px #b4530988",
    "0 0 0 8px #92400e55",
    "0 0 30px rgba(245,158,11,0.55)",
    "0 0 60px rgba(245,158,11,0.20)",
    "0 16px 40px rgba(0,0,0,0.65)",
    "inset 0 3px 6px rgba(255,255,255,0.35)",
    "inset 0 -3px 6px rgba(0,0,0,0.45)",
    "8px 10px 0 #92400ecc",
    "7px 9px 0 #a16207bb",
    "6px 8px 0 #b45309aa",
    "5px 7px 0 #ca8a0499",
    "4px 6px 0 #d97706",
  ].join(", ");

  const hoverShadow = [
    "0 0 0 8px #d97706cc",
    "0 0 0 10px #f59e0b66",
    "0 0 50px rgba(251,191,36,0.95)",
    "0 0 100px rgba(245,158,11,0.50)",
    "0 24px 60px rgba(0,0,0,0.75)",
    "inset 0 4px 8px rgba(255,255,255,0.50)",
    "inset 0 -4px 8px rgba(0,0,0,0.50)",
    "10px 12px 0 #92400ecc",
    "9px 11px 0 #a16207bb",
    "8px 10px 0 #b45309aa",
    "7px 9px 0 #ca8a0499",
    "6px 8px 0 #d97706",
  ].join(", ");

  return (
    <div
      className="relative flex items-center justify-center w-full h-52 md:h-72 cursor-pointer"
      style={{ perspective: "900px" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Deep ambient glow pool */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        animate={{
          width:   hovered ? 290 : 210,
          height:  hovered ? 290 : 210,
          opacity: hovered ? 1 : 0.55,
        }}
        style={{ background: "radial-gradient(circle, rgba(251,191,36,0.28) 0%, rgba(245,158,11,0.12) 45%, transparent 72%)" }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      />

      {/* Expanding gold ripple rings */}
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{ width: 148, height: 148, background: "radial-gradient(circle, rgba(251,191,36,0.16), transparent 68%)" }}
          animate={{ scale: [1, hovered ? 3.2 : 2.5], opacity: [hovered ? 0.8 : 0.5, 0] }}
          transition={{ duration: hovered ? 1.5 : 2.8, delay: i * (hovered ? 0.42 : 0.9), repeat: Infinity, ease: "easeOut" }}
        />
      ))}

      {/* Gold spark burst on hover */}
      {hovered && [0, 40, 80, 120, 160, 200, 240, 280, 320].map((angle, i) => {
        const rad = (angle * Math.PI) / 180;
        const col = i % 3 === 0 ? "#fbbf24" : i % 3 === 1 ? "#f97316" : "#fde68a";
        return (
          <motion.div
            key={`spark-${angle}`}
            className="absolute rounded-full pointer-events-none"
            style={{ width: i % 2 === 0 ? 5 : 3, height: i % 2 === 0 ? 5 : 3, background: col, boxShadow: `0 0 6px ${col}` }}
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{ x: Math.cos(rad) * 120, y: Math.sin(rad) * 120, opacity: 0, scale: 0.2 }}
            transition={{ duration: 0.7, delay: i * 0.035, repeat: Infinity, ease: "easeOut" }}
          />
        );
      })}

      {/* 3D Coin — rocks on X+Y axes to show depth */}
      <motion.div
        className="relative z-10"
        style={{ transformStyle: "preserve-3d" }}
        animate={hovered ? {
          rotateY: [0, 22, 0, -22, 0],
          rotateX: [-8, 8, -8],
          scale: 1.2,
        } : {
          rotateY: [0, 12, 0, -12, 0],
          rotateX: [0, -5, 0, 5, 0],
          scale: 1,
        }}
        transition={hovered ? {
          rotateY: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
          rotateX: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
          scale:   { duration: 0.35, ease: "easeOut" },
        } : {
          rotateY: { duration: 5, repeat: Infinity, ease: "easeInOut" },
          rotateX: { duration: 5, repeat: Infinity, ease: "easeInOut" },
          scale:   { duration: 0.4, ease: "easeOut" },
        }}
      >
        {/* Coin face — gold rim + edge depth shadows */}
        <motion.div
          className="relative rounded-full overflow-hidden"
          style={{ width: 148, height: 148 }}
          animate={{ boxShadow: hovered ? hoverShadow : normalShadow }}
          transition={{ duration: 0.4 }}
        >
          {/* Metallic gold base (shows behind image) */}
          <div className="absolute inset-0 rounded-full"
            style={{ background: "conic-gradient(from 0deg, #92400e, #fbbf24, #f59e0b, #d97706, #fbbf24, #92400e)" }} />

          {/* Coin image */}
          <Image
            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
            alt="Joules"
            width={148}
            height={148}
            className="relative z-10 object-contain w-full h-full"
            style={{ width: 148, height: 148 }}
          />

          {/* Fixed glare spot — top-left, simulates 3D light source */}
          <div
            className="absolute inset-0 rounded-full pointer-events-none z-20"
            style={{ background: "radial-gradient(ellipse at 32% 22%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.10) 28%, transparent 55%)" }}
          />

          {/* Metallic shine sweep */}
          <motion.div
            className="absolute inset-0 z-30 pointer-events-none"
            style={{ background: "linear-gradient(108deg, transparent 20%, rgba(255,255,255,0.65) 50%, transparent 80%)" }}
            animate={{ x: ["-180%", "260%"] }}
            transition={{ duration: hovered ? 1.1 : 3.5, repeat: Infinity, ease: "easeInOut", delay: hovered ? 0 : 0.5 }}
          />

          {/* Edge rim highlight */}
          <div
            className="absolute inset-0 rounded-full pointer-events-none z-20"
            style={{ boxShadow: "inset 0 0 0 6px rgba(251,191,36,0.45), inset 0 0 0 8px rgba(180,83,9,0.3)" }}
          />
        </motion.div>
      </motion.div>

      {/* Grounded drop shadow beneath coin */}
      <motion.div
        className="absolute pointer-events-none"
        style={{
          bottom: "7%", width: 130, height: 22, borderRadius: "50%",
          background: "radial-gradient(ellipse, rgba(245,158,11,0.4) 0%, rgba(0,0,0,0.6) 55%, transparent 75%)",
          filter: "blur(7px)",
        }}
        animate={{ scaleX: hovered ? 1.28 : [1, 1.06, 1], opacity: hovered ? 0.95 : [0.55, 0.75, 0.55] }}
        transition={{ duration: hovered ? 0.35 : 5, repeat: hovered ? 0 : Infinity }}
      />
    </div>
  );
}

// ─── Action card visuals ──────────────────────────────────────────────────────
// function BuyVisual() {
//   return (
//     <div className="flex items-center justify-between gap-2 mt-2">
//       <motion.div
//         className="rounded-lg border border-emerald-500/30 px-2 py-1.5 text-center"
//         style={{ background: "linear-gradient(135deg, rgba(16,163,127,0.15), rgba(16,163,127,0.05))" }}
//         animate={{ x: [0, 6, 0] }}
//         transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
//       >
//         <div className="text-[9px] text-emerald-400/70 font-mono">UPI / Card</div>
//         <div className="text-emerald-300 font-bold text-xs mt-0.5">$500</div>
//       </motion.div>
//       <motion.div animate={{ x: [0, 4, 0], opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.5, repeat: Infinity }}>
//         <span className="text-emerald-400 text-sm">→</span>
//       </motion.div>
//       <JLogo size={22} glow="#7c3aed" spinDuration={6} />
//     </div>
//   );
// }

// function SpendVisual() {
//   return (
//     <div className="flex items-center gap-2 mt-2">
//       <JLogo size={22} glow="#06b6d4" spinDuration={7} />
//       <div className="flex-1 flex gap-1">
//         {["GPT","Flux","Runway"].map((t, i) => (
//           <motion.div key={t}
//             className="flex-1 h-1.5 rounded-full bg-cyan-500/20"
//             animate={{ opacity: [0.2, 0.9, 0.2] }}
//             transition={{ duration: 1.8, delay: i * 0.4, repeat: Infinity }}>
//             <motion.div className="h-full rounded-full bg-cyan-400"
//               animate={{ width: ["0%", "100%", "0%"] }}
//               transition={{ duration: 1.8, delay: i * 0.4, repeat: Infinity }} />
//           </motion.div>
//         ))}
//       </div>
//     </div>
//   );
// }

// function EarnVisual() {
//   return (
//     <div className="flex items-center gap-2 mt-2">
//       {[0,1,2].map((i) => (
//         <motion.div key={i}
//           animate={{ y: [0, -(i + 1) * 5, 0], opacity: [0.55, 1, 0.55] }}
//           transition={{ duration: 2 + i * 0.4, delay: i * 0.35, repeat: Infinity }}>
//           <JLogo size={18} glow="#f59e0b" spinDuration={5 + i} />
//         </motion.div>
//       ))}
//       <motion.span className="text-amber-400/60 text-xs ml-1"
//         animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }}>
//         → you
//       </motion.span>
//     </div>
//   );
// }

// function CashOutVisual() {
//   return (
//     <div className="flex items-center gap-2 mt-2">
//       <motion.div
//         className="rounded-lg border border-blue-400/30 px-2 py-1 text-center"
//         style={{ background: "linear-gradient(135deg, rgba(59,130,246,0.15), rgba(59,130,246,0.05))" }}
//         animate={{ x: [0, 5, 0] }}
//         transition={{ duration: 2.5, repeat: Infinity }}>
//         <div className="flex items-center justify-center gap-1 mb-0.5">
//           <JLogo size={14} glow="#3b82f6" spinDuration={9} />
//           <span className="text-[9px] text-blue-400/70 font-mono">Joules</span>
//         </div>
//         <div className="text-blue-300 font-bold text-xs">Balance</div>
//       </motion.div>
//       <motion.span className="text-blue-400 text-sm"
//         animate={{ x: [0, 3, 0], opacity: [0.5, 1, 0.5] }}
//         transition={{ duration: 1.5, repeat: Infinity }}>→</motion.span>
//       <motion.div
//         className="rounded-lg border border-blue-500/30 px-2 py-1 text-center"
//         style={{ background: "linear-gradient(135deg, rgba(59,130,246,0.12), rgba(59,130,246,0.04))" }}
//         animate={{ scale: [1, 1.04, 1] }}
//         transition={{ duration: 2, repeat: Infinity }}>
//         <div className="text-[9px] text-blue-400/60 font-mono">Your Bank</div>
//         <div className="text-blue-200 font-bold text-xs">$</div>
//       </motion.div>
//     </div>
//   );
// }

// ─── Action card config ───────────────────────────────────────────────────────
const ACTION_CARDS = [
  {
    label: "ACCESS",
    glow: "#06b6d4",
    labelColor: "text-cyan-400",
    text: "Run AI models, buy assets, explore — one balance for everything.",
    // visual: <SpendVisual />,
    href: "/marketplace",
  },
  {
    label: "CREATE",
    glow: "#f59e0b",
    labelColor: "text-amber-400",
    text: "Create - Buy, sell, rent, create, build, play games, earn rewards all in one currency — all in Joules.",
    visual: null,
    href: "/marketplace",
  },
  {
    label: "EARN",
    glow: "#3b82f6",
    labelColor: "text-blue-400",
    text: "Withdraw earnings anytime directly to your bank account.",
    // visual: <CashOutVisual />,
    href: "/payout",
  },
  {
    label: "RECHARGE",
    glow: "#10a37f",
    labelColor: "text-emerald-400",
    text: "Purchase Joules via UPI or card. No forex. No failed transactions.",
    // visual: <BuyVisual />,
    href: "/pricing",
  },
];

// ─── Top feature card data ────────────────────────────────────────────────────
const TOP_CARDS = [
  {
    glow: "#06b6d4",
    tagColor: "text-cyan-400",
    tag: "ALL MODELS",
    title: "Every tool. One tab. Use only what you run.",
    desc: "GPT-4o, Gemini, Flux, Kling, Runway, Veo-3 — every model in one place. Compare, switch mid-session. No new accounts. Pay per use in Joules.",
    visual: <CommandCenterVisual />,
    floatDelay: 0,
  },
  {
    glow: "#7c3aed",
    tagColor: "text-violet-400",
    tag: "AI STUDIO",
    title: "Create once. Your work finally has a home.",
    desc: "Build prompts, apps, agents, workflows, and courses in one Studio. Publish to the marketplace in a click. Your entire AI body of work — organized and earning.",
    visual: <StudioHubVisual />,
    floatDelay: 0.8,
  },
  {
    glow: "#f59e0b",
    tagColor: "text-amber-400",
    tag: "MONETIZE",
    title: "Your creation earns. Your skills charge what they're worth.",
    desc: "List your work and earn every time it's used. Win battles, remixes, AI games. Monetize skills through gig work with zero commission.",
    visual: <EarningsVisual />,
    floatDelay: 1.6,
  },
];

const JOULES_STEP = {
  kind: "joules",
  glow: "#7c3aed",
  tagColor: "text-violet-400",
  tag: "JOULES SYSTEM",
  title: "Joules system powers every transaction.",
  desc: "Create bundles of prompts and media, build apps, and rent or sell your generative assets all in one place.",
};

// ─── Main Section ─────────────────────────────────────────────────────────────
export default function FixesSection({ videoUrls }: { videoUrls?: { card2?: string; card3?: string; card4?: string } }) {
  const [activeFeatureIndex, setActiveFeatureIndex] = useState(0);

  const FEATURE_STEPS = [
    JOULES_STEP,
    ...TOP_CARDS.map((card, i) => ({
      ...card,
      videoUrl: i === 0 ? videoUrls?.card2 : i === 1 ? videoUrls?.card3 : i === 2 ? videoUrls?.card4 : undefined,
    })),
  ];

  const activeFeature = FEATURE_STEPS[activeFeatureIndex];

  return (
    <section className="relative overflow-hidden bg-background px-5 py-[35px] text-white md:px-12 md:py-12 lg:px-16">
      <div className="pointer-events-none absolute left-10 top-20 h-64 w-64 rounded-full bg-violet-700/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-10 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">

        {/* ── HEADER ── */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-10 max-w-4xl md:mb-16"
        >
          
          <h2 className="text-[2rem] font-bold leading-[1.06] md:text-5xl md:leading-tight">
            RentPrompts fixes all of this.{" "}
            <span className="text-violet-400">
              At once.
            </span>
          </h2>
          <p className="mt-4 max-w-[34ch] text-[14px] leading-relaxed text-white/45 md:mt-5 md:max-w-2xl md:text-base">
            One platform where you access all tools, create in one place, and make real money on your best work.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 42 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="relative mb-6"
          style={{ overflowAnchor: "none" }}
        >
          <motion.div
            className="relative origin-top pt-12 md:pt-20"
            style={{ transformOrigin: "50% 0%", overflowAnchor: "none" }}
          >
            <div className="pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2">
              <div className="relative inline-flex w-full max-w-[calc(100vw-2.5rem)] items-center justify-center rounded-full border border-white/12 bg-[linear-gradient(180deg,rgba(12,14,30,0.94),rgba(23,12,46,0.88)_100%)] px-4 py-2.5 text-center text-[10px] font-semibold leading-tight text-white/78 shadow-[0_24px_60px_-36px_rgba(124,58,237,0.45)] sm:max-w-none sm:px-5 sm:text-xs md:px-7 md:py-3 md:text-sm">
                <div className="absolute inset-0 rounded-full bg-gradient-to-b from-white/[0.05] to-transparent" />
                <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent" />
                <span className="relative z-10 whitespace-nowrap text-[8.5px] tracking-[-0.02em] md:hidden">
                  Buy in Joules Spend in Joules Earn in Joules Cash out in your currency
                </span>
                <span className="relative z-10 hidden whitespace-nowrap md:inline">
                  Buy in Joules · Spend in Joules · Earn in Joules · Cash out in your currency.
                </span>
              </div>
            </div>

            <TiltCard
              glowColor={activeFeature.glow}
              floatDelay={0.15}
              floatAmp={4}
              surfaceClassName="bg-transparent from-transparent via-transparent to-transparent"
              className="min-h-[300px] md:min-h-[320px]"
              disableTilt
            >
              <div className="flex h-full flex-col gap-4 p-4 md:gap-5 md:p-7">
                <div className="border-b border-white/8 pb-3 md:pb-4">
                  <div className="px-1 pb-1 md:px-0">
                    <div className="flex w-full flex-nowrap items-center gap-2 md:grid md:grid-cols-4 md:gap-2">
                      {FEATURE_STEPS.map((card, index) => {
                        const isActive = index === activeFeatureIndex;

                        return (
                          <button
                            key={card.title}
                            type="button"
                            aria-label={card.title}
                            aria-pressed={isActive}
                            onClick={() => setActiveFeatureIndex(index)}
                            onMouseEnter={() => setActiveFeatureIndex(index)}
                            className={cn(
                              "flex-1 min-w-0 rounded-[14px] border px-0 py-2.5 text-center transition-all duration-300 md:rounded-[16px] md:px-3 md:text-left",
                              isActive
                                ? "bg-white/[0.06]"
                                : "border-white/8 bg-white/[0.02] hover:bg-white/[0.04]"
                            )}
                            style={
                              isActive
                                ? {
                                    borderColor: `${card.glow}80`,
                                    boxShadow: `0 0 0 1px ${card.glow}35, 0 24px 60px -42px ${card.glow}55`,
                                  }
                                : undefined
                            }
                          >
                            {/* Mobile Number UI - Only on small screens */}
                            <div className="flex items-center justify-center md:hidden">
                              <div
                                className="text-[12px] font-bold tracking-[0.22em]"
                                style={{
                                  color: isActive ? "rgba(255,255,255,0.96)" : "rgba(255,255,255,0.62)",
                                }}
                              >
                                {String(index + 1).padStart(2, "0")}
                              </div>
                            </div>

                            {/* Desktop Title UI - Only on medium+ screens */}
                            <div className="hidden items-start gap-3 md:flex">
                              <span
                                className="mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full"
                                style={{
                                  background: isActive ? card.glow : "rgba(255,255,255,0.22)",
                                  boxShadow: isActive ? `0 0 12px ${card.glow}` : "none",
                                }}
                              />
                              <div className="min-w-0">
                                <h4 className={cn(
                                  "text-[13px] font-semibold leading-[1.2]",
                                  isActive ? "text-white" : "text-white/60"
                                )}>
                                  {card.title}
                                </h4>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="grid flex-1 grid-cols-1 gap-4 md:gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
                  {"kind" in activeFeature && activeFeature.kind === "joules" ? (
                    <>
                      <motion.div
                        key={`joules-visual-${activeFeatureIndex}`}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="flex h-full flex-col items-center justify-center rounded-[24px] border border-white/10 bg-black/20 p-4 md:p-5"
                      >
                        <JoulesCore />
                        <div className="mt-1 text-center">
                          <span className="text-[10px] font-bold tracking-[0.2em] text-violet-400 md:text-[11px]">
                            {activeFeature.tag}
                          </span>
                          <h4 className="mt-2 text-[1.15rem] font-semibold leading-tight text-white md:mt-3 md:text-[1.7rem]">
                            One currency that runs it all.
                          </h4>
                          <p className="mx-auto mt-2 max-w-sm text-[12px] leading-relaxed text-white/50 md:mt-3 md:text-sm">
                            {activeFeature.desc}
                          </p>
                        </div>
                      </motion.div>

                      <motion.div
                        key={`joules-content-${activeFeatureIndex}`}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="rounded-[22px] border border-white/10 bg-black/20 p-4 md:p-5"
                      >
                        <span className={cn("text-[10px] font-bold tracking-[0.2em] md:text-[11px]", activeFeature.tagColor)}>
                          {activeFeature.tag}
                        </span>
                        <h4 className="mt-2 text-[1.15rem] font-semibold leading-tight text-white md:mt-3 md:text-[1.8rem]">
                          {activeFeature.title}
                        </h4>
                        {/* <p className="mt-2 text-[12px] leading-relaxed text-white/55 md:mt-3 md:text-sm">
                          {activeFeature.desc}
                        </p> */}

                        <div className="mt-4 grid grid-cols-2 gap-2 md:hidden">
                          {ACTION_CARDS.map((action) => (
                            <Link
                              key={`mobile-${action.label}`}
                              href={action.href}
                              className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-white/10 bg-white/[0.03] px-3 py-2 text-center text-[10px] font-semibold tracking-[0.18em] text-white/80 transition-colors hover:bg-white/[0.06]"
                            >
                              {action.label}
                            </Link>
                          ))}
                        </div>

                        <div className="mt-4 hidden grid-cols-2 gap-2.5 md:mt-5 md:grid md:gap-3" style={{ perspective: "800px" }}>
                          {ACTION_CARDS.map((action, i) => {
                            const cardContent = (
                              <TiltCard
                                glowColor={action.glow}
                                floatDelay={i * 0.5}
                                floatAmp={5}
                                className="h-full cursor-pointer transition-transform hover:scale-[1.02] active:scale-95"
                              >
                                <div className="flex h-full min-h-[112px] flex-col gap-1 p-3 md:min-h-[130px] md:p-4">
                                  <span className={`text-[10px] font-black tracking-widest md:text-xs ${action.labelColor}`}>{action.label}</span>
                                  <p className="flex-1 text-[10px] leading-relaxed text-white/50 md:text-[11px]">{action.text}</p>
                                  {action.visual}
                                </div>
                              </TiltCard>
                            );

                            return (
                              <motion.div
                                key={action.label}
                                initial={{ opacity: 0, y: 24 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.45, delay: 0.1 + i * 0.08 }}
                              >
                                <Link href={action.href} className="block h-full">
                                  {cardContent}
                                </Link>
                              </motion.div>
                            );
                          })}
                        </div>
                      </motion.div>
                    </>
                  ) : (
                    <>
                      <div className="relative flex min-h-[220px] items-center justify-center overflow-hidden rounded-[24px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] md:min-h-[310px]">
                        {"videoUrl" in activeFeature && activeFeature.videoUrl ? (
                          <motion.video
                            key={`video-${activeFeatureIndex}`}
                            src={activeFeature.videoUrl}
                            autoPlay
                            loop
                            muted
                            playsInline
                            preload="none"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                            className="absolute inset-0 w-full h-full object-cover rounded-[24px]"
                          />
                        ) : (
                          <motion.div
                            key={`visual-${activeFeatureIndex}`}
                            initial={{ opacity: 0, y: 16, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                            className="flex h-full w-full items-center justify-center overflow-hidden p-4 md:p-5"
                          >
                            {"visual" in activeFeature ? activeFeature.visual : null}
                          </motion.div>
                        )}
                      </div>

                      <motion.div
                        key={`content-${activeFeatureIndex}`}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="rounded-[22px] border border-white/10 bg-black/20 p-4 md:p-5"
                      >
                        <span className={cn("text-[10px] font-bold tracking-[0.2em] md:text-[11px]", activeFeature.tagColor)}>
                          {activeFeature.tag}
                        </span>
                        <h4 className="mt-2 text-[1.15rem] font-semibold leading-tight text-white md:mt-3 md:text-[1.8rem]">
                          {activeFeature.title}
                        </h4>
                        <p className="mt-2 text-[12px] leading-relaxed text-white/55 md:mt-3 md:text-sm">
                          {activeFeature.desc}
                        </p>

                        <div className="mt-4 flex items-center gap-2 md:mt-5">
                          {FEATURE_STEPS.map((card, index) => (
                            <span
                              key={`${card.tag}-${index}`}
                              className="h-2.5 w-2.5 rounded-full transition-all duration-300"
                              style={{
                                background:
                                  index === activeFeatureIndex
                                    ? card.glow
                                    : "rgba(255,255,255,0.15)",
                                boxShadow:
                                  index === activeFeatureIndex
                                    ? `0 0 12px ${card.glow}`
                                    : "none",
                              }}
                            />
                          ))}
                        </div>
                      </motion.div>
                    </>
                  )}
                </div>
              </div>
            </TiltCard>
          </motion.div>
        </motion.div>

      </div>
    </section>
  );
}
