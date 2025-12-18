import React, { useRef } from 'react';
import { cn } from "@/lib/utils";
import {
    ImageIcon, Type, Plus, Shuffle, MessageSquare, ChevronDown, Search,
    Sparkles, Settings2, Mic, Volume2, Swords, LayoutGrid, Zap, Send, X, Globe, Wrench, Square
} from "lucide-react";
import {
    DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
    DropdownMenuSeparator, DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import Image from "next/image";
import { GenerationType } from "./MultiGenChatbot"; // Ensure type is exported
import { toast } from "sonner";
import ModelSettings from '../ModelSettings';

interface ChatInputAreaProps {
    prompt: string;
    setPrompt: (value: string) => void;
    activeTab: GenerationType;
    setActiveTab: (tab: GenerationType) => void;
    isGenerating: boolean;
    handleGenerateWrapper: () => void;
    handleStopGeneration?: () => void; // New: stop button handler
    handleMagicPrompt: () => void;
    isEnhancing: boolean;
    pinnedContexts: any[];
    setPinnedContexts: React.Dispatch<React.SetStateAction<any[]>>;
    attachedImages: string[];
    setAttachedImages: React.Dispatch<React.SetStateAction<string[]>>;

    // Model & Settings
    selectedModel: any;
    modelSettings: any;
    handleSettingsChange: (settings: any) => void;
    loadingModels: boolean;
    filteredModels: any[];
    handleModelSelect: (model: any) => void;
    modelSearch: string;
    setModelSearch: (value: string) => void;

    // Feature Handlers
    handleSurpriseMe: () => void;
    handleVoiceInput: () => void;
    isListening: boolean;
    setShowBattleArena: (show: boolean) => void;
    setShowRemixGallery: (show: boolean) => void;

    // System Prompt
    systemPrompt: string;
    setSystemPrompt: (value: string) => void;

    // Web Search
    webSearchEnabled: boolean;
    setWebSearchEnabled: (enabled: boolean) => void;

    // Refs
    fileInputRef: React.RefObject<HTMLInputElement>;
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    chatTextareaRef: React.RefObject<HTMLTextAreaElement>;
    adjustTextareaHeight: (el: HTMLTextAreaElement) => void;

    tabs: { id: string; label: string; icon: any }[];
    className?: string;
}

export const ChatInputArea: React.FC<ChatInputAreaProps> = ({
    prompt, setPrompt, activeTab, setActiveTab, isGenerating, handleGenerateWrapper, handleStopGeneration,
    handleMagicPrompt, isEnhancing, pinnedContexts, setPinnedContexts, attachedImages, setAttachedImages,
    selectedModel, modelSettings, handleSettingsChange, loadingModels, filteredModels, handleModelSelect,
    modelSearch, setModelSearch, handleSurpriseMe, handleVoiceInput, isListening,
    setShowBattleArena, setShowRemixGallery, systemPrompt, setSystemPrompt, webSearchEnabled, setWebSearchEnabled,
    fileInputRef, onFileChange, chatTextareaRef, adjustTextareaHeight, tabs, className
}) => {
    return (
        <div className={cn("w-full max-w-3xl mx-auto px-4 z-20", className)}>
            <div className="bg-background/20 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6)] overflow-visible relative transition-all duration-500 hover:shadow-primary/5 hover:border-white/30 group/box">
                <div className="px-5 py-3 relative z-10">
                    <textarea
                        ref={chatTextareaRef}
                        placeholder={`Describe the ${activeTab} content you want to generate...`}
                        className="w-full min-h-[40px] max-h-[160px] bg-transparent border-none outline-none focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none text-lg resize-none p-1.5 pr-10 placeholder:text-muted-foreground/50 scrollbar-hide shadow-none dark:shadow-none overflow-y-auto"
                        style={{ boxShadow: "none", scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                        value={prompt}
                        onInput={(e) => adjustTextareaHeight(e.target as HTMLTextAreaElement)}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                // Prevent sending if already generating
                                if (!isGenerating) {
                                    handleGenerateWrapper();
                                }
                            }
                        }}
                    />

                    {/* Magic Prompt Button (Inside Textarea - Chat Mode) */}
                    <div className="absolute top-2 right-2 z-20">
                        <button
                            onClick={handleMagicPrompt}
                            disabled={isEnhancing || !prompt.trim()}
                            className={cn(
                                "p-1.5 rounded-full transition-all duration-200",
                                isEnhancing
                                    ? "bg-violet-500/20 text-violet-600"
                                    : "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-muted-foreground hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:text-violet-600"
                            )}
                            title="Enhance prompt"
                        >
                            <Sparkles className={cn("w-3.5 h-3.5", isEnhancing && "animate-spin")} />
                        </button>
                    </div>


                    {/* Chat Mode Pinned Contexts */}
                    {pinnedContexts.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-2 px-1">
                            {pinnedContexts.map((ctx, idx) => (
                                <div key={idx} className="flex items-center gap-2 bg-secondary/50 rounded-lg p-1.5 pr-1 border border-border/50 text-xs">
                                    {ctx.type === 'image' ? <ImageIcon className="w-3 h-3 text-purple-500" /> : <Type className="w-3 h-3 text-blue-500" />}
                                    <span className="max-w-[150px] truncate">{ctx.content.substring(0, 20)}...</span>
                                    <button onClick={() => setPinnedContexts(prev => prev.filter(p => p !== ctx))} className="p-0.5 hover:text-destructive transition-colors opacity-60 hover:opacity-100">
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {attachedImages.length > 0 && (
                        <div className="flex gap-2 overflow-x-auto p-1 mb-2 custom-scrollbar">
                            {attachedImages.map((img, idx) => (
                                <div key={idx} className="relative inline-block group/image flex-shrink-0">
                                    <img src={img} alt="Reference" className="h-16 w-16 object-cover rounded-lg border border-border shadow-sm" />
                                    <button
                                        onClick={() => setAttachedImages(prev => prev.filter((_, i) => i !== idx))}
                                        className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-1 shadow-md opacity-0 group-hover/image:opacity-100 transition-opacity duration-200"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Bottom Toolbar - Synchronized with Landing */}
                <div className="flex items-center justify-between gap-4 py-4 px-8 bg-white/[0.01] backdrop-blur-3xl rounded-b-3xl border-t border-white/[0.03]">
                    <div className="flex items-center gap-1.5 flex-wrap">
                        {/* Add Button Menu (Uploads etc) */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 transition-all hover:scale-105">
                                    <Plus className="w-4 h-4 text-foreground" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-48">
                                <DropdownMenuItem
                                    onSelect={() => fileInputRef.current?.click()}
                                    disabled={!selectedModel || !(selectedModel.imageinput || selectedModel.imageinputopt)}
                                    className="cursor-pointer gap-2"
                                >
                                    <ImageIcon className="w-4 h-4" />
                                    <span className="text-sm">Upload Image</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Hidden File Input */}
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept="image/*"
                            multiple
                            onChange={onFileChange}
                            disabled={!selectedModel || !(selectedModel.imageinput || selectedModel.imageinputopt)}
                        />

                        {/* Tools Dropdown - Consolidates multiple features */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    className={cn(
                                        "flex items-center gap-1.5 h-10 px-4 rounded-xl text-xs font-medium transition-all hover:scale-105",
                                        (webSearchEnabled)
                                            ? "bg-primary/10 text-primary border border-primary/30"
                                            : "bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground hover:text-foreground"
                                    )}
                                >
                                    <Wrench className="w-3 h-3" />
                                    <span className="hidden sm:inline">Tools</span>
                                    {webSearchEnabled && <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />}
                                    <ChevronDown className="w-3 h-3 opacity-60" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-52" align="start" sideOffset={8}>

                                {/* Surprise Me */}
                                <DropdownMenuItem
                                    onClick={handleSurpriseMe}
                                    className="cursor-pointer gap-2"
                                >
                                    <Shuffle className="w-4 h-4 text-pink-500" />
                                    <span>Surprise Me</span>
                                </DropdownMenuItem>

                                {/* Web Search - Only for Text */}
                                {activeTab === "text" && (
                                    <DropdownMenuItem
                                        onClick={() => setWebSearchEnabled(!webSearchEnabled)}
                                        className="cursor-pointer gap-2"
                                    >
                                        <Globe className={cn("w-4 h-4", webSearchEnabled ? "text-cyan-500" : "text-muted-foreground")} />
                                        <span>Web Search</span>
                                        {webSearchEnabled && <span className="ml-auto text-xs text-cyan-500">ON</span>}
                                    </DropdownMenuItem>
                                )}

                                <DropdownMenuSeparator />
                                <DropdownMenuLabel className="text-xs text-muted-foreground">Community</DropdownMenuLabel>

                                {/* Battle Arena */}
                                <DropdownMenuItem
                                    onClick={() => setShowBattleArena(true)}
                                    className="cursor-pointer gap-2"
                                >
                                    <Swords className="w-4 h-4 text-yellow-500" />
                                    <span>Prompt Battles</span>
                                </DropdownMenuItem>

                                {/* Remix Gallery */}
                                <DropdownMenuItem
                                    onClick={() => setShowRemixGallery(true)}
                                    className="cursor-pointer gap-2"
                                >
                                    <LayoutGrid className="w-4 h-4 text-purple-500" />
                                    <span>Remix Gallery</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Image Pill (only visible when image is added) */}
                        {attachedImages.length > 0 && (
                            <div className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                                <ImageIcon className="w-3 h-3" />
                                <span>{attachedImages.length} Image{attachedImages.length > 1 ? 's' : ''}</span>
                                <button
                                    onClick={() => setAttachedImages([])}
                                    className="ml-0.5 hover:bg-emerald-500/20 rounded-full p-0.5 transition-colors"
                                >
                                    <X className="w-2.5 h-2.5" />
                                </button>
                            </div>
                        )}

                        {/* System Prompt - Only for Text Generation */}
                        {activeTab === "text" && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button
                                        className={cn(
                                            "flex items-center gap-1.5 h-10 px-4 rounded-xl text-xs font-medium transition-all",
                                            systemPrompt.trim()
                                                ? "bg-violet-500/10 text-violet-600 border border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400 dark:border-violet-500/20"
                                                : "bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground hover:text-foreground"
                                        )}
                                    >
                                        <MessageSquare className="w-3 h-3" />
                                        <span>System</span>
                                        {systemPrompt.trim() && <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />}
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-[340px] p-0" align="start" sideOffset={8}>
                                    <div className="px-4 py-3 border-b border-border/50 bg-gradient-to-r from-violet-500/5 to-transparent">
                                        <div className="flex items-center gap-2">
                                            <div className="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center">
                                                <MessageSquare className="w-3.5 h-3.5 text-violet-500" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-semibold">System Prompt</p>
                                                <p className="text-[11px] text-muted-foreground">Define AI behavior and context</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-3">
                                        <textarea
                                            value={systemPrompt}
                                            onChange={(e) => setSystemPrompt(e.target.value)}
                                            placeholder="You are a helpful assistant..."
                                            className="w-full h-[100px] p-3 text-sm rounded-lg bg-secondary/30 border border-border/50 focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500/50 resize-none placeholder:text-muted-foreground/50 transition-all"
                                        />
                                        <div className="flex items-center justify-between mt-2 px-1">
                                            <span className="text-[10px] text-muted-foreground/70">
                                                {systemPrompt.length > 0 ? `${systemPrompt.length} chars` : "Optional"}
                                            </span>
                                            {systemPrompt.trim() && (
                                                <button
                                                    onClick={() => setSystemPrompt("")}
                                                    className="text-[10px] text-muted-foreground hover:text-destructive transition-colors"
                                                >
                                                    Clear
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}

                        {/* Generation Type Selector - Integrated Style */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="flex items-center gap-2 h-10 px-4 rounded-xl text-xs font-medium bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 transition-all text-muted-foreground hover:text-foreground">
                                    {React.createElement(tabs.find(t => t.id === activeTab)?.icon || Type, { className: "w-4 h-4" })}
                                    <span className="hidden sm:inline">{tabs.find(t => t.id === activeTab)?.label}</span>
                                    <ChevronDown className="w-3.5 h-3.5 opacity-40" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-48" align="start" sideOffset={8}>
                                {tabs.map(tab => {
                                    const Icon = tab.icon;
                                    return (
                                        <DropdownMenuItem
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id as GenerationType)}
                                            className={cn("cursor-pointer flex items-center gap-2", activeTab === tab.id && "bg-primary/10 text-primary font-medium")}
                                        >
                                            <Icon className="w-4 h-4" />
                                            {tab.label}
                                        </DropdownMenuItem>
                                    )
                                })}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Model Selector Pill */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button className="flex items-center gap-1.5 h-10 px-4 rounded-xl text-xs font-medium bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-foreground transition-all max-w-[180px]">
                                    {selectedModel ? (
                                        <>
                                            <span className="truncate">{selectedModel.name}</span>
                                        </>
                                    ) : (
                                        <span className="text-muted-foreground">Select Model</span>
                                    )}
                                    <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-64 p-0" align="start" sideOffset={8}>
                                <div className="p-2 border-b">
                                    <div className="relative">
                                        <Search className="absolute left-2 top-1.5 h-3.5 w-3.5 text-muted-foreground" />
                                        <input
                                            className="w-full bg-secondary/50 rounded-md py-1 pl-7 pr-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary/20 placeholder:text-muted-foreground/50"
                                            placeholder="Search models..."
                                            value={modelSearch}
                                            onChange={(e) => setModelSearch(e.target.value)}
                                            onClick={(e) => e.stopPropagation()}
                                            onKeyDown={(e) => e.stopPropagation()}
                                            autoFocus={false}
                                        />
                                    </div>
                                </div>

                                <div className="max-h-[280px] overflow-y-auto no-scrollbar p-1">
                                    <DropdownMenuLabel className="text-xs text-muted-foreground">Available Models</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    {loadingModels ? (
                                        <div className="p-4 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
                                            <Sparkles className="w-4 h-4 animate-spin" />
                                            Loading...
                                        </div>
                                    ) : filteredModels.length === 0 ? (
                                        <div className="p-4 text-center text-sm text-muted-foreground">
                                            No models found
                                        </div>
                                    ) : (
                                        filteredModels.map(m => (
                                            <DropdownMenuItem
                                                key={m.id}
                                                onClick={() => handleModelSelect(m)}
                                                className={cn("cursor-pointer flex items-center justify-between py-2", selectedModel?.id === m.id && "bg-primary/5")}
                                            >
                                                <div className="flex flex-col min-w-0">
                                                    <span className="font-medium text-sm truncate">{m.name}</span>
                                                    <span className="text-[10px] text-muted-foreground">{m.provider}</span>
                                                </div>
                                                {/* Dynamic Pricing Display - Prioritize Usage Based */}
                                                {m.type === 'text' && (m.inputTokenRate || m.outputTokenRate) ? (
                                                    <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                                        <Image
                                                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                                            alt="Joules"
                                                            width={10}
                                                            height={10}
                                                            className="object-contain"
                                                        />
                                                        <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                                            {m.outputTokenRate || m.inputTokenRate}/1K
                                                        </span>
                                                    </div>
                                                ) : m.type === 'image' && m.baseImageRate ? (
                                                    <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                                        <Image
                                                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                                            alt="Joules"
                                                            width={10}
                                                            height={10}
                                                            className="object-contain"
                                                        />
                                                        <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                                            {m.baseImageRate}/img
                                                        </span>
                                                    </div>
                                                ) : (m.type === 'audio' || m.type === 'video') && m.costPerSecond ? (
                                                    <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                                        <Image
                                                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                                            alt="Joules"
                                                            width={10}
                                                            height={10}
                                                            className="object-contain"
                                                        />
                                                        <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                                            {m.costPerSecond}/sec
                                                        </span>
                                                    </div>
                                                ) : m.cost === 0 ? (
                                                    <span className="shrink-0 text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded-full">Free</span>
                                                ) : (
                                                    <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                                        <Image
                                                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                                            alt="Joules"
                                                            width={10}
                                                            height={10}
                                                            className="object-contain"
                                                        />
                                                        <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">{m.cost}</span>
                                                    </div>
                                                )}
                                            </DropdownMenuItem>
                                        ))
                                    )}
                                </div>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Settings Pill */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild disabled={!selectedModel?.settings || selectedModel.settings.length === 0}>
                                <button
                                    className={cn(
                                        "flex items-center gap-1.5 h-10 px-4 rounded-xl text-xs font-medium transition-all",
                                        selectedModel?.settings && selectedModel.settings.length > 0
                                            ? "bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground hover:text-foreground"
                                            : "bg-white/[0.01] text-muted-foreground/30 border border-white/5 cursor-not-allowed opacity-50"
                                    )}
                                >
                                    <Settings2 className="w-3 h-3" />
                                    <span className="hidden sm:inline">Settings</span>
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-[300px] p-0" align="start" sideOffset={8}>
                                <div className="px-4 py-3 border-b border-border/50 bg-gradient-to-r from-secondary/50 to-transparent">
                                    <p className="text-sm font-semibold">Model Settings</p>
                                    <p className="text-[11px] text-muted-foreground mt-0.5">{selectedModel?.name}</p>
                                </div>
                                {!selectedModel?.settings ? (
                                    <div className="p-4 text-sm text-muted-foreground text-center">No settings available</div>
                                ) : (
                                    <div className="p-3 max-h-[350px] overflow-y-auto">
                                        <ModelSettings
                                            settings={modelSettings}
                                            model={selectedModel}
                                            onSettingsChange={handleSettingsChange}
                                            showAdvancedSettings={true}
                                            compact={true}
                                        />
                                    </div>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    {/* Send Button Group */}
                    <div className="flex items-center gap-1.5 pl-2">
                        {/* Voice Button */}
                        <button
                            onClick={handleVoiceInput}
                            className={cn(
                                "flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200 hover:scale-105",
                                isListening
                                    ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/20"
                                    : "bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground hover:text-foreground"
                            )}
                            title="Speak to type"
                        >
                            {isListening ? <Volume2 className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                        </button>

                        {/* Send / Stop Button */}
                        {/* Send / Stop Button - Shared Standard */}
                        {isGenerating ? (
                            <button
                                onClick={handleStopGeneration}
                                className="flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200 shrink-0 bg-red-500 text-white shadow-lg shadow-red-500/25 hover:bg-red-600 hover:scale-105 active:scale-95"
                                title="Stop generation"
                            >
                                <Square className="w-4 h-4 fill-current" />
                            </button>
                        ) : (
                            <button
                                onClick={handleGenerateWrapper}
                                disabled={isGenerating || (!prompt.trim() && attachedImages.length === 0) || !selectedModel}
                                className={cn(
                                    "relative flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-300 overflow-hidden font-bold text-sm border shrink-0 group",
                                    isGenerating || (!prompt.trim() && attachedImages.length === 0) || !selectedModel
                                        ? "bg-white/[0.02] text-white/10 border-white/5 cursor-not-allowed"
                                        : "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-105 active:scale-95 border-white/10"
                                )}
                                title="Start generation"
                            >
                                <Send className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
