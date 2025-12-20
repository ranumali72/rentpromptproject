import React from 'react';
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { GenerationType } from "./MultiGenChatbot"; // We might need to handle this type dependency
import { Type, ImageIcon, Music, Video } from "lucide-react";
import { motion } from "framer-motion";

export interface PromptSuggestion {
    id: string;
    prompt: string;
    category: GenerationType;
    emoji: string;
    gradient: string;
}

const promptSuggestions: PromptSuggestion[] = [
    // Image Prompts (4)
    { id: 'img1', prompt: 'A majestic dragon flying over a misty mountain at sunset, epic fantasy art', category: 'image', emoji: '🐉', gradient: 'from-orange-500/20 to-red-600/20' },
    { id: 'img2', prompt: 'Futuristic cyberpunk city street at night with neon signs and flying cars', category: 'image', emoji: '🌃', gradient: 'from-purple-500/20 to-pink-600/20' },
    { id: 'img3', prompt: 'Cute corgi puppy wearing a tiny astronaut suit floating in space', category: 'image', emoji: '🚀', gradient: 'from-blue-500/20 to-cyan-600/20' },
    { id: 'img4', prompt: 'Ancient Japanese temple surrounded by cherry blossoms in full bloom', category: 'image', emoji: '🌸', gradient: 'from-pink-500/20 to-rose-600/20' },
    // Video Prompts (4)
    { id: 'vid1', prompt: 'Cinematic drone shot flying through ancient ruins overgrown with vegetation', category: 'video', emoji: '🎬', gradient: 'from-emerald-500/20 to-green-600/20' },
    { id: 'vid2', prompt: 'Timelapse of northern lights dancing over a frozen lake with reflections', category: 'video', emoji: '🌌', gradient: 'from-teal-500/20 to-cyan-600/20' },
    { id: 'vid3', prompt: 'Slow motion coffee being poured into a glass cup with cream swirling', category: 'video', emoji: '☕', gradient: 'from-amber-500/20 to-yellow-600/20' },
    { id: 'vid4', prompt: 'Underwater camera following a sea turtle through a colorful coral reef', category: 'video', emoji: '🐢', gradient: 'from-blue-500/20 to-teal-600/20' },
    // Text Prompts (4)
    { id: 'txt1', prompt: 'Write a compelling product description for an innovative smart water bottle', category: 'text', emoji: '✍️', gradient: 'from-slate-500/20 to-gray-600/20' },
    { id: 'txt2', prompt: 'Create a short bedtime story about a brave little mouse who saves the forest', category: 'text', emoji: '📖', gradient: 'from-amber-500/20 to-orange-600/20' },
    { id: 'txt3', prompt: 'Generate 5 creative marketing taglines for an eco-friendly fashion brand', category: 'text', emoji: '💡', gradient: 'from-yellow-500/20 to-lime-600/20' },
    { id: 'txt4', prompt: 'Write a professional LinkedIn post announcing a new AI product launch', category: 'text', emoji: '💼', gradient: 'from-blue-500/20 to-cyan-600/20' },
    // Music Prompts (4)
    { id: 'mus1', prompt: 'Lo-fi hip hop beat with vinyl crackle, perfect for studying and relaxation', category: 'audio', emoji: '🎵', gradient: 'from-violet-500/20 to-purple-600/20' },
    { id: 'mus2', prompt: 'Epic orchestral trailer music with powerful drums and dramatic strings', category: 'audio', emoji: '🎻', gradient: 'from-red-500/20 to-rose-600/20' },
    { id: 'mus3', prompt: 'Upbeat tropical house track with summer vibes and catchy melody', category: 'audio', emoji: '🏝️', gradient: 'from-cyan-500/20 to-blue-600/20' },
    { id: 'mus4', prompt: 'Ambient electronic soundscape with ethereal pads and gentle piano', category: 'audio', emoji: '🎹', gradient: 'from-indigo-500/20 to-violet-600/20' },
];


interface PromptSuggestionsProps {
    activeTab: GenerationType;
    onSelect: (prompt: string) => void;
}

export const PromptSuggestions: React.FC<PromptSuggestionsProps> = ({ activeTab, onSelect }) => {
    // Filter suggestions based on activeTab
    const suggestions = promptSuggestions.filter(s => s.category === activeTab);

    if (suggestions.length === 0) return null;

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.3
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="w-full max-w-3xl mt-12"
        >
            {/* Minimal section header */}
            <motion.h3
                variants={item}
                className="text-xs font-medium text-white/30 mb-5 text-center uppercase tracking-[0.2em]"
            >
                Quick Explorations
            </motion.h3>

            {/* Clean list layout - no cards */}
            <div className="space-y-2">
                {suggestions.map((suggestion) => {
                    // Get icon based on category
                    const CategoryIcon =
                        suggestion.category === 'video' ? Video :
                            suggestion.category === 'image' ? ImageIcon :
                                suggestion.category === 'text' ? Type :
                                    Music;

                    return (
                        <motion.button
                            variants={item}
                            key={suggestion.id}
                            onClick={() => {
                                onSelect(suggestion.prompt);
                                toast.success('Prompt loaded!');
                            }}
                            whileHover={{ x: 4 }}
                            whileTap={{ scale: 0.98 }}
                            className="group w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-left hover:bg-white/[0.03]"
                        >
                            {/* Emoji */}
                            <span className="text-xl flex-shrink-0 group-hover:scale-110 transition-transform duration-200">
                                {suggestion.emoji}
                            </span>

                            {/* Text - single line with fade */}
                            <span className="text-sm font-normal text-white/50 group-hover:text-white/90 transition-colors duration-200 truncate">
                                {suggestion.prompt}
                            </span>

                            {/* Category Icon */}
                            <CategoryIcon className="w-4 h-4 text-white/20 group-hover:text-white/40 transition-colors duration-200 flex-shrink-0 ml-auto" />
                        </motion.button>
                    );
                })}
            </div>
        </motion.div>
    );
};
