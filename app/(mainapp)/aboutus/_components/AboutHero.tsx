"use client";

import { useEffect, useMemo, useState } from "react";
import { useReducedMotion, motion } from "framer-motion";
import { Icons } from "@/components/Icons";

/* Long, aspirational tagline matching the Antigravity hero vibe.
   "Experience liftoff with the next-gen..." — longer, ownable, premium. */
const HEADLINE = "Experience liftoff with the next-gen AI platform your teams can actually own and run.";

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

  // Stagger entrance for the buttons after headline words pop in.
  const [showCta, setShowCta] = useState(reduced);

  useEffect(() => {
    if (reduced) return;
    const t = setTimeout(() => setShowCta(true), 720);
    return () => clearTimeout(t);
  }, [reduced]);

  return (
    <section
      className="relative overflow-hidden pt-16 pb-28 text-[#0f172a] max-[720px]:pt-14 max-[720px]:pb-20"
      style={{ backgroundColor: '#ffffff' }}
    >
      {/* Antigravity-style floating dots (colored particles on pure white) — more dense and visible like the reference */}
      <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
        <style>{`
          @keyframes ag-float {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-14px); }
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
            <Icons.betalogo className="h-5 w-auto fill-[#0f172a] max-[720px]:h-[18px]" />
          </div>

          {/* Long, aspirational headline — big, bold, excellent line length on white.
              Word stagger gives a subtle "assembling / liftoff" reveal. */}
          <h1
            className="mx-auto max-w-[19ch] text-[clamp(48px,7.6vw,96px)] font-semibold leading-[0.93] tracking-[-0.035em] text-[#0f172a]"
            style={{ fontFamily: 'var(--font-business-body), Inter, system-ui, sans-serif' }}
          >
            {headlineWords.map((word, i) => {
              const delay = reduced ? 0 : i * 0.045;
              const isPunch = i >= headlineWords.length - 4; // "actually own and run." gets the brand pop
              return (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
                  className={isPunch ? 'text-[#6d28d9]' : ''}
                >
                  {word}{' '}
                </motion.span>
              );
            })}
          </h1>

          {/* Two buttons matching the Antigravity hero pattern exactly (solid dark primary + subtle light secondary) */}
          <div className={`mt-11 flex flex-wrap items-center justify-center gap-3 transition-opacity duration-500 ${showCta ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <a
              href="#what-we-build"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#0f172a] px-7 py-[13px] text-[13.5px] font-semibold text-white shadow-sm transition active:scale-[0.985] hover:bg-[#1e2937]"
            >
              See what we build
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </a>

            <a
              href="/business/products"
              className="inline-flex items-center gap-2 rounded-full border border-[#0f172a]/10 bg-white px-6 py-[13px] text-[13.5px] font-medium text-[#334155] transition hover:bg-[#f8fafc] hover:border-[#0f172a]/20"
            >
              Browse the catalogue
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
