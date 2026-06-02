"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TESTIMONIALS } from "../_data";
import { FmtEm } from "./ui";

const EASE = [0.22, 1, 0.36, 1] as const;
const DURATION = 6500;

export default function Testimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((v) => (v + 1) % TESTIMONIALS.length), DURATION);
    return () => clearTimeout(t);
  }, [i, paused]);

  const t = TESTIMONIALS[i];
  const go = (n: number) => setI((n + TESTIMONIALS.length) % TESTIMONIALS.length);

  return (
    <div
      className="relative mt-12 overflow-hidden rounded-2xl border border-white/10 bg-[#120822] p-12 max-[720px]:p-7"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full opacity-60 blur-3xl"
        style={{ background: "radial-gradient(circle,rgba(167,139,250,0.3),transparent 70%)" }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute left-8 top-2 select-none font-display text-[180px] italic leading-none text-[#a78bfa] opacity-[0.08]"
      >
        &ldquo;
      </span>

      <div className="relative z-[2] min-h-[210px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            <p className="mb-8 max-w-[900px] font-display text-[clamp(22px,2.8vw,32px)] font-normal leading-[1.35] tracking-[-0.015em] text-[#f5f1ea]">
              <FmtEm text={t.quote} />
            </p>
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#a78bfa] to-[#7c5cde] font-display text-xl font-medium text-[#0a0414] shadow-[0_10px_30px_-10px_rgba(167,139,250,0.8)]">
                {t.initials}
              </div>
              <div>
                <div className="mb-1 text-[15px] font-semibold text-[#f5f1ea]">{t.author}</div>
                <div className="text-[13px] text-[#9892b0]">
                  <em className="not-italic font-medium text-[#a78bfa]">{t.org}</em> · {t.role}
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="relative z-[2] mt-10 flex items-start justify-between gap-4">
        <div className="flex flex-1 flex-wrap gap-2">
          {TESTIMONIALS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => go(idx)}
              className="relative h-[3px] w-6 overflow-hidden rounded-full bg-white/15"
              aria-label={`Slide ${idx + 1}`}
            >
              {idx === i && !paused && (
                <motion.span
                  key={i}
                  className="absolute inset-y-0 left-0 bg-[#a78bfa]"
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: DURATION / 1000, ease: "linear" }}
                />
              )}
              {idx === i && paused && <span className="absolute inset-0 bg-[#a78bfa]" />}
            </button>
          ))}
        </div>
        <div className="flex shrink-0 gap-2">
          {[
            { d: "M19 12H5M12 19l-7-7 7-7", fn: () => go(i - 1), label: "Previous" },
            { d: "M5 12h14M13 5l7 7-7 7", fn: () => go(i + 1), label: "Next" },
          ].map((b) => (
            <button
              key={b.label}
              onClick={b.fn}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-[#f5f1ea] transition-colors hover:bg-[#f5f1ea] hover:text-[#0a0414]"
              aria-label={b.label}
            >
              <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2}>
                <path d={b.d} />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
