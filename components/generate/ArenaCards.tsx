"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function ArenaCards() {
  const router = useRouter();

  return (
    <div className="w-full py-8 md:px-4">
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-1.5">
          Compare models, side by side
        </h2>
        <p className="text-muted-foreground text-sm max-w-2xl">
          Pick up to 4 models and judge their answers in one shared canvas. Your votes train the leaderboard.
        </p>
      </div>

      <div className="flex flex-col gap-4">

        {/* ── TEXT ARENA ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          whileHover={{ y: -2 }}
          transition={{ duration: 0.3 }}
          onClick={() => router.push("/generate/text-arena")}
          className="overflow-hidden rounded-2xl cursor-pointer group"
          style={{ background: "#0d0d1f", border: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div className="flex flex-col md:flex-row md:min-h-[280px]">

            {/* Image — top on mobile, right on desktop */}
            <div className="relative w-full h-48 md:h-auto md:w-[52%] order-first md:order-last flex-shrink-0 overflow-hidden">
              <img
                src="https://assets.rentprompts.com/text-arena-1fe8abc9b245.webp"
                alt="Text Arena preview"
                className="w-full h-full object-cover object-center"
              />
              {/* Fade into card background — left on desktop, bottom on mobile */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(to left, transparent 30%, #0d0d1f 100%)",
                }}
                /* mobile override via second gradient layer isn't possible in inline style,
                   so we layer a second absolute div for mobile */
              />
              <div
                className="absolute inset-0 md:hidden"
                style={{
                  background: "linear-gradient(to top, #0d0d1f 0%, transparent 60%)",
                }}
              />
            </div>

            {/* Text */}
            <div className="relative z-10 flex flex-col justify-center gap-6 p-8 md:p-10 md:w-[48%] order-last md:order-first">
              <h3 className="text-4xl md:text-6xl font-black text-white leading-[1] tracking-tight whitespace-nowrap">
                Text Arena
              </h3>
              <ul className="space-y-3">
                {[
                  "Run one prompt against 4 LLMs at once",
                  "Side-by-side outputs, tone & accuracy graded",
                  "Save winners to your prompt library",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-1 flex-shrink-0 w-4 h-4 rounded-full border border-blue-500/40 bg-blue-500/10 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                    </span>
                    <span className="text-sm text-gray-300 leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
              <button
                className="flex items-center gap-2 w-fit px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 transition-colors text-white text-sm font-semibold"
                onClick={(e) => e.stopPropagation()}
              >
                Enter Arena <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </motion.div>

        {/* ── IMAGE ARENA ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          whileHover={{ y: -2 }}
          transition={{ duration: 0.3 }}
          onClick={() => router.push("/generate/image-arena")}
          className="overflow-hidden rounded-2xl cursor-pointer group"
          style={{ background: "#0d0d1f", border: "1px solid rgba(255,255,255,0.06)" }}
        >
          <div className="flex flex-col md:flex-row md:min-h-[280px]">

            {/* Image — top on mobile, left on desktop */}
            <div className="relative w-full h-48 md:h-auto md:w-[52%] flex-shrink-0 overflow-hidden">
              <img
                src="https://assets.rentprompts.com/images-arena-58f89b0a64b5.webp"
                alt="Image Arena preview"
                className="w-full h-full object-cover object-center"
              />
              {/* Fade right on desktop */}
              <div
                className="absolute inset-0 hidden md:block"
                style={{
                  background: "linear-gradient(to right, transparent 30%, #0d0d1f 100%)",
                }}
              />
              {/* Fade bottom on mobile */}
              <div
                className="absolute inset-0 md:hidden"
                style={{
                  background: "linear-gradient(to top, #0d0d1f 0%, transparent 60%)",
                }}
              />
            </div>

            {/* Text */}
            <div className="relative z-10 flex flex-col justify-center gap-6 p-8 md:p-10 md:w-[48%]">
              <h3 className="text-4xl md:text-6xl font-black text-white leading-[1] tracking-tight whitespace-nowrap">
                Image Arena
              </h3>
              <ul className="space-y-3">
                {[
                  "Same prompt across 4 image models",
                  "Compare style, adherence, and detail at a glance",
                  "Pin the winner straight to your asset library",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-1 flex-shrink-0 w-4 h-4 rounded-full border border-purple-500/40 bg-purple-500/10 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    </span>
                    <span className="text-sm text-gray-300 leading-snug">{item}</span>
                  </li>
                ))}
              </ul>
              <button
                className="flex items-center gap-2 w-fit px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 transition-colors text-white text-sm font-semibold"
                onClick={(e) => e.stopPropagation()}
              >
                Enter Arena <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        </motion.div>

      </div>
    </div>
  );
}
