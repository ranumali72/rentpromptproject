"use client";

import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Copy, Share2, AlertCircle, RefreshCw, X, ThumbsUp, ThumbsDown, Info, Settings2, Maximize2, Minimize2, Sparkles, Loader2, Pencil, Trash2, FileText } from "lucide-react";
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

interface ModelOutput {
  modelId: string;
  modelName: string;
  output: string;
  loading: boolean;
  error?: string;
  cost: number;
  overrides?: Partial<ModelSettings>;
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
  imageinput?: boolean;
  imageinputopt?: boolean;
  settings?: any;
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
}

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
}: ComparisonOutputProps) {
  const { user } = useUser();
  const scrollRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Auto-scroll each model's thread to bottom
  useEffect(() => {
    Object.values(scrollRefs.current).forEach((ref) => {
      if (ref) {
        (ref as HTMLDivElement).scrollTop = (ref as HTMLDivElement).scrollHeight;
      }
    });
  }, [messages, outputs]);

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

    // DeepSeek Models
    if (name.includes('deepseek')) {
      return 'https://avatars.githubusercontent.com/u/148330874?s=200&v=4';
    }
    // OpenAI Models (GPT)
    if (name.includes('gpt') || name.includes('openai') || name.includes('o1') || name.includes('o4')) {
      return 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg';
    }
    // Anthropic Claude
    if (name.includes('claude')) {
      return 'https://upload.wikimedia.org/wikipedia/commons/7/77/Anthropic_Claude_logo.svg';
    }
    // Google Models (Gemini)
    if (name.includes('gemini') || name.includes('bard') || name.includes('google')) {
      return 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Google_Gemini_logo.svg';
    }
    // Meta/Facebook Models (Llama)
    if (name.includes('llama') || name.includes('meta')) {
      return '/meta-logo.jpg';
    }
    // Mistral AI
    if (name.includes('mistral')) {
      return '/mistral-logo.png';
    }
    // Cohere
    if (name.includes('cohere')) {
      return 'https://avatars.githubusercontent.com/u/55030299?s=200&v=4';
    }
    // Hugging Face
    if (name.includes('hugging') || name.includes('hf')) {
      return 'https://huggingface.co/front/assets/huggingface_logo-noborder.svg';
    }
    // Stability AI
    if (name.includes('stable') || name.includes('stability')) {
      return 'https://avatars.githubusercontent.com/u/100950301?s=200&v=4';
    }
    // Perplexity
    if (name.includes('perplexity')) {
      return 'https://upload.wikimedia.org/wikipedia/commons/1/1d/Perplexity_AI_logo.svg';
    }
    // Grok (xAI) - Official Logo
    if (name.includes('grok')) {
      return '/grok-logo.png';
    }
    // Replicate - Official Logo
    if (name.includes('replicate')) {
      return 'https://replicate.com/apple-touch-icon.png';
    }
    // Together AI - Official Logo
    if (name.includes('together')) {
      return 'https://assets-global.website-files.com/6426b1f1b0f6b8a56c9c3d3c/642b5c3a3d0b3c0c3e0b3c3d_together-logo.svg';
    }
    // Fireworks AI - Official Logo
    if (name.includes('fireworks')) {
      return 'https://fireworks.ai/favicon.svg';
    }
    // Anthropic (general)
    if (name.includes('anthropic')) {
      return 'https://www.anthropic.com/images/icons/apple-touch-icon.png';
    }
    // Default fallback - AI Sparkle Icon
    return 'https://cdn-icons-png.flaticon.com/512/8637/8637099.png';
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
          : outputs.length > 1
            ? 'flex flex-row overflow-x-auto snap-x snap-mandatory scrollbar-hide md:grid px-2 md:px-0 ' + getGridCols()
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
            const modelSupportsVision = !!(currentModelInfo?.imageinput || currentModelInfo?.imageinputopt);

            const handleResetOverrides = () => {
              onModelSettingsChange?.(output.modelId, null);
            };

            return (
              <div
                key={output.modelId}
                className={`group relative border border-[hsl(var(--border))]/50 rounded-xl bg-gradient-to-br from-[hsl(var(--card))] to-[hsl(var(--card))]/80 backdrop-blur-xl shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col overflow-hidden shrink-0 snap-start ${!fullscreenModelId && outputs.length > 1 ? 'w-[87vw] md:w-auto' : 'w-full'
                  } ${outputs.length === 1 ? 'h-full min-h-[420px]' : 'h-full min-h-[380px]'
                  }`}
              >
                {/* Premium Model Header with Gradient */}
                <div className="relative p-1 bg-gradient-to-r from-[hsl(var(--accent))]/20 via-[hsl(var(--accent))]/10 to-transparent backdrop-blur-sm">
                  {/* Subtle gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-white p-1 shadow-sm flex items-center justify-center overflow-hidden border border-[hsl(var(--border))]/20">
                        <img
                          src={getModelLogo(output.modelName)}
                          alt={output.modelName}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            // Fallback to gradient avatar if image fails
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const parent = target.parentElement;
                            if (parent) {
                              parent.className = `w-8 h-8 rounded-full bg-gradient-to-br ${getModelColor(index)} flex items-center justify-center text-white text-xs font-bold shadow-md`;
                              parent.innerHTML = output.modelName.split(' ').map(word => word.charAt(0)).join('').slice(0, 2).toUpperCase();
                            }
                          }}
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        {models.length > 0 && onModelChange ? (
                          <Select
                            value={output.modelId}
                            onValueChange={(value) => handleSelectModel(output.modelId, value)}
                            disabled={output.loading}
                          >
                            <SelectTrigger className="w-auto min-w-[8rem] max-w-[12rem] h-auto border border-transparent bg-transparent px-0 py-0 text-left focus:ring-0 focus:ring-offset-0 hover:text-[hsl(var(--primary))] text-base font-bold tracking-tight text-[hsl(var(--foreground))] justify-start gap-2">
                              <SelectValue placeholder={output.modelName} className="truncate" />
                            </SelectTrigger>
                            <SelectContent className="min-w-[14rem]">
                              {models.map((model) => {
                                const modelSupportsImages = model.imageinput || model.imageinputopt;
                                const isDisabled = hasImageAttached && !modelSupportsImages;
                                return (
                                  <SelectItem key={model.id} value={model.id} disabled={isDisabled}>
                                    <div className="flex flex-col opacity-100">
                                      <div className="flex items-center gap-2">
                                        <span className="text-sm font-medium text-[hsl(var(--foreground))]">
                                          {model.name}
                                        </span>
                                        <div className="shrink-0 flex items-center gap-1 mt-[1px]">
                                          <Image
                                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                            alt="Joules"
                                            width={10}
                                            height={10}
                                            className="object-contain"
                                          />
                                          <span className="text-[10px] font-bold text-amber-500">
                                            {model.cost === 0 ? (
                                              "Free"
                                            ) : model.inputTokenRate || model.outputTokenRate ? (
                                              `${model.outputTokenRate || model.inputTokenRate}/1K`
                                            ) : model.baseImageRate ? (
                                              `${model.baseImageRate}/img`
                                            ) : model.costPerSecond ? (
                                              `${model.costPerSecond}/sec`
                                            ) : (
                                              model.cost
                                            )}
                                          </span>
                                        </div>
                                      </div>
                                      {isDisabled && (
                                        <span className="text-[9px] text-destructive font-medium mt-0.5">
                                          Does not support vision
                                        </span>
                                      )}
                                    </div>
                                  </SelectItem>
                                );
                              })}
                            </SelectContent>
                          </Select>
                        ) : (
                          <h3 className="text-base font-bold text-[hsl(var(--foreground))] tracking-tight">
                            {output.modelName}
                          </h3>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5">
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

                      {/* Settings Button */}
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={!currentModelInfo || (currentModelInfo.type?.toLowerCase() !== 'text' && (!currentModelInfo.settings || currentModelInfo.settings.length === 0))}
                            className="h-8 w-8 p-0 rounded-xl hover:bg-[hsl(var(--accent))] disabled:opacity-20 disabled:cursor-not-allowed"
                            title={!currentModelInfo || (currentModelInfo.type?.toLowerCase() !== 'text' && (!currentModelInfo.settings || currentModelInfo.settings.length === 0)) ? "No settings available for this model" : "Adjust model settings"}
                          >
                            <Settings2 className="h-3.5 w-3.5" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80 bg-[hsl(var(--popover))] border border-[hsl(var(--border))] rounded-xl shadow-xl p-0 overflow-hidden" align="end">
                          <div className="px-4 py-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--accent)/0.3)]">
                            <p className="text-sm font-semibold text-[hsl(var(--foreground))]">Model Overrides</p>
                            <p className="text-[11px] text-[hsl(var(--muted-foreground))] mt-0.5">{output.modelName}</p>
                          </div>

                          <div className="p-4">
                            {!currentModelInfo?.settings || currentModelInfo.settings.length === 0 ? (
                              currentModelInfo?.type?.toLowerCase() === 'text' ? (
                                <div className="space-y-5">
                                  <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                      <Label className="text-sm font-bold text-[hsl(var(--foreground))]">Temperature</Label>
                                      <span className="text-xs font-bold text-[hsl(var(--primary))] bg-[hsl(var(--accent))] px-2 py-1 rounded-lg">
                                        {(currentOverrides.temperature ?? globalSettings.temperature).toFixed(2)}
                                      </span>
                                    </div>
                                    <Slider
                                      min={0}
                                      max={2}
                                      step={0.1}
                                      value={[Number((currentOverrides.temperature ?? globalSettings.temperature).toFixed(2))]}
                                      onValueChange={(value) => handleOverrideUpdate({ temperature: value[0] })}
                                    />
                                  </div>

                                  <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                      <Label className="text-sm font-bold text-[hsl(var(--foreground))]">Max Tokens</Label>
                                      <span className="text-xs font-bold text-[hsl(var(--primary))] bg-[hsl(var(--accent))] px-2 py-1 rounded-lg">
                                        {currentOverrides.maxTokens ?? globalSettings.maxTokens}
                                      </span>
                                    </div>
                                    <Slider
                                      min={1}
                                      max={4000}
                                      step={1}
                                      value={[currentOverrides.maxTokens ?? globalSettings.maxTokens]}
                                      onValueChange={(value) => handleOverrideUpdate({ maxTokens: value[0] })}
                                    />
                                  </div>

                                  <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                      <Label className="text-sm font-bold text-[hsl(var(--foreground))]">Top P</Label>
                                      <span className="text-xs font-bold text-[hsl(var(--primary))] bg-[hsl(var(--accent))] px-2 py-1 rounded-lg">
                                        {(currentOverrides.topP ?? globalSettings.topP).toFixed(2)}
                                      </span>
                                    </div>
                                    <Slider
                                      min={0}
                                      max={1}
                                      step={0.05}
                                      value={[Number((currentOverrides.topP ?? globalSettings.topP).toFixed(2))]}
                                      onValueChange={(value) => handleOverrideUpdate({ topP: value[0] })}
                                    />
                                  </div>
                                </div>
                              ) : (
                                <div className="py-8 text-center">
                                  <Info className="h-8 w-8 text-[hsl(var(--muted-foreground))] mx-auto mb-2 opacity-20" />
                                  <p className="text-sm text-[hsl(var(--muted-foreground))] font-medium">No settings available</p>
                                  <p className="text-[10px] text-[hsl(var(--muted-foreground))/60] mt-1">This model uses global defaults</p>
                                </div>
                              )
                            ) : (
                              <ModelSettingsComponent
                                model={currentModelInfo as any}
                                settings={{
                                  ...globalSettings,
                                  ...currentOverrides,
                                  // Map common aliases to ensure they reach the component/api correctly
                                  max_tokens: currentOverrides.maxTokens ?? globalSettings.maxTokens,
                                  maxtokens: currentOverrides.maxTokens ?? globalSettings.maxTokens,
                                  top_p: currentOverrides.topP ?? globalSettings.topP,
                                }}
                                onSettingsChange={handleOverrideUpdate}
                                showAdvancedSettings={true}
                                compact={true}
                              />
                            )}

                            {((currentModelInfo?.settings && currentModelInfo.settings.length > 0) || currentModelInfo?.type?.toLowerCase() === 'text') && (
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
                    </div>
                  </div>
                </div>

                {/* Content Area - Scrollable Thread */}
                <div
                  ref={(el) => { scrollRefs.current[output.modelId] = el; }}
                  className="flex-1 overflow-y-auto p-2 space-y-4 scrollbar-hide text-sm"
                >
                  {(() => {
                    const currentModel = models.find(m => m.id === output.modelId);
                    const isVisionIncompatible = hasImageAttached && currentModel && !(currentModel.imageinput || currentModel.imageinputopt);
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
                            <div className="mt-0.5 flex gap-1 opacity-0 group-hover/prompt:opacity-100 transition-opacity mr-7">
                              <Button variant="ghost" size="icon" className="h-6 w-6 rounded-lg hover:bg-[hsl(var(--accent))]" onClick={() => handleCopy(turn.prompt, "Your message")} title="Copy">
                                <Copy className="h-3 w-3" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-6 w-6 rounded-lg hover:bg-[hsl(var(--accent))]" onClick={() => handleEditMessage(turn.prompt)} title="Edit">
                                <Pencil className="h-3 w-3" />
                              </Button>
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
                                  <img src={getModelLogo(output.modelName)} alt={output.modelName} className="w-full h-full object-contain" />
                                </div>
                                <span className="text-xs font-semibold">{output.modelName}</span>
                              </div>

                              <div>
                                {turnOutput.output ? (
                                  <div className={`prose prose-sm dark:prose-invert max-w-none text-[hsl(var(--foreground))] ml-7 ${turnOutput.loading ? 'after:content-[""] after:inline-block after:w-1 after:h-4 after:bg-[hsl(var(--primary))] after:ml-1 after:animate-pulse after:translate-y-0.5' : ''}`}>
                                    <ReactMarkdown
                                      components={{
                                        p: ({ children }) => <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>,
                                        code: ({ children }) => <code className="bg-[hsl(var(--accent))] px-1.5 py-0.5 rounded text-xs font-mono">{children}</code>,
                                        pre: ({ children }) => <pre className="bg-[hsl(var(--accent))]/50 p-3 rounded-lg overflow-x-auto scrollbar-hide my-3 border border-[hsl(var(--border))] w-fit max-w-full">{children}</pre>,
                                        ul: ({ children }) => <ul className="list-disc list-inside mb-3 space-y-1">{children}</ul>,
                                        ol: ({ children }) => <ol className="list-decimal list-inside mb-3 space-y-1">{children}</ol>,
                                      }}
                                    >
                                      {turnOutput.output}
                                    </ReactMarkdown>
                                  </div>
                                ) : turnOutput.loading ? (
                                  <div className="flex items-center gap-2 text-[hsl(var(--primary))] ml-7">
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    <span className="text-xs font-medium animate-pulse">Generating...</span>
                                  </div>
                                ) : turnOutput.error ? (
                                  <div className="text-red-500 text-sm bg-red-500/10 p-3 rounded-lg border border-red-500/20 ml-7">
                                    <div className="flex items-center gap-2 font-bold mb-1"><AlertCircle className="h-4 w-4" /> Error</div>
                                    {turnOutput.error}
                                  </div>
                                ) : null}
                              </div>

                              {/* Message Actions */}
                              {!turnOutput.loading && !turnOutput.error && (
                                <div className="mt-1 flex gap-1 opacity-0 group-hover/msg:opacity-100 transition-opacity ml-7">
                                  <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg" onClick={() => handleCopy(turnOutput.output, output.modelName)} title="Copy">
                                    <Copy className="h-3.5 w-3.5" />
                                  </Button>
                                  <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg" onClick={() => handleRetry(output.modelId)} title="Try Again">
                                    <RefreshCw className="h-3.5 w-3.5" />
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
