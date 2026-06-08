"use client";

import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

const MODELS = [
  {
    num: "01",
    key: "cloud",
    title: "Cloud Hosted",
    tag: "Live in under an hour",
    desc: "Managed end-to-end by us. Nothing to provision, nothing to babysit. Ideal for teams with no infrastructure to spare who just want the outcome.",
    points: ["Zero ops overhead", "Automatic updates", "99.9% uptime SLA"],
    icon: "M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z",
  },
  {
    num: "02",
    key: "self",
    title: "Self-Hosted",
    tag: "Your VPC, your rules",
    desc: "Docker or Kubernetes inside your own cloud account. You hold the keys; we help with rollouts, upgrades and runbooks whenever you want them.",
    points: ["Docker & Kubernetes", "Your cloud account", "Guided upgrades"],
    icon: "M2 2h20v8H2zM2 14h20v8H2zM6 6h.01M6 18h.01",
  },
  {
    num: "03",
    key: "onprem",
    title: "On-Premise",
    tag: "Air-gapped & sovereign",
    desc: "Hardware-attested, fully air-gapped deployments for regulated industries. Data never crosses your perimeter — compliance signs off fast.",
    points: ["Air-gap ready", "Hardware attested", "Sovereign data"],
    icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  },
  {
    num: "04",
    key: "white",
    title: "White-Label",
    tag: "Resell as your own",
    desc: "Your brand, your domain, your pricing. Ship the entire RentPrompts stack to your own customers as if you built it yourself.",
    points: ["Your brand & domain", "Your pricing", "Full reseller rights"],
    icon: "M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82zM7 7h.01",
  },
];

/* ─── Shared card content ──────────────────────────────────────────────────── */
function ModelCard({ m }: { m: typeof MODELS[0] }) {
  return (
    <>
      <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f59e0b]/10 text-[#f59e0b] ring-1 ring-[#f59e0b]/30">
        <svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth={1.7}>
          <path d={m.icon} />
        </svg>
      </span>
      <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#f59e0b]">{m.tag}</div>
      <h4 className="mt-2 font-display text-[26px] font-medium tracking-tight text-[#f5f1ea]">{m.title}</h4>
      <p className="mt-3 text-[15px] leading-relaxed text-[#cdc8e0]">{m.desc}</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {m.points.map((p) => (
          <span
            key={p}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-[13px] text-[#f5f1ea]"
          >
            <svg viewBox="0 0 24 24" width={13} height={13} fill="none" stroke="currentColor" strokeWidth={2.4} className="text-[#f59e0b]">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            {p}
          </span>
        ))}
      </div>
    </>
  );
}

/* ─── Mobile carousel ──────────────────────────────────────────────────────── */
function MobileCarousel() {
  const [active, setActive] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const dragStartX = useRef(0);

  const go = (next: number) => {
    setActive(((next % MODELS.length) + MODELS.length) % MODELS.length);
  };

  // Reset and restart the auto-advance timer
  const resetTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setActive((i) => (i + 1) % MODELS.length);
    }, 3500);
  };

  // Auto-play on mount
  useEffect(() => {
    resetTimer();
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tap = (next: number) => {
    go(next);
    resetTimer(); // restart timer on manual interaction
  };

  return (
    <div className="mt-9 lg:hidden">
      {/* Card — no overflow-hidden so content never clips during transition */}
      <div
        className="relative rounded-2xl border border-white/10 bg-[#0c0518]/70 p-6"
        onPointerDown={(e) => { dragStartX.current = e.clientX; }}
        onPointerUp={(e) => {
          const dx = e.clientX - dragStartX.current;
          if (Math.abs(dx) > 40) {
            tap(dx < 0 ? active + 1 : active - 1);
          }
        }}
      >
        {/* Amber glow */}
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle,rgba(245,158,11,0.22),transparent 70%)" }}
        />
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="relative"
          >
            <ModelCard m={MODELS[active]} />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dots + step counter */}
      <div className="mt-5 flex items-center justify-center gap-2.5">
        {MODELS.map((_, i) => (
          <button
            key={i}
            onClick={() => tap(i)}
            aria-label={`Go to ${MODELS[i].title}`}
            className="transition-all duration-300"
            style={{
              height: 5,
              width: i === active ? 24 : 5,
              borderRadius: 999,
              background: i === active ? "#f59e0b" : "rgba(255,255,255,0.18)",
            }}
          />
        ))}
        <span className="ml-2 font-mono text-[10px] tracking-[0.12em] text-white/25">
          {String(active + 1).padStart(2, "0")} / {String(MODELS.length).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}

/* ─── Desktop selector + detail ────────────────────────────────────────────── */
function DesktopLayout() {
  const [active, setActive] = useState(0);
  const m = MODELS[active];

  return (
    <div className="mt-11 hidden lg:grid grid-cols-[0.85fr_1.15fr] gap-3">
      {/* Selector list */}
      <div className="flex flex-col gap-1.5">
        {MODELS.map((model, i) => {
          const on = i === active;
          return (
            <button
              key={model.key}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              className="relative flex items-center gap-4 rounded-xl px-5 py-4 text-left transition-colors"
            >
              {on && (
                <motion.span
                  layoutId="delivery-active-desktop"
                  className="absolute inset-0 -z-10 rounded-xl border border-[#f59e0b]/40 bg-[#f59e0b]/10"
                  transition={{ duration: 0.32, ease: EASE }}
                />
              )}
              <span className={`font-mono text-[11px] tracking-[0.14em] ${on ? "text-[#f59e0b]" : "text-[#9892b0]"}`}>
                {model.num}
              </span>
              <span className={`font-display text-xl tracking-tight transition-colors ${on ? "text-[#f5f1ea]" : "text-[#cdc8e0]"}`}>
                {model.title}
              </span>
              <svg
                className={`ml-auto h-4 w-4 transition-all ${on ? "translate-x-0 text-[#f59e0b] opacity-100" : "-translate-x-1 text-[#9892b0] opacity-0"}`}
                viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}
              >
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </button>
          );
        })}
      </div>

      {/* Detail panel */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0c0518]/70 p-8">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-70 blur-3xl"
          style={{ background: "radial-gradient(circle,rgba(245,158,11,0.28),transparent 70%)" }}
        />
        <AnimatePresence mode="wait">
          <motion.div
            key={m.key}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.32, ease: EASE }}
            className="relative"
          >
            <ModelCard m={m} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ─── Export ────────────────────────────────────────────────────────────────── */
export default function DeliveryModels() {
  return (
    <>
      <MobileCarousel />
      <DesktopLayout />
    </>
  );
}
