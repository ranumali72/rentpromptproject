import React from 'react';
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { GenerationType } from "./MultiGenChatbot"; // We might need to handle this type dependency
import { Type, ImageIcon, Music, Video } from "lucide-react";

export interface PromptSuggestion {
    id: string;
    prompt: string;
    category: GenerationType;
    emoji: string;
    gradient: string;
}

const promptSuggestions: PromptSuggestion[] = [
    // Image Prompts
    { id: 'img1', prompt: 'A majestic dragon flying over a misty mountain at sunset, epic fantasy art', category: 'image', emoji: '🐉', gradient: 'from-orange-500/20 to-red-600/20' },
    { id: 'img2', prompt: 'Futuristic cyberpunk city street at night with neon signs and flying cars', category: 'image', emoji: '🌃', gradient: 'from-purple-500/20 to-pink-600/20' },
    { id: 'img3', prompt: 'Cute corgi puppy wearing a tiny astronaut suit floating in space', category: 'image', emoji: '🚀', gradient: 'from-blue-500/20 to-cyan-600/20' },
    // Video Prompts
    { id: 'vid1', prompt: 'Cinematic drone shot flying through ancient ruins overgrown with vegetation', category: 'video', emoji: '🎬', gradient: 'from-emerald-500/20 to-green-600/20' },
    { id: 'vid2', prompt: 'Timelapse of northern lights dancing over a frozen lake', category: 'video', emoji: '🌌', gradient: 'from-teal-500/20 to-cyan-600/20' },
    { id: 'vid3', prompt: 'Slow motion coffee being poured into a glass cup with cream swirling', category: 'video', emoji: '☕', gradient: 'from-amber-500/20 to-yellow-600/20' },
    // Text Prompts
    { id: 'txt1', prompt: 'Write a compelling product description for an innovative smart water bottle', category: 'text', emoji: '✍️', gradient: 'from-slate-500/20 to-gray-600/20' },
    { id: 'txt2', prompt: 'Create a short bedtime story about a brave little mouse who saves the forest', category: 'text', emoji: '📖', gradient: 'from-amber-500/20 to-orange-600/20' },
    { id: 'txt3', prompt: 'Generate 5 creative marketing taglines for an eco-friendly fashion brand', category: 'text', emoji: '💡', gradient: 'from-yellow-500/20 to-lime-600/20' },
    // Music Prompts
    { id: 'mus1', prompt: 'Lo-fi hip hop beat with vinyl crackle, perfect for studying and relaxation', category: 'audio', emoji: '🎵', gradient: 'from-violet-500/20 to-purple-600/20' },
    { id: 'mus2', prompt: 'Epic orchestral trailer music with powerful drums and dramatic strings', category: 'audio', emoji: '🎻', gradient: 'from-red-500/20 to-rose-600/20' },
    { id: 'mus3', prompt: 'Upbeat tropical house track with summer vibes and catchy melody', category: 'audio', emoji: '🏝️', gradient: 'from-cyan-500/20 to-blue-600/20' },
];

interface PromptSuggestionsProps {
    activeTab: GenerationType;
    onSelect: (prompt: string) => void;
}

export const PromptSuggestions: React.FC<PromptSuggestionsProps> = ({ activeTab, onSelect }) => {
    // Filter suggestions based on activeTab
    const suggestions = promptSuggestions.filter(s => s.category === activeTab);

    if (suggestions.length === 0) return null;

    return (
        <div className="w-full max-w-3xl mt-6 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-500">
            <h3 className="text-sm font-medium text-muted-foreground/60 mb-3 text-center uppercase tracking-widest">
                ✨ Quick prompts
            </h3>
            <div className="flex flex-wrap items-center justify-center gap-2">
                {suggestions.map((suggestion) => (
                    <button
                        key={suggestion.id}
                        onClick={() => {
                            onSelect(suggestion.prompt);
                            toast.success('Prompt loaded!');
                        }}
                        className={cn(
                            "flex items-center gap-2 px-3 py-2 rounded-xl border border-border/30 transition-all duration-200",
                            "bg-gradient-to-r hover:scale-[1.02] hover:border-primary/40",
                            suggestion.gradient
                        )}
                    >
                        <span className="text-base">{suggestion.emoji}</span>
                        <span className="text-xs text-foreground/70 truncate">{suggestion.prompt.substring(0, 30)}...</span>
                    </button>
                ))}
            </div>
        </div>
    );
};
