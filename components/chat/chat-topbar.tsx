"use client";

import React, { useEffect, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

import { Button } from "../ui/button";
import { CaretSortIcon, HamburgerMenuIcon, CheckIcon } from "@radix-ui/react-icons";
import { Sidebar } from "../sidebar";
import { toast } from "sonner";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Message } from "./legacy-message";
import Image from "next/image";

interface ChatTopbarProps {
  setSelectedModel: React.Dispatch<React.SetStateAction<string>>;
  isLoading: boolean;
  chatId?: string;
  messages: Message[];
  model?: any;
  models: any;
  selectedModel?: string;
  generateType?: string;
  fetchedModel?: any;
}

interface fetchedModel {
  map(arg0: (m: any) => React.JSX.Element): import("react-i18next").ReactI18NextChild | Iterable<import("react-i18next").ReactI18NextChild>;
  id: string;
  name: string;
  description: string;
  mediaCapabilities?: any;
  modelType: string;
  cost: number;
  commission: number;
  provider: { text: string; image: string };
  examples: { example: string; id: string }[];
}

export default function ChatTopbar({
  setSelectedModel,
  isLoading,
  chatId,
  messages,
  model,
  selectedModel,
  generateType,
  fetchedModel,
  models,
}: ChatTopbarProps) {
  const [currentModel, setCurrentModel] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [selectedModelId, setSelectedModelId] = useState("66b3ca89c94560d255a7f14d");

  const handleModelChange = (model: string) => {
    setCurrentModel(model);
    setSelectedModel(model);
    if (typeof window !== "undefined") {
      localStorage.setItem("selectedModel", model);
    }
    setOpen(false);
  };

  const handleSelect = (id) => {
    setSelectedModel(id);
    setOpen(false);
  };

  return (
    <div className="w-full flex px-4 py-6 items-center justify-between lg:justify-center">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger className="w-[300px] px-4 py-3 bg-[hsl(var(--card))] border border-[hsl(var(--border))] text-[hsl(var(--foreground))] rounded-xl text-left flex flex-row justify-between items-center lg:hidden">
          {selectedModel
            ? models.find((m) => m.id === selectedModel)?.name || "Select a Model"
            : "Select a Model"}
          <ChevronsUpDown size={18} className="text-[hsl(var(--foreground))]" />
        </PopoverTrigger>

        <PopoverContent className="z-50 w-full max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-[hsl(var(--muted-foreground))] scrollbar-track-transparent xl:min-w-[300px] rounded-xl bg-[hsl(var(--popover))] border border-[hsl(var(--border))] text-[hsl(var(--foreground))] lg:hidden">
          {generateType === "image" && fetchedModel ? (
            <div
              onClick={() => handleSelect(fetchedModel?.id)}
              className="cursor-pointer flex items-center justify-between px-4 py-2 transition-colors duration-300 bg-[hsl(var(--accent))] hover:bg-[hsl(var(--accent)/0.8)] text-[hsl(var(--foreground))] rounded-xl"
            >
              <div className="flex flex-col items-start">
                <p>{fetchedModel?.name}</p>
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  {fetchedModel?.description}
                </p>
              </div>
              {selectedModel === fetchedModel.id && (
                <Check size={18} className="text-[hsl(var(--foreground))]" />
              )}
            </div>
          ) : models ? (
            models.map((m) => (
              <div
                key={m.id}
                onClick={() => handleSelect(m.id)}
                className="cursor-pointer flex items-center justify-between px-4 py-2 transition-colors duration-300 hover:bg-[hsl(var(--accent)/0.2)] w-full rounded-lg"
              >
                <div className="flex flex-row items-center gap-2 justify-between w-full">
                  <p className="text-[hsl(var(--foreground))] flex flex-row items-center gap-2">
                    {m.name}{" "}
                    {selectedModel === m.id && (
                      <Check size={18} className="text-[hsl(var(--foreground))]" />
                    )}
                  </p>
                  <div className="flex items-center text-yellow-400">
                    {m.cost === 0 ? "Free" : `${m.cost.toFixed(2)}`}
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="Coin"
                      width={17}
                      height={20}
                      className="inline ml-1"
                    />
                  </div>
                </div>
              </div>
            ))
          ) : (
            <p className="px-4 py-2 text-[hsl(var(--muted-foreground))]">Loading models...</p>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}