"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Pencil, SendHorizonal, StopCircleIcon } from "lucide-react";
import TextareaAutosize from "react-textarea-autosize";
import MultiModelSelector from "./multi-model-selector";
import ModelSettingsComponent, { ModelSettings } from "./model-settings";
import ComparisonOutput from "./comparison-output";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Icons } from "@/components/Icons";

interface Model {
  id: string;
  name: string;
  cost: number;
  description?: string;
}

interface ModelOutput {
  modelId: string;
  modelName: string;
  output: string;
  loading: boolean;
  error?: string;
  cost: number;
}

interface ComparisonChatLayoutProps {
  models: Model[];
  onSubmit: (
    prompt: string,
    selectedModels: string[],
    settings: ModelSettings
  ) => Promise<void>;
  isLoading: boolean;
  onStop: () => void;
  outputs: ModelOutput[];
}

export default function ComparisonChatLayout({
  models,
  onSubmit,
  isLoading,
  onStop,
  outputs,
}: ComparisonChatLayoutProps) {
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [currentPrompt, setCurrentPrompt] = useState("");
  const [settings, setSettings] = useState<ModelSettings>({
    systemPrompt: "",
    temperature: 0.7,
    maxTokens: 2000,
    topP: 0.9,
  });

  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || selectedModels.length === 0 || isLoading) return;

    setCurrentPrompt(input);
    await onSubmit(input, selectedModels, settings);
    setInput("");
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  const handleNewChat = () => {
    setInput("");
    setCurrentPrompt("");
    setSelectedModels([]);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[hsl(var(--border))]">
        <div className="flex items-center gap-3">
          <Icons.logo className="h-6 fill-[hsl(var(--foreground))] stroke-[hsl(var(--foreground))]" />
          <h1 className="text-xl font-semibold text-[hsl(var(--foreground))]">
            Model Comparison
          </h1>
        </div>
        <Button
          onClick={handleNewChat}
          variant="outline"
          className="gap-2"
        >
          <Pencil size={16} />
          New Comparison
        </Button>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Model Selection & Settings */}
        <div className="p-4 space-y-4 border-b border-[hsl(var(--border))]">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex-1 w-full">
              <h2 className="text-sm font-medium text-[hsl(var(--foreground))] mb-2">
                Select Models to Compare
              </h2>
              <MultiModelSelector
                models={models}
                selectedModels={selectedModels}
                onModelsChange={setSelectedModels}
                maxModels={4}
              />
            </div>
            <div className="flex gap-2">
              <ModelSettingsComponent
                settings={settings}
                onSettingsChange={setSettings}
              />
            </div>
          </div>
        </div>

        {/* Outputs Area */}
        <ScrollArea className="flex-1 p-4">
          <ComparisonOutput outputs={outputs} userPrompt={currentPrompt} />
        </ScrollArea>

        {/* Input Area */}
        <div className="p-4 border-t border-[hsl(var(--border))] bg-[hsl(var(--background))]">
          <form onSubmit={handleSubmit} className="relative">
            <TextareaAutosize
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder={
                selectedModels.length === 0
                  ? "Select models first, then enter your prompt..."
                  : "Enter your prompt to compare model outputs..."
              }
              disabled={selectedModels.length === 0 || isLoading}
              className="w-full max-h-32 px-4 py-3 pr-12 text-sm placeholder:text-muted-foreground border-2 border-[hsl(var(--border))] rounded-xl resize-none overflow-hidden bg-[hsl(var(--background))] text-[hsl(var(--foreground))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <div className="absolute right-2 bottom-2">
              {!isLoading ? (
                <Button
                  type="submit"
                  size="icon"
                  disabled={
                    !input.trim() || selectedModels.length === 0 || isLoading
                  }
                  className="rounded-lg bg-[hsl(var(--primary))] hover:bg-[hsl(var(--primary)/0.9)]"
                >
                  <SendHorizonal className="h-5 w-5" />
                </Button>
              ) : (
                <Button
                  type="button"
                  size="icon"
                  onClick={onStop}
                  variant="destructive"
                  className="rounded-lg"
                >
                  <StopCircleIcon className="h-5 w-5" />
                </Button>
              )}
            </div>
          </form>
          
          {/* Info Text */}
          <div className="mt-2 flex items-center justify-between text-xs text-[hsl(var(--muted-foreground))]">
            <span>
              {selectedModels.length > 0
                ? `${selectedModels.length} model${selectedModels.length > 1 ? "s" : ""} selected`
                : "No models selected"}
            </span>
            <span>Press Enter to send, Shift+Enter for new line</span>
          </div>
        </div>
      </div>
    </div>
  );
}
