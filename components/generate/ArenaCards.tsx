"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Type, Image as ImageIcon, Sparkles, ArrowRight } from "lucide-react";

const ArenaCards = () => {
  const router = useRouter();
  return (
    <div className="py-16 md:px-4">
      {/* Section Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
          <Sparkles className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-primary">
            Arena Challenges
          </span>
        </div>
        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
          Compete & Compare AI Models Side-by-Side
        </h2>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Select up to 4 models and instantly compare how they perform on
          different prompts and settings
        </p>
      </div>

      {/* Arena Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
        {/* Text Arena Card (Clickable) */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          whileHover={{ y: -5 }}
          onClick={() => router.push("/generate/text-arena")}
          className="group relative overflow-hidden rounded-3xl border border-blue-500/30 bg-gradient-to-br from-card/90 to-card/50 backdrop-blur-xl shadow-[0_0_30px_rgba(59,130,246,0.15)] hover:shadow-[0_0_50px_rgba(59,130,246,0.25)] transition-all cursor-pointer"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          <div className="relative p-8 h-full flex flex-col justify-between min-h-[300px]">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform duration-500">
                <Type className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2 group-hover:text-blue-400 transition-colors">
                  Text Arena
                </h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                    <span>
                      Compare quality, accuracy, style, tone, and relevance
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                    <span className="text-foreground font-medium">
                      Direct side-by-side outputs for clearer evaluation
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                    <span className="text-cyan-400 font-bold">
                      Instant clarity on model performance
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-8">
              <div className="flex items-center gap-2 text-white text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span>Enter Arena</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>

            {/* Decorative Background */}
            <Type className="absolute -bottom-10 -right-10 w-64 h-64 text-blue-500/5 rotate-12 group-hover:rotate-6 transition-transform duration-700" />
          </div>
        </motion.div>

        {/* Image Arena Card (Clickable) */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          whileHover={{ y: -5 }}
          onClick={() => router.push("/generate/image-arena")}
          className="group relative overflow-hidden rounded-3xl border border-purple-500/30 bg-gradient-to-br from-card/90 to-card/50 backdrop-blur-xl shadow-[0_0_30px_rgba(168,85,247,0.15)] hover:shadow-[0_0_50px_rgba(168,85,247,0.25)] transition-all cursor-pointer"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

          <div className="relative p-8 h-full flex flex-col justify-between min-h-[300px]">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:scale-110 transition-transform duration-500">
                <ImageIcon className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-2 group-hover:text-purple-400 transition-colors">
                  Image Arena
                </h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                    <span>Run multiple visual tests with a single prompt</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                    <span className="text-foreground font-medium">
                      Easy direct comparison of style and adherence
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-pink-500" />
                    <span className="text-pink-400 font-bold">
                      See strengths and weaknesses instantly
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-8">
              <div className="flex items-center gap-2 text-primary text-sm font-medium">
                <span>Enter Arena</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>

            {/* Decorative Background */}
            <ImageIcon className="absolute -bottom-10 -right-10 w-64 h-64 text-purple-500/5 rotate-12 group-hover:rotate-6 transition-transform duration-700" />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ArenaCards;
