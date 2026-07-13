"use client";

import React, { useState } from "react";
import { Check, X, Plus, Search, ChevronDown, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

interface Model {
  id: string;
  name: string;
  cost: number;
  description?: string;
  // Usage-based pricing fields
  inputTokenRate?: number;
  outputTokenRate?: number;
  baseImageRate?: number;
  baseResolution?: string;
  costPerSecond?: number;
  type?: string;
  mediaCapabilities?: any;
  modelImage?: { url: string }[] | any;
}

interface MultiModelSelectorProps {
  models: Model[];
  selectedModels: string[];
  onModelsChange: (models: string[]) => void;
  modelOverrides?: Record<string, any>;
  onOverrideChange?: (modelId: string, overrides: any) => void;
  maxModels?: number;
  hasImageAttached?: boolean;
  isZoomed?: boolean;
}

export default function MultiModelSelector({
  models,
  selectedModels,
  onModelsChange,
  modelOverrides = {},
  onOverrideChange,
  maxModels = 4,
  hasImageAttached = false,
  isZoomed = false,
}: MultiModelSelectorProps) {
  const [openPopoverId, setOpenPopoverId] = useState<string | null>(null); // 'add' or modelId
  const [searchQuery, setSearchQuery] = useState("");

  const handleToggleModel = (modelId: string) => {
    if (isZoomed) return;
    // If adding a new model (popover ID is 'add')
    if (openPopoverId === 'add') {
      if (selectedModels.includes(modelId)) {
        // Already selected, close
        setOpenPopoverId(null);
      } else if (selectedModels.length < maxModels) {
        onModelsChange([...selectedModels, modelId]);
        setOpenPopoverId(null);
      }
    }
    // If swapping an existing model
    else if (openPopoverId && openPopoverId !== 'add') {
      const swapTargetId = openPopoverId;

      // If clicking the SAME model, just close
      if (modelId === swapTargetId) {
        setOpenPopoverId(null);
        return;
      }

      // If clicking a model that is ALREADY selected elsewhere in the list
      if (selectedModels.includes(modelId)) {
        // For now, let's just close to prevent duplicates
        setOpenPopoverId(null);
        return;
      }

      // Replace target with new model
      const newSelection = selectedModels.map(id => id === swapTargetId ? modelId : id);
      onModelsChange(newSelection);
      setOpenPopoverId(null);
    }
  };

  const handleRemoveModel = (modelId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent opening popover
    if (isZoomed) return;
    onModelsChange(selectedModels.filter((id) => id !== modelId));
  };

  const getModelById = (id: string) => models.find((m) => m.id === id);

  const filteredModels = models.filter((model) =>
    model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    model.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
    const m = getModelById(modelId);
    if (m?.modelImage) {
      const imageArray = Array.isArray(m.modelImage) ? m.modelImage : [m.modelImage];
      const validImages = imageArray?.map((img: any) =>
        typeof img === "string" ? img : img?.image?.url || img?.url || img
      ).filter(Boolean) || [];

      if (validImages.length > 0) return validImages[0];
    }
    return getModelLogo(modelName);
  };

  const renderPopoverContent = (isSwap: boolean = false) => (
    <>
      <div className="p-3 border-b border-[hsl(var(--border))]/50 sticky top-0 z-10">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[hsl(var(--muted-foreground))]" />
          <input
            type="text"
            placeholder="Search models..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-7 pr-8 py-1.5 bg-transparent border-none text-sm focus:outline-none transition-all placeholder:text-muted-foreground/50"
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
      <div className="h-[300px] overflow-y-auto scrollbar-hide">
        <div className="p-1.5 space-y-1">
          {filteredModels.length === 0 ? (
            <div className="py-8 text-center text-sm text-[hsl(var(--muted-foreground))]">
              No models found
            </div>
          ) : (
            filteredModels.map((model) => {
              const isSelected = selectedModels.includes(model.id);
              // If swapping, disable other selected models (except self if we want to allow re-clicking self to close?)
              // Actually re-clicking self is handled in toggle. 
              // We should disable other selected models to prevent duplicates.
              const isOtherSelected = isSelected && model.id !== openPopoverId;

              const modelSupportsImages = model?.mediaCapabilities?.image?.acceptsInput || model?.mediaCapabilities?.image?.optional;
              const isDisabledByImage = hasImageAttached && !modelSupportsImages;
              const isDisabled = (isSwap && isOtherSelected) || isDisabledByImage;

              return (
                <button
                  key={model.id}
                  onClick={() => !isDisabled && handleToggleModel(model.id)}
                  disabled={isDisabled}
                  className={cn(
                    "w-full text-left flex items-center justify-between px-2 py-1.5 rounded-sm transition-all text-sm group",
                    model.id === openPopoverId // Highlight current model if swapping
                      ? "bg-[hsl(var(--accent))] text-[hsl(var(--foreground))]"
                      : "hover:bg-[hsl(var(--accent)/0.5)] text-[hsl(var(--foreground))]/80 hover:text-[hsl(var(--foreground))]",
                    isDisabled && "opacity-40 cursor-not-allowed blur-[0.5px]"
                  )}
                >
                  <div className="flex items-center gap-2 max-w-[calc(100%-24px)]">
                    {/* Model Image/Logo */}
                    <div className="w-6 h-6 rounded overflow-hidden bg-muted relative shrink-0 border border-border/10">
                      <img
                        src={resolveModelImage(model.id, model.name)}
                        alt={model.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.onerror = null;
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
                            <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Coin" width={9} height={9} className="object-contain opacity-80" />
                          </>
                        ) : model.baseImageRate ? (
                          <>
                            {parseFloat(model.baseImageRate.toFixed(2))}/img
                            <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Coin" width={9} height={9} className="object-contain opacity-80" />
                          </>
                        ) : model.costPerSecond ? (
                          <>
                            {parseFloat(model.costPerSecond.toFixed(2))}/sec
                            <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Coin" width={9} height={9} className="object-contain opacity-80" />
                          </>
                        ) : model.cost === 0 ? (
                          "Free"
                        ) : (
                          <>
                            {parseFloat((model.cost || 0).toFixed(2))}
                            <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Coin" width={9} height={9} className="object-contain opacity-80" />
                          </>
                        )}
                        {isDisabledByImage && (
                          <span className="ml-1 text-destructive font-medium">• No Vision</span>
                        )}
                      </span>
                    </div>
                  </div>
                  {isSelected && model.id !== openPopoverId && !isSwap && <Check className="h-3.5 w-3.5 text-primary shrink-0 ml-2" />}
                  {model.id === openPopoverId && <Check className="h-3.5 w-3.5 text-primary shrink-0 ml-2" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </>
  );

  return (
    <div className="w-full space-y-3">
      {/* Selected Models Display */}
      <div className="flex flex-wrap items-center gap-2">
        {selectedModels.map((modelId, index) => {
          const model = getModelById(modelId);
          if (!model) return null;

          return (
            <Popover
              key={modelId}
              open={openPopoverId === modelId}
              onOpenChange={(open) => {
                if (open) {
                  setOpenPopoverId(modelId);
                  setSearchQuery("");
                } else {
                  setOpenPopoverId(null);
                }
              }}
            >
              <PopoverTrigger asChild>
                <div
                  className={cn(
                    "group h-8 px-2 pl-2 pr-1 flex items-center gap-1.5 transition-all rounded-lg border select-none",
                    isZoomed
                      ? "bg-muted/30 text-muted-foreground/40 border-border/20 cursor-not-allowed"
                      : "bg-gradient-to-r from-[hsl(var(--accent))] to-[hsl(var(--accent)/0.7)] text-[hsl(var(--foreground))] border-[hsl(var(--border))] hover:shadow-md cursor-pointer hover:border-[hsl(var(--primary)/0.5)]"
                  )}
                >
                  <span className="text-[11px] font-bold">{model.name}</span>

                  {/* Settings Button (Per-Model) */}
                  <Popover>
                    <PopoverTrigger asChild>
                      <button
                        onClick={(e) => e.stopPropagation()}
                        className="p-1 md:hover:bg-[hsl(var(--primary)/0.1)] rounded-md transition-all active:scale-95"
                        title={`${model.name} Settings`}
                      >
                        <Settings2 className="h-3 w-3 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--primary))]" />
                      </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-80 p-4 bg-[hsl(var(--popover))] border border-[hsl(var(--border))] rounded-xl shadow-2xl z-[10000]" align="center" sideOffset={10}>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between border-b border-[hsl(var(--border))] pb-2">
                          <h4 className="font-bold text-sm truncate">{model.name} Settings</h4>
                          <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">Overrides</span>
                        </div>

                        {/* Temperature */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <Label className="text-xs font-bold">Temperature</Label>
                            <span className="text-xs font-mono text-primary">
                              {(modelOverrides[modelId]?.temperature ?? 0.7).toFixed(2)}
                            </span>
                          </div>
                          <Slider
                            min={0}
                            max={2}
                            step={0.1}
                            value={[modelOverrides[modelId]?.temperature ?? 0.7]}
                            onValueChange={(val) => onOverrideChange?.(modelId, { ...modelOverrides[modelId], temperature: val[0] })}
                          />
                        </div>

                        {/* Max Tokens */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <Label className="text-xs font-bold">Max Tokens</Label>
                            <span className="text-xs font-mono text-primary">
                              {modelOverrides[modelId]?.maxTokens ?? 2000}
                            </span>
                          </div>
                          <Slider
                            min={100}
                            max={4000}
                            step={100}
                            value={[modelOverrides[modelId]?.maxTokens ?? 2000]}
                            onValueChange={(val) => onOverrideChange?.(modelId, { ...modelOverrides[modelId], maxTokens: val[0] })}
                          />
                        </div>

                        {/* Top P */}
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <Label className="text-xs font-bold">Top P</Label>
                            <span className="text-xs font-mono text-primary">
                              {(modelOverrides[modelId]?.topP ?? 0.9).toFixed(2)}
                            </span>
                          </div>
                          <Slider
                            min={0}
                            max={1}
                            step={0.05}
                            value={[modelOverrides[modelId]?.topP ?? 0.9]}
                            onValueChange={(val) => onOverrideChange?.(modelId, { ...modelOverrides[modelId], topP: val[0] })}
                          />
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>

                  <ChevronDown className="h-3 w-3 opacity-50 group-hover:opacity-100 transition-opacity ml-0.5" />

                  {/* Remove Button - Hide for the first two default selected models */}
                  {index >= 2 && selectedModels.length > 0 && !isZoomed && (
                    <div
                      role="button"
                      onClick={(e) => handleRemoveModel(modelId, e)}
                      className="hover:bg-[hsl(var(--destructive)/0.15)] hover:text-destructive rounded-full p-0.5 transition-colors ml-0.5"
                    >
                      <X className="h-3 w-3" />
                    </div>
                  )}
                </div>
              </PopoverTrigger>
              <PopoverContent
                className="w-[300px] p-0 bg-[hsl(var(--popover))] border border-[hsl(var(--border))] rounded-lg shadow-xl z-[9999]"
                align="start"
              >
                {renderPopoverContent(true)}
              </PopoverContent>
            </Popover>
          );
        })}

        {/* Add Model Button */}
        {selectedModels.length < maxModels && (
          <Popover
            open={openPopoverId === 'add'}
            onOpenChange={(open) => {
              if (open) {
                setOpenPopoverId('add');
                setSearchQuery("");
              } else {
                setOpenPopoverId(null);
              }
            }}
          >
            <PopoverTrigger asChild>
              <div
                role="button"
                tabIndex={0}
                className={cn(
                  "h-8 px-2 md:px-3 flex items-center justify-center md:justify-start gap-1 md:gap-1.5 transition-all rounded-lg border border-dashed select-none",
                  isZoomed
                    ? "bg-transparent text-[hsl(var(--muted-foreground))]/40 border-[hsl(var(--border))]/20 cursor-not-allowed"
                    : "bg-transparent text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))] hover:border-[hsl(var(--primary))] cursor-pointer font-bold text-[11px]"
                )}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setOpenPopoverId('add');
                  }
                }}
              >
                <Plus className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden md:inline">Add Model ({selectedModels.length}/{maxModels})</span>
              </div>
            </PopoverTrigger>
            <PopoverContent
              className="w-[300px] p-0 bg-[hsl(var(--popover))] border border-[hsl(var(--border))] rounded-lg shadow-xl z-[9999]"
              align="start"
            >
              {renderPopoverContent(false)}
            </PopoverContent>
          </Popover>
        )}
      </div>

      {/* Info Text */}
      {selectedModels.length === 0 && (
        <p className="text-sm text-[hsl(var(--muted-foreground))]">
          Select up to {maxModels} models to compare their outputs side-by-side
        </p>
      )}
    </div>
  );
}
