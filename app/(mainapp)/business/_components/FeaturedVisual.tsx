"use client";

import { motion } from "framer-motion";

const loop = (duration: number, delay = 0) => ({
  duration,
  ease: "easeInOut" as const,
  repeat: Infinity,
  delay,
});

/**
 * Abstract animated "product preview" that fills the lower half of the
 * featured bento card so it never leaves dead space.
 */
export default function FeaturedVisual({ accent = "#a78bfa" }: { accent?: string }) {
  return (
    <div className="relative mt-6 flex-1 overflow-hidden rounded-xl border border-white/10 bg-[#0c0518]/70">
      {/* grid + glow */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.05) 1px,transparent 1px)",
          backgroundSize: "26px 26px",
          maskImage: "radial-gradient(ellipse at 30% 0%,#000 30%,transparent 80%)",
          WebkitMaskImage: "radial-gradient(ellipse at 30% 0%,#000 30%,transparent 80%)",
        }}
      />
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-60 blur-3xl"
        style={{ background: `radial-gradient(circle, ${accent}55, transparent 70%)` }}
      />

      <div className="relative flex h-full flex-col justify-between p-4">
        {/* window header */}
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-white/25" />
          <span className="h-2 w-2 rounded-full bg-white/20" />
          <span className="h-2 w-2 rounded-full bg-white/15" />
          <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#9892b0]">
            live preview
          </span>
          <span className="ml-auto flex items-center gap-1.5">
            <motion.span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: "#4ade80" }}
              animate={{ opacity: [1, 0.3, 1] }}
              transition={loop(1.6)}
            />
            <span className="font-mono text-[9px] uppercase tracking-wider text-[#4ade80]">running</span>
          </span>
        </div>

        {/* animated metric rows */}
        <div className="my-4 space-y-2.5">
          {[82, 64, 93].map((w, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="h-7 w-7 shrink-0 rounded-lg border border-white/10 bg-white/[0.04]" />
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.span
                  className="block h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${accent}, #f59e0b)` }}
                  animate={{ width: [`${w - 25}%`, `${w}%`, `${w - 25}%`] }}
                  transition={loop(3, i * 0.4)}
                />
              </div>
            </div>
          ))}
        </div>

        {/* equaliser footer */}
        <div className="flex items-end justify-between">
          <div className="flex items-end gap-[3px]">
            {[55, 90, 40, 100, 70, 85, 50, 95, 60].map((h, i) => (
              <motion.span
                key={i}
                className="w-1.5 rounded-sm"
                style={{ background: accent, opacity: 0.8 }}
                animate={{ height: [6, (h / 100) * 30, 6] }}
                transition={loop(1.5, i * 0.1)}
              />
            ))}
          </div>
          <span className="font-mono text-[10px]" style={{ color: accent }}>
            ◍ self-hostable
          </span>
        </div>
      </div>
    </div>
  );
}
