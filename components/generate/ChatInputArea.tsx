import React, { useState } from 'react';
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
import { GenerationType } from "./MultiGenChatbot";
import { toast } from "sonner";
import ModelSettings from '../ModelSettings';

interface ChatInputAreaProps {
    prompt: string;
    setPrompt: (value: string) => void;
    activeTab: GenerationType;
    setActiveTab: (tab: GenerationType) => void;
    isGenerating: boolean;
    handleGenerateWrapper: () => void;
    handleStopGeneration?: () => void;
    handleMagicPrompt: () => void;
    isEnhancing: boolean;
    pinnedContexts: any[];
    setPinnedContexts: React.Dispatch<React.SetStateAction<any[]>>;
    attachedImages: string[];
    setAttachedImages: React.Dispatch<React.SetStateAction<string[]>>;
    selectedModel: any;
    modelSettings: any;
    handleSettingsChange: (settings: any) => void;
    loadingModels: boolean;
    filteredModels: any[];
    handleModelSelect: (model: any) => void;
    modelSearch: string;
    setModelSearch: (value: string) => void;
    handleSurpriseMe: () => void;
    handleVoiceInput: () => void;
    isListening: boolean;
    setShowBattleArena: (show: boolean) => void;
    setShowRemixGallery: (show: boolean) => void;
    systemPrompt: string;
    setSystemPrompt: (value: string) => void;
    webSearchEnabled: boolean;
    setWebSearchEnabled: (enabled: boolean) => void;
    fileInputRef: React.RefObject<HTMLInputElement>;
    onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    chatTextareaRef: React.RefObject<HTMLTextAreaElement>;
    adjustTextareaHeight: (el: HTMLTextAreaElement) => void;
    tabs: { id: string; label: string; icon: any }[];
    className?: string;
    checkUser?: any;
}

export const ChatInputArea: React.FC<ChatInputAreaProps> = ({
    prompt, setPrompt, activeTab, setActiveTab, isGenerating, handleGenerateWrapper, handleStopGeneration,
    handleMagicPrompt, isEnhancing, pinnedContexts, setPinnedContexts, attachedImages, setAttachedImages,
    selectedModel, modelSettings, handleSettingsChange, loadingModels, filteredModels, handleModelSelect,
    modelSearch, setModelSearch, handleSurpriseMe, handleVoiceInput, isListening,
    setShowBattleArena, setShowRemixGallery, systemPrompt, setSystemPrompt, webSearchEnabled, setWebSearchEnabled,
    fileInputRef, onFileChange, chatTextareaRef, adjustTextareaHeight, tabs, className, checkUser
}) => {
    // Mobile modal states
    const [showMobileSettings, setShowMobileSettings] = useState(false);
    const [showMobileSystemPrompt, setShowMobileSystemPrompt] = useState(false);
    const [showMobileModelSelector, setShowMobileModelSelector] = useState(false);

    return (
        <>
            {/* Mobile Settings Bottom Sheet */}
            {showMobileSettings && (
                <div className="md:hidden fixed inset-0 z-[100] flex items-end">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowMobileSettings(false)} />
                    <div className="relative w-full bg-background rounded-t-3xl border-t border-border/50 max-h-[80vh] overflow-hidden animate-in slide-in-from-bottom duration-300">
                        <div className="flex items-center justify-between p-4 border-b border-border/50">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-slate-500/10 flex items-center justify-center">
                                    <Settings2 className="w-5 h-5 text-slate-500" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">Model Settings</h3>
                                    <p className="text-xs text-muted-foreground">{selectedModel?.name}</p>
                                </div>
                            </div>
                            <button onClick={() => setShowMobileSettings(false)} className="p-2 rounded-full hover:bg-secondary">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-4 overflow-y-auto max-h-[60vh] no-scrollbar">
                            {selectedModel?.settings && (Array.isArray(selectedModel.settings) ? selectedModel.settings.length > 0 : Object.keys(selectedModel.settings).length > 0) ? (
                                <ModelSettings
                                    settings={modelSettings}
                                    model={selectedModel}
                                    onSettingsChange={handleSettingsChange}
                                    showAdvancedSettings={true}
                                    compact={false}
                                />
                            ) : (
                                <p className="text-center text-muted-foreground py-8">No settings available for this model</p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Mobile System Prompt Bottom Sheet */}
            {showMobileSystemPrompt && (
                <div className="md:hidden fixed inset-0 z-[100] flex items-end">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowMobileSystemPrompt(false)} />
                    <div className="relative w-full bg-background rounded-t-3xl border-t border-border/50 max-h-[80vh] overflow-hidden animate-in slide-in-from-bottom duration-300">
                        <div className="flex items-center justify-between p-4 border-b border-border/50">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                                    <MessageSquare className="w-5 h-5 text-violet-500" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">System Prompt</h3>
                                    <p className="text-xs text-muted-foreground">Define AI behavior</p>
                                </div>
                            </div>
                            <button onClick={() => setShowMobileSystemPrompt(false)} className="p-2 rounded-full hover:bg-secondary">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-4">
                            <textarea
                                value={systemPrompt}
                                onChange={(e) => setSystemPrompt(e.target.value)}
                                placeholder="You are a helpful assistant..."
                                className="w-full h-[150px] p-4 text-base bg-secondary/30 rounded-xl resize-none focus:ring-2 focus:ring-violet-500/30 border border-border/50"
                            />
                            <div className="flex items-center justify-between mt-3">
                                <span className="text-xs text-muted-foreground">
                                    {systemPrompt.length > 0 ? `${systemPrompt.length} characters` : "Optional"}
                                </span>
                                {systemPrompt.trim() && (
                                    <button onClick={() => setSystemPrompt("")} className="text-sm text-destructive hover:underline">
                                        Clear
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Mobile Model Selector Bottom Sheet */}
            {showMobileModelSelector && (
                <div className="md:hidden fixed inset-0 z-[100] flex items-end">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowMobileModelSelector(false)} />
                    <div className="relative w-full bg-background rounded-t-3xl border-t border-border/50 max-h-[80vh] overflow-hidden animate-in slide-in-from-bottom duration-300">
                        <div className="flex items-center justify-between p-4 border-b border-border/50">
                            <h3 className="font-semibold text-lg">Select Model</h3>
                            <button onClick={() => setShowMobileModelSelector(false)} className="p-2 rounded-full hover:bg-secondary">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-3 border-b border-border/50">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                                <input
                                    className="w-full bg-transparent border-none py-2.5 pl-10 pr-3 text-sm focus:outline-none placeholder:text-muted-foreground/50"
                                    placeholder="Search models..."
                                    value={modelSearch}
                                    onChange={(e) => setModelSearch(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="overflow-y-auto max-h-[50vh] p-2 no-scrollbar">
                            {loadingModels ? (
                                <div className="p-8 text-center text-muted-foreground">
                                    <Sparkles className="w-5 h-5 animate-spin mx-auto mb-2" />
                                    Loading...
                                </div>
                            ) : filteredModels.length === 0 ? (
                                <div className="p-8 text-center text-muted-foreground">No models found</div>
                            ) : (
                                filteredModels.map(m => (
                                    <button
                                        key={m.id}
                                        onClick={() => { handleModelSelect(m); setShowMobileModelSelector(false); }}
                                        className={cn(
                                            "w-full flex items-center justify-between p-3 rounded-xl transition-colors",
                                            selectedModel?.id === m.id ? "bg-primary/10 border border-primary/30" : "hover:bg-secondary/50"
                                        )}
                                    >
                                        <div className="flex items-center gap-2 min-w-0">
                                            {/* Organization Logo */}
                                            {m.organizationImage && (
                                                <img
                                                    src={m.organizationImage}
                                                    alt={m.provider}
                                                    className="w-6 h-6 rounded object-cover flex-shrink-0"
                                                />
                                            )}
                                            <div className="flex flex-col items-start min-w-0">
                                                <span className="font-medium truncate">{m.name}</span>
                                                {/* <span className="text-xs text-muted-foreground">{m.provider}</span> */}
                                            </div>
                                        </div>
                                        <div className="shrink-0 ml-2">
                                            {m.type === 'text' && (m.inputTokenRate || m.outputTokenRate) ? (
                                                <span className="text-xs bg-amber-500/10 text-amber-600 px-2 py-1 rounded-full whitespace-nowrap">
                                                    {parseFloat(((m.outputTokenRate || m.inputTokenRate) + (m.commision || 0)).toFixed(2))}/1K
                                                </span>
                                            ) : m.type === 'image' && m.baseImageRate ? (
                                                <span className="text-xs bg-amber-500/10 text-amber-600 px-2 py-1 rounded-full whitespace-nowrap">
                                                    {parseFloat((m.baseImageRate + (m.commision || 0)).toFixed(2))}/img
                                                </span>
                                            ) : (m.type === 'audio' || m.type === 'video') && m.costPerSecond ? (
                                                <span className="text-xs bg-amber-500/10 text-amber-600 px-2 py-1 rounded-full whitespace-nowrap">
                                                    {parseFloat((m.costPerSecond + (m.commision || 0)).toFixed(2))}/sec
                                                </span>
                                            ) : m.cost === 0 ? (
                                                <span className="text-xs bg-emerald-500/10 text-emerald-600 px-2 py-1 rounded-full">Free</span>
                                            ) : (
                                                <span className="text-xs bg-amber-500/10 text-amber-600 px-2 py-1 rounded-full">{parseFloat((m.cost + (m.commision || 0)).toFixed(2))}</span>
                                            )}
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            <div className={cn("w-full max-w-3xl mx-auto px-4 z-20", className)}>
                <div className="bg-background/20 backdrop-blur-2xl border border-white/20 rounded-2xl shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)] overflow-visible relative transition-all duration-500 hover:shadow-primary/5 hover:border-white/30 group/box">
                    <div className="px-4 py-1.5 relative z-10">
                        <textarea
                            ref={chatTextareaRef}
                            placeholder={`Describe the ${activeTab} content you want to generate...`}
                            className="w-full min-h-[24px] max-h-[150px] bg-transparent border-none outline-none focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none text-sm resize-none p-0.5 pr-8 placeholder:text-muted-foreground/50 shadow-none dark:shadow-none overflow-y-auto"
                            style={{ boxShadow: "none", scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                            value={prompt}
                            onInput={(e) => adjustTextareaHeight(e.target as HTMLTextAreaElement)}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    if (!isGenerating) {
                                        handleGenerateWrapper();
                                    }
                                }
                            }}
                        />

                        {/* Magic Prompt Button */}
                        <div className="absolute top-1.5 right-2 z-20">
                            <button
                                onClick={handleMagicPrompt}
                                disabled={isEnhancing || !prompt.trim()}
                                className={cn(
                                    "p-1 rounded-full transition-all duration-200",
                                    isEnhancing
                                        ? "bg-violet-500/20 text-violet-600"
                                        : "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-muted-foreground hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:text-violet-600"
                                )}
                                title="Enhance prompt"
                            >
                                <Sparkles className={cn("w-3 h-3", isEnhancing && "animate-spin")} />
                            </button>
                        </div>

                        {/* Pinned Contexts */}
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

                        {/* Attached Images */}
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

                    {/* Bottom Toolbar */}
                    <div className="flex items-center justify-between gap-2 py-1.5 px-4 bg-white/[0.01] backdrop-blur-3xl rounded-b-2xl border-t border-white/[0.03]">

                        {/* MOBILE VIEW */}
                        <div className="flex md:hidden items-center justify-between w-full gap-2">
                            {/* Left: Plus + Mode + Model */}
                            <div className="flex items-center gap-2 min-w-0 flex-1">
                                {/* Plus Menu */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button className="flex items-center justify-center w-12 h-12 rounded-full bg-secondary/50 border border-white/10 text-foreground hover:bg-secondary/80 transition-all active:scale-95 shrink-0">
                                            <Plus className="w-6 h-6" />
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="start" className="w-64 ml-2" sideOffset={10}>
                                        <DropdownMenuItem onSelect={() => fileInputRef.current?.click()} className="gap-3 py-1">
                                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                                <ImageIcon className="w-5 h-5 text-emerald-500" />
                                            </div>
                                            <span className="font-medium text-base">Upload Image</span>
                                        </DropdownMenuItem>
                                        {/* <DropdownMenuSeparator /> */}
                                        <DropdownMenuItem onSelect={() => setShowMobileSettings(true)} className="gap-3 py-1" disabled={!selectedModel?.settings}>
                                            <div className="w-10 h-10 rounded-xl bg-slate-500/10 flex items-center justify-center">
                                                <Settings2 className="w-5 h-5 text-slate-500" />
                                            </div>
                                            <span className="font-medium text-base">Settings</span>
                                        </DropdownMenuItem>
                                        {/* System Prompt removed
                                        {activeTab === 'text' && (
                                            <DropdownMenuItem onSelect={() => setShowMobileSystemPrompt(true)} className="gap-3 py-1">
                                                <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                                                    <MessageSquare className="w-5 h-5 text-violet-500" />
                                                </div>
                                                <span className="font-medium text-base">System Prompt</span>
                                                {systemPrompt.trim() && <span className="w-2 h-2 rounded-full bg-violet-500 ml-auto" />}
                                            </DropdownMenuItem>
                                        )}
                                        */}
                                        {activeTab === 'text' && (
                                            <DropdownMenuItem onSelect={() => setWebSearchEnabled(!webSearchEnabled)} className="gap-3 py-1">
                                                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", webSearchEnabled ? "bg-cyan-500/20" : "bg-cyan-500/10")}>
                                                    <Globe className={cn("w-5 h-5", webSearchEnabled ? "text-cyan-400" : "text-cyan-500")} />
                                                </div>
                                                <span className="font-medium text-base">Web Search</span>
                                                {webSearchEnabled && <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse ml-auto" />}
                                            </DropdownMenuItem>
                                        )}
                                        {/* <DropdownMenuSeparator /> */}
                                        <DropdownMenuItem onClick={handleSurpriseMe} className="gap-3 py-1">
                                            <div className="w-10 h-10 rounded-xl bg-slate-500/10 flex items-center justify-center">
                                                <Shuffle className="w-5 h-5 text-slate-500" />
                                            </div>
                                            <span className="font-medium text-base">Surprise Me</span>
                                        </DropdownMenuItem>
                                         <DropdownMenuSeparator />
                                    <DropdownMenuLabel className="text-sm text-muted-foreground">Community</DropdownMenuLabel>
                                    <DropdownMenuItem onClick={() => setShowBattleArena(true)} className="cursor-pointer gap-2">
                                        <Swords className="w-5 h-5 text-yellow-500" />
                                        <span   className="font-medium text-base">Prompt Battles</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setShowRemixGallery(true)} className="cursor-pointer gap-2">
                                        <LayoutGrid className="w-5 h-5 text-purple-500" />
                                        <span className="font-medium text-base">Remix Gallery</span>
                                    </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                {/* Mode Selector */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button className="flex items-center justify-center w-12 h-12 rounded-full bg-secondary/50 border border-white/10 text-foreground hover:bg-secondary/80 transition-all active:scale-95 shrink-0">
                                            {React.createElement(tabs.find(t => t.id === activeTab)?.icon || Type, { className: "w-6 h-6" })}
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="start" sideOffset={10}>
                                        {tabs.map(tab => {
                                            const Icon = tab.icon;
                                            return (
                                                <DropdownMenuItem key={tab.id} onClick={() => setActiveTab(tab.id as GenerationType)} className="gap-2 py-2.5">
                                                    <Icon className="w-4 h-4" />
                                                    <span className="text-sm">{tab.label}</span>
                                                </DropdownMenuItem>
                                            )
                                        })}
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                {/* Model Selector - Opens Bottom Sheet */}
                                <button
                                    onClick={() => setShowMobileModelSelector(true)}
                                    className="flex items-center gap-2 h-9 md:h-12 px-4 rounded-full bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary transition-all min-w-0 flex-1 max-w-[140px]"
                                >
                                    <span className="truncate text-sm font-medium">{selectedModel?.name || "Model"}</span>
                                    <ChevronDown className="w-4 h-4 opacity-50 shrink-0" />
                                </button>
                            </div>

                            {/* Right: Voice + Send */}
                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    onClick={handleVoiceInput}
                                    className={cn(
                                        "flex items-center justify-center w-12 h-12 rounded-full transition-all border border-white/10",
                                        isListening
                                            ? "bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/20"
                                            : "bg-secondary/50 text-foreground hover:bg-secondary/80"
                                    )}
                                >
                                    {isListening ? <Volume2 className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                                </button>

                                {isGenerating ? (
                                    <button onClick={handleStopGeneration} className="flex items-center justify-center w-12 h-12 rounded-full bg-red-500 text-white shadow-lg shadow-red-500/30 active:scale-95 transition-transform">
                                        <Square className="w-5 h-5 fill-current" />
                                    </button>
                                ) : (
                                    <button
                                        onClick={handleGenerateWrapper}
                                        disabled={!prompt.trim() && attachedImages.length === 0}
                                        className={cn(
                                            "flex items-center justify-center w-12 h-12 rounded-full transition-all shadow-lg active:scale-95",
                                            !prompt.trim() && attachedImages.length === 0
                                                ? "bg-zinc-800 text-zinc-500"
                                                : "bg-primary text-primary-foreground shadow-primary/30"
                                        )}
                                    >
                                        <Send className="w-6 h-6 ml-0.5" />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* DESKTOP VIEW */}
                        <div className="hidden md:flex items-center gap-1 overflow-x-auto scrollbar-hide">
                            {/* Add Button */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 transition-all shrink-0">
                                        <Plus className="w-3.5 h-3.5 text-foreground" />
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

                            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={onFileChange} disabled={!selectedModel || !(selectedModel.imageinput || selectedModel.imageinputopt)} />

                            {/* Tools */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className={cn(
                                        "flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium transition-all shrink-0",
                                        webSearchEnabled ? "bg-primary/10 text-primary border border-primary/30" : "bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground hover:text-foreground"
                                    )}>
                                        <Wrench className="w-3 h-3" />
                                        <span>Tools</span>
                                        {webSearchEnabled && <span className="w-1 h-1 rounded-full bg-cyan-500 animate-pulse" />}
                                        <ChevronDown className="w-2.5 h-2.5 opacity-60" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-52" align="start" sideOffset={8}>
                                    <DropdownMenuItem onClick={handleSurpriseMe} className="cursor-pointer gap-2">
                                        <Shuffle className="w-4 h-4 text-pink-500" />
                                        <span>Surprise Me</span>
                                    </DropdownMenuItem>
                                    {activeTab === "text" && (
                                        <DropdownMenuItem onClick={() => setWebSearchEnabled(!webSearchEnabled)} className="cursor-pointer gap-2">
                                            <Globe className={cn("w-4 h-4", webSearchEnabled ? "text-cyan-500" : "text-muted-foreground")} />
                                            <span>Web Search</span>
                                            {webSearchEnabled && <span className="ml-auto text-xs text-cyan-500">ON</span>}
                                        </DropdownMenuItem>
                                    )}
                                    <DropdownMenuSeparator />
                                    <DropdownMenuLabel className="text-xs text-muted-foreground">Community</DropdownMenuLabel>
                                    <DropdownMenuItem onClick={() => setShowBattleArena(true)} className="cursor-pointer gap-2">
                                        <Swords className="w-4 h-4 text-yellow-500" />
                                        <span>Prompt Battles</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setShowRemixGallery(true)} className="cursor-pointer gap-2">
                                        <LayoutGrid className="w-4 h-4 text-purple-500" />
                                        <span>Remix Gallery</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            {/* Image Pill */}
                            {attachedImages.length > 0 && (
                                <div className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                                    <ImageIcon className="w-3 h-3" />
                                    <span>{attachedImages.length} Image{attachedImages.length > 1 ? 's' : ''}</span>
                                    <button onClick={() => setAttachedImages([])} className="ml-0.5 hover:bg-emerald-500/20 rounded-full p-0.5 transition-colors">
                                        <X className="w-2.5 h-2.5" />
                                    </button>
                                </div>
                            )}

                            {/* System Prompt - Removed
                            {activeTab === "text" && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button className={cn(
                                            "flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium transition-all shrink-0",
                                            systemPrompt.trim() ? "bg-violet-500/10 text-violet-600 border border-violet-500/20" : "bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground hover:text-foreground"
                                        )}>
                                            <MessageSquare className="w-3 h-3" />
                                            <span>System</span>
                                            {systemPrompt.trim() && <span className="w-1 h-1 rounded-full bg-violet-500" />}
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
                                                    <p className="text-[11px] text-muted-foreground">Define AI behavior</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-3">
                                            <textarea
                                                value={systemPrompt}
                                                onChange={(e) => setSystemPrompt(e.target.value)}
                                                placeholder="You are a helpful assistant..."
                                                className="w-full h-[100px] p-3 text-sm rounded-lg bg-secondary/30 border border-border/50 focus:ring-2 focus:ring-violet-500/30 resize-none"
                                            />
                                            <div className="flex items-center justify-between mt-2 px-1">
                                                <span className="text-[10px] text-muted-foreground/70">{systemPrompt.length > 0 ? `${systemPrompt.length} chars` : "Optional"}</span>
                                                {systemPrompt.trim() && (
                                                    <button onClick={() => setSystemPrompt("")} className="text-[10px] text-muted-foreground hover:text-destructive transition-colors">Clear</button>
                                                )}
                                            </div>
                                        </div>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}
                            */}

                            {/* Generation Type */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className="flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 transition-all text-muted-foreground hover:text-foreground shrink-0">
                                        {React.createElement(tabs.find(t => t.id === activeTab)?.icon || Type, { className: "w-3 h-3" })}
                                        <span>{tabs.find(t => t.id === activeTab)?.label}</span>
                                        <ChevronDown className="w-2.5 h-2.5 opacity-40" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-48" align="start" sideOffset={8}>
                                    {tabs.map(tab => {
                                        const Icon = tab.icon;
                                        return (
                                            <DropdownMenuItem key={tab.id} onClick={() => setActiveTab(tab.id as GenerationType)} className={cn("cursor-pointer flex items-center gap-2", activeTab === tab.id && "bg-primary/10 text-primary font-medium")}>
                                                <Icon className="w-4 h-4" />
                                                {tab.label}
                                            </DropdownMenuItem>
                                        )
                                    })}
                                </DropdownMenuContent>
                            </DropdownMenu>

                            {/* Model Selector */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className="flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary transition-all max-w-[140px] shrink-0">
                                        {selectedModel ? <span className="truncate">{selectedModel.name}</span> : <span className="text-muted-foreground">Select Model</span>}
                                        <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-64 p-0" align="start" sideOffset={8}>
                                    <div className="p-2 border-b border-border/50">
                                        <div className="relative">
                                            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
                                            <input className="w-full bg-transparent border-none py-1 pl-7 pr-2 text-xs focus:outline-none placeholder:text-muted-foreground/50" placeholder="Search models..." value={modelSearch} onChange={(e) => setModelSearch(e.target.value)} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} autoFocus={false} />
                                        </div>
                                    </div>
                                    <div className="max-h-[280px] overflow-y-auto no-scrollbar p-1">
                                        <DropdownMenuLabel className="text-xs text-muted-foreground">Available Models</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        {loadingModels ? (
                                            <div className="p-4 text-center text-sm text-muted-foreground flex flex-col items-center gap-2"><Sparkles className="w-4 h-4 animate-spin" />Loading...</div>
                                        ) : filteredModels.length === 0 ? (
                                            <div className="p-4 text-center text-sm text-muted-foreground">No models found</div>
                                        ) : (
                                            filteredModels.map(m => (
                                                <DropdownMenuItem key={m.id} onClick={() => handleModelSelect(m)} className={cn("cursor-pointer flex items-center justify-between py-2", selectedModel?.id === m.id && "bg-primary/5")}>
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        {/* Organization Logo */}
                                                        {m.organizationImage && (
                                                            <img
                                                                src={m.organizationImage}
                                                                alt={m.provider}
                                                                className="w-5 h-5 rounded object-cover flex-shrink-0"
                                                            />
                                                        )}
                                                        <div className="flex flex-col min-w-0">
                                                            <span className="font-medium text-sm truncate">{m.name}</span>
                                                            {/* <span className="text-[10px] text-muted-foreground">{m.provider}</span> */}
                                                        </div>
                                                    </div>
                                                    {m.type === 'text' && (m.inputTokenRate || m.outputTokenRate) ? (
                                                        <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                                            <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={10} height={10} className="object-contain" />
                                                            <span className="text-[10px] font-medium text-amber-600">{parseFloat(((m.outputTokenRate || m.inputTokenRate) + (m.commision || 0)).toFixed(2))}/1K</span>
                                                        </div>
                                                    ) : m.type === 'image' && m.baseImageRate ? (
                                                        <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                                            <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={10} height={10} className="object-contain" />
                                                            <span className="text-[10px] font-medium text-amber-600">{parseFloat((m.baseImageRate + (m.commision || 0)).toFixed(2))}/img</span>
                                                        </div>
                                                    ) : (m.type === 'audio' || m.type === 'video') && m.costPerSecond ? (
                                                        <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                                            <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={10} height={10} className="object-contain" />
                                                            <span className="text-[10px] font-medium text-amber-600">{parseFloat((m.costPerSecond + (m.commision || 0)).toFixed(2))}/sec</span>
                                                        </div>
                                                    ) : m.cost === 0 ? (
                                                        <span className="shrink-0 text-[10px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded-full">Free</span>
                                                    ) : (
                                                        <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                                            <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={10} height={10} className="object-contain" />
                                                            <span className="text-[10px] font-medium text-amber-600">{parseFloat((m.cost + (m.commision || 0)).toFixed(2))}</span>
                                                        </div>
                                                    )}
                                                </DropdownMenuItem>
                                            ))
                                        )}
                                    </div>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            {/* Settings */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild disabled={!selectedModel?.settings || selectedModel.settings.length === 0}>
                                    <button className={cn(
                                        "flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium transition-all shrink-0",
                                        selectedModel?.settings && selectedModel.settings.length > 0 ? "bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground hover:text-foreground" : "bg-white/[0.01] text-muted-foreground/30 border border-white/5 cursor-not-allowed opacity-50"
                                    )}>
                                        <Settings2 className="w-3 h-3" />
                                        <span>Settings</span>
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
                                            <ModelSettings settings={modelSettings} model={selectedModel} onSettingsChange={handleSettingsChange} showAdvancedSettings={true} compact={true} />
                                        </div>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>

                        {/* Desktop Send Group */}
                        <div className="hidden md:flex items-center gap-1 shrink-0">
                            <button
                                onClick={handleVoiceInput}
                                className={cn(
                                    "flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-200",
                                    isListening ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/20" : "bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground hover:text-foreground"
                                )}
                                title="Speak to type"
                            >
                                {isListening ? <Volume2 className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                            </button>

                            {isGenerating ? (
                                <button onClick={handleStopGeneration} className="flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-200 shrink-0 bg-red-500 text-white shadow-md shadow-red-500/25 hover:bg-red-600 active:scale-95" title="Stop generation">
                                    <Square className="w-3.5 h-3.5 fill-current" />
                                </button>
                            ) : (
                                <button
                                    onClick={handleGenerateWrapper}
                                    disabled={isGenerating || (!prompt.trim() && attachedImages.length === 0) || !selectedModel}
                                    className={cn(
                                        "relative flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-300 overflow-hidden font-bold text-sm border shrink-0 group",
                                        isGenerating || (!prompt.trim() && attachedImages.length === 0) || !selectedModel ? "bg-white/[0.02] text-white/10 border-white/5 cursor-not-allowed" : "bg-primary text-primary-foreground shadow-md shadow-primary/25 hover:shadow-primary/40 active:scale-95 border-white/10"
                                    )}
                                    title="Start generation"
                                >
                                    <Send className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};
