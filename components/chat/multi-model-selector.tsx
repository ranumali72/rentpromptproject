"use client";

import React, { useState } from "react";
import { Check, X, Plus, Search, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import Image from "next/image";
import { cn } from "@/lib/utils";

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
  imageinput?: boolean;
  imageinputopt?: boolean;
  modelImage?: { url: string }[] | any;
}

interface MultiModelSelectorProps {
  models: Model[];
  selectedModels: string[];
  onModelsChange: (models: string[]) => void;
  maxModels?: number;
  hasImageAttached?: boolean;
}

export default function MultiModelSelector({
  models,
  selectedModels,
  onModelsChange,
  maxModels = 4,
  hasImageAttached = false,
}: MultiModelSelectorProps) {
  const [switchOpen, setSwitchOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleToggleModel = (modelId: string, isSwap: boolean = false) => {
    if (selectedModels.includes(modelId)) {
      // Remove model if not swapping
      if (!isSwap && selectedModels.length > 1) {
        onModelsChange(selectedModels.filter((id) => id !== modelId));
      }
    } else {
      // If swapping or in single mode (implied by isSwap), replace entire selection
      if (isSwap || maxModels === 1) {
        onModelsChange([modelId]);
        setSwitchOpen(false);
        setAddOpen(false);
      } else if (selectedModels.length < maxModels) {
        // Add model if under limit
        onModelsChange([...selectedModels, modelId]);
      }
    }
  };

  const handleRemoveModel = (modelId: string) => {
    onModelsChange(selectedModels.filter((id) => id !== modelId));
  };

  const getModelById = (id: string) => models.find((m) => m.id === id);

  const filteredModels = models.filter((model) =>
    model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    model.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resolveModelImage = (model: Model) => {
    // 1. Try to get image from model configuration (DB)
    if (model.modelImage) {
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
    return getModelLogo(model.name);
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
    return 'https://cdn-icons-png.flaticon.com/512/8637/8637099.png';
  };

  const renderPopoverContent = (isSwap: boolean = false) => (
    <>
      <div className="p-4 border-b border-[hsl(var(--border))] bg-[hsl(var(--accent)/0.3)]">
        <h4 className="font-bold text-sm text-[hsl(var(--foreground))]">
          {isSwap ? "Switch Model" : "Select Models to Compare"}
        </h4>
        <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">
          {isSwap
            ? "Select a model to use for your conversation"
            : `Choose up to ${maxModels} models for side-by-side comparison`
          }
        </p>
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[hsl(var(--muted-foreground))]" />
          <input
            type="text"
            placeholder="Search models..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[hsl(var(--background))] border border-[hsl(var(--border))] rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-muted-foreground"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="h-4 w-4 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]" />
            </button>
          )}
        </div>
      </div>
      <ScrollArea className="h-[350px]">
        <div className="p-3 space-y-2">
          {filteredModels.map((model) => {
            const isSelected = selectedModels.includes(model.id);
            const modelSupportsImages = model.imageinput || model.imageinputopt;
            const isDisabledByImage = hasImageAttached && !modelSupportsImages;
            const isDisabledByLimit = maxModels > 1 && !isSelected && selectedModels.length >= maxModels;
            const isDisabled = isDisabledByLimit || isDisabledByImage;

            return (
              <div
                key={model.id}
                onClick={() => !isDisabled && handleToggleModel(model.id, isSwap)}
                className={cn(
                  "cursor-pointer flex items-center justify-between p-3 rounded-xl transition-all duration-200",
                  isSelected
                    ? "bg-gradient-to-r from-[hsl(var(--accent))] to-[hsl(var(--accent)/0.5)] shadow-md ring-1 ring-primary/20"
                    : "hover:bg-[hsl(var(--accent)/0.3)]",
                  isDisabled && "opacity-40 cursor-not-allowed"
                )}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <img
                      src={resolveModelImage(model)}
                      alt={model.name}
                      className="w-5 h-5 rounded-full object-cover bg-white/10"
                    />
                    <p className="font-bold text-xs text-[hsl(var(--foreground))]">
                      {model.name}
                    </p>
                    <div className="flex items-center gap-1 opacity-80">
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
                  {model.description && (
                    <p className="text-[10px] text-[hsl(var(--muted-foreground))] line-clamp-1 mt-0.5">
                      {model.description}
                    </p>
                  )}
                </div>
                {isSelected && (
                  <Check className="h-4 w-4 text-primary" />
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </>
  );

  return (
    <div className="w-full space-y-3">
      {/* Selected Models Display */}
      <div className="flex flex-wrap gap-2">
        {selectedModels.map((modelId) => {
          const model = getModelById(modelId);
          if (!model) return null;

          const BadgeContent = (
            <div
              key={modelId}
              className={cn(
                "group h-9 md:h-8 px-2 md:px-4 flex items-center gap-1.5 transition-all rounded-lg border",
                selectedModels.length === 1 ? "cursor-pointer" : "",
                "bg-gradient-to-r from-[hsl(var(--accent))] to-[hsl(var(--accent)/0.7)] text-[hsl(var(--foreground))] border-[hsl(var(--border))] hover:shadow-md"
              )}
            >
              <span className="text-[13px] md:text-[11px] font-bold">{model.name}</span>
              {selectedModels.length === 1 ? (
                <ChevronDown className="h-3.5 w-3.5 opacity-70 group-hover:opacity-100" />
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveModel(modelId);
                  }}
                  className="hover:bg-[hsl(var(--destructive)/0.3)] rounded-full p-0.5 transition-colors"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          );

          if (selectedModels.length === 1) {
            return (
              <Popover key={modelId} open={switchOpen} onOpenChange={setSwitchOpen}>
                <PopoverTrigger asChild>
                  {BadgeContent}
                </PopoverTrigger>
                <PopoverContent
                  className="w-[380px] p-0 bg-[hsl(var(--popover))] border border-[hsl(var(--border))] rounded-2xl shadow-xl z-[9999]"
                  align="start"
                >
                  {renderPopoverContent(true)}
                </PopoverContent>
              </Popover>
            );
          }

          return BadgeContent;
        })}

        {/* Add Model Button */}
        {selectedModels.length < maxModels && (
          <Popover open={addOpen} onOpenChange={setAddOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="h-9 md:h-8 px-4 md:px-3 border-dashed md:border-2 border hover:bg-[hsl(var(--accent))] hover:border-[hsl(var(--primary))] transition-all rounded-lg font-bold text-[14px] md:text-[11px]"
              >
                <Plus className="h-3.5 w-3.5 mr-1.5" />
                Add Model ({selectedModels.length}/{maxModels})
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className="w-[380px] p-0 bg-[hsl(var(--popover))] border border-[hsl(var(--border))] rounded-2xl shadow-xl z-[9999]"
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
