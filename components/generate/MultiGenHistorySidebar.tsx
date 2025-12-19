"use client";
import React, { useState, useMemo, useRef, useEffect } from "react";
import { MultiGenChat, updateMultiGenChat } from "@/services/chats/multiGenChatServices";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { Plus, Trash2, ChevronLeft, ChevronRight, Search, Pencil, Check, X, Folder, Image as ImageIcon, Video, SquarePen, Music, Play } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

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
    onSearchClick
}) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingTitle, setEditingTitle] = useState("");
    const [isMyStuffOpen, setIsMyStuffOpen] = useState(true);
    const editInputRef = useRef<HTMLInputElement>(null);

    const filteredChats = useMemo(() => {
        if (!searchQuery) return chats;
        return chats.filter(c => (c.title || "Untitled").toLowerCase().includes(searchQuery.toLowerCase()));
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
        if (e.key === 'Enter') {
            handleSaveTitle(chatId);
        } else if (e.key === 'Escape') {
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
                const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/myaiassets/getMyAssets/marketplace?limit=4&depth=1`, {
                    method: 'GET',
                    credentials: 'include'
                });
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
                    "fixed md:relative left-0 top-0",
                    isOpen 
                        ? 'w-72 md:w-64' 
                        : 'w-0 md:w-14 overflow-hidden md:overflow-visible md:items-center'
                )}
            >
            {/* Header with Toggle, New Chat, and Search Icons */}
            <div className={`p-4 flex items-center justify-between ${!isOpen ? 'flex-col gap-4' : ''}`}>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleOpen}
                    className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-transparent p-0"
                    title={isOpen ? "Collapse" : "Expand"}
                >
                    <ChevronLeft size={18} className={`transition-transform duration-300 ${!isOpen ? 'rotate-180' : ''}`} />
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
                    </div>
                )}

                {!isOpen && (
                    <div className="flex flex-col items-center gap-4">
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
                    </div>
                )}
            </div>

            {/* My Stuff Section - Only visible when sidebar is open */}
            {isOpen && (
                <div className="px-2 py-1 transition-all duration-300">
                    <div
                        onClick={() => setIsMyStuffOpen(!isMyStuffOpen)}
                        className="flex items-center gap-2 p-2 rounded-xl hover:bg-accent/50 transition-all duration-200 group cursor-pointer"
                    >
                        <div className="flex items-center gap-2.5 flex-1">
                            <Folder size={18} className={cn(
                                "transition-colors duration-200 text-muted-foreground group-hover:text-foreground"
                            )} />
                            <span className="text-sm font-semibold tracking-tight">My Stuff</span>
                        </div>
                        <ChevronRight
                            size={14}
                            className={`text-muted-foreground/30 transition-transform duration-300 ${isMyStuffOpen ? 'rotate-90' : ''}`}
                        />
                    </div>

                    <AnimatePresence>
                        {isMyStuffOpen && (
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3, ease: "easeInOut" }}
                                className="overflow-hidden"
                            >
                                <div className="flex items-center gap-2 px-2 py-3">
                                    {isLoadingAssets ? (
                                        <div className="flex gap-2">
                                            {[1, 2, 3, 4].map(i => (
                                                <div key={i} className="w-14 h-14 rounded-full bg-accent/20 animate-pulse" />
                                            ))}
                                        </div>
                                    ) : userAssets.length > 0 ? (
                                        userAssets.slice(0, 4).map((asset) => {
                                            const hasValidMedia = asset.media?.url || asset.media?.thumbnailUrl;

                                            return (
                                                <Link
                                                    key={asset.id}
                                                    href={`/dashboard/my-assets?type=${asset.mediaType}`}
                                                    className="relative group/item no-underline shrink-0"
                                                >
                                                    <div className="w-14 h-14 rounded-full overflow-hidden bg-secondary/50 border-2 border-border/50 flex items-center justify-center group-hover/item:border-primary/60 transition-all duration-300 group-hover/item:scale-105 relative shadow-md">
                                                        {asset.mediaType === 'audio' ? (
                                                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-500/30 via-teal-500/20 to-cyan-500/30 relative">
                                                                {/* Animated background pulse */}
                                                                <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/10 to-teal-400/10 animate-pulse" />
                                                                <Music size={24} className="text-emerald-300 relative z-10 group-hover/item:scale-110 transition-transform" strokeWidth={2.5} />
                                                            </div>
                                                        ) : asset.mediaType === 'video' ? (
                                                            <>
                                                                {hasValidMedia ? (
                                                                    <>
                                                                        <img
                                                                            src={asset.media?.thumbnailUrl || asset.media?.url}
                                                                            alt=""
                                                                            className="w-full h-full object-cover brightness-90 group-hover/item:brightness-100 transition-all"
                                                                            onError={(e) => {
                                                                                e.currentTarget.style.display = 'none';
                                                                                const parent = e.currentTarget.parentElement;
                                                                                if (parent) {
                                                                                    const fallback = parent.querySelector('.video-fallback');
                                                                                    if (fallback) fallback.classList.remove('hidden');
                                                                                }
                                                                            }}
                                                                        />
                                                                        <div className="video-fallback hidden w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-500/30 via-purple-500/20 to-indigo-500/30">
                                                                            <Video size={24} className="text-violet-300" strokeWidth={2.5} />
                                                                        </div>
                                                                    </>
                                                                ) : (
                                                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-500/30 via-purple-500/20 to-indigo-500/30">
                                                                        <Video size={24} className="text-violet-300" strokeWidth={2.5} />
                                                                    </div>
                                                                )}
                                                                {/* Play Button Overlay */}
                                                                <div className="absolute inset-0 flex items-center justify-center">
                                                                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-xl ring-2 ring-white/20 group-hover/item:scale-110 transition-transform">
                                                                        <Play size={16} className="text-black ml-0.5" fill="black" />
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
                                                                                e.currentTarget.style.display = 'none';
                                                                                const parent = e.currentTarget.parentElement;
                                                                                if (parent) {
                                                                                    const fallback = parent.querySelector('.image-fallback');
                                                                                    if (fallback) fallback.classList.remove('hidden');
                                                                                }
                                                                            }}
                                                                        />
                                                                        <div className="image-fallback hidden w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
                                                                            <ImageIcon size={22} className="text-blue-400" />
                                                                        </div>
                                                                    </>
                                                                ) : (
                                                                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500/20 to-cyan-500/20">
                                                                        <ImageIcon size={22} className="text-blue-400" />
                                                                    </div>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                </Link>
                                            )
                                        })
                                    ) : (
                                        <div className="text-[10px] text-muted-foreground/50 px-1 italic">No assets yet</div>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}

            {/* CHATS Header */}
            {isOpen && (
                <div className="px-4 py-2">
                    <span className="text-[10px] font-bold text-muted-foreground/60 tracking-widest uppercase">Chats</span>
                </div>
            )}

            {/* Chat List - Only show when expanded */}
            {isOpen && (
                <div className="flex-1 overflow-y-auto overflow-x-visible px-2 space-y-1 no-scrollbar w-full py-2">
                    {isLoading ? (
                        <div className="space-y-3 px-2 py-4">
                            {[1, 2, 3, 4, 5].map(i => (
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
                        filteredChats.map(chat => (
                            <div
                                key={chat.id}
                                className={`group flex items-center p-2 text-sm rounded-md cursor-pointer hover:bg-accent/80 transition-colors 
                                ${activeChatId === chat.id ? 'bg-accent text-accent-foreground' : 'text-muted-foreground'}
                                ${isOpen ? 'justify-between gap-2' : 'justify-center mx-1'}
                            `}
                                onClick={() => !editingId && onSelectChat(chat)}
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
                                                    onClick={(e) => { e.stopPropagation(); handleSaveTitle(chat.id); }}
                                                >
                                                    <Check size={12} className="text-green-500" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-5 w-5 shrink-0"
                                                    onClick={(e) => { e.stopPropagation(); handleCancelEdit(); }}
                                                >
                                                    <X size={12} className="text-destructive" />
                                                </Button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center justify-between w-full min-w-0 group">
                                                <span className="truncate min-w-0 flex-1 text-left pr-2">{chat.title || "Untitled"}</span>
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-7 w-7 shrink-0"
                                                        onClick={(e) => handleStartEdit(chat, e)}
                                                        title="Edit title"
                                                    >
                                                        <Pencil size={14} className="hidden group-hover:block text-muted-foreground hover:text-foreground" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-7 w-7 shrink-0"
                                                        onClick={(e) => { e.stopPropagation(); onDeleteChat(chat.id); }}
                                                        title="Delete chat"
                                                    >
                                                        <Trash2 size={14} className="hidden group-hover:block text-destructive" />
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
        </>
    );
};
