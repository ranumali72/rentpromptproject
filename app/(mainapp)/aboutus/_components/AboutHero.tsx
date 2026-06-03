"use client";

import { useEffect, useMemo, useState } from "react";
import { useReducedMotion, motion } from "framer-motion";
import { Icons } from "@/components/Icons";

/* Long, aspirational tagline matching the Antigravity hero vibe.
   "Experience liftoff with the next-gen..." — longer, ownable, premium. */
const HEADLINE = "Experience liftoff with the next-gen AI platform your teams can actually own and run.";

// Cadence for the word-by-word "typing" reveal.
const WORD_STEP = 0.13; // seconds between words

export default function AboutHero() {
  const reduced = useReducedMotion() ?? false;

  // Scattered colorful dots for the Antigravity-style particle background.
  // Subtle floating animation gives "liftoff" / antigravity movement without being distracting.
  const dots = useMemo(() => {
    // More dots, varied sizes and positions to closely match the scattered colorful particles in the Antigravity hero reference.
    return Array.from({ length: 42 }, (_, i) => {
      const seed = i * 98765 + 17;
      const left = ((seed * 5) % 96) + 2;
      const top = ((seed * 9) % 84) + 3;
      const size = 1.8 + ((i * 3) % 6) * 0.85;
      const palette = ['#c084fc', '#fb923c', '#60a5fa', '#fde047', '#f472b6', '#a78bfa', '#f43f5e', '#a5b4fc'];
      const color = palette[i % palette.length];
      return {
        left: `${left.toFixed(2)}%`,
        top: `${top.toFixed(2)}%`,
        size: Number(size.toFixed(1)),
        color,
        opacity: 0.28 + ((i * 11) % 22) / 100,
        dur: (3.5 + (i % 5) * 0.6).toFixed(1),
        delay: (-(i % 8) * 0.5).toFixed(1),
      };
    });
  }, []);

  const headlineWords = HEADLINE.split(' ');
  const typingDone = reduced ? 0 : headlineWords.length * WORD_STEP;

  // Stagger entrance for the buttons after the headline finishes "typing".
  const [showCta, setShowCta] = useState(reduced);

  useEffect(() => {
    if (reduced) return;
    const t = setTimeout(() => setShowCta(true), typingDone * 1000 + 250);
    return () => clearTimeout(t);
  }, [reduced, typingDone]);

  return (
    <section
      className="relative overflow-hidden pt-16 pb-28 text-[#f5f1ea] max-[720px]:pt-14 max-[720px]:pb-20"
      style={{ backgroundColor: '#0a0414' }}
    >
      {/* Antigravity-style floating dots (colored particles) — read like stars on the deep background */}
      <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
        <style>{`
          @keyframes ag-float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-14px); }
          }
          @keyframes ag-caret {
            0%, 49% { opacity: 1; }
            50%, 100% { opacity: 0; }
          }
        `}</style>
        {dots.map((d, idx) => (
          <div
            key={idx}
            className="absolute rounded-full"
            style={{
              left: d.left,
              top: d.top,
              width: d.size,
              height: d.size,
              backgroundColor: d.color,
              opacity: Math.min(0.65, d.opacity + 0.25),
              animation: `ag-float ${d.dur}s ease-in-out ${d.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* Centered content — clean, airy, lots of breathing room like the Antigravity hero */}
      <div className="relative z-[2] mx-auto max-w-[1080px] px-6 text-center max-[720px]:px-4">
        <motion.div
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto"
        >
          {/* Small centered brand mark (like Google Antigravity logo in the hero) */}
          <div className="mb-10 flex justify-center">
            <Icons.betalogo className="h-5 w-auto fill-[#f5f1ea] max-[720px]:h-[18px]" />
          </div>

          {/* Long, aspirational headline that reveals one word at a time — like it is being typed,
              with a blinking caret trailing the last word. */}
          <h1
            className="mx-auto max-w-[19ch] text-[clamp(48px,7.6vw,96px)] font-semibold leading-[0.93] tracking-[-0.035em] text-[#f5f1ea]"
            style={{ fontFamily: 'var(--font-business-body), Inter, system-ui, sans-serif' }}
          >
            {headlineWords.map((word, i) => {
              const delay = reduced ? 0 : i * WORD_STEP;
              const isPunch = i >= headlineWords.length - 4; // "actually own and run." gets the brand pop
              return (
                <motion.span
                  key={i}
                  initial={reduced ? { opacity: 1 } : { opacity: 0, y: 6, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.28, delay, ease: [0.22, 1, 0.36, 1] }}
                  className={`inline-block ${isPunch ? 'text-[#a78bfa]' : ''}`}
                >
                  {word}{' '}
                </motion.span>
              );
            })}
            {/* Blinking caret — appears as the typing reveal finishes */}
            <motion.span
              aria-hidden
              initial={reduced ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2, delay: typingDone }}
              className="ml-1 inline-block h-[0.82em] w-[3px] translate-y-[0.06em] rounded-full bg-[#a78bfa] align-middle"
              style={{ animation: `ag-caret 1.05s steps(1) ${typingDone + 0.2}s infinite` }}
            />
          </h1>

          {/* One clean line — fades in once the headline finishes typing */}
          <motion.p
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={showCta ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-8 max-w-[560px] text-[clamp(16px,1.5vw,19px)] leading-[1.5] text-[#cdc8e0] max-[720px]:mt-6"
          >
            Deploy production-ready AI products in a day — on your own cloud.
          </motion.p>

          {/* Scannable proof chips instead of a dense paragraph */}
          <motion.div
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={showCta ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-6 flex max-w-[640px] flex-wrap items-center justify-center gap-x-6 gap-y-2.5"
          >
            {["Self-hostable", "Deploy in 24h", "No vendor lock-in", "Built for production"].map((f) => (
              <span key={f} className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[#cdc8e0]">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                {f}
              </span>
            ))}
          </motion.div>

          {/* Two buttons matching the dark business theme (cream primary + ghost secondary) */}
          <div className={`mt-9 flex flex-wrap items-center justify-center gap-3 transition-opacity duration-500 ${showCta ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <a
              href="#what-we-build"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#f5f1ea] px-7 py-[13px] text-[13.5px] font-semibold text-[#0a0414] shadow-sm transition active:scale-[0.985] hover:bg-white"
            >
              See what we build
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </a>

            <a
              href="/business/products"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-[13px] text-[13.5px] font-medium text-[#f5f1ea] transition hover:border-white/25 hover:bg-white/10"
            >
              Browse the catalogue
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
