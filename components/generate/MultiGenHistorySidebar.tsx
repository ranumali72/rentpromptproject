"use client";
import React, { useState, useMemo, useRef, useEffect } from "react";
import { MultiGenChat, updateMultiGenChat } from "@/services/chats/multiGenChatServices";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Plus, Trash2, ChevronLeft, ChevronRight, Search, Pencil, Check, X } from "lucide-react";
import { toast } from "sonner";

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
}

export const MultiGenHistorySidebar: React.FC<MultiGenHistorySidebarProps> = ({ 
    chats, 
    activeChatId, 
    onSelectChat, 
    onNewChat, 
    onDeleteChat,
    isOpen,
    toggleOpen,
    onUpdateChat
}) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingTitle, setEditingTitle] = useState("");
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

    return (
        <div 
            className={`border-r h-full flex flex-col bg-background/50 backdrop-blur-xl transition-all duration-300 ease-in-out ${isOpen ? 'w-64' : 'w-14 items-center'}`}
        >
             {/* Header */}
             <div className={`p-4 border-b flex items-center ${isOpen ? 'justify-between' : 'justify-center w-full p-2'}`}>
                {isOpen && <span className="font-semibold text-sm">History</span>}
                <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={toggleOpen}
                    className="h-8 w-8"
                    title={isOpen ? "Collapse" : "Expand"}
                >
                    {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
                </Button>
             </div>
             
             {/* New Chat Button */}
             <div className="p-2 space-y-2">
                <Button 
                    onClick={onNewChat} 
                    className={`w-full ${isOpen ? 'justify-start gap-2' : 'justify-center px-0'}`} 
                    variant={isOpen ? "secondary" : "ghost"}
                    size={isOpen ? "default" : "icon"}
                    title="New Chat"
                >
                   <Plus size={18} /> 
                   {isOpen && "New Chat"}
                </Button>

                {/* Search Input - Collapsed & Expanded */}
                <div className={`relative ${!isOpen ? 'flex justify-center' : ''}`}>
                    {isOpen ? (
                        <div className="relative w-full">
                            <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-muted-foreground" />
                            <input
                                className="w-full bg-secondary/30 rounded-md py-1.5 pl-8 pr-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary/20 placeholder:text-muted-foreground/50 transition-all border border-transparent focus:border-border/50"
                                placeholder="Search history..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    ) : (
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-muted-foreground hover:text-foreground"
                            onClick={toggleOpen}
                            title="Search"
                        >
                            <Search size={18} />
                        </Button>
                    )}
                </div>
             </div>
             
             {/* Separator - Only show when expanded */}
             {isOpen && <Separator className="bg-border/50" />}

             {/* Chat List - Only show when expanded */}
             {isOpen && (
             <div className="flex-1 overflow-y-auto px-2 space-y-1 no-scrollbar w-full py-2">
                 {filteredChats.length === 0 && (
                     <div className="text-center text-xs text-muted-foreground py-10">
                         {searchQuery ? "No matches found" : "No history"}
                     </div>
                 )}
                 
                 {filteredChats.map(chat => (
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
                                   <>
                                       <span className="truncate flex-1 text-left">{chat.title || "Untitled"}</span>
                                       <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                           <Button 
                                               variant="ghost" 
                                               size="icon" 
                                               className="h-6 w-6 shrink-0"
                                               onClick={(e) => handleStartEdit(chat, e)}
                                               title="Edit title"
                                           >
                                              <Pencil size={12} className="text-muted-foreground hover:text-foreground" />
                                           </Button>
                                           <Button 
                                               variant="ghost" 
                                               size="icon" 
                                               className="h-6 w-6 shrink-0"
                                               onClick={(e) => { e.stopPropagation(); onDeleteChat(chat.id); }}
                                               title="Delete chat"
                                           >
                                              <Trash2 size={12} className="text-destructive" />
                                           </Button>
                                       </div>
                                   </>
                               )}
                           </>
                       )}
                    </div>
                 ))}
             </div>
             )}
        </div>
    );
};
