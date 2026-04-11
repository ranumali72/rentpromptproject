"use client";

import React, { Suspense } from "react";
import PromptBattleInChat from "@/components/generate/PromptBattleInChat";

export default function PromptBattlePage() {
  return (
    <Suspense
      fallback={
        <div className="h-screen w-full flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <PromptBattleInChat />
    </Suspense>
  );
}
