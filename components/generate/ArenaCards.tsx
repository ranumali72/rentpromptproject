"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const textOutputs = [
  { model: "GPT-5",   text: "A lighthouse keeper trades signals..." },
  { model: "Claude",  text: "In the salt-bleached chair, Mara watched..." },
  { model: "Gemini",  text: "The fog rolled in long before..." },
];

const imageTiles = [
  { bg: "radial-gradient(circle at 38% 38%, #f472b6 0%, #7c3aed 100%)" },
  { bg: "radial-gradient(circle at 62% 38%, #c084fc 0%, #4c1d95 100%)" },
  { bg: "radial-gradient(circle at 38% 62%, #a78bfa 0%, #5b21b6 100%)" },
  { bg: "radial-gradient(circle at 62% 62%, #818cf8 0%, #4338ca 100%)" },
];

export default function ArenaCards() {
  const router = useRouter();

  return (
    <div className="w-full py-8 md:px-4">
      {/* Section header */}
      <div className="mb-8">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-1.5">
          Compare models, side by side
        </h2>
        <p className="text-muted-foreground text-sm max-w-2xl">
          Pick up to 4 models and judge their answers in one shared canvas. Your
          votes train the leaderboard.
        </p>
      </div>

      <div className="flex flex-col gap-4">

        {/* ── TEXT ARENA ──────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          onClick={() => router.push("/generate/text-arena")}
          className="relative overflow-hidden rounded-2xl cursor-pointer group"
          style={{ background: "#0d0d1f", minHeight: "280px" }}
        >
          {/* Left: text content */}
          <div className="relative z-10 flex flex-col justify-center gap-4 p-8 md:p-10 w-full md:w-[50%]">
            {/* <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-400" />
              <span className="text-[11px] font-semibold text-blue-400 tracking-widest uppercase">
                01 — TEXT
              </span>
            </div> */}

            <h3 className="text-3xl md:text-4xl font-bold text-white leading-tight">
              Text Arena
            </h3>

            <ul className="space-y-2">
              {[
                "Run one prompt against 4 LLMs at once",
                "Side-by-side outputs, tone & accuracy graded",
                "Save winners to your prompt library",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-gray-300">
                  <span className="mt-[5px] w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2 text-sm font-semibold text-white group-hover:text-blue-400 transition-colors mt-1">
              Enter Arena
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Right: diagonal-clipped section with floating output cards */}
          <div
            className="absolute inset-y-0 right-0 hidden md:flex items-center justify-center"
            style={{
              width: "56%",
              clipPath: "polygon(0% 0, 100% 0, 100% 100%, 15% 100%)",
              backgroundImage: "url('https://assets.rentprompts.com/text-arena-1fe8abc9b245.webp')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        </motion.div>

        {/* ── IMAGE ARENA ─────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          onClick={() => router.push("/generate/image-arena")}
          className="relative overflow-hidden rounded-2xl cursor-pointer group"
          style={{ background: "#0d0d1f", minHeight: "280px" }}
        >
          {/* Left: diagonal-clipped purple image grid */}
          <div
            className="absolute inset-y-0 left-0 flex items-center justify-center hidden md:flex"
            style={{
              width: "52%",
              clipPath: "polygon(0 0, 100% 0, 82% 100%, 0 100%)",
              backgroundImage: "url('https://assets.rentprompts.com/images-arena-58f89b0a64b5.webp')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />

          {/* Right: text content */}
          <div
            className="relative z-10 flex flex-col justify-center gap-4 p-8 md:p-10 ml-auto w-full md:w-[55%]"
          >
            {/* <div className="flex items-center gap-2 md:justify-end">
              <span className="w-2 h-2 rounded-full bg-purple-400 md:hidden" />
              <span className="text-[11px] font-semibold text-purple-400 tracking-widest uppercase">
                02 — IMAGE
              </span>
              <span className="w-2 h-2 rounded-full bg-purple-400 hidden md:block" />
            </div> */}

            <h3 className="text-3xl md:text-4xl font-bold text-white leading-tight md:text-right">
              Image Arena
            </h3>

            <ul className="space-y-2">
              {[
                "Same prompt across 4 image models",
                "Compare style, adherence, and detail at a glance",
                "Pin the winner straight to your asset library",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 text-sm text-gray-300 md:flex-row-reverse md:text-right"
                >
                  <span className="mt-[5px] w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-2 text-sm font-semibold text-white group-hover:text-purple-400 transition-colors mt-1 md:justify-end">
              Enter Arena
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
