"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { User, Wallet, Rocket, Trophy, ShieldCheck } from "lucide-react";

const AUTO_ADVANCE_MS = 3000;

const STEPS = [
  {
    id: "01",
    color: "#7c3aed",
    tag: "STEP 01 · SIGNUP",
    label: "Sign up",
    title: "Sign up in seconds and get 25 free Joules",
    desc: "No credit card. No commitments. Create your free account and receive starter Joules instantly.",
    highlight: "In seconds, no card needed",
    href: "/sign-up",
    Icon: User,
  },
  // {
  //   id: "02",
  //   color: "#0ea5e9",
  //   tag: "STEP 02 · LOAD UP",
  //   label: "Load up",
  //   title: "Load up in your currency",
  //   desc: "Buy Joules in INR via UPI or in USD via card. No international card required. Your Joule balance works across the platform and doesn't expire.",
  //   highlight: "→ INR via UPI · USD via card",
  //   href: "/pricing",
  //   Icon: Wallet,
  // },
  {
    id: "02",
    color: "#10b981",
    tag: "STEP 02 · CREATE",
    label: "Create",
    title: "Create, learn, or ship something",
    desc: "Run any model. Compare outputs. Take a free course. List your prompts or agents. Post or crack a bounty. Build a no-code AI app.",
    highlight: "→ Everything in one place",
    href: "/generate",
    Icon: Rocket,
  },
  {
    id: "03",
    color: "#f59e0b",
    tag: "STEP 03 · EARN",
    label: "Earn",
    title: "Earn. Cash out. Repeat.",
    desc: "Your assets earn Joules every time they're used. Win a battle, crack a bounty or play games — earn Joules. Withdraw to your bank anytime, in your currency.",
    highlight: "0% commission on rewards. Always.",
    href: "/payout",
    Icon: Trophy,
  },
];

export default function FourStepsSection() {
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);
  const step = STEPS[current];

  const goToStep = useCallback((i: number) => {
    setCurrent(i);
    setProgress(0);
  }, []);

  useEffect(() => {
    setProgress(0);
    const startTime = Date.now();

    const tick = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min((elapsed / AUTO_ADVANCE_MS) * 100, 100);
      setProgress(pct);
    }, 30);

    const advance = setTimeout(() => {
      setCurrent((prev) => (prev + 1) % STEPS.length);
      setProgress(0);
    }, AUTO_ADVANCE_MS);

    return () => {
      clearInterval(tick);
      clearTimeout(advance);
    };
  }, [current]);

  return (
    <section className="w-full px-6 py-16 text-white md:px-20 md:py-24">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-16">
        <h2 className="text-4xl md:text-6xl font-bold leading-tight tracking-tight">
          Zero to{" "}
          <span className="text-violet-400">your first Joule earned </span> 
          {/* <br className="hidden md:block" /> */}
          <br />
          Faster than you think.
        </h2>
        <p className="text-gray-400 mt-5 text-sm md:text-lg max-w-2xl leading-relaxed">
          No credit card required to start. Thousands of builders are already
          inside — here&apos;s exactly how you go from signup to earning on day
          one.
        </p>
      </div>

      {/* Two-column layout */}
      <div className="max-w-6xl mx-auto flex flex-col gap-10 lg:flex-row lg:gap-16 items-stretch">

        {/* Left: Vertical step list */}
        <div className="flex w-full flex-row gap-0 shrink-0 lg:w-52 lg:flex-col">
          {STEPS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => goToStep(i)}
              className="flex w-full flex-col items-center gap-3 text-left group flex-1 lg:flex-none lg:flex-row lg:items-start lg:gap-5"
            >
              {/* Number circle + connector line */}
              <div className="flex flex-col items-center">
                <motion.div
                  animate={{
                    borderColor: current === i ? s.color : "#374151",
                    color: current === i ? s.color : "#6b7280",
                    backgroundColor: current === i ? `${s.color}20` : "transparent",
                    scale: current === i ? 1.1 : 1,
                  }}
                  transition={{ duration: 0.3 }}
                  className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold border-2 shrink-0"
                >
                  {s.id}
                </motion.div>
                {i < STEPS.length - 1 && (
                  <motion.div
                    animate={{
                      background:
                        current > i
                          ? `linear-gradient(to bottom, ${s.color}, ${STEPS[i + 1].color})`
                          : "#1f2937",
                    }}
                    transition={{ duration: 0.4 }}
                    className="w-px flex-1 min-h-[40px] lg:min-h-[52px]"
                  />
                )}
              </div>

              {/* Label */}
              <span
                style={{ color: current === i ? s.color : "#6b7280" }}
                className="mt-2.5 hidden text-base font-semibold transition-colors duration-300 lg:block"
              >
                {s.label}
              </span>
            </button>
          ))}
        </div>

        {/* Right: Content card */}
        <div className="flex-1 w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="relative rounded-3xl border border-white/10 bg-[#0f0a1e] p-8 md:p-12 overflow-hidden min-h-[460px] sm:min-h-[430px] md:min-h-[360px] lg:min-h-[320px]"
            >
              {/* Background glow top-right */}
              <div
                className="absolute -top-20 -right-20 w-72 h-72 rounded-full blur-3xl opacity-20 pointer-events-none"
                style={{ background: step.color }}
              />
              {/* Subtle bottom glow */}
              <div
                className="absolute bottom-0 left-0 w-full h-1 opacity-40 pointer-events-none"
                style={{ background: `linear-gradient(to right, transparent, ${step.color}, transparent)` }}
              />

              <div className="flex h-full flex-col gap-8 sm:flex-row items-start">
                {/* Text content */}
                <div className="flex flex-1 min-w-0 flex-col">
                  <span
                    className="text-[11px] font-bold uppercase tracking-[0.2em]"
                    style={{ color: step.color }}
                  >
                    {step.tag}
                  </span>

                  <h3 className="mt-4 min-h-[5rem] text-2xl font-bold leading-snug text-white sm:min-h-[5.5rem] md:min-h-[4.5rem] md:text-3xl">
                    {step.title}
                  </h3>

                  <p className="mt-4 min-h-[4.5rem] max-w-md text-sm leading-relaxed text-gray-400 line-clamp-3 md:min-h-[4.75rem] md:text-base">
                    {step.desc}
                  </p>

                  <Link
                    href={step.href}
                    className="mt-6 inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-80"
                    style={{ backgroundColor: `${step.color}dd` }}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {step.highlight}
                  </Link>
                </div>

                {/* Icon illustration */}
                <motion.div
                  key={current}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.35, ease: "easeOut" }}
                  className="shrink-0 w-36 h-36 md:w-44 md:h-44 rounded-3xl flex items-center justify-center self-center sm:self-start"
                  style={{
                    background: `radial-gradient(circle at 40% 40%, ${step.color}40, ${step.color}10)`,
                    border: `1.5px solid ${step.color}40`,
                    boxShadow: `0 0 60px ${step.color}30`,
                  }}
                >
                  <step.Icon
                    className="w-16 h-16 md:w-20 md:h-20"
                    style={{
                      color: step.color,
                      filter: `drop-shadow(0 0 16px ${step.color}88)`,
                    }}
                  />
                </motion.div>
              </div>

              {/* Auto-advance progress bar */}
              <div className="absolute bottom-0 left-0 w-full h-1 rounded-b-3xl overflow-hidden bg-white/5">
                <div
                  className="h-full transition-none rounded-b-3xl"
                  style={{ width: `${progress}%`, backgroundColor: step.color }}
                />
              </div>
            </motion.div>
          </AnimatePresence>

          
        </div>
      </div>
    </section>
  );
}
