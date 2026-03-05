"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MultiGenChatbot } from "@/components/generate/MultiGenChatbot";
import { AnimatePresence, motion } from "framer-motion";
import { PenLine, Image as ImageIcon, Headphones, Clapperboard, Sparkles, ArrowRight } from "lucide-react";

type GenerationType = "text" | "image" | "audio" | "video";

const generationTypes = [
  {
    id: "text" as GenerationType,
    title: "Text Generation",
    description: "Create articles, stories, code, and more with powerful AI language models",
    icon: PenLine,
    iconBg: "bg-[#1a1535]",
    iconColor: "text-[#a78bfa]",
  },
  {
    id: "image" as GenerationType,
    title: "Image Generation",
    description: "Transform your ideas into stunning visuals with state-of-the-art AI models",
    icon: ImageIcon,
    iconBg: "bg-[#1a1028]",
    iconColor: "text-[#e879f9]",
  },
  {
    id: "audio" as GenerationType,
    title: "Audio Generation",
    description: "Create music, sound effects, and voice content with AI audio models",
    icon: Headphones,
    iconBg: "bg-[#0f1f1a]",
    iconColor: "text-[#34d399]",
  },
  {
    id: "video" as GenerationType,
    title: "Video Generation",
    description: "Generate stunning video content from simple text descriptions",
    icon: Clapperboard,
    iconBg: "bg-[#1f1510]",
    iconColor: "text-[#fb923c]",
  },
];

export default function GeneratePageContent() {
  const [initialChatId, setInitialChatId] = useState<string | null>(null);
  const setActiveTabRef = useRef<((tab: GenerationType) => void) | null>(null);
  const searchParams = useSearchParams();

  const router = useRouter();

  // Check URL params for fullchat mode and chatId and redirect to dedicated ai-chat page
  useEffect(() => {
    const fullchat = searchParams.get('fullchat');
    const chatId = searchParams.get('chatId');

    if (fullchat === 'true' || chatId) {
      // Redirect to the new dedicated ai-chat page
      const params = new URLSearchParams();
      if (chatId) params.set('chatId', chatId);
      router.push(`/generate/ai-chat?${params.toString()}`);
    }
  }, [searchParams, router]);



  const handleTabChange = useCallback((setTab: (tab: GenerationType) => void) => {
    setActiveTabRef.current = setTab;
  }, []);

  const handleCardClick = (typeId: GenerationType) => {
    // Navigate to the specific generation page
    router.push(`/generate/${typeId}`);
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
            <span className="text-sm font-medium text-primary">Explore Generation Types</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            What would you like to create?
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Choose from our powerful AI generation capabilities to bring your creative vision to life
          </p>
        </div>

        {/* ═══ MOBILE / TABLET — 2×2 equal grid ═══ */}
        <div className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto px-3">
          {generationTypes.map((type, i) => {
            const Icon = type.icon;
            const ctas = ['Start Text Gen', 'Start Image Gen', 'Start Audio Gen', 'Start Video Gen'];
            return (
              <motion.div
                key={type.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.06 }}
                className="group cursor-pointer"
                onClick={() => handleCardClick(type.id)}
              >
                <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-5 h-full flex flex-col
                                hover:border-primary/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                  <div className={`w-12 h-12 rounded-xl ${type.iconBg} flex items-center justify-center mb-4`}>
                    <Icon className={`w-6 h-6 ${type.iconColor}`} />
                  </div>
                  <h3 className="text-base font-bold text-foreground mb-1.5">{type.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-4 flex-1">{type.description}</p>
                  <div className="flex items-center gap-1.5 text-primary text-sm font-medium mt-auto">
                    <span>{ctas[i]}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* ═══ DESKTOP — Stitch 2-column layout ═══ */}
        <div className="hidden lg:grid max-w-5xl mx-auto grid-cols-[1.15fr_1fr] gap-3">

          {/* Left Column */}
          <div className="flex flex-col gap-3">
            {/* Text Generation */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="group relative cursor-pointer"
              onClick={() => handleCardClick('text')}
            >
              <div className="relative bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-6 hover:border-primary/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 overflow-hidden">
                <div className="absolute right-6 top-1/2 -translate-y-1/2 flex gap-2.5 pointer-events-none opacity-20">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-24 w-4 rounded bg-muted-foreground/40 -rotate-[20deg]" />
                  ))}
                </div>
                <div className={`w-12 h-12 rounded-xl ${generationTypes[0].iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <PenLine className={`w-6 h-6 ${generationTypes[0].iconColor}`} />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-1.5">{generationTypes[0].title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed mb-4">{generationTypes[0].description}</p>
                <div className="flex items-center gap-1.5 text-primary text-sm font-medium">
                  <span>Start Text Gen</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </motion.div>

            {/* Audio + Video */}
            <div className="grid grid-cols-2 gap-3">
              {[generationTypes[2], generationTypes[3]].map((type, i) => {
                const Icon = type.icon;
                const cta = type.id === 'audio' ? 'Start Audio Gen' : 'Start Video Gen';
                return (
                  <motion.div
                    key={type.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.1 + i * 0.05 }}
                    className="group relative cursor-pointer"
                    onClick={() => handleCardClick(type.id)}
                  >
                    <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-5 h-full hover:border-primary/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                      <div className={`w-10 h-10 rounded-xl ${type.iconBg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className={`w-5 h-5 ${type.iconColor}`} />
                      </div>
                      <h3 className="text-sm font-bold text-foreground mb-1">{type.title}</h3>
                      <p className="text-muted-foreground text-xs leading-relaxed mb-3">{type.description}</p>
                      <div className="flex items-center gap-1 text-primary text-xs font-medium">
                        <span>{cta}</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Right Column — Image Generation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className="group relative cursor-pointer"
            onClick={() => handleCardClick('image')}
          >
            <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-6 h-full flex flex-col hover:border-primary/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
              <div className={`w-12 h-12 rounded-xl ${generationTypes[1].iconBg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                <ImageIcon className={`w-6 h-6 ${generationTypes[1].iconColor}`} />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-1.5">{generationTypes[1].title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">{generationTypes[1].description}</p>

              {/* Preview — golden flame */}
              <div className="flex-1 mb-4">
                <div className="relative w-full h-full min-h-[150px] rounded-xl overflow-hidden bg-gradient-to-br from-[#0d0820] via-[#1a0a2e] to-[#2d1060] group-hover:scale-[1.02] transition-transform duration-500">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-24 bg-gradient-to-t from-amber-600 via-orange-400 to-yellow-300 rounded-full blur-md opacity-80" />
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-16 bg-gradient-to-t from-orange-500 via-amber-300 to-yellow-200 rounded-full opacity-90" />
                  <div className="absolute top-4 left-8 w-1 h-1 bg-white/60 rounded-full" />
                  <div className="absolute top-6 right-12 w-1.5 h-1.5 bg-purple-300/50 rounded-full" />
                  <div className="absolute bottom-8 left-16 w-1 h-1 bg-amber-300/40 rounded-full" />
                  <div className="absolute top-10 right-6 w-0.5 h-0.5 bg-white/40 rounded-full" />
                  <div className="absolute bottom-4 right-20 w-1 h-1 bg-purple-400/30 rounded-full" />
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-8 bg-amber-500/20 blur-xl" />
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-primary text-sm font-medium mt-auto">
                <span>Start Image Gen</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </div>
  );
}
