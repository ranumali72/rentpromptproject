"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MultiGenChatbot } from "@/components/generate/MultiGenChatbot";
import { motion } from "framer-motion";
import {
  Type,
  Image as ImageIcon,
  Music,
  Video,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import ArenaCards from "./ArenaCards";

type GenerationType = "text" | "image" | "audio" | "video";

const generationTypes = [
  {
    id: "text" as GenerationType,
    title: "Text Generation",
    description:
      "Create articles, stories, code, and more with powerful AI language models",
    icon: Type,
    gradient: "from-blue-500 to-cyan-500",
    bgGlow: "bg-blue-500/10",
  },
  {
    id: "image" as GenerationType,
    title: "Image Generation",
    description:
      "Transform your ideas into stunning visuals with state-of-the-art AI models",
    icon: ImageIcon,
    gradient: "from-purple-500 to-pink-500",
    bgGlow: "bg-purple-500/10",
  },
  {
    id: "audio" as GenerationType,
    title: "Audio Generation",
    description:
      "Create music, sound effects, and voice content with AI audio models",
    icon: Music,
    gradient: "from-emerald-500 to-teal-500",
    bgGlow: "bg-emerald-500/10",
  },
  {
    id: "video" as GenerationType,
    title: "Video Generation",
    description:
      "Generate stunning video content from simple text descriptions",
    icon: Video,
    gradient: "from-orange-500 to-red-500",
    bgGlow: "bg-orange-500/10",
  },
];

export default function GeneratePageContent() {
  const [initialChatId, setInitialChatId] = useState<string | null>(null);
  const setActiveTabRef = useRef<((tab: GenerationType) => void) | null>(null);
  const searchParams = useSearchParams();

  const router = useRouter();

  // Check URL params for fullchat mode and chatId and redirect to dedicated ai-chat page
  useEffect(() => {
    const fullchat = searchParams.get("fullchat");
    const chatId = searchParams.get("chatId");

    if (fullchat === "true" || chatId) {
      // Redirect to the new dedicated ai-chat page
      const params = new URLSearchParams();
      if (chatId) params.set("chatId", chatId);
      router.push(`/generate/ai-chat?${params.toString()}`);
    }
  }, [searchParams, router]);

  const handleTabChange = useCallback(
    (setTab: (tab: GenerationType) => void) => {
      setActiveTabRef.current = setTab;
    },
    [],
  );

  const handleCardClick = (typeId: GenerationType) => {
    // Navigate to the specific generation page
    if (typeId === "text") {
      router.push(`/generate/ai-chat?type=text`);
    } else {
      router.push(`/generate/${typeId}`);
    }
  };

  return (
    <div className="w-full relative">
      {/* Chatbot Section - Inline layout */}
      <div className="w-full mx-auto relative">
        <MultiGenChatbot
          isChatActive={false}
          onTabChange={handleTabChange}
          initialChatId={initialChatId}
        />
      </div>

      {/* Generation Types - Visible below the hero section */}
      <div className="py-16 md:px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              Explore Generation Types
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            What would you like to create?
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Choose from our powerful AI generation capabilities to bring your
            creative vision to life
          </p>
        </div>

        {/* Generation Type Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {generationTypes.map((type, index) => {
            const Icon = type.icon;
            return (
              <motion.div
                key={type.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="group relative"
                onClick={() => handleCardClick(type.id)}
              >
                <div
                  className={`absolute inset-0 ${type.bgGlow} rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
                />
                <div className="relative bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-6 h-full hover:border-primary/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
                  {/* Icon */}
                  <div
                    className={`w-14 h-14 rounded-xl bg-gradient-to-br ${type.gradient} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                  >
                    <Icon className="w-7 h-7 text-white" />
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                    {type.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                    {type.description}
                  </p>

                  {/* Action Hint */}
                  <div className="flex items-center gap-2 text-primary text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <span>Start creating</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        {/* <div className="text-center mt-12">
              <p className="text-muted-foreground text-sm">
                Click any card above to switch generation type, or scroll up to start creating
              </p>
            </div> */}
      </div>

      {/* Arena Cards Section */}
      <ArenaCards />
    </div>
  );
}
