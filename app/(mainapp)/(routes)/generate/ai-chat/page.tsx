"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { MultiGenChatbot } from "@/components/generate/MultiGenChatbot";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";

function AIChatContent() {
  const searchParams = useSearchParams();
  const chatId = searchParams.get('chatId');

  return (
    <div className="fixed inset-x-0 bottom-0 top-[4rem] z-40 bg-background">
      <MultiGenChatbot 
        isChatActive={true}
        initialChatId={chatId}
        onBack={() => window.history.back()}
      />
    </div>
  );
}

export default function AIChatPage() {
  return (
    <>
      <Loader />
      <Container>
        <Suspense fallback={<div className="h-screen w-full flex items-center justify-center"><Loader /></div>}>
          <AIChatContent />
        </Suspense>
      </Container>
    </>
  );
}
