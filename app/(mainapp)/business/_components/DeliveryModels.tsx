"use client";

import { useState } from "react";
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

export default function DeliveryModels() {
  const [active, setActive] = useState(0);
  const m = MODELS[active];

  return (
    <div className="mt-11 grid grid-cols-1 gap-3 lg:grid-cols-[0.85fr_1.15fr]">
      {/* selector */}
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
                  layoutId="delivery-active"
                  className="absolute inset-0 -z-10 rounded-xl border border-[#f59e0b]/40 bg-[#f59e0b]/10"
                  transition={{ duration: 0.35, ease: EASE }}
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
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
              >
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </button>
          );
        })}
      </div>

      {/* detail */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0c0518]/70 p-8 max-[520px]:p-6">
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
            <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f59e0b]/10 text-[#f59e0b] ring-1 ring-[#f59e0b]/30">
              <svg viewBox="0 0 24 24" width={26} height={26} fill="none" stroke="currentColor" strokeWidth={1.7}>
                <path d={m.icon} />
              </svg>
            </span>
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#f59e0b]">{m.tag}</div>
            <h4 className="mt-1.5 font-display text-3xl font-medium tracking-tight text-[#f5f1ea]">{m.title}</h4>
            <p className="mt-3 max-w-[460px] text-[15px] leading-relaxed text-[#cdc8e0]">{m.desc}</p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {m.points.map((p) => (
                <span
                  key={p}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-[13px] text-[#f5f1ea]"
                >
                  <svg viewBox="0 0 24 24" width={14} height={14} fill="none" stroke="currentColor" strokeWidth={2.4} className="text-[#f59e0b]">
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  {p}
                </span>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
