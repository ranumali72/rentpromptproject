"use client";

import React from "react";
import { Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";

export interface ModelSettings {
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  topP: number;
}

interface ModelSettingsProps {
  settings: ModelSettings;
  onSettingsChange: (settings: ModelSettings) => void;
}

export default function ModelSettingsComponent({
  settings,
  onSettingsChange,
}: ModelSettingsProps) {
  const [open, setOpen] = React.useState(false);

  const updateSetting = (key: keyof ModelSettings, value: any) => {
    onSettingsChange({
      ...settings,
      [key]: value,
    });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))] hover:border-[hsl(var(--primary))] transition-all rounded-xl font-semibold"
        >
          <Settings2 className="h-4 w-4" />
          Settings
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[420px] bg-[hsl(var(--popover))] border border-[hsl(var(--border))] rounded-2xl shadow-xl"
        align="start"
      >
        <div className="space-y-5">
          <div className="pb-3 border-b border-[hsl(var(--border))]">
            <h4 className="font-bold text-base text-[hsl(var(--foreground))] mb-1">
              Global Model Settings
            </h4>
            <p className="text-xs text-[hsl(var(--muted-foreground))]">
              Applies to all models unless overridden per card
            </p>
          </div>

          {/* Temperature */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label htmlFor="temperature" className="text-sm font-bold text-[hsl(var(--foreground))]">
                Temperature
              </Label>
              <span className="text-sm font-bold text-[hsl(var(--primary))] bg-[hsl(var(--accent))] px-2 py-1 rounded-lg">
                {settings.temperature.toFixed(2)}
              </span>
            </div>
            <Slider
              id="temperature"
              min={0}
              max={2}
              step={0.1}
              value={[settings.temperature]}
              onValueChange={(value) => updateSetting("temperature", value[0])}
              className="w-full"
            />
            <p className="text-xs text-[hsl(var(--muted-foreground))]">
              🎲 Higher = more creative, Lower = more focused
            </p>
          </div>

          {/* Max Tokens */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label htmlFor="max-tokens" className="text-sm font-bold text-[hsl(var(--foreground))]">
                Max Tokens
              </Label>
              <span className="text-sm font-bold text-[hsl(var(--primary))] bg-[hsl(var(--accent))] px-2 py-1 rounded-lg">
                {settings.maxTokens}
              </span>
            </div>
            <Slider
              id="max-tokens"
              min={100}
              max={4000}
              step={100}
              value={[settings.maxTokens]}
              onValueChange={(value) => updateSetting("maxTokens", value[0])}
              className="w-full"
            />
            <p className="text-xs text-[hsl(var(--muted-foreground))]">
              📏 Maximum length of the response
            </p>
          </div>

          {/* Top P */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <Label htmlFor="top-p" className="text-sm font-bold text-[hsl(var(--foreground))]">
                Top P
              </Label>
              <span className="text-sm font-bold text-[hsl(var(--primary))] bg-[hsl(var(--accent))] px-2 py-1 rounded-lg">
                {settings.topP.toFixed(2)}
              </span>
            </div>
            <Slider
              id="top-p"
              min={0}
              max={1}
              step={0.05}
              value={[settings.topP]}
              onValueChange={(value) => updateSetting("topP", value[0])}
              className="w-full"
            />
            <p className="text-xs text-[hsl(var(--muted-foreground))]">
              🎯 Nucleus sampling threshold
            </p>
          </div>

          <Button
            onClick={() => setOpen(false)}
            className="w-full bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--primary)/0.8)] hover:from-[hsl(var(--primary)/0.9)] hover:to-[hsl(var(--primary)/0.7)] shadow-lg rounded-xl font-bold"
          >
            ✓ Apply Settings
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
