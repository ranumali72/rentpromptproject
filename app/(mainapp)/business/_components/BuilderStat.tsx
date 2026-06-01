"use client";

import { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

/*
  Loop (forever):
  0 — show "$2M of work"           wait 1.8s
  1 — red line sweeps across it    0.5s
  2 — swap to "Under $1M."         wait 2.2s
  3 — fade out "Under $1M."        → back to 0

  Red line ONLY appears in phase 1. Never on "Under $1M."
*/

const HOLD_A = 1800; // how long $2M shows
const SWEEP  = 500;  // red line sweep
const HOLD_B = 2200; // how long Under $1M shows

export default function BuilderStat() {
  const [phase, setPhase] = useState(0);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);

  const go = (fn: () => void, ms: number) => {
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(fn, ms);
  };

  useEffect(() => {
    if (phase === 0) {
      go(() => setPhase(1), HOLD_A);
    } else if (phase === 1) {
      // Red line is sweeping — wait for it then swap
      go(() => setPhase(2), SWEEP + 200);
    } else if (phase === 2) {
      // "Under $1M." is showing — hold then fade out
      go(() => setPhase(3), HOLD_B);
    } else {
      // phase 3: fade done, restart
      go(() => setPhase(0), 400);
    }
    return () => { if (t.current) clearTimeout(t.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const show2M    = phase === 0 || phase === 1;
  const showUnder = phase === 2 || phase === 3;
  const sweeping  = phase === 1;

  return (
    <div className="group relative overflow-hidden bg-[#0c0518] p-7 transition-colors hover:bg-[#120822]">
      {/* Sheen — identical to siblings */}
      <span className="pointer-events-none absolute -inset-x-20 top-0 h-[200%] w-[250%] -translate-x-full rotate-[35deg] bg-gradient-to-r from-transparent via-white/[0.03] to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-full" />
      {/* Top accent line — identical */}
      <span className="absolute left-0 top-0 h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-[#a78bfa] to-[#f59e0b] transition-transform duration-500 group-hover:scale-x-100" />

      <div className="mb-2 relative">
        <AnimatePresence mode="wait">
          {show2M ? (
            <motion.div
              key="2m"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="font-display font-normal leading-none tracking-[-0.03em] text-[#a78bfa] whitespace-nowrap"
              style={{ fontSize: "clamp(34px,3.4vw,48px)" }}
            >
              $2M work
            </motion.div>
          ) : (
            <motion.div
              key="under"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: showUnder && phase === 2 ? 1 : 0, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="font-display font-normal leading-none tracking-[-0.03em] text-[#a78bfa] whitespace-nowrap"
              style={{ fontSize: "clamp(34px,3.4vw,48px)" }}
            >
              Under $1M.
            </motion.div>
          )}
        </AnimatePresence>

        {/* Red line — ONLY sweeps over "$2M of work", never over "Under $1M." */}
        <span
          className="pointer-events-none absolute left-0 rounded-full"
          style={{
            top: "50%",
            height: "2.5px",
            marginTop: "-1.25px",
            background: "rgba(239,68,68,0.88)",
            filter: "blur(0.8px)",
            opacity: sweeping ? 1 : 0,
            width: sweeping ? "100%" : "0%",
            transition: sweeping
              ? `width ${SWEEP}ms cubic-bezier(0.22,1,0.36,1), opacity 0.1s ease`
              : "opacity 0.25s ease, width 0s 0.25s",
          }}
        />
      </div>

      <div className="text-[13px] leading-snug text-[#cdc8e0]">
        Delivered. Every time.
      </div>
    </div>
  );
}
