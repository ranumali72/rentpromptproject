"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MultiGenHistorySidebar } from "./MultiGenHistorySidebar";
import {
  getMultiGenChats,
  deleteMultiGenChat,
  MultiGenChat,
} from "@/services/chats/multiGenChatServices";
import { toast } from "sonner";
import BattlePageContent from "@/components/generate/BattlePageContent";

export default function PromptBattleInChat({ topGenerationsLabel }: { topGenerationsLabel?: string } = {}) {
  const router = useRouter();
  const [chats, setChats] = useState<MultiGenChat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isLoadingChats, setIsLoadingChats] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [checkUser, setCheckUser] = useState<any>(null);
  const hasLoadedChatsRef = useRef(false);

  // Hide the global (main) sidebar trigger - show AI chat sidebar instead
  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `[data-sidebar="trigger"] { display: none !important; }`;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  // Close sidebar on mobile by default
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  }, []);

  // Fetch user
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          { credentials: "include" }
        );
        if (res.ok) {
          const data = await res.json();
          if (data.data) setCheckUser(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    };
    fetchUser();
  }, []);

  // Load chats once user is ready
  useEffect(() => {
    if (checkUser?.id && !hasLoadedChatsRef.current) {
      hasLoadedChatsRef.current = true;
      const loadChats = async () => {
        setIsLoadingChats(true);
        try {
          const chatData = await getMultiGenChats(checkUser.id);
          setChats(chatData.docs || []);
        } catch {
          console.error("Failed to load chats");
        } finally {
          setIsLoadingChats(false);
        }
      };
      loadChats();
    }
  }, [checkUser]);

  const handleDeleteChat = async (chatId: string) => {
    try {
      await deleteMultiGenChat(chatId);
      setChats((prev) => prev.filter((c) => c.id !== chatId));
      toast.success("Chat deleted");
    } catch {
      toast.error("Failed to delete chat");
    }
  };

  return (
    // Fixed container covering the screen below the navbar (top-[4rem])
    <div className="fixed inset-x-0 bottom-0 top-[4rem] z-40 bg-background flex overflow-hidden">

      {/* LEFT: AI Chat Sidebar (same as /generate/ai-chat page) */}
      <MultiGenHistorySidebar
        isOpen={isSidebarOpen}
        toggleOpen={() => setIsSidebarOpen(!isSidebarOpen)}
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={(chat) => router.push(`/generate/ai-chat?chatId=${chat.id}`)}
        onNewChat={() => router.push("/generate/ai-chat")}
        onDeleteChat={handleDeleteChat}
        isLoading={isLoadingChats}
        onSearchClick={() => {}}
        onUpdateChat={(chatId, newTitle) => {
          setChats((prev) =>
            prev.map((c) => (c.id === chatId ? { ...c, title: newTitle } : c))
          );
        }}
        onShowBattleArena={() => router.push("/generate/ai-chat/prompt-battle")}
        onShowRemixGallery={() => router.push("/generate/ai-chat?mode=remix")}
      />

      {/* RIGHT: Full Battle Page Content (arena + leaderboard + history) */}
      <div className="flex-1 overflow-y-auto no-scrollbar relative">

        {/* Mobile Top Bar: Back + Sidebar Toggle (shown only on mobile) */}
        <div className="flex md:hidden items-center gap-2 pt-4 px-3 pb-2">
          <button
            onClick={() => router.back()}
            className="flex items-center justify-center w-12 h-12 bg-secondary/95 hover:bg-secondary text-secondary-foreground rounded-2xl transition-colors shadow-xl backdrop-blur-md border border-border/50"
          >
            <svg className="w-6 h-6 rotate-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 9l-7 7-7-7"/></svg>
          </button>
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="flex items-center justify-center w-12 h-12 bg-secondary/95 hover:bg-secondary text-secondary-foreground rounded-2xl transition-colors shadow-xl backdrop-blur-md border border-border/50"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
        </div>

        {/* Desktop Back Button - absolute positioned (hidden on mobile) */}
        <div className="hidden md:flex absolute top-8 left-4 z-50 items-center gap-2">
          <button
            onClick={() => router.back()}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-secondary/95 hover:bg-secondary text-secondary-foreground rounded-full text-sm font-medium transition-colors shadow-xl backdrop-blur-md border border-border/50"
          >
            <svg className="w-4 h-4 rotate-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 9l-7 7-7-7"/></svg>
            Back
          </button>
        </div>

        <BattlePageContent topGenerationsLabel={topGenerationsLabel} />
      </div>
    </div>
  );
}
