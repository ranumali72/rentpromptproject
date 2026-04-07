"use client"

import { useRef, useState } from "react";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";

// ─── 3D Tilt Card ─────────────────────────────────────────────────────────────
function TiltCard({
  children,
  className,
  glowColor = "#7c3aed",
}: {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [8, -8]), { stiffness: 200, damping: 26 });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 200, damping: 26 });
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      ref={ref}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      animate={{ y: hovered ? -8 : 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      onMouseMove={(e) => {
        const r = ref.current?.getBoundingClientRect();
        if (!r) return;
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { mx.set(0); my.set(0); setHovered(false); }}
      className={cn(
        "relative overflow-hidden rounded-2xl cursor-default",
        "bg-gradient-to-br from-white/[0.06] via-white/[0.03] to-transparent",
        "border border-white/[0.08]",
        className
      )}
    >
      {/* Animated glow border */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none transition-all duration-500"
        style={{
          boxShadow: hovered
            ? `0 0 0 1px ${glowColor}70, 0 20px 60px -15px ${glowColor}50, inset 0 0 40px -20px ${glowColor}25`
            : `0 0 0 1px rgba(255,255,255,0.06)`,
        }}
      />
      {/* Top radial glow on hover */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-500"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(ellipse at 50% -5%, ${glowColor}22, transparent 65%)`,
        }}
      />
      <div className="relative z-10 p-6 md:p-8 h-full">{children}</div>
    </motion.div>
  );
}

// ─── Visual: Card 1 — Subscription stacked app windows ───────────────────────
function SubscriptionVisual() {
  const apps = [
    { name: "ChatGPT", color: "#10a37f", symbol: "✦" },
    { name: "Midjourney", color: "#6366f1", symbol: "◆" },
    { name: "Notion", color: "#94a3b8", symbol: "○" },
    { name: "Figma", color: "#f24e1e", symbol: "◈" },
    { name: "Claude", color: "#d97706", symbol: "◉" },
  ];
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="relative w-52 h-full" style={{ marginRight: "10%" }}>
        {apps.map((app, i) => (
          <motion.div
            key={app.name}
            className="absolute rounded-xl px-3 py-2 flex items-center gap-2 border backdrop-blur-sm"
            style={{
              top: `${i * 16}%`,
              right: `${i * 6}%`,
              width: "88%",
              zIndex: apps.length - i,
              background: `linear-gradient(135deg, ${app.color}18, ${app.color}08)`,
              borderColor: app.color + "35",
            }}
            animate={{ y: [0, -(i + 1) * 2.5, 0] }}
            transition={{ duration: 3.5 + i * 0.4, delay: i * 0.25, repeat: Infinity, ease: "easeInOut" }}
          >
            <span style={{ color: app.color }} className="text-sm">{app.symbol}</span>
            <span className="text-white/65 text-xs font-medium">{app.name}</span>
            <motion.span
              className="ml-auto text-xs text-red-400 font-bold"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, delay: i * 0.3, repeat: Infinity }}
            >
              $
            </motion.span>
          </motion.div>
        ))}
      </div>
      {/* Bleeding dollar signs */}
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="absolute bottom-2 text-red-500 text-base font-black"
          style={{ right: `${18 + i * 14}%` }}
          animate={{ y: [0, -18, 0], opacity: [0.25, 0.75, 0.25] }}
          transition={{ duration: 2.2, delay: i * 0.6, repeat: Infinity }}
        >
          $
        </motion.span>
      ))}
    </div>
  );
}

// ─── Visual: Card 2 — Scattered glass app cards ───────────────────────────────
function ScatteredVisual() {
  const tools = [
    { name: "Notion", color: "#94a3b8", symbol: "○", label: "Prompts here" },
    { name: "Make.com", color: "#8b5cf6", symbol: "⟳", label: "Workflows here" },
    { name: "Canva", color: "#f59e0b", symbol: "✦", label: "Assets here" },
    { name: "Drive", color: "#3b82f6", symbol: "◫", label: "Outputs here" },
  ];
  // scattered positions: [top%, left%, rotation]
  const pos = [
    { top: "0%",  left: "0%",  rot: -6 },
    { top: "5%",  left: "52%", rot: 5 },
    { top: "52%", left: "8%",  rot: 4 },
    { top: "55%", left: "55%", rot: -5 },
  ];

  return (
    <div className="relative w-full h-full min-h-[130px]">
      {/* Broken connection lines between corners */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 200 130">
        {[[20,16,110,32],[110,32,170,16],[20,80,110,95],[110,95,170,82],[20,16,20,80],[170,16,170,82]].map(([x1,y1,x2,y2], i) => (
          <motion.line
            key={i}
            x1={x1} y1={y1} x2={x2} y2={y2}
            stroke="rgba(139,92,246,0.2)"
            strokeWidth="0.8"
            strokeDasharray="4 4"
            animate={{ strokeDashoffset: [0, -16] }}
            transition={{ duration: 3, delay: i * 0.3, repeat: Infinity, ease: "linear" }}
          />
        ))}
      </svg>

      {tools.map((tool, i) => (
        <motion.div
          key={tool.name}
          className="absolute rounded-xl border backdrop-blur-sm px-2.5 py-2 flex items-center gap-2"
          style={{
            top: pos[i].top,
            left: pos[i].left,
            width: "44%",
            rotate: pos[i].rot,
            background: `linear-gradient(135deg, ${tool.color}18, ${tool.color}08)`,
            borderColor: tool.color + "35",
          }}
          animate={{ y: [0, -(i + 1) * 3, 0] }}
          transition={{ duration: 3.8 + i * 0.5, delay: i * 0.3, repeat: Infinity, ease: "easeInOut" }}
        >
          <span style={{ color: tool.color }} className="text-sm flex-shrink-0">{tool.symbol}</span>
          <div className="min-w-0">
            <div className="text-white/70 text-[10px] font-semibold truncate">{tool.name}</div>
            <div className="text-white/30 text-[9px] truncate">{tool.label}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

// ─── Visual: Card 3 — Glass AI model cards (barely explored) ─────────────────
function UnusedVisual() {
  const models = [
    { name: "GPT-4o",        color: "#10a37f", launched: "2 weeks ago",  uses: 0,  status: "Never opened"   },
    { name: "Claude 3.5",    color: "#d97706", launched: "Last month",   uses: 3,  status: "3 prompts only" },
    { name: "Gemini Ultra",  color: "#3b82f6", launched: "3 weeks ago",  uses: 0,  status: "Never opened"   },
    { name: "Llama 3.1",     color: "#8b5cf6", launched: "This week →",  uses: 0,  status: "Just launched"  },
  ];

  return (
    <div className="relative w-full flex flex-col gap-2">
      {models.map((m, i) => (
        <motion.div
          key={m.name}
          className="rounded-xl border backdrop-blur-sm px-3 py-2 flex items-center gap-3"
          style={{
            background: `linear-gradient(135deg, ${m.color}14, ${m.color}06)`,
            borderColor: m.color + (m.uses === 0 ? "22" : "40"),
            opacity: m.uses === 0 ? undefined : undefined,
          }}
          animate={{ opacity: m.uses === 0 ? [0.38, 0.55, 0.38] : [0.7, 1, 0.7] }}
          transition={{ duration: 3.5 + i * 0.4, delay: i * 0.4, repeat: Infinity, ease: "easeInOut" }}
        >
          {/* Color dot */}
          <motion.div
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{ background: m.color }}
            animate={{ opacity: m.uses === 0 ? [0.2, 0.45, 0.2] : [0.7, 1, 0.7] }}
            transition={{ duration: 2.5, delay: i * 0.3, repeat: Infinity }}
          />

          {/* Model name + launched */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className="text-[11px] font-semibold"
                style={{ color: m.uses === 0 ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.75)" }}
              >
                {m.name}
              </span>
              {i === 3 && (
                <span className="text-[8px] px-1.5 py-0.5 rounded-full font-bold"
                  style={{ background: m.color + "30", color: m.color }}>
                  NEW
                </span>
              )}
            </div>
            <div className="text-white/25 text-[9px]">{m.launched}</div>
          </div>

          {/* Usage status */}
          <div className="text-right flex-shrink-0">
            <div
              className="text-[10px] font-medium"
              style={{ color: m.uses === 0 ? "rgba(239,68,68,0.55)" : m.color }}
            >
              {m.status}
            </div>
            <div className="text-white/20 text-[9px]">
              {m.uses === 0 ? "0 prompts" : `${m.uses} prompts`}
            </div>
          </div>
        </motion.div>
      ))}

      {/* Ghost bill watermark */}
      <motion.div
        className="absolute -bottom-1 right-0 text-right pointer-events-none select-none"
        animate={{ opacity: [0.05, 0.13, 0.05] }}
        transition={{ duration: 4, repeat: Infinity }}
      >
        <div className="text-4xl font-black text-white/20 leading-none">$80/mo</div>
        <div className="text-[9px] text-white/15">billed in full</div>
      </motion.div>
    </div>
  );
}

// ─── Visual: Card 4 — Glass prompt card + earner cards ───────────────────────
function OthersEarnVisual() {
  const earners = [
    { name: "Creator A", color: "#10a37f", symbol: "✦", earn: "+$420/mo", x: "-120px", y: "-18px" },
    { name: "Creator B", color: "#f59e0b", symbol: "◈", earn: "+$280/mo", x: "100px",  y: "-22px" },
    { name: "Creator C", color: "#3b82f6", symbol: "◆", earn: "+$190/mo", x: "-10px",  y: "62px"  },
  ];

  return (
    <div className="relative w-full h-28 md:h-32 flex items-center justify-center">
      {/* Earner cards radiating out */}
      {earners.map((e, i) => (
        <motion.div
          key={e.name}
          className="absolute rounded-xl border backdrop-blur-sm px-2.5 py-2 flex items-center gap-2"
          style={{
            translateX: e.x,
            translateY: e.y,
            background: `linear-gradient(135deg, ${e.color}18, ${e.color}08)`,
            borderColor: e.color + "35",
          }}
          animate={{
            y: [0, -(i + 1) * 3, 0],
            opacity: [0.6, 1, 0.6],
          }}
          transition={{ duration: 3 + i * 0.4, delay: i * 0.35, repeat: Infinity, ease: "easeInOut" }}
        >
          <span style={{ color: e.color }} className="text-sm">{e.symbol}</span>
          <div>
            <div className="text-white/60 text-[10px] font-medium">{e.name}</div>
            <div style={{ color: e.color }} className="text-[10px] font-bold">{e.earn}</div>
          </div>
        </motion.div>
      ))}

      {/* Central "yours" card — dim, no earnings */}
      <motion.div
        className="relative z-10 rounded-xl border border-white/15 backdrop-blur-sm px-3 py-2.5 text-center"
        style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))" }}
        animate={{ boxShadow: ["0 0 0px #7c3aed00", "0 0 20px #7c3aed30", "0 0 0px #7c3aed00"] }}
        transition={{ duration: 2.8, repeat: Infinity }}
      >
        <div className="text-white/55 font-mono font-bold text-xs">✦ Your Prompt</div>
        <div className="text-white/25 text-[10px] mt-0.5">$0 earned</div>
      </motion.div>

      {/* Value arrows flowing outward */}
      {earners.map((e, i) => (
        <motion.span
          key={i}
          className="absolute text-amber-400/70 text-xs font-bold pointer-events-none select-none"
          animate={{
            x: [0, parseFloat(e.x) * 0.4],
            y: [0, parseFloat(e.y) * 0.4],
            opacity: [0.8, 0],
            scale: [1, 0.5],
          }}
          transition={{ duration: 1.4, delay: i * 0.45, repeat: Infinity, ease: "easeOut" }}
        >
          ◈
        </motion.span>
      ))}
    </div>
  );
}

// ─── Visual: Card 5 (full-width) — Glass billing barrier cards ───────────────
function BillingVisual() {
  const currencyCards = [
    { symbol: "₹", name: "INR",  color: "#f59e0b", status: "Blocked",  delay: 0    },
    { symbol: "€", name: "EUR",  color: "#6366f1", status: "Markup 4%", delay: 0.3  },
    { symbol: "£", name: "GBP",  color: "#8b5cf6", status: "Blocked",  delay: 0.6  },
    { symbol: "¥", name: "JPY",  color: "#3b82f6", status: "No access", delay: 0.9  },
  ];

  return (
    <div className="relative w-full flex items-center gap-3 h-28 overflow-hidden">
      {/* Currency glass cards */}
      <div className="flex gap-2.5 flex-1 overflow-hidden">
        {currencyCards.map((c, i) => (
          <motion.div
            key={c.name}
            className="flex-shrink-0 rounded-xl border backdrop-blur-sm px-3 py-2.5 flex flex-col items-center gap-1"
            style={{
              background: `linear-gradient(135deg, ${c.color}15, ${c.color}06)`,
              borderColor: c.color + "30",
            }}
            animate={{ y: [0, -(i % 2 === 0 ? 4 : 6), 0], opacity: [0.55, 0.85, 0.55] }}
            transition={{ duration: 3.2 + i * 0.4, delay: c.delay, repeat: Infinity, ease: "easeInOut" }}
          >
            <span style={{ color: c.color }} className="text-xl font-bold leading-none">{c.symbol}</span>
            <span className="text-white/50 text-[10px] font-semibold">{c.name}</span>
            <span className="text-red-400/80 text-[9px]">{c.status}</span>
          </motion.div>
        ))}
      </div>

      {/* Divider wall */}
      <div className="flex-shrink-0 flex flex-col items-center gap-1 self-stretch justify-center px-1">
        {[0,1,2,3,4].map(i => (
          <motion.div
            key={i}
            className="w-0.5 rounded-full bg-red-500/40"
            style={{ height: "14px" }}
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 1.5, delay: i * 0.15, repeat: Infinity }}
          />
        ))}
      </div>

      {/* API access glass card (blocked) */}
      <motion.div
        className="flex-shrink-0 rounded-xl border backdrop-blur-sm px-4 py-3 flex flex-col items-center gap-1.5"
        style={{ background: "linear-gradient(135deg, rgba(239,68,68,0.12), rgba(239,68,68,0.05))" }}
        animate={{ borderColor: ["rgba(239,68,68,0.25)", "rgba(239,68,68,0.6)", "rgba(239,68,68,0.25)"] }}
        transition={{ duration: 2.2, repeat: Infinity }}
      >
        <motion.div
          className="text-2xl leading-none"
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          ⛔
        </motion.div>
        <div className="text-[11px] font-mono text-red-300/70 font-semibold">API Access</div>
        <div className="text-[9px] text-red-500/55">Requires USD card</div>
      </motion.div>
    </div>
  );
}

// ─── Section badge + header ───────────────────────────────────────────────────
function SectionHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="text-center mb-16"
    >
     
     
    
    </motion.div>
  );
}

// ─── Card data ────────────────────────────────────────────────────────────────
const CARDS = [
  {
    col: "md:col-span-2",
    glow: "#ef4444",
    title: "Subscription overload is silently bleeding you",
    desc: "Many tools, many bills, many logins — and you still can't do everything you need in one session. You're not buying outcomes. You're spending more time managing than building.",
    tag: "Average creator maintains 5+ paid subscriptions",
    visual: <SubscriptionVisual />,
    visualHeight: "h-36",
  },
  {
    col: "md:col-span-1",
    glow: "#6366f1",
    title: "You build everywhere. You own nothing.",
    desc: "Prompts in Notion. Workflows in Make. Assets in Canva. There's no single home for your AI work — no way to monetize it.",
    tag: "Scattered creation never compounds into income",
    visual: <ScatteredVisual />,
    visualHeight: "h-36",
  },
  {
    col: "md:col-span-1",
    glow: "#8b5cf6",
    title: "You pay for everything. You actually use very little.",
    desc: "New models ship every week. You barely explored the last one before the next launched. Billed for full access you'll never fully use.",
    tag: "Most users utilize less than 30% of what they pay for",
    visual: <UnusedVisual />,
    visualHeight: "h-28",
  },
  {
    col: "md:col-span-2",
    glow: "#f59e0b",
    title: "Your best creation makes everyone money except you.",
    desc: "You cracked a prompt that produces stunning results every time. You built a workflow that saves 10 hours a week. It sits in a folder. Your best creations are being given away for free.",
    tag: "Skills and creations never become income",
    visual: <OthersEarnVisual />,
    visualHeight: "h-32",
  },
];

// ─── Main export ──────────────────────────────────────────────────────────────
export default function ProblemSection() {
  return (
    <section className="relative w-full bg-[#04060f] text-white px-6 md:px-16 py-24 overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] rounded-full bg-violet-700/6 blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/5 w-[400px] h-[400px] rounded-full bg-blue-600/6 blur-[140px] pointer-events-none" />
      <div className="absolute top-2/3 left-2/3 w-[300px] h-[300px] rounded-full bg-fuchsia-700/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative">
        <SectionHeader />

        {/* Bento grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5" style={{ perspective: "1200px" }}>
          {CARDS.map((card, i) => (
            <motion.div
              key={i}
              className={card.col}
              initial={{ opacity: 0, y: 48 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard glowColor={card.glow} className="h-full min-h-[300px]">
                <div className="flex flex-col h-full gap-4">
                  {/* Illustration */}
                  <div className={cn("w-full overflow-hidden flex-shrink-0", card.visualHeight)}>
                    {card.visual}
                  </div>
                  {/* Text */}
                  <div className="flex flex-col flex-1 justify-end gap-2">
                    <h3 className="text-lg md:text-xl font-bold text-white leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-white/50 text-sm leading-relaxed">{card.desc}</p>
                    <span
                      className="self-start mt-1 text-[10px] px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.04] text-white/45 whitespace-nowrap"
                    >
                      {card.tag}
                    </span>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          ))}

          {/* Full-width billing card */}
          <motion.div
            className="md:col-span-3"
            initial={{ opacity: 0, y: 48 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            <TiltCard glowColor="#3b82f6" className="min-h-[220px]">
              <div className="flex flex-col md:flex-row gap-8 h-full">
                {/* Text side */}
                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <h3 className="text-xl md:text-2xl font-bold text-white leading-snug">
                      USD billing and API access — the wall every builder hits when they want to experiment.
                    </h3>
                    <p className="text-white/50 text-sm leading-relaxed">
                      International payments, forex markup, and friction make experimentation expensive. Builders face unnecessary barriers before even starting.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "USD-only billing",
                      "International cards required",
                      "Forex markup",
                      "Minimum spend limits",
                      "API experimentation cost",
                    ].map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] px-3 py-1.5 rounded-lg border border-white/10 bg-white/[0.04] text-white/45 whitespace-nowrap"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                {/* Visual side */}
                <div className="md:w-80 flex-shrink-0 flex items-center">
                  <BillingVisual />
                </div>
              </div>
            </TiltCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
