"use client";
import React, { useState, useMemo, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  MultiGenChat,
  updateMultiGenChat,
} from "@/services/chats/multiGenChatServices";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import {
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Search,
  Pencil,
  Check,
  X,
  Folder,
  Image as ImageIcon,
  Video,
  SquarePen,
  Music,
  Play,
  Swords,
  LayoutGrid,
  MoreHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import ChatShareButton from "./ChatShareButton";

interface MultiGenHistorySidebarProps {
  chats: MultiGenChat[];
  activeChatId?: string | null;
  onSelectChat: (chat: MultiGenChat) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string) => void;
  isOpen: boolean;
  toggleOpen: () => void;
  activeTab?: string;
  isLoading?: boolean;
  onUpdateChat?: (chatId: string, title: string) => void;
  onSearchClick: () => void;
  onShowBattleArena?: () => void;
  onShowRemixGallery?: () => void;
  onBack?: () => void;
  user?: any;
  hideUserHistory?: boolean;
}

export const MultiGenHistorySidebar: React.FC<MultiGenHistorySidebarProps> = ({
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  isOpen,
  toggleOpen,
  activeTab,
  isLoading,
  onUpdateChat,
  onSearchClick,
  onShowBattleArena,
  onShowRemixGallery,
  onBack,
  user,
  hideUserHistory,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [isMyStuffOpen, setIsMyStuffOpen] = useState(true);
  const [chatToDelete, setChatToDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  // Single shared mobile action menu (Share/Edit/Delete), portaled to <body> and
  // positioned from whichever row's "⋯" trigger opened it — see the stacking-context
  // note above the portal render below for why it can't just live inline per-row.
  const [actionMenu, setActionMenu] = useState<{
    chat: MultiGenChat;
    rect: DOMRect;
  } | null>(null);
  const [mounted, setMounted] = useState(false);
  const editInputRef = useRef<HTMLInputElement>(null);

  // `chats` is a prop — sourced from a list endpoint that's fast precisely because it's
  // sparse, and it isn't re-fetched after a share. Rather than plumbing a callback all
  // the way up to refresh it, track "made public this session" locally and OR it into
  // isPublic below, so a chat just shared here (or reopened in the mobile menu, which
  // fully unmounts/remounts ChatShareButton on every close) skips ChatShareButton's
  // publish round-trip on every later click instead of just the very first one.
  const [locallyPublicIds, setLocallyPublicIds] = useState<Set<string>>(
    new Set(),
  );
  const markLocallyPublic = (chatId: string) =>
    setLocallyPublicIds((prev) => new Set(prev).add(chatId));

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredChats = useMemo(() => {
    if (!searchQuery) return chats;
    return chats.filter((c) =>
      (c.title || "Untitled").toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [chats, searchQuery]);

  // Focus input when editing starts
  useEffect(() => {
    if (editingId && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingId]);

  const handleStartEdit = (chat: MultiGenChat, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(chat.id);
    setEditingTitle(chat.title || "Untitled");
  };

  const handleSaveTitle = async (chatId: string) => {
    if (!editingTitle.trim()) {
      setEditingId(null);
      return;
    }
    try {
      await updateMultiGenChat(chatId, { title: editingTitle.trim() });
      if (onUpdateChat) {
        onUpdateChat(chatId, editingTitle.trim());
      }
      toast.success("Title updated");
    } catch (error) {
      toast.error("Failed to update title");
    }
    setEditingId(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingTitle("");
  };

  const handleKeyDown = (e: React.KeyboardEvent, chatId: string) => {
    if (e.key === "Enter") {
      handleSaveTitle(chatId);
    } else if (e.key === "Escape") {
      handleCancelEdit();
    }
  };

  const [userAssets, setUserAssets] = useState<any[]>([]);
  const [isLoadingAssets, setIsLoadingAssets] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const fetchAssets = async () => {
      try {
        setIsLoadingAssets(true);
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/myaiassets/getMyAssets/marketplace?limit=4&depth=1`,
          {
            method: "GET",
            credentials: "include",
          },
        );
        if (response.ok) {
          const data = await response.json();
          setUserAssets(data.data.docs || []);
        }
      } catch (error) {
        console.error("Error fetching assets:", error);
      } finally {
        setIsLoadingAssets(false);
      }
    };

    fetchAssets();
  }, [isOpen]);

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={toggleOpen}
        />
      )}
      <div
        className={cn(
          "border-r h-full flex flex-col bg-background/95 backdrop-blur-xl transition-all duration-300 ease-in-out z-50",
          // Mobile: Fixed overlay, hidden when closed
          "fixed md:relative left-0 top-0 cursor-pointer",
          isOpen
            ? "w-72 md:w-64 cursor-default"
            : "w-0 md:w-14 overflow-hidden md:overflow-visible md:items-center hover:bg-secondary/20",
        )}
        onClick={(e) => {
          // Open sidebar if user clicks the blank area while collapsed
          if (
            typeof window !== "undefined" &&
            window.innerWidth >= 768 &&
            !isOpen &&
            !(e.target as HTMLElement).closest("button")
          ) {
            toggleOpen();
          }
        }}
      >
        {/* Header with Toggle, New Chat, Search Icons, and Back Button */}
        <div
          className={`py-4 px-2 flex items-center justify-between ${!isOpen ? "flex-col gap-4" : ""}`}
        >
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleOpen}
            className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-transparent p-0"
            title={isOpen ? "Collapse" : "Expand"}
          >
            <ChevronLeft
              size={18}
              className={`transition-transform duration-300 ${!isOpen ? "rotate-180" : ""}`}
            />
          </Button>

          {isOpen && (
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={onNewChat}
                className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-transparent"
                title="New Chat"
              >
                <SquarePen size={18} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={onSearchClick}
                className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-transparent"
                title="Search"
              >
                <Search size={18} />
              </Button>
              {onBack && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onBack}
                  className="h-8 px-3 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-full flex items-center gap-1 transition-all duration-200"
                  title="Back"
                >
                  <ChevronLeft size={14} />
                  Back
                </Button>
              )}
            </div>
          )}

          {!isOpen && (
            <div className="flex flex-col items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={onNewChat}
                className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-transparent"
                title="New Chat"
              >
                <SquarePen size={18} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={onSearchClick}
                className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-transparent"
                title="Search"
              >
                <Search size={18} />
              </Button>
              {/* Community icons for collapsed sidebar */}
              <Button
                variant="ghost"
                size="icon"
                onClick={onShowBattleArena}
                className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-transparent"
                title="Prompt Battles"
              >
                <Swords size={18} className="text-yellow-500" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={onShowRemixGallery}
                className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-transparent"
                title="Remix Gallery"
              >
                <LayoutGrid size={18} className="text-purple-500" />
              </Button>
              {onBack && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onBack}
                  className="h-8 w-8 text-white bg-violet-600 hover:bg-violet-700 rounded-full"
                  title="Back"
                >
                  <ChevronLeft size={16} />
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Community Links - Visible when expanded (below header, above My Stuff) */}
        {isOpen && (
          <div className="flex flex-col gap-1 md:gap-3 px-2 pb-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onShowBattleArena}
              className="flex-1 h-9 text-sm text-muted-foreground hover:text-foreground justify-start gap-2 px-3 rounded-lg hover:bg-accent/50"
              title="Prompt Battles"
            >
              <Swords size={16} className="text-yellow-500" />
              <span>Prompt Battles</span>
              <span className="ml-auto text-[10px] font-semibold border border-gray-0.5 text-white px-1 py-0 rounded">
                New
              </span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onShowRemixGallery}
              className="flex-1 h-9 text-sm text-muted-foreground hover:text-foreground justify-start gap-2 px-3 rounded-lg hover:bg-accent/50"
              title="Remix Gallery"
            >
              <LayoutGrid size={16} className="text-purple-500" />
              <span>Remix Gallery</span>
              <span className="ml-auto text-[10px] font-semibold border border-gray-0.5 text-white bg-transparent px-1 py-0 rounded">
                New
              </span>
            </Button>
          </div>
        )}

        {/* My Stuff Section - Only visible when sidebar is open and user is logged in */}
        {isOpen && user && !hideUserHistory && (
          <div className="px-2 py-1 transition-all duration-300">
            <div
              onClick={() => setIsMyStuffOpen(!isMyStuffOpen)}
              className="flex items-center gap-2 p-2 rounded-xl hover:bg-accent/50 transition-all duration-200 group cursor-pointer"
            >
              <div className="flex items-center gap-2.5 flex-1">
                <Folder
                  size={18}
                  className={cn(
                    "transition-colors duration-200 text-muted-foreground group-hover:text-foreground",
                  )}
                />
                <span className="text-sm font-semibold tracking-tight">
                  My Stuff
                </span>
              </div>
              <ChevronRight
                size={14}
                className={`text-muted-foreground/30 transition-transform duration-300 ${isMyStuffOpen ? "rotate-90" : ""}`}
              />
            </div>

            <AnimatePresence>
              {isMyStuffOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="flex items-center gap-2 px-2 py-3 overflow-x-auto no-scrollbar flex-nowrap">
                    {isLoadingAssets ? (
                      <div className="flex gap-2">
                        {[1, 2, 3, 4].map((i) => (
                          <div
                            key={i}
                            className="w-14 h-14 rounded-full bg-accent/20 animate-pulse"
                          />
                        ))}
                      </div>
                    ) : userAssets.length > 0 ? (
                      userAssets.slice(0, 4).map((asset) => {
                        const hasValidMedia =
                          asset.media?.url || asset.media?.thumbnailUrl;

                        return (
                          <Link
                            key={asset.id}
                            href={`/dashboard/my-assets?type=${asset.mediaType}`}
                            className="relative group/item no-underline shrink-0"
                          >
                            <div className="w-14 h-14 rounded-full overflow-hidden bg-secondary/50 border-2 border-border/50 flex items-center justify-center group-hover/item:border-primary/60 transition-all duration-300 group-hover/item:scale-105 relative shadow-md">
                              {asset.mediaType === "audio" ? (
                                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-500/30 via-teal-500/20 to-cyan-500/30 relative">
                                  {/* Animated background pulse */}
                                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/10 to-teal-400/10 animate-pulse" />
                                  <Music
                                    size={24}
                                    className="text-emerald-300 relative z-10 group-hover/item:scale-110 transition-transform"
                                    strokeWidth={2.5}
                                  />
                                </div>
                              ) : asset.mediaType === "video" ? (
                                <>
                                  {hasValidMedia ? (
                                    <>
                                      <img
                                        src={
                                          asset.media?.thumbnailUrl ||
                                          asset.media?.url
                                        }
                                        alt=""
                                        className="w-full h-full object-cover brightness-90 group-hover/item:brightness-100 transition-all"
                                        onError={(e) => {
                                          e.currentTarget.style.display =
                                            "none";
                                          const parent =
                                            e.currentTarget.parentElement;
                                          if (parent) {
                                            const fallback =
                                              parent.querySelector(
                                                ".video-fallback",
                                              );
                                            if (fallback)
                                              fallback.classList.remove(
                                                "hidden",
                                              );
                                          }
                                        }}
                                      />
                                      <div className="video-fallback hidden w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-500/30 via-purple-500/20 to-indigo-500/30">
                                        <Video
                                          size={24}
                                          className="text-violet-300"
                                          strokeWidth={2.5}
                                        />
                                      </div>
                                    </>
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-500/30 via-purple-500/20 to-indigo-500/30">
                                      <Video
                                        size={24}
                                        className="text-violet-300"
                                        strokeWidth={2.5}
                                      />
                                    </div>
                                  )}
                                  {/* Play Button Overlay */}
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-xl ring-2 ring-white/20 group-hover/item:scale-110 transition-transform">
                                      <Play
                                        size={16}
                                        className="text-black ml-0.5"
                                        fill="black"
                                      />
                                    </div>
                                  </div>
                                </>
                              ) : (
                                <>
                                  {hasValidMedia ? (
                                    <>
                                      <img
                                        src={asset.media?.url}
                                        alt=""
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                          e.currentTarget.style.display =
                                            "none";
                                          const parent =
                                            e.currentTarget.parentElement;
                                          if (parent) {
                                            const fallback =
                                              parent.querySelector(
                                                ".image-fallback",
                                              );
                                            if (fallback)
                                              fallback.classList.remove(
                                                "hidden",
                                              );
                                          }
                                        }}
                                      />
                                      <div className="image-fallback hidden w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
                                        <ImageIcon
                                          size={22}
                                          className="text-blue-400"
                                        />
                                      </div>
                                    </>
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
                                      <ImageIcon
                                        size={22}
                                        className="text-blue-400"
                                      />
                                    </div>
                                  )}
                                </>
                              )}
                            </div>
                          </Link>
                        );
                      })
                    ) : (
                      <div className="text-[10px] text-muted-foreground/50 px-1 italic">
                        No assets yet
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* CHATS Header with Search */}
        {isOpen && user && !hideUserHistory && (
          <div className="px-4 py-2 space-y-2">
            <span className="text-[10px] font-bold text-muted-foreground/60 tracking-widest uppercase">
              Chats
            </span>
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground/50" />
              <input
                type="text"
                placeholder="Search chats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-secondary/50 rounded-lg py-1.5 pl-8 pr-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary/30 placeholder:text-muted-foreground/40"
              />
            </div>
          </div>
        )}

        {/* Chat List - Only show when expanded and user is logged in */}
        {isOpen && user && !hideUserHistory && (
          <div className="flex-1 overflow-y-auto overflow-x-visible px-2 space-y-1 no-scrollbar w-full py-2">
            {isLoading ? (
              <div className="space-y-3 px-2 py-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-accent/20 animate-pulse" />
                    <div className="h-4 bg-accent/20 rounded-md animate-pulse flex-1" />
                  </div>
                ))}
              </div>
            ) : filteredChats.length === 0 ? (
              <div className="text-center text-xs text-muted-foreground/50 py-10">
                {searchQuery ? "No matches found" : "No data"}
              </div>
            ) : (
              filteredChats.map((chat) => (
                <div
                  key={chat.id}
                  className={`group flex items-center p-2 text-sm rounded-md cursor-pointer hover:bg-accent/80 transition-colors
                                ${activeChatId === chat.id ? "bg-accent text-accent-foreground" : "text-muted-foreground"}
                                ${isOpen ? "" : "justify-center mx-1"}
                            `}
                  onClick={() => {
                    if (editingId) return;
                    onSelectChat(chat);
                    if (
                      typeof window !== "undefined" &&
                      window.innerWidth < 768
                    )
                      toggleOpen();
                  }}
                  title={!isOpen ? chat.title || "Untitled" : undefined}
                >
                  {/* Only show content when expanded */}
                  {isOpen && (
                    <>
                      {editingId === chat.id ? (
                        <div className="flex items-center gap-1 flex-1">
                          <input
                            ref={editInputRef}
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, chat.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="flex-1 bg-secondary/50 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-primary/30"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 shrink-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSaveTitle(chat.id);
                            }}
                          >
                            <Check size={12} className="text-green-500" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 shrink-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCancelEdit();
                            }}
                          >
                            <X size={12} className="text-destructive" />
                          </Button>
                        </div>
                      ) : (
                        <div className="relative w-full min-w-0">
                          <span className="block w-full text-sm break-words leading-snug pr-1">
                            {chat.title || "Untitled"}
                          </span>

                          {/* Desktop — hover-revealed icon row */}
                          <div className="hidden md:flex absolute right-0 top-1/2 -translate-y-1/2 items-center gap-0.5 transition-opacity pl-14 bg-gradient-to-l from-accent from-60% to-transparent opacity-0 group-hover:opacity-100">
                            <div
                              className="shrink-0"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <ChatShareButton
                                chatId={chat.id}
                                title={chat.title}
                                isPublic={chat.isPublic || locallyPublicIds.has(chat.id)}
                                onShared={() => markLocallyPublic(chat.id)}
                                variant="icon"
                                triggerClassName="flex items-center justify-center h-6 w-6 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                              />
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 shrink-0"
                              onClick={(e) => handleStartEdit(chat, e)}
                              title="Edit title"
                            >
                              <Pencil
                                size={13}
                                className="text-muted-foreground hover:text-foreground"
                              />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 shrink-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                setChatToDelete({
                                  id: chat.id,
                                  title: chat.title || "Untitled",
                                });
                              }}
                              title="Delete chat"
                            >
                              <Trash2 size={13} className="text-destructive" />
                            </Button>
                          </div>

                          {/* Mobile — single ⋯ trigger; the menu itself is portaled
                              to <body> below (see note there) so it isn't at the
                              mercy of this row's stacking order vs. its siblings */}
                          <div className="md:hidden absolute right-0 top-1/2 -translate-y-1/2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 shrink-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                const rect = e.currentTarget.getBoundingClientRect();
                                setActionMenu((prev) =>
                                  prev?.chat.id === chat.id ? null : { chat, rect },
                                );
                              }}
                              title="More options"
                            >
                              <MoreHorizontal size={16} className="text-muted-foreground" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Mobile action menu (Share/Edit/Delete) — portaled to <body>. Rendering this
          inline inside a chat row was the bug: every row is a plain, unpositioned
          sibling in a scrolling list, so a later row in DOM order can win the paint
          order over an earlier row's absolutely-positioned popover regardless of its
          z-index, since neither row itself establishes a stacking context — clicks
          landed on whatever chat was underneath instead of the menu. Portaling out to
          <body> (same fix already applied to ShareButton's own panel) sidesteps that
          entirely by rendering outside any row's DOM subtree.
          z-index sits ABOVE this sidebar's own container (z-50 — a real, non-portaled
          element; being portaled to <body> only escapes clipping/overflow, it does NOT
          exempt this menu from still needing a higher z-index to paint over an opaque
          sibling that has one) but BELOW ShareButton's own portaled panel (z-[100]/
          z-[110]): clicking "Share" below opens ShareButton's popup without closing
          this menu (see the note by that item), so both can be mounted at once — this
          one must lose that stacking fight or it'll sit on top and swallow clicks meant
          for it. */}
      {mounted &&
        actionMenu &&
        createPortal(
          <>
            <div
              className="fixed inset-0 z-[60]"
              onClick={() => setActionMenu(null)}
            />
            <div
              className="fixed z-[65] w-44 rounded-xl border border-border/50 bg-popover shadow-xl overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150"
              style={{
                left: Math.max(
                  8,
                  Math.min(
                    actionMenu.rect.right - 176,
                    window.innerWidth - 176 - 8,
                  ),
                ),
                top: Math.min(
                  actionMenu.rect.bottom + 4,
                  window.innerHeight - 160,
                ),
              }}
            >
              {/* Deliberately doesn't close this menu on click — ChatShareButton's own
                  popup is a separate top-level portal (like this menu), so closing here
                  would unmount it mid-flight and abort its publish step. Its own opaque
                  backdrop covers this menu once open; closing that leaves this menu
                  visible again, one extra tap to dismiss — an acceptable trade-off for
                  not needing an open/close bridge between two independent portals. */}
              <ChatShareButton
                chatId={actionMenu.chat.id}
                title={actionMenu.chat.title}
                isPublic={
                  actionMenu.chat.isPublic ||
                  locallyPublicIds.has(actionMenu.chat.id)
                }
                onShared={() => markLocallyPublic(actionMenu.chat.id)}
                label="Share"
                triggerClassName="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-foreground hover:bg-accent transition-colors text-left"
              />
              <button
                type="button"
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-foreground hover:bg-accent transition-colors text-left"
                onClick={(e) => {
                  handleStartEdit(actionMenu.chat, e);
                  setActionMenu(null);
                }}
              >
                <Pencil size={14} />
                Edit title
              </button>
              <button
                type="button"
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-destructive hover:bg-accent transition-colors text-left"
                onClick={() => {
                  setChatToDelete({
                    id: actionMenu.chat.id,
                    title: actionMenu.chat.title || "Untitled",
                  });
                  setActionMenu(null);
                }}
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </>,
          document.body,
        )}

      {/* Delete Confirmation Modal */}
      {chatToDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setChatToDelete(null)}
          />
          <div className="relative bg-background rounded-2xl border border-border/50 shadow-2xl w-full max-w-sm p-6 animate-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center gap-4">
              <div className="w-14 h-14 rounded-full bg-destructive/10 flex items-center justify-center">
                <Trash2 className="w-7 h-7 text-destructive" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Delete Chat?</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Are you sure you want to delete{" "}
                  <span className="font-medium text-foreground">
                    "{chatToDelete.title}"
                  </span>
                  ?
                </p>
                <p className="text-xs text-muted-foreground/70 mt-1">
                  This action cannot be undone.
                </p>
              </div>
              <div className="flex gap-3 w-full mt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setChatToDelete(null)}
                  disabled={isDeleting}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1"
                  disabled={isDeleting}
                  onClick={async () => {
                    setIsDeleting(true);
                    try {
                      await onDeleteChat(chatToDelete.id);
                    } finally {
                      setIsDeleting(false);
                      setChatToDelete(null);
                    }
                  }}
                >
                  {isDeleting ? (
                    <span className="flex items-center gap-2">
                      <svg
                        className="animate-spin h-4 w-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Deleting...
                    </span>
                  ) : (
                    "Delete"
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
