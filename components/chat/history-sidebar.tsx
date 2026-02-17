"use client";

<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { X, Trash2, Search, MessageSquare, Calendar, SquarePen } from 'lucide-react';
import { toast } from 'sonner';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

interface Message {
    role: 'user' | 'assistant';
    content: string;
    modelId?: string;
    modelName?: string;
    timestamp: string;
}

interface ChatHistoryItem {
    id: string;
    title: string;
    mode: 'single' | 'compare';
    messages: Message[];
    systemPrompt?: string;
    settings?: any;
    selectedModels: { modelId: string }[];
    createdAt: string;
    updatedAt: string;
}

interface HistorySidebarProps {
    isOpen: boolean;
    onClose: () => void;
    onLoadChat: (chat: ChatHistoryItem) => void;
    onNewChat?: () => void;
    refreshTrigger?: number;
}

export default function HistorySidebar({ isOpen, onClose, onLoadChat, onNewChat, refreshTrigger }: HistorySidebarProps) {
    const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (isOpen) {
            fetchChatHistory();
        }
    }, [isOpen, refreshTrigger]); // Re-fetch when refreshTrigger changes

    const fetchChatHistory = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chatHistory?where[chatType][equals]=text-generation&sort=-createdAt&limit=50`,
                {
                    credentials: 'include',
                }
            );

            if (response.ok) {
                const data = await response.json();
                setChatHistory(data.docs || []);
            } else if (response.status === 401 || response.status === 403) {
                // User is not authenticated
                toast.error('Please login to continue');
                // Redirect to login page with return URL after a short delay
                setTimeout(() => {
                    const returnUrl = encodeURIComponent(window.location.pathname);
                    window.location.href = `/sign-in?from=${returnUrl}`;
                }, 1500);
            } else {
                toast.error('Failed to load chat history');
            }
        } catch (error) {
            console.error('Error fetching chat history:', error);
            toast.error('Failed to load chat history');
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeleteChat = async (chatId: string, e: React.MouseEvent) => {
        e.stopPropagation();

        if (!confirm('Are you sure you want to delete this conversation?')) {
            return;
        }

        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chatHistory/${chatId}`,
                {
                    method: 'DELETE',
                    credentials: 'include',
                }
            );

            if (response.ok) {
                setChatHistory((prev) => prev.filter((chat) => chat.id !== chatId));
                toast.success('Conversation deleted');
            } else {
                toast.error('Failed to delete conversation');
            }
        } catch (error) {
            console.error('Error deleting chat:', error);
            toast.error('Failed to delete conversation');
        }
    };

    const handleLoadChat = (chat: ChatHistoryItem) => {
        onLoadChat(chat);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

        if (diffInDays === 0) return 'Today';
        if (diffInDays === 1) return 'Yesterday';
        if (diffInDays < 7) return `${diffInDays} days ago`;
        return date.toLocaleDateString();
    };

    const filteredHistory = chatHistory.filter((chat) =>
        chat.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (!isOpen) return null;

    return (
        <>
            <div className="fixed left-0 top-0 h-screen w-full md:top-16 md:h-[calc(100vh-4rem)] md:w-[225px] bg-[hsl(var(--background))] shadow-2xl z-[100]">
                {/* Header */}
                <div className="flex items-center justify-between p-4 md:p-3 border-b border-[hsl(var(--border))]">
                    <div className="flex items-center gap-2">
                        <MessageSquare className="h-6 w-6 md:h-5 md:w-5 text-[hsl(var(--primary))]" />
                        <h2 className="text-xl md:text-lg font-bold text-[hsl(var(--foreground))]">History</h2>
                    </div>
                    <div className="flex items-center gap-1">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (onNewChat) {
                                    onNewChat();
                                }
                            }}
                            className="h-14 w-14 md:h-8 md:w-8 rounded-full hover:bg-[hsl(var(--accent))]"
                            title="New Chat"
                        >
                            <SquarePen className="h-10 w-10 md:h-4 md:w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={onClose}
                            className="h-14 w-14 md:h-8 md:w-8 rounded-full hover:bg-[hsl(var(--destructive)/0.1)] hover:text-[hsl(var(--destructive))]"
                        >
                            <X className="h-10 w-10 md:h-4 md:w-4" />
                        </Button>
                    </div>
                </div>

                {/* Search */}
                <div className="px-3 py-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[hsl(var(--muted-foreground))]" />
                        <Input
                            type="text"
                            placeholder="Search conversations..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                </div>

                {/* Chat List */}
                <div className="h-[calc(100vh-140px)] overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    <div className="px-3 py-2 space-y-2">
                        {isLoading ? (
                            <div className="space-y-4">
                                {[...Array(8)].map((_, i) => (
                                    <div key={i} className="p-2.5 rounded-lg border border-[hsl(var(--border))] space-y-2">
                                        <Skeleton className="h-4 w-3/4 bg-[hsl(var(--muted))]" />
                                        <Skeleton className="h-3 w-1/2 bg-[hsl(var(--muted))]/70" />
                                    </div>
                                ))}
                            </div>
                        ) : filteredHistory.length === 0 ? (
                            <div className="text-center py-8 text-[hsl(var(--muted-foreground))]">
                                {searchQuery ? 'No conversations found' : 'No chat history yet'}
                            </div>
                        ) : (
                            filteredHistory.map((chat) => (
                                <div
                                    key={chat.id}
                                    onClick={() => handleLoadChat(chat)}
                                    className="group relative p-2.5 rounded-lg border border-[hsl(var(--border))] hover:border-[hsl(var(--primary))] bg-[hsl(var(--card))] hover:bg-[hsl(var(--accent))] transition-all cursor-pointer overflow-hidden"
                                >
                                    <div className="flex items-start justify-between gap-1 overflow-hidden">
                                        <div className="flex-1 min-w-0 overflow-hidden">
                                            <h3 className="font-semibold text-xs text-[hsl(var(--foreground))] line-clamp-2 mb-0.5 overflow-hidden">
                                                {chat.title}
                                            </h3>
                                            <div className="flex flex-col gap-0.5 text-[9px] text-[hsl(var(--muted-foreground))]">
                                                <span>{formatDate(chat.createdAt)}</span>
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={(e) => handleDeleteChat(chat.id, e)}
                                            className="h-7 w-7 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </>
    );
=======
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  X,
  Trash2,
  Search,
  MessageSquare,
  SquarePen,
  Pencil,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import ConfirmationModal from "@/components/ui/dashboard/confirmdelete";

interface Message {
  role: "user" | "assistant";
  content: string;
  modelId?: string;
  modelName?: string;
  timestamp: string;
}

interface ChatHistoryItem {
  id: string;
  title: string;
  mode: "single" | "compare";
  messages: Message[];
  systemPrompt?: string;
  settings?: any;
  selectedModels: { modelId: string }[];
  createdAt: string;
  updatedAt: string;
}

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadChat: (chat: ChatHistoryItem) => void;
  onNewChat?: () => void;
  onDeleteChat?: (chatId: string) => void; // Callback when chat is deleted
  source?: "multigen-chatbot" | "image-arena"; // Optional source filter
  refreshTrigger?: number; // Optional trigger to refresh history
  activeChatId?: string | null; // ID of currently active chat to highlight
}

export default function HistorySidebar({
  isOpen,
  onClose,
  onLoadChat,
  onNewChat,
  onDeleteChat,
  source,
  refreshTrigger,
  activeChatId,
}: HistorySidebarProps) {
  const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingChatId, setEditingChatId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [chatToDelete, setChatToDelete] = useState<{
    id: string;
    title: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchChatHistory();
    }
  }, [isOpen, refreshTrigger]); // Also refresh when refreshTrigger changes

  const fetchChatHistory = async () => {
    setIsLoading(true);
    try {
      // Use different endpoints based on source
      const endpoint = source
        ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/list?source=${source}&sort=-updatedAt&limit=50`
        : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chatHistory?sort=-createdAt&limit=50`;

      const response = await fetch(endpoint, {
        credentials: "include",
      });

      if (response.ok) {
        const data = await response.json();
        setChatHistory(data.docs || []);
      } else {
        toast.error("Failed to load chat history");
      }
    } catch (error) {
      console.error("Error fetching chat history:", error);
      toast.error("Failed to load chat history");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditChat = async (chatId: string, newTitle: string) => {
    if (!newTitle.trim()) {
      toast.error("Title cannot be empty");
      return;
    }

    try {
      const endpoint = source
        ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/${chatId}`
        : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chatHistory/${chatId}`;

      const response = await fetch(endpoint, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title: newTitle }),
      });

      if (response.ok) {
        setChatHistory((prev) =>
          prev.map((chat) =>
            chat.id === chatId ? { ...chat, title: newTitle } : chat,
          ),
        );
        setEditingChatId(null);
        toast.success("Chat renamed successfully");
      } else {
        toast.error("Failed to rename chat");
      }
    } catch (error) {
      console.error("Error renaming chat:", error);
      toast.error("Failed to rename chat");
    }
  };

  const handleDeleteChat = (
    chatId: string,
    chatTitle: string,
    e: React.MouseEvent,
  ) => {
    e.stopPropagation();
    setChatToDelete({ id: chatId, title: chatTitle });
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteChat = async () => {
    if (!chatToDelete) return;

    setIsDeleting(true);
    try {
      // Use different endpoints based on source
      const endpoint = source
        ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/${chatToDelete.id}`
        : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chatHistory/${chatToDelete.id}`;

      const response = await fetch(endpoint, {
        method: "DELETE",
        credentials: "include",
      });

      if (response.ok) {
        setChatHistory((prev) =>
          prev.filter((chat) => chat.id !== chatToDelete.id),
        );
        toast.success("Conversation deleted");

        // Notify parent component that chat was deleted
        onDeleteChat?.(chatToDelete.id);

        setIsDeleteModalOpen(false);
        setChatToDelete(null);
      } else {
        toast.error("Failed to delete conversation");
      }
    } catch (error) {
      console.error("Error deleting chat:", error);
      toast.error("Failed to delete conversation");
    } finally {
      setIsDeleting(false);
    }
  };

  const cancelDelete = () => {
    setIsDeleteModalOpen(false);
    setChatToDelete(null);
  };

  const handleLoadChat = (chat: ChatHistoryItem) => {
    onLoadChat(chat);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (diffInDays === 0) return "Today";
    if (diffInDays === 1) return "Yesterday";
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return date.toLocaleDateString();
  };

  const filteredHistory = chatHistory.filter((chat) =>
    chat.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed left-0 h-screen w-full top-16 md:h-[calc(100vh-4rem)] md:w-[225px] bg-[hsl(var(--background))] shadow-2xl z-[100] flex flex-col border-r border-[hsl(var(--border))]"
        onWheel={(e) => {
          e.stopPropagation();
        }}
        onTouchMove={(e) => {
          e.stopPropagation();
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:p-3 border-b border-[hsl(var(--border))] flex-shrink-0">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-6 w-6 md:h-5 md:w-5 text-[hsl(var(--primary))]" />
            <h2 className="text-xl md:text-lg font-bold text-[hsl(var(--foreground))]">
              History
            </h2>
          </div>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (onNewChat) {
                  onNewChat();
                }
              }}
              className="min-h-0 p-0 h-8 w-8 rounded-full hover:bg-[hsl(var(--accent))]"
              title="New Chat"
            >
              <SquarePen className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="min-h-0 p-0 h-8 w-8 rounded-full hover:bg-[hsl(var(--destructive)/0.1)] hover:text-[hsl(var(--destructive))]"
            >
              <X className="h-5 w-5 md:h-4 md:w-4" />
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="px-3 py-3 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[hsl(var(--muted-foreground))]" />
            <Input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Chat List - Scrollable Area */}
        <div
          className="flex-1 overflow-y-auto overflow-x-hidden [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-border/80 no-scrollbar"
          onWheel={(e) => {
            e.stopPropagation();
          }}
          onTouchMove={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="px-3 py-2 space-y-2">
            {isLoading ? (
              <div className="space-y-2 py-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="p-2 rounded-lg bg-accent/10">
                    {/* Shimmer effect */}
                    <div className="relative overflow-hidden h-8 bg-accent/20 rounded-md">
                      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredHistory.length === 0 ? (
              <div className="text-center py-8 text-[hsl(var(--muted-foreground))]">
                {searchQuery ? "No conversations found" : "No chat history yet"}
              </div>
            ) : (
              filteredHistory.map((chat) => {
                const isActive = chat.id === activeChatId;
                return (
                  <div
                    key={chat.id}
                    onClick={() => handleLoadChat(chat)}
                    className={`group relative p-2 rounded-lg transition-all cursor-pointer ${
                      isActive
                        ? "bg-accent text-card-foreground"
                        : "hover:bg-accent/80 text-muted-foreground"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1 min-w-0 overflow-hidden">
                        {editingChatId === chat.id ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="text"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  handleEditChat(chat.id, editingTitle);
                                } else if (e.key === "Escape") {
                                  setEditingChatId(null);
                                }
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="flex-1 bg-transparent rounded py-1 text-xs font-semibold text-foreground focus:outline-none"
                              autoFocus
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditChat(chat.id, editingTitle);
                              }}
                              className="!h-5 !w-5 min-h-0 p-0 rounded-full bg-green-500/10 hover:bg-green-500/20 flex-shrink-0"
                            >
                              <Check className="h-3 w-3 text-green-600" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingChatId(null);
                              }}
                              className="!h-5 !w-5 min-h-0 p-0 rounded-full bg-red-500/10 hover:bg-red-500/20 flex-shrink-0"
                            >
                              <X className="h-3 w-3 text-red-600" />
                            </Button>
                          </div>
                        ) : (
                          <h3 className="font-semibold text-xs mb-0.5 overflow-hidden truncate">
                            {chat.title.length > 35
                              ? `${chat.title.substring(0, 35)}...`
                              : chat.title}
                          </h3>
                        )}
                        {/* <div className="flex flex-col gap-0.5 text-[9px] text-[hsl(var(--muted-foreground))]">
                          <span>{formatDate(chat.createdAt)}</span>
                        </div> */}
                      </div>
                      {editingChatId !== chat.id && (
                        <>
                          {/* Mobile: Always visible */}
                          <div className="flex md:hidden items-center gap-1 flex-shrink-0">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingChatId(chat.id);
                                setEditingTitle(chat.title);
                              }}
                              className="!h-5 !w-5 rounded-full p-0"
                            >
                              <Pencil className="h-3 w-3 text-muted-foreground" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) =>
                                handleDeleteChat(chat.id, chat.title, e)
                              }
                              className="!h-5 !w-5 rounded-full p-0"
                            >
                              <Trash2 className="h-3.5 w-3.5 text-destructive" />
                            </Button>
                          </div>
                          {/* Tablet/Desktop: Always visible on md, hover on lg+ */}
                          <div className="hidden md:flex items-center gap-1 md:opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity flex-shrink-0">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingChatId(chat.id);
                                setEditingTitle(chat.title);
                              }}
                              className="!h-5 !w-5 p-0 rounded-full"
                            >
                              <Pencil className="h-3 w-3 text-muted-foreground" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={(e) =>
                                handleDeleteChat(chat.id, chat.title, e)
                              }
                              className="!h-5 !w-5 p-0 rounded-full"
                            >
                              <Trash2 className="h-3.5 w-3.5 text-destructive" />
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
      <ConfirmationModal
        component="history-sidebar"
        isOpen={isDeleteModalOpen}
        onConfirm={confirmDeleteChat}
        onCancel={cancelDelete}
        loading={isDeleting}
        title="Delete Conversation"
        message={`Are you sure you want to delete "${chatToDelete?.title}"? This action cannot be undone.`}
      />
    </>
  );
>>>>>>> 8a424455364bc3559da5a677be5d024734eb0bb1
}
