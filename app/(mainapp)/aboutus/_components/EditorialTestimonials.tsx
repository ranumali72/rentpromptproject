"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TESTIMONIALS } from "../../business/_data";
import { FmtEm } from "../../business/_components/ui";

const EASE = [0.22, 1, 0.36, 1] as const;
const DURATION = 6800;

// Minimal, editorial testimonial — one large pull-quote at a time. No cards.
export default function EditorialTestimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = TESTIMONIALS.length;

  const go = useCallback((n: number) => setI((n + total) % total), [total]);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((v) => (v + 1) % total), DURATION);
    return () => clearTimeout(t);
  }, [i, paused, total]);

  const t = TESTIMONIALS[i];

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <span aria-hidden className="block font-display text-[80px] leading-[0.4] text-[#a78bfa]/30 max-[720px]:text-[60px]">
        &ldquo;
      </span>

      <AnimatePresence mode="wait">
        <motion.blockquote
          key={i}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="mt-6"
        >
          <p className="max-w-[1000px] font-display text-[clamp(24px,3.4vw,44px)] font-normal leading-[1.32] tracking-[-0.015em] text-[#f5f1ea]">
            <FmtEm text={t.quote} />
          </p>
          <footer className="mt-10 flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
            <span className="font-display text-[19px] text-[#f5f1ea]">{t.author}</span>
            <span className="text-[#5a5470]">·</span>
            <span className="text-[16px] text-[#a78bfa]">{t.org}</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#8a85a0]">
              {t.role}
              {t.location ? ` — ${t.location}` : ""}
            </span>
          </footer>
        </motion.blockquote>
      </AnimatePresence>

      <div className="mt-12 flex items-center gap-7">
        <button
          onClick={() => go(i - 1)}
          aria-label="Previous testimonial"
          className="text-[#8a85a0] transition-colors hover:text-[#f5f1ea]"
        >
          <svg viewBox="0 0 24 24" width={26} height={26} fill="none" stroke="currentColor" strokeWidth={1.5}>
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <span className="font-mono text-[12px] tracking-[0.18em] text-[#8a85a0]">
          {String(i + 1).padStart(2, "0")} <span className="text-[#5a5470]">/ {String(total).padStart(2, "0")}</span>
        </span>
        <button
          onClick={() => go(i + 1)}
          aria-label="Next testimonial"
          className="text-[#8a85a0] transition-colors hover:text-[#f5f1ea]"
        >
          <svg viewBox="0 0 24 24" width={26} height={26} fill="none" stroke="currentColor" strokeWidth={1.5}>
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
