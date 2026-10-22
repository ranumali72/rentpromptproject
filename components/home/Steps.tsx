"use client";

import React, { useState, useEffect, useCallback, useLayoutEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { User, Rocket, Trophy, ShieldCheck } from "lucide-react";
import { useUser } from "@/app/context/UserContext";

const AUTO_ADVANCE_MS = 3000;

const STEPS = [
  {
    id: "01",
    color: "#7c3aed",
    tag: "STEP 01 · SIGNUP",
    label: "Sign up",
    title: "Sign up in seconds and get 10 free Joules",
    desc: "No credit card. No commitments. Create your free account and receive starter Joules instantly.",
    highlight: "In seconds, no card needed",
    href: "/sign-up",
    // Already have an account — sending them to sign-up just bounces them to sign-in.
    loggedInHref: "/pricing",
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
  const { user } = useUser();
  const [current, setCurrent] = useState(0);
  const [progress, setProgress] = useState(0);
  const [cardHeight, setCardHeight] = useState<number | null>(null);
  const measureRefs = useRef<(HTMLDivElement | null)[]>([]);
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

  useLayoutEffect(() => {
    const measure = () => {
      const heights = measureRefs.current
        .map((node) => node?.offsetHeight ?? 0)
        .filter((height) => height > 0);

      if (heights.length) {
        setCardHeight(Math.max(...heights));
      }
    };

    measure();

    const observer = new ResizeObserver(measure);
    measureRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });

    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const renderCardContent = (item: (typeof STEPS)[number]) => (
    <div className="flex h-full flex-col items-start gap-8 sm:flex-row">
      <div className="flex min-w-0 flex-1 flex-col">
        <span
          className="text-[11px] font-bold uppercase tracking-[0.2em]"
          style={{ color: item.color }}
        >
          {item.tag}
        </span>

        <h3 className="mt-4 text-2xl font-bold leading-snug text-white md:text-3xl">
          {item.title}
        </h3>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-gray-400 md:text-base">
          {item.desc}
        </p>

        <Link
          href={user && item.loggedInHref ? item.loggedInHref : item.href}
          className="mt-6 inline-flex w-fit max-w-full items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold leading-tight text-white transition-opacity hover:opacity-80 sm:px-5 sm:py-2.5 sm:text-sm"
          style={{ backgroundColor: `${item.color}dd` }}
        >
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span className="break-words">{item.highlight}</span>
        </Link>
      </div>

      <div
        className="flex h-28 w-28 shrink-0 items-center justify-center self-center rounded-3xl sm:h-36 sm:w-36 sm:self-start md:h-44 md:w-44"
        style={{
          background: `radial-gradient(circle at 40% 40%, ${item.color}40, ${item.color}10)`,
          border: `1.5px solid ${item.color}40`,
          boxShadow: `0 0 60px ${item.color}30`,
        }}
      >
        <item.Icon
          className="h-12 w-12 sm:h-16 sm:w-16 md:h-20 md:w-20"
          style={{
            color: item.color,
            filter: `drop-shadow(0 0 16px ${item.color}88)`,
          }}
        />
      </div>
    </div>
  );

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
              aria-label={`Go to step ${i + 1}: ${s.title}`}
              aria-current={current === i ? "step" : undefined}
              className="flex w-full flex-col items-center gap-3 text-left group flex-1 lg:flex-none lg:flex-row lg:items-start lg:gap-5"
            >
              {/* Number circle + connector line */}
              <div className="flex flex-col items-center">
                <motion.div
                  animate={{
                    borderColor: current === i ? s.color : "#374151",
                    color: current === i ? s.color : "#6b7280",
                    // Same hue at alpha 0 rather than "transparent", which motion can't interpolate.
                    backgroundColor: current === i ? `${s.color}20` : `${s.color}00`,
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
                      // backgroundImage, not the background shorthand: motion treats
                      // `background` as a color and refuses to interpolate gradients.
                      backgroundImage:
                        current > i
                          ? `linear-gradient(to bottom, ${s.color}, ${STEPS[i + 1].color})`
                          // Flat gradient for the idle state so both ends have the same shape.
                          : "linear-gradient(to bottom, #1f2937, #1f2937)",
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
          <div className="relative w-full">
            <div
              className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0f0a1e] min-h-[200px]"
              style={cardHeight ? { height: `${cardHeight}px` } : undefined}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={current}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="absolute inset-0 p-8 md:p-12"
                >
                  <div
                    className="absolute -top-20 -right-20 h-72 w-72 rounded-full opacity-20 blur-3xl pointer-events-none"
                    style={{ background: step.color }}
                  />
                  <div
                    className="absolute bottom-0 left-0 h-1 w-full opacity-40 pointer-events-none"
                    style={{ background: `linear-gradient(to right, transparent, ${step.color}, transparent)` }}
                  />

                  {renderCardContent(step)}
                </motion.div>
              </AnimatePresence>

              <div className="absolute bottom-0 left-0 w-full h-1 rounded-b-3xl overflow-hidden bg-white/5">
                <div
                  className="h-full transition-none rounded-b-3xl"
                  style={{ width: `${progress}%`, backgroundColor: step.color }}
                />
              </div>
            </div>

            <div className="pointer-events-none absolute left-0 top-0 -z-10 w-full opacity-0" aria-hidden="true">
              {STEPS.map((item, index) => (
                <div
                  key={item.id}
                  ref={(node) => {
                    measureRefs.current[index] = node;
                  }}
                  className="rounded-3xl border border-white/10 bg-[#0f0a1e] p-8 md:p-12"
                >
                  {renderCardContent(item)}
                </div>
              ))}
            </div>
          </div>

          
        </div>
      </div>
    </section>
  );
}
