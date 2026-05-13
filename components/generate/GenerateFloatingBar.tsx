"use client";

import React, { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Send,
  Sparkles,
  Type,
  Image as ImageIcon,
  Music,
  Video,
  X,
  Plus,
  Globe,
  Paperclip,
  Wand2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const TYPES = [
  { id: "text", label: "Text", icon: Type },
  { id: "image", label: "Image", icon: ImageIcon },
  { id: "audio", label: "Audio", icon: Music },
  { id: "video", label: "Video", icon: Video },
] as const;

type GenType = (typeof TYPES)[number]["id"];

const PLACEHOLDERS: Record<GenType, string> = {
  text: "Write something to generate…",
  image: "Describe the image you want to create…",
  audio: "Describe the audio or music you want…",
  video: "Describe the video you want to generate…",
};

const SURPRISE_PROMPTS: Record<GenType, string[]> = {
  text: [
    "Write a short story about an AI that discovers emotions",
    "Explain quantum computing to a 10-year-old using pizza analogies",
    "Write a poem about the northern lights from a wolf's perspective",
    "Create a recipe for a futuristic meal served in 2075",
  ],
  image: [
    "A neon-lit cyberpunk alley in Tokyo at midnight, rain reflections",
    "A serene Japanese zen garden in autumn fog at golden hour",
    "Futuristic city floating above the clouds, photorealistic",
    "A dragon made entirely of ocean waves crashing on the shore",
  ],
  audio: [
    "Lo-fi hip hop beats with gentle rain sounds and piano",
    "Epic cinematic orchestral score for an interstellar space battle",
    "Peaceful enchanted forest ambience with birdsong and wind",
    "Electronic dance music with futuristic synths and deep bass",
  ],
  video: [
    "A timelapse of a city waking up at sunrise, morning fog lifting",
    "Ocean waves crashing on a rocky shore at dusk, slow motion",
    "Cherry blossoms falling in slow motion through golden light",
    "Northern lights dancing over a snowy Scandinavian landscape",
  ],
};

interface Props {
  isVisible: boolean;
}

export default function GenerateFloatingBar({ isVisible }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [type, setType] = useState<GenType>("text");
  const [webSearch, setWebSearch] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (expanded) {
      setTimeout(() => textareaRef.current?.focus(), 120);
    }
  }, [expanded]);

  useEffect(() => {
    if (!isVisible) setExpanded(false);
  }, [isVisible]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAttachedImage(reader.result as string);
    reader.readAsDataURL(file);
    // Reset input so same file can be re-selected
    e.target.value = "";
  };

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    const params = new URLSearchParams({ prompt: prompt.trim(), type });
    if (webSearch) params.set("webSearch", "true");
    if (attachedImage) {
      try {
        sessionStorage.setItem("pendingChatImages", JSON.stringify([attachedImage]));
        params.set("hasImages", "true");
      } catch {
        // sessionStorage quota exceeded — proceed without image
      }
    }
    router.push(`/generate/ai-chat?${params.toString()}`);
    setExpanded(false);
    setPrompt("");
    setWebSearch(false);
    setAttachedImage(null);
  };

  const handleSurpriseMe = () => {
    const options = SURPRISE_PROMPTS[type];
    setPrompt(options[Math.floor(Math.random() * options.length)]);
    setTimeout(() => textareaRef.current?.focus(), 50);
  };

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={() => setExpanded(false)}
          />
        )}
      </AnimatePresence>

      {/* Floating bar / bottom sheet
          lg:left-[180px] offsets past the 180px sidebar so the bar
          only covers the main content column on desktop */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            key="floatingbar"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", damping: 26, stiffness: 320 }}
            className="fixed bottom-0 left-0 right-0 lg:left-[180px] z-50"
            style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
          >
            <AnimatePresence mode="wait">
              {/* ── COLLAPSED BAR ──────────────────────────────────────── */}
              {!expanded && (
                <motion.div
                  key="collapsed"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.18 }}
                  className="mx-3 mb-4"
                >
                  <div className="rounded-2xl border border-white/10 bg-background/85 backdrop-blur-2xl shadow-2xl overflow-hidden">
                    {/* Type pills row — always visible */}
                    <div className="flex items-center gap-1.5 px-3 pt-3 pb-2 overflow-x-auto scrollbar-hide">
                      {TYPES.map((t) => {
                        const Icon = t.icon;
                        const active = type === t.id;
                        return (
                          <button
                            key={t.id}
                            onClick={() => setType(t.id)}
                            className={cn(
                              "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all duration-200",
                              active
                                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/30"
                                : "bg-secondary/50 text-muted-foreground border border-border/40 hover:text-foreground hover:border-border",
                            )}
                          >
                            <Icon className="w-3 h-3" />
                            {t.label}
                          </button>
                        );
                      })}

                      {/* Web search active indicator (collapsed) */}
                      {webSearch && (
                        <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-cyan-500/15 text-cyan-400 text-[10px] border border-cyan-500/20 shrink-0">
                          <Globe className="w-3 h-3" />
                          Web
                        </div>
                      )}
                    </div>

                    {/* Input trigger row */}
                    <button
                      onClick={() => setExpanded(true)}
                      className="w-full flex items-center gap-3 px-4 pb-3.5 pt-1 text-left"
                    >
                      <div className="w-7 h-7 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                        <Sparkles className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <span className="flex-1 text-sm text-muted-foreground/50">
                        {PLACEHOLDERS[type]}
                      </span>
                      <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center shrink-0">
                        <Send className="w-3.5 h-3.5 text-primary-foreground ml-0.5" />
                      </div>
                    </button>
                  </div>
                </motion.div>
              )}

              {/* ── EXPANDED BOTTOM SHEET ───────────────────────────────── */}
              {expanded && (
                <motion.div
                  key="expanded"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 30 }}
                  transition={{ type: "spring", damping: 28, stiffness: 350 }}
                  className="mx-2 mb-3 rounded-3xl border border-white/10 bg-background/97 backdrop-blur-2xl shadow-[0_-8px_40px_rgba(0,0,0,0.5)] overflow-hidden"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Handle */}
                  <div className="flex justify-center pt-3 pb-1">
                    <div className="w-9 h-1 rounded-full bg-white/15" />
                  </div>

                  {/* Type selector + close */}
                  <div className="px-4 pt-2 pb-3 flex items-center gap-2 overflow-x-auto scrollbar-hide">
                    {TYPES.map((t) => {
                      const Icon = t.icon;
                      const active = type === t.id;
                      return (
                        <button
                          key={t.id}
                          onClick={() => setType(t.id)}
                          className={cn(
                            "flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold shrink-0 transition-all duration-200",
                            active
                              ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                              : "bg-secondary/50 text-muted-foreground border border-border/40 hover:text-foreground hover:border-border",
                          )}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {t.label}
                        </button>
                      );
                    })}
                    <button
                      onClick={() => setExpanded(false)}
                      className="ml-auto shrink-0 w-8 h-8 rounded-full bg-secondary/50 border border-border/40 flex items-center justify-center hover:bg-secondary transition-colors"
                    >
                      <X className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>

                  {/* Prompt textarea */}
                  <div className="px-4 pb-2 border-t border-white/[0.04] pt-3">
                    <textarea
                      ref={textareaRef}
                      value={prompt}
                      onChange={(e) => setPrompt(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleGenerate();
                        }
                      }}
                      placeholder={PLACEHOLDERS[type]}
                      rows={3}
                      className="w-full bg-transparent border-none outline-none resize-none placeholder:text-muted-foreground/40 text-foreground leading-relaxed"
                      style={{ scrollbarWidth: "none", fontSize: "16px" }}
                    />
                  </div>

                  {/* Attached image preview */}
                  {attachedImage && (
                    <div className="px-4 pb-2 flex items-center gap-2">
                      <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-white/10 shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={attachedImage} alt="Attached" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setAttachedImage(null)}
                          className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/70 flex items-center justify-center"
                        >
                          <X className="w-2.5 h-2.5 text-white" />
                        </button>
                      </div>
                      <span className="text-[11px] text-muted-foreground/60">Image attached</span>
                    </div>
                  )}

                  {/* Footer toolbar */}
                  <div className="px-4 pb-5 pt-2 flex items-center gap-2">
                    {/* + Tools menu */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button className="w-8 h-8 rounded-full bg-secondary/50 border border-border/40 flex items-center justify-center hover:bg-secondary hover:border-border transition-all shrink-0">
                          <Plus className="w-4 h-4 text-muted-foreground" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" side="top" className="w-44 mb-1">
                        <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
                          Tools
                        </DropdownMenuLabel>
                        <DropdownMenuItem
                          onClick={handleSurpriseMe}
                          className="gap-2 text-sm cursor-pointer"
                        >
                          <Wand2 className="w-3.5 h-3.5" />
                          Surprise Me
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => fileInputRef.current?.click()}
                          className="gap-2 text-sm cursor-pointer"
                        >
                          <Paperclip className="w-3.5 h-3.5" />
                          {attachedImage ? "Change Image" : "Attach Image"}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => setWebSearch((v) => !v)}
                          className={cn(
                            "gap-2 text-sm cursor-pointer",
                            webSearch && "text-cyan-400 focus:text-cyan-400",
                          )}
                        >
                          <Globe
                            className={cn(
                              "w-3.5 h-3.5",
                              webSearch && "text-cyan-400",
                            )}
                          />
                          Web Search{webSearch ? " (On)" : ""}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Active web search pill */}
                    {webSearch && (
                      <button
                        onClick={() => setWebSearch(false)}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-medium border border-cyan-500/20 hover:bg-cyan-500/20 transition-colors shrink-0"
                      >
                        <Globe className="w-3 h-3" />
                        <span>Web</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                      </button>
                    )}

                    {/* Char count / hint */}
                    <p className="text-xs text-muted-foreground/50 select-none ml-auto">
                      {prompt.length > 0
                        ? `${prompt.length} chars`
                        : "Shift + Enter for new line"}
                    </p>

                    {/* Generate */}
                    <button
                      onClick={handleGenerate}
                      disabled={!prompt.trim()}
                      className={cn(
                        "flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold transition-all duration-200 min-h-[44px] shrink-0",
                        prompt.trim()
                          ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 active:scale-95 hover:shadow-primary/40"
                          : "bg-secondary/30 text-muted-foreground/40 cursor-not-allowed",
                      )}
                    >
                      <Sparkles className="w-4 h-4" />
                      Generate
                    </button>
                  </div>

                  {/* Hidden file input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
