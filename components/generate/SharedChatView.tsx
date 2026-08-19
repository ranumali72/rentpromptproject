"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { MessageList } from "./MessageList";
import ShareButton from "@/components/ui/ShareButton";
import type { Message } from "./MultiGenChatbot";
import type { PublicMultiGenChat } from "@/services/chats/multiGenChatServices";

interface SharedChatViewProps {
  chat: PublicMultiGenChat;
  shareUrl: string;
}

export default function SharedChatView({ chat, shareUrl }: SharedChatViewProps) {
  const scrollToBottomRef = useRef<HTMLDivElement>(null);

  const handleMessageDownload = async (msg: Message) => {
    const url =
      typeof msg.content === "string" ? msg.content : (msg.content as any)?.url || "";
    if (!url) {
      toast.error("No content to download");
      return;
    }
    toast.info("Downloading...");
    try {
      const response = await fetch(`/api/download-proxy?url=${encodeURIComponent(url)}`);
      if (!response.ok) throw new Error("Proxy download failed");
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const ext =
        msg.type === "image" ? "png" : msg.type === "audio" ? "wav" : msg.type === "video" ? "mp4" : "txt";
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = `rentprompts-${msg.type}-${Date.now()}.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      toast.dismiss();
      toast.success("Downloaded!");
    } catch {
      window.open(url, "_blank");
      toast.info("Right-click and 'Save As' to download");
    }
  };

  const handlePublishClick = () => {
    toast.info("Sign in to RentPrompts to publish or remix creations");
  };

  return (
    <div className="fixed inset-x-0 bottom-0 top-[4rem] z-40 bg-background flex flex-col">
      {/* Header */}
      <div className="relative z-20 shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-border/40 bg-background">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-widest text-primary/70">
            Shared Chat
          </p>
          <h1 className="text-sm sm:text-base font-semibold text-foreground truncate">
            {chat.title || "AI Chat"}
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ShareButton
            title={chat.title || "AI Chat"}
            url={shareUrl}
            headerText="Share this chat"
            shareText="Check out this AI conversation:"
          />
          <Link
            href="/generate"
            className="inline-flex items-center gap-1.5 rounded-full bg-primary text-primary-foreground px-4 py-2 text-sm font-semibold shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Try it yourself</span>
          </Link>
        </div>
      </div>

      {/* Read-only transcript */}
      <MessageList
        messages={chat.messages}
        isGenerating={false}
        isStreaming={false}
        setPrompt={() => {}}
        setAttachedImages={() => {}}
        setPinnedContexts={() => {}}
        handlePublishClick={handlePublishClick}
        handleMessageDownload={handleMessageDownload}
        scrollToBottomRef={scrollToBottomRef}
        hideActionBar
        compactTopPad
      />
    </div>
  );
}
