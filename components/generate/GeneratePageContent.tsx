"use client";

import React, { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import GenerateMasonryGallery from "./GenerateMasonryGallery";
import ArenaCards from "./ArenaCards";
import GenerateModelsSection from "./GenerateModelsSection";
import { MultiGenChatbot } from "./MultiGenChatbot";
import GenerateReelsStrip from "./GenerateReelsStrip";
import type { FeaturedReel } from "@/services/generate/featuredReelsService";
import type { CommunityGeneration } from "@/services/community/communityServices";

interface GeneratePageContentProps {
  initialReels?: FeaturedReel[];
  initialTrending?: CommunityGeneration[];
}

export default function GeneratePageContent({ 
  initialReels = [], 
  initialTrending = [] 
}: GeneratePageContentProps) {
  const searchParams = useSearchParams();
  const router = useRouter();

  console.log("initial trending:", initialTrending)

  // Redirect ?fullchat / ?chatId to dedicated ai-chat page
  useEffect(() => {
    const fullchat = searchParams.get("fullchat");
    const chatId = searchParams.get("chatId");
    if (fullchat === "true" || chatId) {
      const params = new URLSearchParams();
      if (chatId) params.set("chatId", chatId);
      router.push(`/generate/ai-chat?${params.toString()}`);
    }
  }, [searchParams, router]);

  // Hash-based anchor scrolling: /generate#discover | #arena | #models
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    const t = setTimeout(() => {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 350);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="w-full relative">

      {/* ── SECTION 1: DISCOVER / COMMUNITY GALLERY ───────────────── */}
      <div>
        <div id="featured" className="pt-4 mt-16">
          <GenerateReelsStrip initialReels={initialReels} />
        </div>

        <div className="mx-4 h-px bg-border/20 mb-1" />

        <div id="discover">
          <GenerateMasonryGallery initialTrending={initialTrending} />
        </div>
        </div>

      <div className="mx-4 h-px bg-border/20 mb-6" />

      {/* ── SECTION 2: ARENA CARDS ────────────────────────────────── */}
      <div id="arena">
        <ArenaCards />
      </div>

      <div className="mx-4 h-px bg-border/20 mb-8" />

      {/* ── SECTION 3: ALL MODELS (New Models strip + full grid) ───── */}
      <div id="models">
        <GenerateModelsSection />
      </div>

      {/* bottom padding */}
      <div className="h-32" />

      {/* ── FLOATING INPUT BAR ─── */}
      <MultiGenChatbot landingBar={true} />
    </div>
  );
}
