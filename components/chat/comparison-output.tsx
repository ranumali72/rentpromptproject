"use client";

import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Copy, Share2, AlertCircle, RefreshCw, X, ThumbsUp, ThumbsDown, Info, Settings2, Maximize2, Minimize2, Sparkles, Loader2, Pencil, Trash2, FileText, Search, Check, ChevronDown } from "lucide-react";
import ModelSettingsComponent from "@/components/ModelSettings";
import { toast } from "sonner";
import { useUser } from "@/app/context/UserContext";
import Image from "next/image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import type { ModelSettings } from "./model-settings";
import { WebSearchSources } from "@/components/generate/WebSearchSources";


interface ModelOutput {
  modelId: string;
  modelName: string;
  output: string;
  loading: boolean;
  error?: string;
  cost: number;
  overrides?: Partial<ModelSettings>;
  sources?: any[];
  feedback?: 'like' | 'dislike' | null;
}

interface AvailableModel {
  id: string;
  name: string;
  cost: number;
  type: string;
  inputTokenRate?: number;
  outputTokenRate?: number;
  baseImageRate?: number;
  costPerSecond?: number;
  mediaCapabilities?: any;
  settings?: any;
  modelImage?: { url: string }[] | any;
}

type ModelBehaviorOverrides = Record<string, any>;

interface ComparisonOutputProps {
  outputs: ModelOutput[];
  userPrompt: string;
  models?: AvailableModel[];
  onModelChange?: (currentModelId: string, newModelId: string) => void;
  onModelSettingsChange?: (modelId: string, overrides: ModelBehaviorOverrides | null) => void;
  onRetry?: (modelId: string) => void;
  onEditMessage?: (messageText: string) => void;
  globalSettings: ModelSettings;
  messages?: any[]; // Full conversation history
  hasImageAttached?: boolean;
  fullscreenModelId?: string | null;
  onFullscreenModelChange?: (id: string | null) => void;
  forceEnableSettings?: boolean;
  onFeedback?: (turnIndex: number, modelId: string, feedback: 'like' | 'dislike' | null) => void;
}

interface ModelSelectorListProps {
  models: AvailableModel[];
  currentModelId: string;
  onSelect: (modelId: string) => void;
  resolveModelImage: (id: string, name: string) => string;
  hasImageAttached: boolean;
}

const ModelSelectorList = ({ models, currentModelId, onSelect, resolveModelImage, hasImageAttached }: ModelSelectorListProps) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredModels = models.filter((model) =>
    model.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col max-h-[350px]">
      <div className="p-3 border-b border-[hsl(var(--border))]/50 sticky top-0 z-10">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[hsl(var(--muted-foreground))]/50" />
          <input
            type="text"
            placeholder="Search models..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-8 py-1.5 bg-transparent border-none text-sm focus:outline-none transition-all placeholder:text-muted-foreground/50"
            autoFocus
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2"
            >
              <X className="h-3.5 w-3.5 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]" />
            </button>
          )}
        </div>
      </div>
      <div className="overflow-y-auto p-1.5 scrollbar-hide">
        {filteredModels.length === 0 ? (
          <div className="py-8 text-center text-sm text-[hsl(var(--muted-foreground))]">
            No models found
          </div>
        ) : (
          <div className="space-y-1">
            {filteredModels.map((model) => {
              const isSelected = model.id === currentModelId;
              const modelSupportsImages = model?.mediaCapabilities?.image?.acceptsInput || model?.mediaCapabilities?.image?.optional;
              const isDisabled = hasImageAttached && !modelSupportsImages;

              // Resolve logo URL
              const logoUrl = resolveModelImage(model.id, model.name);

              return (
                <button
                  key={model.id}
                  onClick={() => !isDisabled && onSelect(model.id)}
                  disabled={isDisabled}
                  className={`w-full text-left flex items-center justify-between px-2 py-1.5 rounded-sm transition-all text-sm ${isSelected
                    ? "bg-[hsl(var(--accent))] text-[hsl(var(--foreground))]"
                    : "hover:bg-[hsl(var(--accent)/0.5)] text-[hsl(var(--foreground))]/80 hover:text-[hsl(var(--foreground))]"
                    } ${isDisabled ? "opacity-40 cursor-not-allowed blur-[0.5px]" : "cursor-pointer"}`}
                  title={isDisabled ? "This model does not support image input" : ""}
                >
                  <div className="flex items-center gap-2 max-w-[calc(100%-24px)]">
                    {/* Model Image/Logo */}
                    <div className="w-6 h-6 rounded overflow-hidden bg-muted relative shrink-0 border border-border/10">
                      <img
                        src={logoUrl}
                        alt={model.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.onerror = null; // Prevent infinite loop
                          target.src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/placeholder-09.webp`;
                        }}
                      />
                    </div>

                    <div className="flex flex-col truncate">
                      <span className="font-medium truncate text-sm">{model.name}</span>
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                        {model.inputTokenRate || model.outputTokenRate ? (
                          <>
                            {parseFloat((model.outputTokenRate ?? model.inputTokenRate ?? 0).toFixed(2))}/1K
                            <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Coin" className="w-2.5 h-2.5 inline align-middle opacity-80" />
                          </>
                        ) : model.baseImageRate ? (
                          <>
                            {parseFloat(model.baseImageRate.toFixed(2))}/img
                            <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Coin" className="w-2.5 h-2.5 inline align-middle opacity-80" />
                          </>
                        ) : model.costPerSecond ? (
                          <>
                            {parseFloat(model.costPerSecond.toFixed(2))}/sec
                            <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Coin" className="w-2.5 h-2.5 inline align-middle opacity-80" />
                          </>
                        ) : model.cost === 0 ? (
                          "Free"
                        ) : (
                          <>
                            {parseFloat((model.cost || 0).toFixed(2))}
                            <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Coin" className="w-2.5 h-2.5 inline align-middle opacity-80" />
                          </>
                        )}
                        {isDisabled && (
                          <span className="ml-1 text-[9px] text-destructive tracking-tight">• No Vision</span>
                        )}
                      </span>
                    </div>
                  </div>
                  {isSelected && <Check className="h-3.5 w-3.5 text-primary shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};


export default function ComparisonOutput({
  outputs,
  userPrompt,
  models = [],
  onModelChange,
  onModelSettingsChange,
  onRetry,
  onEditMessage,
  globalSettings,
  messages = [],
  hasImageAttached = false,
  fullscreenModelId = null,
  onFullscreenModelChange,
  forceEnableSettings = false,
  onFeedback,
}: ComparisonOutputProps) {
  const { user } = useUser();
  const scrollRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const userScrolledUp = useRef<Record<string, boolean>>({});

  // Auto-scroll each model's thread to bottom
  useEffect(() => {
    Object.entries(scrollRefs.current).forEach(([modelId, ref]) => {
      if (ref && !userScrolledUp.current[modelId]) {
        ref.scrollTop = ref.scrollHeight;
      }
    });
  }, [messages, outputs]);

  const handleScroll = (modelId: string, e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    // Check if user is near bottom (within 50px)
    const isAtBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 50;

    // If user is at bottom, they are NOT "scrolled up"
    userScrolledUp.current[modelId] = !isAtBottom;
  };

  const handleCopy = (text: string, modelName: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`Copied ${modelName}'s response`);
  };

  const handleSelectModel = (currentModelId: string, newModelId: string) => {
    if (!onModelChange || currentModelId === newModelId) return;

    const isAlreadyInUse = outputs.some(
      (output) => output.modelId === newModelId && output.modelId !== currentModelId
    );

    if (isAlreadyInUse) {
      toast.info("That model is already part of this comparison");
      return;
    }

    onModelChange(currentModelId, newModelId);
  };

  const handleShare = async (modelId: string, text: string, modelName: string) => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${modelName} response`,
          text,
        });
      } else {
        navigator.clipboard.writeText(text);
        toast.success("Response copied for sharing");
      }
    } catch (error) {
      toast.error("Unable to share right now");
    }
  };

  const handleRetry = (modelId: string) => {
    if (onRetry) {
      onRetry(modelId);
    }
  };

  const toggleFullscreen = (modelId: string) => {
    if (onFullscreenModelChange) {
      onFullscreenModelChange(fullscreenModelId === modelId ? null : modelId);
    }
  };

  const handleEditMessage = (messageText: string) => {
    if (onEditMessage) {
      onEditMessage(messageText);
    }
  };

  const handleFeedback = (turnIndex: number, modelId: string, feedback: 'like' | 'dislike' | null) => {
    if (onFeedback) {
      onFeedback(turnIndex, modelId, feedback);
    }
  };



  const getUserAvatar = () => {
    if (!user) return null;

    // Handle if profileImage is a string (URL)
    if (typeof user.profileImage === 'string') {
      return user.profileImage.startsWith('http')
        ? user.profileImage
        : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}${user.profileImage}`;
    }

    // Handle if profileImage is an object with url property
    if (user.profileImage && typeof user.profileImage === 'object' && 'url' in user.profileImage) {
      return `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}${user.profileImage.url}`;
    }

    return null;
  };

  const getGridCols = () => {
    const count = outputs.length;
    if (count === 1) return "grid-cols-1"; // Full width for single model
    if (count === 2) return "grid-cols-1 md:grid-cols-2";
    if (count === 3) return "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";
    return "grid-cols-1 md:grid-cols-2"; // 2x2 for 4 models
  };

  const getModelColor = (index: number) => {
    const colors = [
      "from-blue-500 to-cyan-500",
      "from-purple-500 to-pink-500",
      "from-orange-500 to-red-500",
      "from-green-500 to-emerald-500",
    ];
    return colors[index % colors.length];
  };

  const getModelLogo = (modelName: string) => {
    const name = modelName.toLowerCase();
    if (name.includes('deepseek')) return 'https://avatars.githubusercontent.com/u/148330874?s=200&v=4';
    if (name.includes('gpt') || name.includes('openai') || name.includes('o1') || name.includes('o4')) return 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg';
    if (name.includes('claude')) return 'https://upload.wikimedia.org/wikipedia/commons/7/77/Anthropic_Claude_logo.svg';
    if (name.includes('gemini') || name.includes('bard') || name.includes('google')) return 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Google_Gemini_logo.svg';
    if (name.includes('llama') || name.includes('meta')) return '/meta-logo.jpg';
    if (name.includes('mistral')) return '/mistral-logo.png';
    if (name.includes('grok')) return '/grok-logo.png';
    return `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/placeholder-09.webp`;
  };

  const resolveModelImage = (modelId: string, modelName: string) => {
    const model = models.find(m => m.id === modelId);

    // 1. Try to get image from model configuration (DB)
    if (model && model.modelImage) {
      const imageArray = Array.isArray(model.modelImage)
        ? model.modelImage
        : [model.modelImage];

      const validImages = imageArray
        ?.map((img: any) =>
          typeof img === "string"
            ? img
            : img?.image?.url || img?.url || img
        )
        .filter(Boolean) || [];

      if (validImages.length > 0) {
        return validImages[0];
      }
    }

    // 2. Fallback to hardcoded logo logic based on name
    return getModelLogo(modelName);
  };


  if (outputs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <Sparkles className="w-16 h-16 text-[hsl(var(--muted-foreground))] mb-4 opacity-50" />
        <h3 className="text-lg font-semibold text-[hsl(var(--foreground))] mb-2">
          Ready to Compare
        </h3>
        <p className="text-sm text-[hsl(var(--muted-foreground))] max-w-md">
          Select models above and enter your prompt to see side-by-side comparisons
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full p-0.5 md:p-2 overflow-hidden flex flex-col">
      {/* Premium Multi-Model Layout (Horizontal on Mobile, Grid on Desktop) */}
      <div
        className={`h-full gap-2 md:gap-4 transition-all duration-300 ${fullscreenModelId
          ? 'grid grid-cols-1'
          : outputs.length === 4
            ? 'flex flex-row overflow-x-auto snap-x snap-mandatory scrollbar-hide px-2 md:px-0'
            : outputs.length > 1
              ? 'flex flex-row overflow-x-auto snap-x snap-mandatory scrollbar-hide px-2 md:px-0 md:grid ' + getGridCols()
              : 'grid grid-cols-1'
          }`}
      >
        {outputs
          .filter((output) => !fullscreenModelId || output.modelId === fullscreenModelId)
          .map((output, index) => {
            const currentOverrides = output.overrides || {};
            const effectiveTemperature = currentOverrides.temperature ?? globalSettings.temperature;
            const effectiveMaxTokens = currentOverrides.maxTokens ?? globalSettings.maxTokens;
            const effectiveTopP = currentOverrides.topP ?? globalSettings.topP;

            const handleOverrideUpdate = (partial: ModelBehaviorOverrides) => {
              if (!onModelSettingsChange) return;
              onModelSettingsChange(output.modelId, { ...currentOverrides, ...partial });
            };

            const currentModelInfo = models.find(m => m.id === output.modelId);
            const modelSupportsVision = !!(currentModelInfo?.mediaCapabilities?.image?.acceptsInput || currentModelInfo?.mediaCapabilities?.image?.optional);

            const handleResetOverrides = () => {
              onModelSettingsChange?.(output.modelId, null);
            };

            return (
              <div
                key={output.modelId}
                className={cn(
                  "group relative border border-[hsl(var(--border))]/50 rounded-xl bg-gradient-to-br from-[hsl(var(--card))] to-[hsl(var(--card))]/80 backdrop-blur-xl shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden shrink-0 snap-start",
                  fullscreenModelId === output.modelId
                    ? "md:absolute fixed md:inset-0 inset-x-0 top-[116px] bottom-0 z-[50] md:rounded-xl rounded-2xl shadow-2xl"
                    : `${!fullscreenModelId && outputs.length > 1 ? (outputs.length === 4 ? 'w-[87vw] md:w-[calc(50%-0.5rem)] lg:w-[calc(31.66%-0.66rem)] md:shrink-0' : 'w-[87vw] md:w-auto') : 'w-full'
                    } ${outputs.length === 1 ? 'h-full min-h-[300px]' : 'h-full min-h-[370px]'
                    }`
                )}
              >
                {/* Premium Model Header with Gradient */}
                <div className="relative p-1 bg-gradient-to-r from-[hsl(var(--accent))]/20 via-[hsl(var(--accent))]/10 to-transparent backdrop-blur-sm">
                  {/* Subtle gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>

                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 rounded-full bg-white/10 shadow-sm flex items-center justify-center overflow-hidden border border-[hsl(var(--border))]/20">
                        <img
                          src={resolveModelImage(output.modelId, output.modelName)}
                          alt={output.modelName}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            // Fallback to Image Arena placeholder if image fails
                            const target = e.target as HTMLImageElement;
                            target.onerror = null;
                            target.src = `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/placeholder-09.webp`;
                          }}
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1">
                          {models.length > 0 && onModelChange ? (
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="ghost"
                                  disabled={output.loading || !!fullscreenModelId}
                                  className={cn(
                                    "w-auto min-w-[6rem] max-w-[12rem] h-auto border border-transparent bg-transparent px-0 py-0 text-left hover:bg-transparent hover:text-[hsl(var(--primary))] text-sm font-semibold tracking-tight text-[hsl(var(--foreground))] justify-start gap-1.5 truncate group/trigger",
                                    !!fullscreenModelId && "opacity-80 cursor-not-allowed"
                                  )}
                                >
                                  <span className="truncate">{output.modelName}</span>
                                  {!fullscreenModelId && <ChevronDown className="h-3 w-3 opacity-50 group-hover/trigger:opacity-100" />}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-[300px] p-0 bg-[hsl(var(--popover))] border border-[hsl(var(--border))] rounded-xl shadow-xl z-50">
                                <ModelSelectorList
                                  models={models}
                                  currentModelId={output.modelId}
                                  onSelect={(newId) => handleSelectModel(output.modelId, newId)}
                                  resolveModelImage={resolveModelImage}
                                  hasImageAttached={hasImageAttached}
                                />
                              </PopoverContent>
                            </Popover>
                          ) : (
                            <h3 className="text-sm font-semibold text-[hsl(var(--foreground))] tracking-tight">
                              {output.modelName}
                            </h3>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {/* Settings Button */}
                      {(() => {
                        // Fallback model info if missing but settings forced
                        const effectiveModelInfo = currentModelInfo || (forceEnableSettings ? {
                          id: output.modelId,
                          name: output.modelName,
                          type: 'text',
                          cost: 0
                        } : null);

                        const type = effectiveModelInfo?.type?.toLowerCase();
                        const isTextModel = forceEnableSettings || (type ? ['text', 'chat', 'vision', 'llm'].includes(type) : false);
                        const hasCustomSettings = effectiveModelInfo?.settings && effectiveModelInfo.settings.length > 0;
                        const isSettingsAvailable = isTextModel || hasCustomSettings;

                        // Force enable if explicitly requested, otherwise check info
                        const isSettingsDisabled = !forceEnableSettings && (!effectiveModelInfo || !isSettingsAvailable);

                        return (
                          <Popover modal={true}>
                            <PopoverTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                disabled={isSettingsDisabled}
                                className="h-8 w-8 p-0 rounded-xl hover:bg-[hsl(var(--accent))] disabled:opacity-20 disabled:cursor-not-allowed"
                                title="Adjust model settings"
                              >
                                <Settings2 className="h-3.5 w-3.5" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-80 bg-[hsl(var(--popover))] border border-[hsl(var(--border))] rounded-xl shadow-xl p-0 overflow-hidden z-50" align="end" sideOffset={5}>
                              <div className="px-4 py-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--accent)/0.3)]">
                                <p className="text-sm font-semibold text-[hsl(var(--foreground))]">Model Overrides</p>
                                <p className="text-[11px] text-[hsl(var(--muted-foreground))] mt-0.5">{output.modelName}</p>
                              </div>

                              <div className="p-4">
                                {isTextModel ? (
                                  <div className="space-y-5">
                                    <div className="space-y-3">
                                      <div className="flex items-center justify-between">
                                        <Label className="text-sm font-bold text-[hsl(var(--foreground))]">Temperature</Label>
                                        <span className="text-xs font-bold text-[hsl(var(--primary))] bg-[hsl(var(--accent))] px-2 py-1 rounded-lg">
                                          {(currentOverrides.temperature ?? globalSettings.temperature ?? 0.7).toFixed(2)}
                                        </span>
                                      </div>
                                      <Slider
                                        min={0}
                                        max={2}
                                        step={0.1}
                                        value={[Number((currentOverrides.temperature ?? globalSettings.temperature ?? 0.7).toFixed(2))]}
                                        onValueChange={(value) => handleOverrideUpdate({ temperature: value[0] })}
                                      />
                                    </div>

                                    <div className="space-y-3">
                                      <div className="flex items-center justify-between">
                                        <Label className="text-sm font-bold text-[hsl(var(--foreground))]">Max Tokens</Label>
                                        <span className="text-xs font-bold text-[hsl(var(--primary))] bg-[hsl(var(--accent))] px-2 py-1 rounded-lg">
                                          {currentOverrides.maxTokens ?? globalSettings.maxTokens ?? 2000}
                                        </span>
                                      </div>
                                      <Slider
                                        min={1}
                                        max={4000}
                                        step={1}
                                        value={[currentOverrides.maxTokens ?? globalSettings.maxTokens ?? 2000]}
                                        onValueChange={(value) => handleOverrideUpdate({ maxTokens: value[0] })}
                                      />
                                    </div>

                                    <div className="space-y-3">
                                      <div className="flex items-center justify-between">
                                        <Label className="text-sm font-bold text-[hsl(var(--foreground))]">Top P</Label>
                                        <span className="text-xs font-bold text-[hsl(var(--primary))] bg-[hsl(var(--accent))] px-2 py-1 rounded-lg">
                                          {(currentOverrides.topP ?? globalSettings.topP ?? 0.9).toFixed(2)}
                                        </span>
                                      </div>
                                      <Slider
                                        min={0}
                                        max={1}
                                        step={0.05}
                                        value={[Number((currentOverrides.topP ?? globalSettings.topP ?? 0.9).toFixed(2))]}
                                        onValueChange={(value) => handleOverrideUpdate({ topP: value[0] })}
                                      />
                                    </div>
                                  </div>
                                ) : hasCustomSettings ? (
                                  <ModelSettingsComponent
                                    model={effectiveModelInfo as any}
                                    settings={{
                                      ...globalSettings,
                                      ...currentOverrides,
                                      max_tokens: currentOverrides.maxTokens ?? globalSettings.maxTokens,
                                      maxtokens: currentOverrides.maxTokens ?? globalSettings.maxTokens,
                                      top_p: currentOverrides.topP ?? globalSettings.topP,
                                    }}
                                    onSettingsChange={handleOverrideUpdate}
                                    showAdvancedSettings={false}
                                    compact={true}
                                  // Pass a flag to render inline content instead of trigger if supported
                                  // For now relying on default behavior but placed correctly
                                  />
                                ) : (
                                  <div className="py-8 text-center">
                                    <Info className="h-8 w-8 text-[hsl(var(--muted-foreground))] mx-auto mb-2 opacity-20" />
                                    <p className="text-sm text-[hsl(var(--muted-foreground))] font-medium">No settings available</p>
                                    <p className="text-[10px] text-[hsl(var(--muted-foreground))/60] mt-1">This model uses global defaults</p>
                                  </div>
                                )}

                                {isTextModel && (
                                  <div className="mt-5 pt-4 border-t border-[hsl(var(--border))] flex items-center justify-between">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-8 text-xs font-semibold hover:bg-[hsl(var(--destructive)/0.1)] hover:text-[hsl(var(--destructive))]"
                                      onClick={handleResetOverrides}
                                    >
                                      <Trash2 className="h-3 w-3 mr-1.5" />
                                      Reset to Default
                                    </Button>
                                    <p className="text-[10px] text-[hsl(var(--muted-foreground))] italic">
                                      Overrides global settings
                                    </p>
                                  </div>
                                )}
                              </div>
                            </PopoverContent>
                          </Popover>
                        );
                      })()}
                      {/* Expand/Collapse Button - Only show for multiple models */}
                      {outputs.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 rounded-xl hover:bg-[hsl(var(--accent))]"
                          onClick={() => toggleFullscreen(output.modelId)}
                          title={fullscreenModelId === output.modelId ? "Exit fullscreen" : "Expand fullscreen"}
                        >
                          {fullscreenModelId === output.modelId ? (
                            <Minimize2 className="h-3.5 w-3.5" />
                          ) : (
                            <Maximize2 className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Content Area - Scrollable Thread */}
                <div
                  ref={(el) => { scrollRefs.current[output.modelId] = el; }}
                  onScroll={(e) => handleScroll(output.modelId, e)}
                  className="flex-1 overflow-y-auto p-3 space-y-4 scrollbar-hide text-xs leading-relaxed"
                >
                  {(() => {
                    const currentModel = models.find(m => m.id === output.modelId);
                    const isVisionIncompatible = hasImageAttached && currentModel && !(currentModel?.mediaCapabilities?.image?.acceptsInput || currentModel?.mediaCapabilities?.image?.optional);
                    if (isVisionIncompatible) {
                      return (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 flex items-start gap-2 text-red-500 mb-2">
                          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                          <p className="text-xs font-medium">This model does not support image input. Please remove images or select a different model.</p>
                        </div>
                      );
                    }
                    return null;
                  })()}
                  {messages.map((turn: any, index: number) => {
                    const turnOutput = turn.outputs?.find((o: any) => o.modelId === output.modelId);

                    // If the turn has metadata saying it was a zoomed run for a specific model...
                    const zoomedRunId = (turn as any).meta?.zoomedModelId;
                    // ...and we are currently rendering a different model's column...
                    if (zoomedRunId && zoomedRunId !== output.modelId) {
                      return null;
                    }

                    // Only show this turn if the model has an output for it
                    // This prevents newly added models from showing old conversation history
                    if (!turnOutput) {
                      return null;
                    }

                    return (
                      <div key={turn.id || index} className="space-y-1">
                        {/* User Prompt */}
                        <div className="flex justify-end pl-8">
                          <div className="flex flex-col items-end max-w-[90%] ml-auto group/prompt">
                            <div className="flex items-start gap-3 justify-end">
                              <div className="flex flex-col items-end gap-1">
                                <div className="bg-[hsl(var(--accent))] text-[hsl(var(--foreground))] rounded-2xl rounded-tr-sm px-3 py-2 shadow-md">
                                  <p className="whitespace-pre-wrap leading-relaxed font-medium">{turn.prompt}</p>
                                </div>
                                {turn.images && turn.images.length > 0 && (
                                  <div className="flex flex-wrap gap-2 justify-end">
                                    {turn.images.map((img: string, i: number) => (
                                      <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border border-[hsl(var(--border))] shadow-sm">
                                        <img src={img} alt="attached" className="w-full h-full object-cover" />
                                      </div>
                                    ))}
                                  </div>
                                )}
                                {turn.files && turn.files.length > 0 && (
                                  <div className="flex flex-wrap gap-2 justify-end mt-1">
                                    {turn.files.map((file: any, i: number) => (
                                      <div key={i} className="flex items-center gap-1.5 px-2 py-1 bg-[hsl(var(--secondary))]/50 rounded-lg border border-[hsl(var(--border))] shadow-sm text-[10px]">
                                        <FileText className="w-3 h-3 text-blue-500" />
                                        <span className="font-medium truncate max-w-[120px]">{file.name}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[hsl(var(--accent))] to-[hsl(var(--accent))]/70 flex items-center justify-center text-[hsl(var(--foreground))] text-xs font-bold shadow-sm flex-shrink-0 border border-[hsl(var(--border))]/20 overflow-hidden mt-1">
                                {getUserAvatar() ? (
                                  <img
                                    src={getUserAvatar()!}
                                    alt={user?.user_name || "User"}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      e.currentTarget.style.display = 'none';
                                    }}
                                  />
                                ) : (
                                  <span>{user?.user_name?.charAt(0).toUpperCase() || "U"}</span>
                                )}
                              </div>
                            </div>
                            {/* User Message Actions - Back below the bubble with minimal gap */}
                            <div className="mt-2 flex gap-3 opacity-100 md:opacity-0 group-hover/prompt:opacity-100 transition-opacity mr-7">
                              <button
                                className="p-1 md:p-1.5 md:hover:bg-[hsl(var(--accent))] md:rounded-lg transition-colors text-muted-foreground/80 hover:text-foreground"
                                onClick={() => handleCopy(turn.prompt, "Your message")}
                                title="Copy"
                              >
                                <Copy className="h-3 w-3 md:h-3 md:w-3" />
                              </button>
                              <button
                                className="p-1 md:p-1.5 md:hover:bg-[hsl(var(--accent))] md:rounded-lg transition-colors text-muted-foreground/80 hover:text-foreground"
                                onClick={() => handleEditMessage(turn.prompt)}
                                title="Edit"
                              >
                                <Pencil className="h-3 w-3 md:h-3 md:w-3" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Model Response */}
                        {turnOutput && (
                          <div className="flex justify-start pr-8">
                            <div className="w-full group/msg">
                              {/* Header / Logo for specific message */}
                              <div className="flex items-center gap-2 mb-1 opacity-70">
                                <div className="w-5 h-5 rounded-full bg-[hsl(var(--card))] border border-[hsl(var(--border))] flex items-center justify-center overflow-hidden">
                                  <img src={resolveModelImage(output.modelId, output.modelName)} alt={output.modelName} className="w-full h-full object-cover" />
                                </div>
                                <span className="text-xs font-semibold">{output.modelName}</span>
                              </div>

                              <div>
                                {turnOutput.error && ['Stopped by user', 'Request canceled'].some(s => turnOutput.error?.trim().toLowerCase() === s.toLowerCase()) ? (
                                  <div className="flex flex-col items-center justify-center p-6 text-center border border-dashed border-amber-500/30 rounded-xl bg-amber-500/5 ml-7 my-2">
                                    <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center mb-2">
                                      <div className="w-5 h-5 flex items-center justify-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500"><circle cx="12" cy="12" r="10"></circle><line x1="10" y1="15" x2="10" y2="9"></line><line x1="14" y1="15" x2="14" y2="9"></line></svg>
                                      </div>
                                    </div>
                                    <h3 className="text-sm font-bold text-amber-500 mb-1">Generation Paused</h3>
                                    <p className="text-xs text-amber-500/80 max-w-[200px] leading-relaxed">
                                      Generation was stopped by user.
                                    </p>
                                  </div>
                                ) : (
                                  <>
                                    {/* Web Sources - show above content if available */}
                                    {turnOutput.sources && turnOutput.sources.length > 0 && (
                                      <div className="ml-7 mb-3">
                                        <WebSearchSources sources={turnOutput.sources} />
                                      </div>
                                    )}

                                    {/* Render the output text first if it exists */}
                                    {turnOutput.output && (
                                      <div className={cn(
                                        "prose prose-sm dark:prose-invert max-w-none text-[hsl(var(--foreground))] ml-7",
                                        turnOutput.loading && "after:content-[''] after:inline-block after:w-[3px] after:h-[1.2em] after:bg-primary after:animate-[pulse_1s_ease-in-out_infinite] after:ml-1 after:align-text-bottom after:rounded-[1px]"
                                      )}>
                                        <ReactMarkdown
                                          components={{
                                            p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed text-xs inline">{children}</p>,
                                            h1: ({ children }) => <h1 className="text-sm font-bold mt-3 mb-2 text-[hsl(var(--foreground))]">{children}</h1>,
                                            h2: ({ children }) => <h2 className="text-sm font-bold mt-3 mb-2 text-[hsl(var(--foreground))]">{children}</h2>,
                                            h3: ({ children }) => <h3 className="text-xs font-bold mt-2 mb-1 text-[hsl(var(--foreground))] tracking-wide uppercase opacity-90">{children}</h3>,
                                            h4: ({ children }) => <h4 className="text-xs font-bold mt-2 mb-1 text-[hsl(var(--foreground))] opacity-90">{children}</h4>,
                                            h5: ({ children }) => <h5 className="text-xs font-bold mt-1 mb-1 text-[hsl(var(--foreground))] opacity-80">{children}</h5>,
                                            h6: ({ children }) => <h6 className="text-xs font-bold mt-1 mb-1 text-[hsl(var(--foreground))] opacity-70">{children}</h6>,
                                            code: ({ children }) => <code className="bg-[hsl(var(--accent))] px-1.5 py-0.5 rounded text-[10px] font-mono">{children}</code>,
                                            pre: ({ children }) => <pre className="bg-[hsl(var(--accent))]/50 p-2 rounded-lg overflow-x-auto scrollbar-hide my-2 border border-[hsl(var(--border))] w-fit max-w-full text-[10px]">{children}</pre>,
                                            ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-0.5">{children}</ul>,
                                            ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-0.5">{children}</ol>,
                                          }}
                                        >
                                          {turnOutput.output}
                                        </ReactMarkdown>
                                      </div>
                                    )}

                                    {/* Render Loading state if applicable */}
                                    {turnOutput.loading && !turnOutput.output && (
                                      <div className="flex items-center gap-3 py-2 ml-7">
                                        <div className="flex gap-1">
                                          <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                                          <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                                          <span className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                                        </div>
                                        <span className="text-xs font-medium text-muted-foreground/80">
                                          {turnOutput.sources && turnOutput.sources.length > 0 ? "Analyzing sources..." : "Generating..."}
                                        </span>
                                      </div>
                                    )}

                                    {/* Render Errors if any and not paused */}
                                    {turnOutput.error && !turnOutput.loading && (
                                      <div className={cn(
                                        "flex items-start gap-2 p-3 text-sm rounded-xl ml-7 mt-2 border border-dashed",
                                        turnOutput.output ? "bg-red-500/5 text-red-500/80 border-red-500/20" : "flex-col items-center justify-center p-6 text-center bg-red-500/5 border-red-500/30 w-full ml-0"
                                      )}>
                                        <AlertCircle className={cn("shrink-0", turnOutput.output ? "w-4 h-4 mt-0.5" : "w-10 h-10 mb-2")} />
                                        <div className={cn(turnOutput.output ? "" : "flex flex-col items-center")}>
                                          {!turnOutput.output && <h3 className="text-sm font-bold text-red-500 mb-1">Model Unavailable</h3>}
                                          <p className={cn("text-xs leading-relaxed", turnOutput.output ? "" : "max-w-[200px] text-red-500/80")}>
                                            {typeof turnOutput.error === 'string' && (turnOutput.error.includes('canceled') || turnOutput.error.includes('Stopped'))
                                              ? 'Generation stopped.'
                                              : 'Model Unavailable'}
                                          </p>
                                        </div>
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>

                              {/* Message Actions */}
                              {!turnOutput.loading && !turnOutput.error && (
                                <div className="mt-0 md:mt-2 flex gap-1 md:gap-0 ml-7 flex-wrap items-center">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className={cn(
                                      "p-1 md:h-7 md:w-7 md:p-0 rounded-lg md:hover:bg-transparent",
                                      turnOutput.feedback === 'like' && "text-blue-600",
                                      turnOutput.feedback !== 'like' && "text-muted-foreground/80 md:text-foreground"
                                    )}
                                    onClick={() => handleFeedback(index, output.modelId, turnOutput.feedback === 'like' ? null : 'like')}
                                    title="Like"
                                  >
                                    <ThumbsUp className="h-3 w-3 md:h-3.5 md:w-3.5" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className={cn(
                                      "p-1 md:h-7 md:w-7 md:p-0 rounded-lg md:hover:bg-transparent",
                                      turnOutput.feedback === 'dislike' && "text-red-500",
                                      turnOutput.feedback !== 'dislike' && "text-muted-foreground/80 md:text-foreground"
                                    )}
                                    onClick={() => handleFeedback(index, output.modelId, turnOutput.feedback === 'dislike' ? null : 'dislike')}
                                    title="Dislike"
                                  >
                                    <ThumbsDown className="h-3 w-3 md:h-3.5 md:w-3.5" />
                                  </Button>
                                  <div className="w-[1px] h-6 md:h-4 bg-border/50 self-center mx-1" />
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="p-1 md:h-7 md:w-7 md:p-0 rounded-lg text-muted-foreground/80 md:text-foreground hover:text-foreground md:hover:bg-transparent"
                                    onClick={() => handleCopy(turnOutput.output, output.modelName)}
                                    title="Copy"
                                  >
                                    <Copy className="h-3 w-3 md:h-3.5 md:w-3.5" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="p-1 md:h-7 md:w-7 md:p-0 rounded-lg text-muted-foreground/80 md:text-foreground hover:text-foreground md:hover:bg-transparent"
                                    onClick={() => handleRetry(output.modelId)}
                                    title="Try Again"
                                  >
                                    <RefreshCw className="h-3 w-3 md:h-3.5 md:w-3.5" />
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>


              </div>
            );
          })}
      </div>
    </div>
  );
}
