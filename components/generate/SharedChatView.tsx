"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";
import { MessageList } from "./MessageList";
import ShareButton from "@/components/ui/ShareButton";
import type { Message } from "./MultiGenChatbot";
import type { PublicSharedChat } from "@/services/chats/sharedChatServices";

interface SharedChatViewProps {
  chat: PublicSharedChat;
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
      {/* Controls float OVER the transcript rather than sitting in flow above it —
          matching /generate/ai-chat's Back button. Two stacked in-flow bars ate ~110px
          of a phone viewport and left a dead strip the conversation could never scroll
          under; this way the content runs the full height and passes beneath them.
          MessageList's default pt-20 is what keeps the first message clear of these. */}
      <div className="absolute top-3 sm:top-4 left-3 sm:left-4 z-30 max-w-[45%] sm:max-w-[50%]">
        <div className="inline-flex flex-col rounded-xl bg-secondary/95 backdrop-blur-md border border-border/50 shadow-xl px-3 py-1.5">
          <span className="text-[9px] font-bold uppercase tracking-widest text-primary/80 leading-tight">
            Shared · read-only
          </span>
          <h1 className="text-xs sm:text-sm font-semibold text-foreground truncate leading-tight">
            {chat.title || "AI Chat"}
          </h1>
        </div>
      </div>

      <div className="absolute top-3 sm:top-4 right-3 sm:right-4 z-30 flex items-center gap-2">
        {/* Two instances rather than one responsive label: ShareButton ties label
            rendering to `variant`, so an icon variant can't reveal text at sm+.
            Same split the chat header uses. */}
        <div className="sm:hidden">
          <ShareButton
            title={chat.title || "AI Chat"}
            url={shareUrl}
            headerText="Share this chat"
            shareText="Check out this AI conversation:"
            variant="icon"
            triggerClassName="flex items-center justify-center w-9 h-9 bg-secondary/95 hover:bg-secondary text-secondary-foreground rounded-xl transition-colors shadow-xl backdrop-blur-md border border-border/50"
          />
        </div>
        <div className="hidden sm:block">
          <ShareButton
            title={chat.title || "AI Chat"}
            url={shareUrl}
            headerText="Share this chat"
            shareText="Check out this AI conversation:"
            label="Share"
            triggerClassName="flex items-center gap-2 px-4 py-2 bg-secondary/95 hover:bg-secondary text-secondary-foreground rounded-full text-sm font-medium transition-colors shadow-xl backdrop-blur-md border border-border/50"
          />
        </div>
        <Link
          href="/generate/ai-chat"
          title="Start your own chat"
          className="flex items-center justify-center gap-2 w-9 h-9 sm:w-auto sm:h-auto sm:px-4 sm:py-2 bg-primary hover:brightness-110 text-primary-foreground rounded-xl sm:rounded-full text-sm font-semibold transition-all shadow-xl shadow-primary/25 border border-primary/50"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">Try it yourself</span>
        </Link>
      </div>

      {/* Read-only transcript — full height, scrolls under the floating controls. */}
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
      />
    </div>
  );
}
