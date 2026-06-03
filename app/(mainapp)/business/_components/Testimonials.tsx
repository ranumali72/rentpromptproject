"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TESTIMONIALS } from "../_data";
import { FmtEm } from "./ui";

const EASE = [0.22, 1, 0.36, 1] as const;
const DURATION = 7200;

function LogoMark({ src, org, initials, size = "md" }: { src?: string; org: string; initials: string; size?: "md" | "lg" }) {
  const [failed, setFailed] = useState(false);
  const pad = size === "lg" ? "p-2" : "p-1.5";

  if (!src || failed) {
    return <span className="font-display text-[16px] font-semibold text-[#0a0414]">{initials}</span>;
  }

  return (
    <img
      src={src}
      alt={`${org} logo`}
      className={`h-full w-full object-contain ${pad}`}
      onError={() => setFailed(true)}
    />
  );
}

export default function Testimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = TESTIMONIALS.length;

  const go = useCallback((n: number) => setI((n + total) % total), [total]);
  const next = useCallback(() => go(i + 1), [go, i]);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((v) => (v + 1) % total), DURATION);
    return () => clearTimeout(t);
  }, [i, paused, total]);

  const t = TESTIMONIALS[i];

  return (
    <div
      className="relative mt-12 overflow-hidden py-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      <div className="relative mx-auto max-w-[1180px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="relative min-h-[520px] max-[900px]:flex max-[900px]:min-h-0 max-[900px]:flex-col max-[900px]:gap-5"
          >
            <div className="relative h-[520px] w-[78%] overflow-hidden max-[900px]:order-2 max-[900px]:h-auto max-[900px]:w-full max-[900px]:overflow-visible">
              <div
                aria-hidden
                className="absolute inset-0 bg-cover bg-center max-[900px]:hidden"
                style={{ backgroundImage: `url(${t.imageUrl})` }}
              />
              <div className="absolute inset-0 bg-black/10 max-[900px]:hidden" />

              <div className="absolute bottom-8 left-8 w-[238px] rounded-[16px] bg-[#1c1c1b] p-7 shadow-[0_24px_60px_-35px_rgba(0,0,0,0.85)] max-[900px]:static max-[900px]:w-full max-[900px]:p-6">
                <div className="mb-7 flex h-[54px] w-[54px] items-center justify-center overflow-hidden rounded-full bg-white">
                  <LogoMark src={t.logoUrl} org={t.org} initials={t.initials} size="lg" />
                </div>
                <div className="text-[22px] font-extrabold leading-[1.08] tracking-[-0.02em] text-[#a78bfa]">
                  {t.author}
                </div>
                <div className="mt-2 text-[14px] font-semibold text-white">{t.role}</div>
                <div className="mt-8 text-[15px] font-semibold text-white">{t.location || t.org}</div>
              </div>

              <div className="absolute bottom-6 left-[235px] flex items-center gap-3 max-[900px]:static max-[900px]:mt-5">
                <span className="font-mono text-[15px] uppercase tracking-[0.22em] text-white">Next</span>
                <button
                  onClick={next}
                  className="flex h-[54px] w-[54px] items-center justify-center rounded-full bg-[#4b43ad] text-white shadow-[0_18px_38px_-16px_rgba(75,67,173,0.9)] transition-transform hover:scale-105"
                  aria-label="Next testimonial"
                >
                  <svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke="currentColor" strokeWidth={2.5}>
                    <path d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="absolute right-0 top-[50%] z-[2] w-[420px] -translate-y-1/2 rounded-[20px] bg-[#4b43ad] p-9 text-white shadow-[0_24px_70px_-35px_rgba(0,0,0,0.8)] max-[900px]:relative max-[900px]:right-auto max-[900px]:top-auto max-[900px]:order-1 max-[900px]:mt-0 max-[900px]:w-full max-[900px]:translate-y-0 max-[900px]:p-7">
              <span
                aria-hidden
                className="mb-5 block font-sans text-[78px] font-black leading-[0.65] text-white"
              >
                &ldquo;
              </span>
              <p className="max-w-[310px] font-sans text-[16px] font-bold leading-[1.65] tracking-[0.01em] text-white max-[900px]:max-w-none max-[520px]:text-[14px]">
                <FmtEm text={t.quote} />
              </p>
              <div className="mt-7 text-[16px] font-extrabold text-white">{t.org}</div>
              <span
                aria-hidden
                className="absolute bottom-5 right-8 font-sans text-[78px] font-black leading-[0.55] text-white"
              >
                &rdquo;
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
