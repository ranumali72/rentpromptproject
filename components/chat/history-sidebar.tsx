"use client";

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
}
