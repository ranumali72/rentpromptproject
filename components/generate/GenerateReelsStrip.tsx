"use client";

import React, { useRef, useState, useEffect, useCallback, useId } from "react";
import { ChevronLeft, ChevronRight, Sparkles, Wand2, ArrowRight, X, Upload, ImageIcon, Volume2, VolumeX } from "lucide-react";
import { motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  fetchFeaturedReels,
  FeaturedReel,
} from "@/services/generate/featuredReelsService";
import {
  Dialog,
  DialogContent,
  DialogClose,
} from "@/components/ui/dialog";

// ─── Variable parsing helpers ─────────────────────────────────────────────────

const IMAGE_KEYWORDS = ["IMAGE", "PHOTO", "PICTURE", "PORTRAIT", "REFERENCE", "TEXTURE", "FACE", "LOGO", "ARTWORK"];

// Matches $$AnyCase_Variable — case-insensitive so admins can write
// $$ProductName, $$product_name, $$PRODUCT_NAME, $$Fragrance, etc.
function parseVariables(prompt: string): string[] {
  const matches = [...prompt.matchAll(/\$\$([A-Za-z][A-Za-z0-9_]*)/g)];
  return [...new Set(matches.map((m) => m[1]))];
}

// Converts any variable format to a readable label:
//   LANDMARK_NAME   → "Landmark Name"
//   ProductName     → "Product Name"  (camelCase)
//   fragrance       → "Fragrance"
//   product_desc    → "Product Desc"
function toLabel(varName: string): string {
  let spaced = varName;
  if (/[a-z]/.test(varName) && /[A-Z]/.test(varName)) {
    spaced = varName.replace(/([A-Z])/g, " $1").trim();
  }
  return spaced
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

function isImageVar(varName: string): boolean {
  const upper = varName.toUpperCase();
  return IMAGE_KEYWORDS.some((k) => upper.includes(k));
}

// Escapes a string for safe use inside a RegExp literal.
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Builds the final prompt by substituting all $$Variables with user values.
//
// Safety rules:
//  • Replacement uses a regex with a negative lookahead so $$Name never
//    accidentally matches inside $$NameExtended.
//  • Variables are processed longest-first as a second guard.
//  • Image vars that were uploaded appear as "[attached image]" in the
//    prompt text; their base64 data travels via sessionStorage separately.
//  • Unfilled vars become "[Label]" so the AI still receives context.
function buildFinalPrompt(
  template: string,
  varValues: Record<string, string>,
  imageVars: Record<string, string>,
  extra: string
): string {
  let result = template;

  // Longest names first — prevents $$Name from eating the start of $$NameExtended
  const entries = Object.entries(varValues).sort(([a], [b]) => b.length - a.length);

  for (const [name, textValue] of entries) {
    // Regex: $$Name NOT followed by more alphanumeric / underscore chars
    const pattern = new RegExp(`\\$\\$${escapeRegex(name)}(?![A-Za-z0-9_])`, "g");

    let replacement: string;
    if (isImageVar(name)) {
      // Image var: inject a contextual hint instead of the raw base64
      replacement = imageVars[name] ? "[attached image]" : `[${toLabel(name)}]`;
    } else {
      replacement = textValue.trim() || `[${toLabel(name)}]`;
    }

    result = result.replace(pattern, replacement);
  }

  // Safety net: strip any $$vars the loop above didn't touch
  result = result.replace(/\$\$[A-Za-z][A-Za-z0-9_]*/g, "");

  if (extra.trim()) result += `\n\nAdditional notes: ${extra.trim()}`;
  return result.trim();
}

// ─── Fallback cards when no reels configured ─────────────────────────────────

const FALLBACK_TEMPLATES = [
  { id: "1",  title: "Chibi Portrait", gradient: "from-pink-600/70 via-rose-500/50 to-fuchsia-700/70",    emoji: "🎎" },
  { id: "2",  title: "Pro Headshot",   gradient: "from-blue-600/70 via-sky-500/50 to-cyan-700/70",        emoji: "📸" },
  { id: "3",  title: "Watercolor",     gradient: "from-emerald-600/70 via-teal-500/50 to-green-700/70",   emoji: "🎨" },
  { id: "4",  title: "Comic Book",     gradient: "from-amber-600/70 via-orange-500/50 to-yellow-700/70",  emoji: "💥" },
  { id: "5",  title: "Crayonify",      gradient: "from-purple-600/70 via-violet-500/50 to-indigo-700/70", emoji: "🖍️" },
  { id: "6",  title: "70s Street",     gradient: "from-red-600/70 via-rose-500/50 to-pink-700/70",        emoji: "🕺" },
  { id: "7",  title: "Pulp Cover",     gradient: "from-indigo-600/70 via-blue-500/50 to-violet-700/70",   emoji: "📚" },
  { id: "8",  title: "Neon Glow",      gradient: "from-cyan-600/70 via-teal-500/50 to-emerald-700/70",    emoji: "✨" },
  { id: "9",  title: "Oil Painting",   gradient: "from-lime-600/70 via-green-500/50 to-teal-700/70",      emoji: "🖼️" },
  { id: "10", title: "Anime Style",    gradient: "from-fuchsia-600/70 via-purple-500/50 to-violet-700/70",emoji: "⛩️" },
];

const CARD_WIDTH  = 160;
const CARD_GAP    = 12;
const SCROLL_STEP = (CARD_WIDTH + CARD_GAP) * 3;

// ─── Strip ────────────────────────────────────────────────────────────────────

export default function GenerateReelsStrip({ initialReels = [] }: { initialReels?: FeaturedReel[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const mountFetchedRef = useRef(false);
  const [canScrollLeft,  setCanScrollLeft]  = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [reels,          setReels]          = useState<FeaturedReel[]>(initialReels);
  const [loading,        setLoading]        = useState(false);
  const [hovered,        setHovered]        = useState(false);
  const [selectedReel,   setSelectedReel]   = useState<FeaturedReel | null>(null);

  const updateArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    const ro = new ResizeObserver(updateArrows);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      ro.disconnect();
    };
  }, [updateArrows, loading]);

  // If SSR returned no reels (e.g. network error), attempt a client-side fetch.
  // The ref guard prevents React Strict Mode from double-firing.
  useEffect(() => {
    if (initialReels.length > 0) return;
    if (mountFetchedRef.current) return;
    mountFetchedRef.current = true;
    setLoading(true);
    fetchFeaturedReels().then((data) => {
      if (data.length > 0) setReels(data);
    }).finally(() => setLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hovered) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      scrollRef.current?.scrollBy({
        left: e.key === "ArrowRight" ? SCROLL_STEP : -SCROLL_STEP,
        behavior: "smooth",
      });
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [hovered]);

  const scroll = (dir: "left" | "right") =>
    scrollRef.current?.scrollBy({
      left: dir === "right" ? SCROLL_STEP : -SCROLL_STEP,
      behavior: "smooth",
    });

  return (
    <>
      <section
        className="w-full pb-6 md:px-4"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="flex items-center mb-4">
          <Sparkles className="w-4 h-4 text-primary mr-2" />
          <span className="text-sm font-semibold text-foreground">Featured Templates</span>
        </div>

        <div className="relative">
          {canScrollLeft && !loading && (
            <button
              onClick={() => scroll("left")}
              aria-label="Scroll left"
              className="absolute left-0 top-1/2 -translate-y-1/2 z-40 p-2 rounded-full bg-black/60 border border-white/10 text-white shadow-xl transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {canScrollRight && !loading && (
            <button
              onClick={() => scroll("right")}
              aria-label="Scroll right"
              className="absolute right-0 top-1/2 -translate-y-1/2 z-40 p-2 rounded-full bg-black/60 border border-white/10 text-white shadow-xl transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}

          <div
            ref={scrollRef}
            className="flex gap-3 overflow-x-auto px-4 scrollbar-hide"
            style={{ WebkitOverflowScrolling: "touch", scrollSnapType: "x proximity" }}
          >
            {loading &&
              Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="flex-shrink-0 rounded-2xl bg-secondary/40 animate-pulse"
                  style={{ width: `${CARD_WIDTH}px`, aspectRatio: "3/4.5", scrollSnapAlign: "start" }}
                />
              ))}

            {!loading && reels.length > 0 &&
              reels.map((reel, i) => (
                <ReelCard key={reel.id} reel={reel} index={i} onClick={() => setSelectedReel(reel)} />
              ))}

            {!loading && reels.length === 0 &&
              FALLBACK_TEMPLATES.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25, delay: i * 0.04 }}
                  className="flex-shrink-0 cursor-pointer group"
                  style={{ width: `${CARD_WIDTH}px`, scrollSnapAlign: "start" }}
                >
                  <div
                    className="relative rounded-2xl overflow-hidden border border-white/[0.06] group-hover:border-white/20 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl"
                    style={{ aspectRatio: "3/4.5" }}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${item.gradient}`} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <div className="absolute inset-0 flex items-center justify-center pb-6">
                      <span className="text-5xl transition-transform duration-300 group-hover:scale-110" style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.5))" }}>
                        {item.emoji}
                      </span>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 px-3 pb-3">
                      <p className="text-[12px] font-semibold text-white leading-tight">{item.title}</p>
                    </div>
                  </div>
                </motion.div>
              ))}

            <div className="flex-shrink-0 w-1" />
          </div>
        </div>
      </section>

      <Dialog open={!!selectedReel} onOpenChange={(open) => !open && setSelectedReel(null)}>
        {selectedReel && (
          <ReelModal reel={selectedReel} onClose={() => setSelectedReel(null)} />
        )}
      </Dialog>
    </>
  );
}

// ─── Reel card ────────────────────────────────────────────────────────────────

function ReelCard({ reel, index, onClick }: { reel: FeaturedReel; index: number; onClick: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCardHovered, setIsCardHovered] = useState(false);
  const [userMuted, setUserMuted] = useState(false);

  // Audio is muted unless card is hovered, or user explicitly muted while hovering
  const isMuted = !isCardHovered || userMuted;

  // Play video only when the card is visible — saves CPU/battery
  useEffect(() => {
    if (reel.mediaType !== "video" || !videoRef.current) return;
    const video = videoRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {/* autoplay blocked — ignore */});
        } else {
          video.pause();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reel.mediaType]);

  // Sync muted state to video element (React doesn't reflect muted prop changes after mount)
  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = isMuted;
  }, [isMuted]);

  const handleMouseEnter = () => setIsCardHovered(true);
  const handleMouseLeave = () => { setIsCardHovered(false); setUserMuted(false); };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.04, 0.4) }}
      className="flex-shrink-0 cursor-pointer group"
      style={{ width: `${CARD_WIDTH}px`, scrollSnapAlign: "start" }}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="relative rounded-2xl overflow-hidden border border-white/[0.06] group-hover:border-white/20 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl"
        style={{ aspectRatio: "3/4.5" }}
      >
        {reel.mediaType === "video" ? (
          <video
            ref={videoRef}
            src={reel.media.url}
            poster={reel.thumbnail?.url}
            muted loop playsInline
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (
          <Image src={reel.media.url} alt={reel.title} fill className="object-cover" sizes="160px" priority={index < 4} />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />

        {/* "Try this" hover hint */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-sm text-white text-[11px] font-medium px-3 py-1.5 rounded-full border border-white/20">
            <Wand2 className="w-3 h-3" />
            Try this
          </div>
        </div>

        {reel.mediaType === "video" && (
          <button
            aria-label={userMuted ? "Unmute" : "Mute"}
            onClick={(e) => { e.stopPropagation(); setUserMuted((m) => !m); }}
            className="absolute top-2 left-2 z-20 w-6 h-6 flex items-center justify-center rounded-full bg-black/60 border border-white/20 text-white hover:bg-black/80 transition-all opacity-0 group-hover:opacity-100"
          >
            {userMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
          </button>
        )}

        {reel.modelName && (
          <div className="absolute top-2 right-2">
            <span className="text-[9px] font-medium text-white/70 bg-black/40 backdrop-blur-sm px-1.5 py-0.5 rounded-full border border-white/10 truncate max-w-[90px] block">
              {reel.modelName}
            </span>
          </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 px-3 pb-3">
          <p className="text-[12px] font-semibold text-white leading-tight">{reel.title}</p>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Detect OS for keyboard hint ─────────────────────────────────────────────

function useCtrlKey() {
  const [label, setLabel] = React.useState("Ctrl");
  React.useEffect(() => {
    if (typeof navigator !== "undefined" && /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)) {
      setLabel("⌘");
    }
  }, []);
  return label;
}

// ─── Reel customization modal ─────────────────────────────────────────────────

function ReelModal({ reel, onClose }: { reel: FeaturedReel; onClose: () => void }) {
  const router   = useRouter();
  const uid      = useId();
  const ctrlKey  = useCtrlKey();

  const template  = reel.prompt ?? "";
  const variables = parseVariables(template); // e.g. ["LANDMARK_NAME", "STYLE"]

  const [varValues,    setVarValues]    = useState<Record<string, string>>(() =>
    Object.fromEntries(variables.map((v) => [v, ""]))
  );
  const [imageVars,    setImageVars]    = useState<Record<string, string>>({});    // varName → base64
  const [imagePreviews, setImagePreviews] = useState<Record<string, string>>({});  // varName → preview url
  const [extra,        setExtra]        = useState("");
  const [dragOver,     setDragOver]     = useState<string | null>(null);

  const hasImageVars = variables.some(isImageVar) || !!reel.allowImageInput;
  // Prompt is considered valid if at least the non-image required vars are filled,
  // or extra has text when there's no template at all.
  const canGenerate = template
    ? variables.filter((v) => !isImageVar(v)).every((v) => varValues[v]?.trim())
    : extra.trim().length > 0;

  const handleTextChange = (varName: string, value: string) =>
    setVarValues((prev) => ({ ...prev, [varName]: value }));

  const loadImageFile = (varName: string, file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setImageVars((prev) => ({ ...prev, [varName]: dataUrl }));
      setImagePreviews((prev) => ({ ...prev, [varName]: dataUrl }));
    };
    reader.readAsDataURL(file);
  };

  const handleFileDrop = (varName: string, e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(null);
    const file = e.dataTransfer.files[0];
    if (file) loadImageFile(varName, file);
  };

  const handleGenerate = () => {
    const finalPrompt = buildFinalPrompt(template, varValues, imageVars, extra);
    if (!finalPrompt && !Object.values(imageVars).some(Boolean)) return;

    // Store uploaded images in sessionStorage — chatbot picks them up
    const images = Object.values(imageVars).filter(Boolean);
    if (images.length > 0) {
      try {
        sessionStorage.setItem("pendingChatImages", JSON.stringify(images));
      } catch {
        // QuotaExceededError — proceed without pre-loading images
      }
    }

    const params = new URLSearchParams({
      prompt: finalPrompt,
      type: reel.mediaType,
      autoSend: "true",
    });
    if (reel.modelName) params.set("modelSlug", reel.modelName);
    if (images.length > 0) params.set("hasImages", "true");

    onClose();
    router.push(`/generate/ai-chat?${params.toString()}`);
  };

  // Ctrl/Cmd+Enter anywhere in the modal submits when ready
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && canGenerate) handleGenerate();
  };

  // Enter alone on a single-line text input submits when all required fields are filled
  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey && canGenerate) {
      e.preventDefault();
      handleGenerate();
    }
  };

  return (
    <DialogContent className="p-0 gap-0 max-w-2xl w-[calc(100%-2rem)] overflow-hidden rounded-2xl border-0 shadow-none bg-background [&>button:last-child]:hidden">
      <button
        onClick={onClose}
        aria-label="Close"
        className="absolute right-3 top-3 z-50 w-8 h-8 rounded-full flex items-center justify-center bg-black/70 border border-white/20 text-white shadow-lg hover:bg-black/90 hover:scale-110 transition-all"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex flex-col sm:flex-row sm:items-stretch max-h-[90dvh] sm:max-h-[80vh] sm:overflow-hidden">
        {/* ── Top (mobile) / Left (desktop): media preview ─ */}
        {/* h-40 caps to 160px on mobile; sm:h-auto fills the panel height on desktop */}
        <div className="relative w-full h-40 sm:h-auto sm:w-[40%] bg-black shrink-0 overflow-hidden">
          {reel.mediaType === "video" ? (
            <video
              src={reel.media.url}
              poster={reel.thumbnail?.url}
              autoPlay muted loop playsInline
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <Image src={reel.media.url} alt={reel.title} fill className="object-cover" sizes="(max-width:640px) 100vw, 40vw" priority />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
            <p className="text-white font-semibold text-sm leading-tight">{reel.title}</p>
            {reel.modelName && (
              <span className="mt-1 inline-block text-[10px] text-white/60 bg-white/10 px-2 py-0.5 rounded-full border border-white/10">
                {reel.modelName}
              </span>
            )}
          </div>
        </div>

        {/* ── Bottom (mobile) / Right (desktop): dynamic form ── */}
        <div
          className="flex-1 flex flex-col overflow-y-auto"
          onKeyDown={handleKeyDown}
        >
          {/* Heading */}
          <div className="p-5 pb-3 shrink-0">
            <h2 className="text-base font-bold text-foreground leading-tight">Customize this template</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Fill in the details below — we'll build the perfect prompt for you.
            </p>
          </div>

          {/* Scrollable Fields */}
          <div className="flex-1 overflow-y-auto px-5 pb-2 flex flex-col gap-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

          {/* Dynamic variable fields */}
          {variables.length > 0 && (
            <div className="flex flex-col gap-3">
              {variables.map((varName) => {
                const label   = toLabel(varName);
                const isImage = isImageVar(varName);
                const fieldId = `${uid}-${varName}`;

                if (isImage) {
                  const preview = imagePreviews[varName];
                  return (
                    <div key={varName}>
                      <label htmlFor={fieldId} className="block text-xs font-semibold text-foreground mb-1.5">
                        {label}
                        <span className="ml-1 text-muted-foreground font-normal">(image)</span>
                      </label>

                      {/* Drag-drop / click upload zone */}
                      <label
                        htmlFor={fieldId}
                        className={`relative flex flex-col items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed cursor-pointer transition-all duration-200 ${
                          dragOver === varName
                            ? "border-primary bg-primary/10"
                            : "border-border/50 bg-secondary/20 hover:border-primary/40 hover:bg-secondary/40"
                        }`}
                        style={{ minHeight: preview ? "auto" : "96px" }}
                        onDragOver={(e) => { e.preventDefault(); setDragOver(varName); }}
                        onDragLeave={() => setDragOver(null)}
                        onDrop={(e) => handleFileDrop(varName, e)}
                      >
                        {preview ? (
                          <div className="relative w-full rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={preview} alt={label} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                setImageVars((p) => { const c = {...p}; delete c[varName]; return c; });
                                setImagePreviews((p) => { const c = {...p}; delete c[varName]; return c; });
                              }}
                              className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-1.5 py-4 px-3 text-center">
                            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                              <ImageIcon className="w-4 h-4 text-muted-foreground" />
                            </div>
                            <p className="text-xs text-muted-foreground">
                              <span className="text-primary font-medium">Click to upload</span> or drag & drop
                            </p>
                            <p className="text-[10px] text-muted-foreground/60">PNG, JPG, WEBP</p>
                          </div>
                        )}
                      </label>
                      <input
                        id={fieldId}
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) loadImageFile(varName, f);
                        }}
                      />
                    </div>
                  );
                }

                // Text input
                return (
                  <div key={varName}>
                    <label htmlFor={fieldId} className="block text-xs font-semibold text-foreground mb-1.5">
                      {label}
                      <span className="ml-1 text-red-400 text-[10px]">*</span>
                    </label>
                    <input
                      id={fieldId}
                      type="text"
                      value={varValues[varName] ?? ""}
                      onChange={(e) => handleTextChange(varName, e.target.value)}
                      onKeyDown={handleInputKeyDown}
                      placeholder={`Enter ${label.toLowerCase()}…`}
                      className="w-full rounded-xl bg-secondary/30 border border-border/50 focus:border-primary/60 focus:outline-none px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/50 transition-colors"
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Standalone Image Input from Database Setting */}
          {reel.allowImageInput && (
            <div>
              <label htmlFor={`${uid}-standalone`} className="block text-xs font-semibold text-foreground mb-1.5">
                Reference Image
                <span className="ml-1 text-muted-foreground font-normal text-[10px]">(optional)</span>
              </label>
              <label
                htmlFor={`${uid}-standalone`}
                className={`relative flex flex-col items-center justify-center gap-2 w-full rounded-xl border-2 border-dashed cursor-pointer transition-all duration-200 ${
                  dragOver === '_standalone_image'
                    ? "border-primary bg-primary/10"
                    : "border-border/50 bg-secondary/20 hover:border-primary/40 hover:bg-secondary/40"
                }`}
                style={{ minHeight: imagePreviews['_standalone_image'] ? "auto" : "96px" }}
                onDragOver={(e) => { e.preventDefault(); setDragOver('_standalone_image'); }}
                onDragLeave={() => setDragOver(null)}
                onDrop={(e) => handleFileDrop('_standalone_image', e)}
              >
                {imagePreviews['_standalone_image'] ? (
                  <div className="relative w-full rounded-xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imagePreviews['_standalone_image']} alt="Reference" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setImageVars((p) => { const c = {...p}; delete c['_standalone_image']; return c; });
                        setImagePreviews((p) => { const c = {...p}; delete c['_standalone_image']; return c; });
                      }}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1.5 py-4 px-3 text-center">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                      <ImageIcon className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      <span className="text-primary font-medium">Click to upload</span> or drag & drop
                    </p>
                    <p className="text-[10px] text-muted-foreground/60">PNG, JPG, WEBP</p>
                  </div>
                )}
              </label>
              <input
                id={`${uid}-standalone`}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) loadImageFile('_standalone_image', f);
                }}
              />
            </div>
          )}

          {/* Additional notes — always shown */}
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">
              Additional Notes
              <span className="ml-1 text-muted-foreground font-normal text-[10px]">(optional)</span>
            </label>
            <textarea
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              placeholder="Any extra details… (e.g. make it night time, cinematic lighting, add subtle fog)"
              rows={3}
              className="w-full resize-none rounded-xl bg-secondary/30 border border-border/50 focus:border-primary/60 focus:outline-none px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 transition-colors"
            />
          </div>

          {/* Hint */}
          {hasImageVars && (
            <p className="text-[11px] text-muted-foreground/70 flex items-center gap-1.5 shrink-0">
              <Upload className="w-3 h-3 shrink-0" />
              Images you upload will be attached to the generation so the AI can use them as reference.
            </p>
          )}
          </div>

          {/* Generate button (Footer) */}
          <div className="p-5 pt-4 shrink-0 mt-auto border-t border-border/10 bg-background">
            <button
              onClick={handleGenerate}
              disabled={!canGenerate}
              className="w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-40 disabled:pointer-events-none"
            >
              <Wand2 className="w-4 h-4" />
              Generate with AI
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-[10px] text-muted-foreground/40 text-center mt-2">
              {ctrlKey}+Enter to generate
            </p>
          </div>
        </div>
      </div>
    </DialogContent>
  );
}
