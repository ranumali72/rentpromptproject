"use client";

import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import {
  ImageIcon,
  Type,
  Plus,
  Shuffle,
  ChevronDown,
  Search,
  Sparkles,
  Settings2,
  Mic,
  Volume2,
  Square,
  Video,
  Loader2,
  X,
  Globe,
  ArrowUp,
  Maximize2,
  Minimize2,
  Info,
  ExternalLink,
  FileText,
  Music,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";
import Link from "next/link";
import { GenerationType } from "./MultiGenChatbot";
import ModelSettings from "../ModelSettings";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { usePathname } from "next/navigation";
import type {
  MediaUploadEntry,
  AttachedFileEntry,
} from "@/hooks/useMediaUploadState";

interface ChatInputAreaProps {
  prompt: string;
  setPrompt: (value: string) => void;
  activeTab: GenerationType;
  setActiveTab: (tab: GenerationType) => void;
  isGenerating: boolean;
  /** Send was clicked but generation/navigation hasn't taken over yet — show a spinner. */
  isSubmitting?: boolean;
  handleGenerateWrapper: () => void;
  handleStopGeneration?: () => void;
  handleMagicPrompt: () => void;
  isEnhancing: boolean;
  pinnedContexts: any[];
  setPinnedContexts: React.Dispatch<React.SetStateAction<any[]>>;
  // ── Media (legacy flat arrays for display) ──
  attachedImages: string[];
  attachedVideos: string[];
  attachedAudios: string[];
  attachedFiles: { name: string; type: string; data: string }[];
  startFrame: string | null;
  endFrame: string | null;
  // ── Rich upload entry state ──
  imageUploadEntries?: MediaUploadEntry[];
  videoUploadEntries?: MediaUploadEntry[];
  audioUploadEntries?: MediaUploadEntry[];
  fileUploadEntries?: AttachedFileEntry[];
  startFrameEntry?: MediaUploadEntry | null;
  endFrameEntry?: MediaUploadEntry | null;
  // ── Upload status flags ──
  isAnyUploading?: boolean;
  hasAnyFailed?: boolean;
  // ── Remove callbacks (from hook) ──
  // Keyed by the entry's stable `_abortKey`, not its position in the list —
  // positions shift as disabled/compatible media is filtered by model switches.
  onRemoveImage?: (key: string) => void;
  onRemoveVideo?: (key: string) => void;
  onRemoveAudio?: (key: string) => void;
  onRemoveFile?: (key: string) => void;
  onRemoveStartFrame?: () => void;
  onRemoveEndFrame?: () => void;
  // ── Retry callbacks (from hook) ──
  onRetryImage?: (idx: number) => void;
  onRetryVideo?: (idx: number) => void;
  onRetryAudio?: (idx: number) => void;
  onRetryStartFrame?: () => void;
  onRetryEndFrame?: () => void;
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
  /** Images pasted directly into the textarea (Ctrl/Cmd+V) — same upload path as onFileChange. */
  onPasteImages?: (files: File[]) => void;
  videoFileInputRef: React.RefObject<HTMLInputElement>;
  onVideoFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isUploadingVideo: boolean;
  isUploadingAudio: boolean;
  audioFileInputRef: React.RefObject<HTMLInputElement>;
  onAudioFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  documentFileInputRef?: React.RefObject<HTMLInputElement>;
  onDocumentFileChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  // Frame change handlers (defined in parent, passed as props)
  onStartFrameChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onEndFrameChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isUploadingFile?: boolean;
  chatTextareaRef: React.RefObject<HTMLTextAreaElement>;
  adjustTextareaHeight: (el: HTMLTextAreaElement) => void;
  tabs: { id: string; label: string; icon: any }[];
  className?: string;
  checkUser?: any;
}

function getPriceUnit(m: any): string {
  if (m.outputTokenRate || m.inputTokenRate) return "/1k";
  if (m.baseImageRate) return "/img";
  if (m.costPerSecond) return "/sec";
  return "";
}

// Dismissible card used to surface a model's `modelInfo` on touch devices,
// where Radix Tooltip (hover-based) never opens on tap.
function ModelModalities({
  model,
  compact = false,
}: {
  model: any;
  compact?: boolean;
}) {
  if (!model) return null;

  const inputs = [];
  // Most models take Text input
  inputs.push({
    icon: Type,
    bg: "bg-blue-500/20",
    color: "text-blue-500",
    label: "Text",
  });

  if (
    model?.mediaCapabilities?.image?.acceptsInput ||
    model?.mediaCapabilities?.image?.optional
  ) {
    inputs.push({
      icon: ImageIcon,
      bg: "bg-emerald-500/20",
      color: "text-emerald-500",
      label: "Image",
    });
  }
  if (
    model?.mediaCapabilities?.video?.acceptsInput ||
    model?.mediaCapabilities?.video?.optional
  ) {
    inputs.push({
      icon: Video,
      bg: "bg-amber-500/20",
      color: "text-amber-500",
      label: "Video",
    });
  }
  if (
    model?.mediaCapabilities?.audio?.acceptsInput ||
    model?.mediaCapabilities?.audio?.optional
  ) {
    inputs.push({
      icon: Music,
      bg: "bg-purple-500/20",
      color: "text-purple-500",
      label: "Audio",
    });
  }
  if (
    model?.mediaCapabilities?.file?.acceptsInput ||
    model?.mediaCapabilities?.file?.optional
  ) {
    inputs.push({
      icon: FileText,
      bg: "bg-orange-500/20",
      color: "text-orange-500",
      label: "Document",
    });
  }

  const output = (() => {
    switch (model?.type) {
      case "image":
        return {
          icon: ImageIcon,
          bg: "bg-emerald-500/20",
          color: "text-emerald-500",
          label: "Image",
        };
      case "video":
        return {
          icon: Video,
          bg: "bg-amber-500/20",
          color: "text-amber-500",
          label: "Video",
        };
      case "audio":
        return {
          icon: Music,
          bg: "bg-purple-500/20",
          color: "text-purple-500",
          label: "Audio",
        };
      case "text":
      default:
        return {
          icon: Type,
          bg: "bg-blue-500/20",
          color: "text-blue-500",
          label: "Text",
        };
    }
  })();

  // Compact inline rendering (icons only, no label) — used on mobile in place
  // of the tap-to-open info popup, so modalities are visible at a glance.
  if (compact) {
    return (
      <div className="flex items-center gap-1 w-fit">
        <div className="flex items-center gap-1">
          {inputs.map((input, i) => (
            <div
              key={i}
              className={cn(
                "w-5 h-5 flex items-center justify-center rounded-[6px]",
                input.bg,
                input.color,
              )}
              title={input.label}
            >
              <input.icon className="w-3 h-3" />
            </div>
          ))}
        </div>
        <ArrowRight className="w-3 h-3 text-muted-foreground/40 mx-0.5 shrink-0" />
        <div
          className={cn(
            "w-5 h-5 flex items-center justify-center rounded-[6px]",
            output.bg,
            output.color,
          )}
          title={output.label}
        >
          <output.icon className="w-3 h-3" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5">
      <span className="text-[10px] font-semibold text-muted-foreground/70 uppercase tracking-wider">
        Modalities
      </span>
      <div className="flex items-center gap-2.5 w-fit">
        <div className="flex items-center gap-1.5">
          {inputs.map((input, i) => (
            <div
              key={i}
              className={cn(
                "w-7 h-7 flex items-center justify-center rounded-[8px]",
                input.bg,
                input.color,
              )}
              title={input.label}
            >
              <input.icon className="w-3.5 h-3.5" />
            </div>
          ))}
        </div>
        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground/40 mx-0.5" />
        <div className="flex items-center gap-1.5">
          <div
            className={cn(
              "w-7 h-7 flex items-center justify-center rounded-[8px]",
              output.bg,
              output.color,
            )}
            title={output.label}
          >
            <output.icon className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ModelInfoCard({
  info,
  model,
  onClose,
  className,
  title = "Model Information",
}: {
  info?: string | null;
  model?: any;
  onClose?: () => void;
  className?: string;
  title?: string;
}) {
  return (
    <div
      className={cn(
        "relative rounded-[20px] border border-white/5 bg-[#09090b]/80 backdrop-blur-xl shadow-2xl p-5 text-left flex flex-col gap-4",
        className,
      )}
    >
      {title && (
        <div className="flex items-center justify-between">
          <p className="font-bold text-foreground text-[14px]">{title}</p>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close model information"
              className="p-1 rounded-full text-muted-foreground/60 hover:text-foreground hover:bg-white/[0.06] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
      {model && <ModelModalities model={model} />}
      {info && (
        <>
          <div className="w-full h-px bg-white/5" />
          <div className="text-[12px] text-muted-foreground/80 leading-relaxed whitespace-pre-wrap max-h-40 overflow-y-auto no-scrollbar">
            {info}
          </div>
        </>
      )}
    </div>
  );
}

export const ChatInputArea: React.FC<ChatInputAreaProps> = ({
  prompt,
  setPrompt,
  activeTab,
  setActiveTab,
  isGenerating,
  isSubmitting = false,
  handleGenerateWrapper,
  handleStopGeneration,
  handleMagicPrompt,
  isEnhancing,
  pinnedContexts,
  setPinnedContexts,
  attachedImages,
  attachedVideos = [],
  attachedAudios = [],
  attachedFiles = [],
  startFrame,
  endFrame,
  imageUploadEntries = [],
  videoUploadEntries = [],
  audioUploadEntries = [],
  fileUploadEntries = [],
  startFrameEntry,
  endFrameEntry,
  isAnyUploading = false,
  hasAnyFailed = false,
  onRemoveImage,
  onRemoveVideo,
  onRemoveAudio,
  onRemoveFile,
  onRemoveStartFrame,
  onRemoveEndFrame,
  onRetryImage,
  onRetryVideo,
  onRetryAudio,
  onRetryStartFrame,
  onRetryEndFrame,
  selectedModel,
  modelSettings,
  handleSettingsChange,
  loadingModels,
  filteredModels,
  handleModelSelect,
  modelSearch,
  setModelSearch,
  handleSurpriseMe,
  handleVoiceInput,
  isListening,
  setShowBattleArena,
  setShowRemixGallery,
  systemPrompt,
  setSystemPrompt,
  webSearchEnabled,
  setWebSearchEnabled,
  fileInputRef,
  onFileChange,
  onPasteImages,
  videoFileInputRef,
  onVideoFileChange,
  isUploadingVideo,
  isUploadingAudio,
  documentFileInputRef,
  onDocumentFileChange,
  onStartFrameChange,
  onEndFrameChange,
  isUploadingFile,
  audioFileInputRef,
  onAudioFileChange,
  chatTextareaRef,
  adjustTextareaHeight,
  tabs,
  className,
  checkUser,
}) => {
  const [showMobileSettings, setShowMobileSettings] = useState(false);
  const [showMobileModelSelector, setShowMobileModelSelector] = useState(false);
  const [showMobilePlusMenu, setShowMobilePlusMenu] = useState(false);
  const [showMobileModeSelector, setShowMobileModeSelector] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [showWarning, setShowWarning] = useState(true);
  // ── modelInfo badges (mobile tap-toggle, since Tooltip never opens on touch) ──
  // Shared tap-toggle info popover for the per-item (i) icons inside the mobile
  // "+" action sheet (First Frame / Last Frame / Ref Image) — Tooltip never
  // opens on touch, so these need the same toggle-card treatment as modelInfo.
  const [mobileItemInfo, setMobileItemInfo] = useState<{
    key: string;
    text: string;
  } | null>(null);
  const pathname = usePathname();
  const showShinyBorder = pathname === "/generate";

  const hasAnyMediaCapability = !!(
    selectedModel?.mediaCapabilities?.image?.startFrame ||
    selectedModel?.mediaCapabilities?.image?.endFrame ||
    selectedModel?.mediaCapabilities?.image?.acceptsInput ||
    selectedModel?.mediaCapabilities?.image?.optional ||
    selectedModel?.mediaCapabilities?.image?.multipleImages ||
    selectedModel?.mediaCapabilities?.video?.acceptsInput ||
    selectedModel?.mediaCapabilities?.video?.optional ||
    selectedModel?.mediaCapabilities?.audio?.acceptsInput ||
    selectedModel?.mediaCapabilities?.audio?.optional ||
    selectedModel?.mediaCapabilities?.file?.acceptsInput ||
    selectedModel?.mediaCapabilities?.file?.optional ||
    selectedModel?.mediaCapabilities?.file?.multipleFiles
  );

  // Images disabled by useMediaUploadState().disableImages() (e.g. after switching
  // to a model with a lower maxInputImages) stay in `attachedImages`/`imageUploadEntries`
  // for display but must not count toward the model's limit.
  const activeImageCount = attachedImages.filter(
    (_, idx) => !imageUploadEntries[idx]?.disabled,
  ).length;

  useEffect(() => {
    setShowWarning(true);
  }, [selectedModel?.id]);

  // Ensure both textareas expand when `prompt` changes (e.g. from Random button)
  React.useLayoutEffect(() => {
    const desktop = document.getElementById(
      "desktop-chat-textarea",
    ) as HTMLTextAreaElement | null;
    const mobile = document.getElementById(
      "mobile-chat-textarea",
    ) as HTMLTextAreaElement | null;
    if (desktop && !isExpanded) {
      adjustTextareaHeight(desktop);
      if (desktop.getBoundingClientRect().width > 0) {
        setIsOverflowing(desktop.scrollHeight > 120);
      }
    }
    if (mobile && !isExpanded) {
      adjustTextareaHeight(mobile);
      if (mobile.getBoundingClientRect().width > 0) {
        setIsOverflowing(mobile.scrollHeight > 120);
      }
    }
  }, [prompt, adjustTextareaHeight, isExpanded]);

  const handleDirectUpload = () => fileInputRef.current?.click();

  // Paste an image straight from the clipboard (Ctrl/Cmd+V) — same upload path as
  // picking a file, matching ChatGPT/Grok. Only intercepts when the clipboard actually
  // carries image data; plain text paste falls through untouched.
  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (!onPasteImages) return;
    const items = e.clipboardData?.items;
    if (!items) return;
    const imageFiles = Array.from(items)
      .filter((item) => item.kind === "file" && item.type.startsWith("image/"))
      .map((item) => item.getAsFile())
      .filter((file): file is File => file !== null);
    if (imageFiles.length === 0) return;
    e.preventDefault();
    onPasteImages(imageFiles);
  };

  const startFrameRef = useRef<HTMLInputElement>(null);
  const endFrameRef = useRef<HTMLInputElement>(null);

  const handleStartFrameUpload = () => startFrameRef.current?.click();
  const handleEndFrameUpload = () => endFrameRef.current?.click();

  // Frame change handlers — use props if provided (from parent hook), fallback to local
  const _localStartFrameChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Fallback local handler (should not be reached when props are passed)
    e.target.value = "";
  };
  const _localEndFrameChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
  };

  const _onStartFrameChange = onStartFrameChange ?? _localStartFrameChange;
  const _onEndFrameChange = onEndFrameChange ?? _localEndFrameChange;

  // ─── Extract Aspect Ratio Setting ───────────────────────────────────────
  const aspectRatioSetting = Array.isArray(selectedModel?.settings)
    ? selectedModel.settings.find(
        (s: any) => s.name === "aspect_ratio" || s.name === "aspectRatio",
      )
    : null;

  // ─── Model without Aspect Ratio for Settings Panel ──────────────────────
  const modelForSettings = selectedModel
    ? {
        ...selectedModel,
        settings: Array.isArray(selectedModel.settings)
          ? selectedModel.settings.filter(
              (s: any) => s.name !== "aspect_ratio" && s.name !== "aspectRatio",
            )
          : selectedModel.settings,
      }
    : null;

  const hasSettingsPanel = !!(
    modelForSettings?.settings &&
    (Array.isArray(modelForSettings.settings)
      ? modelForSettings.settings.length > 0
      : Object.keys(modelForSettings.settings).length > 0)
  );

  // ─── Shared model dropdown list ─────────────────────────────────────────
  const modelList = (
    <DropdownMenuContent
      className="w-64 p-0"
      align="end"
      sideOffset={8}
      onCloseAutoFocus={(e) => e.preventDefault()}
    >
      <div className="p-2 border-b">
        <div className="relative">
          <Search className="absolute left-2 top-1.5 h-3.5 w-3.5 text-muted-foreground" />
          <input
            className="w-full bg-secondary/50 rounded-md py-1 pl-7 pr-2 text-xs"
            placeholder="Search models..."
            value={modelSearch}
            onChange={(e) => setModelSearch(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => e.stopPropagation()}
            autoFocus={false}
          />
        </div>
      </div>
      <div className="max-h-[280px] overflow-y-auto no-scrollbar p-1">
        <div className="flex items-center justify-between px-2 py-1">
          <span className="text-xs text-muted-foreground">
            Available Models
          </span>
          <span className="text-[9px] text-muted-foreground/50 bg-secondary/30 px-2 py-0.5 rounded-full">
            {activeTab === "text" && "Cost per 1k tokens"}
            {activeTab === "image" && "Cost per generation"}
            {activeTab === "audio" && "Cost per second"}
            {activeTab === "video" && "Cost per second"}
          </span>
        </div>
        <DropdownMenuSeparator />
        {loadingModels ? (
          <div className="p-4 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
            <Sparkles className="w-4 h-4 animate-spin" /> Loading...
          </div>
        ) : filteredModels.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            No models found
          </div>
        ) : (
          filteredModels.map((m) => (
            <DropdownMenuItem
              key={m.id}
              onClick={() => handleModelSelect(m)}
              className={cn(
                "cursor-pointer flex items-center justify-between py-2",
                selectedModel?.id === m.id && "bg-primary/5",
              )}
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                {m.organizationImage && (
                  <img
                    src={m.organizationImage}
                    alt={m.provider}
                    className="w-5 h-5 rounded object-cover flex-shrink-0"
                  />
                )}
                <span className="font-medium text-sm truncate">{m.name}</span>
                <div className="flex items-center gap-1">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span
                        onClick={(e) => e.stopPropagation()}
                        className="shrink-0 flex items-center justify-center w-4 h-4 rounded-full text-muted-foreground/50 hover:text-primary hover:bg-primary/10 transition-colors cursor-help"
                      >
                        <Info className="w-3 h-3" />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent
                      side="right"
                      sideOffset={10}
                      className="max-w-[280px] text-[12px] leading-relaxed whitespace-pre-wrap bg-[#09090b] border-white/10 text-muted-foreground shadow-2xl z-50 flex flex-col gap-3.5 p-4 rounded-xl"
                    >
                      <ModelModalities model={m} />
                      {m.modelInfo && (
                        <>
                          <div className="w-full h-px bg-white/10" />
                          <div className="text-muted-foreground/80">
                            {m.modelInfo}
                          </div>
                        </>
                      )}
                    </TooltipContent>
                  </Tooltip>
                  {m.slug && (
                    <Link
                      href={`/generate/${activeTab}/${m.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="shrink-0 flex items-center justify-center w-4 h-4 rounded-full text-muted-foreground/50 hover:text-primary hover:bg-primary/10 transition-colors"
                      title="View model details"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>
              {m.cost === 0 ? (
                <span className="shrink-0 text-[10px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded-full">
                  Free
                </span>
              ) : (
                <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="J"
                    width={10}
                    height={10}
                    className="object-contain"
                  />
                  <span className="text-[10px] font-medium text-amber-600">
                    {parseFloat(
                      (
                        m.outputTokenRate ||
                        m.inputTokenRate ||
                        m.baseImageRate ||
                        m.costPerSecond ||
                        m.cost ||
                        0
                      ).toFixed(2),
                    )}
                    <span className="text-amber-500/70 ml-0.5">
                      {getPriceUnit(m)}
                    </span>
                  </span>
                </div>
              )}
            </DropdownMenuItem>
          ))
        )}
      </div>
    </DropdownMenuContent>
  );

  // ─── Settings panel content ──────────────────────────────────────────────
  const settingsPanel = (
    <DropdownMenuContent
      className="w-[300px] p-0 overflow-hidden"
      align="end"
      sideOffset={8}
      onCloseAutoFocus={(e) => e.preventDefault()}
    >
      <div className="px-4 py-3 border-b border-border/50 bg-gradient-to-r from-secondary/50 to-transparent">
        <p className="text-sm font-semibold">Model Settings</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          {selectedModel?.name}
        </p>
      </div>
      {!hasSettingsPanel ? (
        <div className="p-4 text-sm text-muted-foreground text-center">
          No settings available for this model
        </div>
      ) : (
        <div
          className="p-3 max-h-[350px] overflow-y-auto overflow-x-hidden no-scrollbar"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          <ModelSettings
            settings={modelSettings}
            model={modelForSettings as any}
            onSettingsChange={handleSettingsChange}
            showAdvancedSettings
            compact
          />
        </div>
      )}
    </DropdownMenuContent>
  );

  return (
    <>
      {/* ── Mobile: Settings bottom sheet ───────────────────────────────── */}
      {showMobileSettings && (
        <div
          className="md:hidden fixed inset-0 z-[100] flex items-end"
          onTouchMove={(e) => e.stopPropagation()}
        >
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowMobileSettings(false)}
          />
          <div className="relative w-full bg-background rounded-t-3xl border-t border-border/50 max-h-[80vh] overflow-hidden animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between p-4 border-b border-border/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-500/10 flex items-center justify-center">
                  <Settings2 className="w-5 h-5 text-slate-500" />
                </div>
                <div>
                  <h3 className="font-semibold">Model Settings</h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedModel?.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowMobileSettings(false)}
                className="p-2 rounded-full hover:bg-secondary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div
              className="p-4 overflow-y-auto overflow-x-hidden max-h-[60vh] no-scrollbar overscroll-contain"
              style={{
                scrollbarWidth: "none",
                msOverflowStyle: "none",
                overscrollBehavior: "contain",
              }}
            >
              {hasSettingsPanel ? (
                <ModelSettings
                  settings={modelSettings}
                  model={modelForSettings as any}
                  onSettingsChange={handleSettingsChange}
                  showAdvancedSettings
                  compact={false}
                />
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  No settings available for this model
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Mobile: Model selector bottom sheet ─────────────────────────── */}
      {showMobileModelSelector && (
        <div className="md:hidden fixed inset-0 z-[100] flex items-end">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowMobileModelSelector(false)}
          />
          <div className="relative w-full bg-background rounded-t-3xl border-t border-border/50 max-h-[80vh] overflow-hidden animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between p-4 border-b border-border/50">
              <div>
                <h3 className="font-semibold text-lg">Select Model</h3>
                <span className="text-[10px] text-muted-foreground/50 bg-secondary/40 px-2 py-0.5 rounded-full mt-1 inline-block">
                  {activeTab === "text" && "Cost per 1k tokens"}
                  {activeTab === "image" && "Cost per generation"}
                  {activeTab === "audio" && "Cost per second"}
                  {activeTab === "video" && "Cost per second"}
                </span>
              </div>
              <button
                onClick={() => setShowMobileModelSelector(false)}
                className="p-2 rounded-full hover:bg-secondary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3 border-b border-border/50">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <input
                  className="w-full bg-secondary/50 rounded-xl py-2.5 pl-10 pr-3 text-sm"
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
              ) : (
                filteredModels.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      handleModelSelect(m);
                      setShowMobileModelSelector(false);
                    }}
                    className={cn(
                      "group w-full flex items-center justify-between p-3 rounded-xl border transition-colors",
                      selectedModel?.id === m.id
                        ? "bg-primary/10 border-primary/30"
                        : "border-transparent hover:bg-primary/10 hover:border-primary/30",
                    )}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {m.organizationImage && (
                        <img
                          src={m.organizationImage}
                          alt={m.provider}
                          className="w-6 h-6 rounded object-cover flex-shrink-0"
                        />
                      )}
                      <div className="flex flex-col items-start gap-1 min-w-0">
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="font-medium truncate">{m.name}</span>
                          {m.slug && (
                            <Link
                              href={`/generate/${activeTab}/${m.slug}`}
                              onClick={(e) => e.stopPropagation()}
                              className="shrink-0 flex items-center justify-center w-5 h-5 rounded-full text-muted-foreground/50 hover:text-primary hover:bg-primary/10 transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          )}
                        </div>
                        <div
                          className={cn(
                            selectedModel?.id === m.id
                              ? "block"
                              : "hidden group-hover:block",
                          )}
                        >
                          <ModelModalities model={m} compact />
                        </div>
                      </div>
                    </div>
                    {m.cost === 0 ? (
                      <span className="text-xs bg-emerald-500/10 text-emerald-600 px-2 py-1 rounded-full">
                        Free
                      </span>
                    ) : (
                      <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-2 py-1 rounded-full">
                        <Image
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                          alt="J"
                          width={12}
                          height={12}
                          className="object-contain"
                        />
                        <span className="text-xs font-medium text-amber-600">
                          {parseFloat(
                            (
                              m.outputTokenRate ||
                              m.inputTokenRate ||
                              m.baseImageRate ||
                              m.costPerSecond ||
                              m.cost ||
                              0
                            ).toFixed(2),
                          )}
                          <span className="text-amber-500/70 ml-0.5">
                            {getPriceUnit(m)}
                          </span>
                        </span>
                      </div>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Mobile: Mode selector bottom sheet ──────────────────────────── */}
      {showMobileModeSelector && (
        <div className="md:hidden fixed inset-0 z-[100] flex items-end">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowMobileModeSelector(false)}
          />
          <div className="relative w-full bg-background rounded-t-3xl border-t border-border/50 animate-in slide-in-from-bottom duration-300">
            <div className="mx-auto w-10 h-1 bg-white/20 rounded-full mt-3" />
            <div className="flex items-center justify-between p-4 border-b border-border/50">
              <h3 className="font-semibold text-lg">Generation Mode</h3>
              <button
                onClick={() => setShowMobileModeSelector(false)}
                className="p-2 rounded-full hover:bg-secondary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3 pb-8 flex flex-col gap-1.5">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id as GenerationType);
                      setShowMobileModeSelector(false);
                    }}
                    className={cn(
                      "flex items-center gap-3 w-full p-3.5 rounded-xl transition-colors text-left",
                      isActive
                        ? "bg-primary/10 border border-primary/30 text-primary"
                        : "hover:bg-secondary/50",
                    )}
                  >
                    <div
                      className={cn(
                        "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
                        isActive ? "bg-primary/20" : "bg-secondary",
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-medium">{tab.label}</span>
                    {isActive && (
                      <span className="ml-auto text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                        Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── Mobile: + Action Sheet ───────────────────────────────────────── */}
      {showMobilePlusMenu && (
        <div className="md:hidden fixed inset-0 z-[100] flex items-end">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowMobilePlusMenu(false)}
          />
          <div className="relative w-full bg-[#111116] rounded-t-3xl border-t border-white/[0.08] animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground/60">
                Add to message
              </p>
              <button
                onClick={() => setShowMobilePlusMenu(false)}
                className="w-8 h-8  hover:opacity-70 transition-opacity active:scale-95 text-white"
              >
                <X size={20} color="#a1a1aa" strokeWidth={2} />
              </button>
            </div>
            {selectedModel && (
              <div className="px-4 pb-3">
                <ModelModalities model={selectedModel} compact />
              </div>
            )}
            {mobileItemInfo && (
              <div className="px-4 pb-3">
                <ModelInfoCard
                  info={mobileItemInfo.text}
                  onClose={() => setMobileItemInfo(null)}
                  title="Input Info"
                />
              </div>
            )}
            <div
              className="px-4 pb-10"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "12px",
              }}
            >
              {selectedModel?.mediaCapabilities?.image?.startFrame && (
                <button
                  disabled={attachedImages.length > 0}
                  onClick={() => {
                    handleStartFrameUpload();
                    setShowMobilePlusMenu(false);
                  }}
                  className={cn(
                    "relative flex flex-col items-center justify-center gap-3 aspect-square rounded-2xl transition-all active:scale-95 border group/mitem",
                    attachedImages.length > 0
                      ? "bg-white/[0.03] opacity-40 border-transparent cursor-not-allowed"
                      : "bg-[#1a1a24] hover:bg-[#22222f] border-white/[0.06]",
                  )}
                >
                  <span
                    className="absolute top-2 right-2 p-1 text-white/30 group-hover/mitem:text-primary transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setMobileItemInfo((cur) =>
                        cur?.key === "startFrame"
                          ? null
                          : {
                              key: "startFrame",
                              text: "Input image for image-to-video generation (first frame). Cannot be combined with reference images.",
                            },
                      );
                    }}
                  >
                    <Info className="w-3.5 h-3.5" />
                  </span>
                  <div className="w-12 h-12 rounded-full bg-emerald-500/15 flex items-center justify-center mt-2">
                    <ImageIcon className="w-5 h-5 text-emerald-400" />
                  </div>
                  <span className="text-[11px] text-center leading-tight font-medium text-foreground/90 px-1">
                    First Frame
                  </span>
                </button>
              )}
              {selectedModel?.mediaCapabilities?.image?.endFrame && (
                <button
                  disabled={attachedImages.length > 0}
                  onClick={() => {
                    handleEndFrameUpload();
                    setShowMobilePlusMenu(false);
                  }}
                  className={cn(
                    "relative flex flex-col items-center justify-center gap-3 aspect-square rounded-2xl transition-all active:scale-95 border group/mitem",
                    attachedImages.length > 0
                      ? "bg-white/[0.03] opacity-40 border-transparent cursor-not-allowed"
                      : "bg-[#1a1a24] hover:bg-[#22222f] border-white/[0.06]",
                  )}
                >
                  <span
                    className="absolute top-2 right-2 p-1 text-white/30 group-hover/mitem:text-primary transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setMobileItemInfo((cur) =>
                        cur?.key === "endFrame"
                          ? null
                          : {
                              key: "endFrame",
                              text: "Input image for last frame generation. Only works if a first frame image is also provided.",
                            },
                      );
                    }}
                  >
                    <Info className="w-3.5 h-3.5" />
                  </span>
                  <div className="w-12 h-12 rounded-full bg-emerald-500/15 flex items-center justify-center mt-2">
                    <ImageIcon className="w-5 h-5 text-emerald-400" />
                  </div>
                  <span className="text-[11px] text-center leading-tight font-medium text-foreground/90 px-1">
                    Last Frame
                  </span>
                </button>
              )}
              {(selectedModel?.mediaCapabilities?.image?.acceptsInput ||
                selectedModel?.mediaCapabilities?.image?.optional ||
                selectedModel?.mediaCapabilities?.image?.multipleImages) && (
                <button
                  disabled={!!startFrame || !!endFrame}
                  onClick={() => {
                    handleDirectUpload();
                    setShowMobilePlusMenu(false);
                  }}
                  className={cn(
                    "relative flex flex-col items-center justify-center gap-3 aspect-square rounded-2xl transition-all active:scale-95 border group/mitem",
                    !!startFrame || !!endFrame
                      ? "bg-white/[0.03] opacity-40 border-transparent cursor-not-allowed"
                      : "bg-[#1a1a24] hover:bg-[#22222f] border-white/[0.06]",
                  )}
                >
                  {(selectedModel?.mediaCapabilities?.image?.startFrame ||
                    selectedModel?.mediaCapabilities?.image?.endFrame) && (
                    <span
                      className="absolute top-2 right-2 p-1 text-white/30 group-hover/mitem:text-primary transition-colors"
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        setMobileItemInfo((cur) =>
                          cur?.key === "refImage"
                            ? null
                            : {
                                key: "refImage",
                                text: "Reference images for character consistency, style guidance, and scene composition. Cannot be used together with first/last frame images. You can reference them in your prompt as [Image1], [Image2], etc.",
                              },
                        );
                      }}
                    >
                      <Info className="w-3.5 h-3.5" />
                    </span>
                  )}
                  <div className="w-12 h-12 rounded-full bg-emerald-500/15 flex items-center justify-center mt-2">
                    <ImageIcon className="w-5 h-5 text-emerald-400" />
                  </div>
                  <span className="text-[11px] text-center leading-tight font-medium text-foreground/90 px-1">
                    {selectedModel?.mediaCapabilities?.image?.startFrame ||
                    selectedModel?.mediaCapabilities?.image?.endFrame
                      ? "Ref Image"
                      : "Image"}
                  </span>
                </button>
              )}
              {(selectedModel?.mediaCapabilities?.video?.acceptsInput ||
                selectedModel?.mediaCapabilities?.video?.optional) && (
                <button
                  onClick={() => {
                    videoFileInputRef.current?.click();
                    setShowMobilePlusMenu(false);
                  }}
                  className="flex flex-col items-center justify-center gap-3 aspect-square rounded-2xl transition-all active:scale-95 border bg-[#1a1a24] hover:bg-[#22222f] border-white/[0.06]"
                >
                  <div className="w-12 h-12 rounded-full bg-violet-500/15 flex items-center justify-center">
                    <Video className="w-5 h-5 text-violet-400" />
                  </div>
                  <span className="text-[11px] text-center leading-tight font-medium text-foreground/90 px-1">
                    Video
                  </span>
                </button>
              )}
              {(selectedModel?.mediaCapabilities?.audio?.acceptsInput ||
                selectedModel?.mediaCapabilities?.audio?.optional) && (
                <button
                  onClick={() => {
                    audioFileInputRef.current?.click();
                    setShowMobilePlusMenu(false);
                  }}
                  className="flex flex-col items-center justify-center gap-3 aspect-square rounded-2xl transition-all active:scale-95 border bg-[#1a1a24] hover:bg-[#22222f] border-white/[0.06]"
                >
                  <div className="w-12 h-12 rounded-full bg-orange-500/15 flex items-center justify-center">
                    <Music className="w-5 h-5 text-orange-400" />
                  </div>
                  <span className="text-[11px] text-center leading-tight font-medium text-foreground/90 px-1">
                    Audio
                  </span>
                </button>
              )}
              {(selectedModel?.mediaCapabilities?.file?.acceptsInput ||
                selectedModel?.mediaCapabilities?.file?.optional) && (
                <button
                  onClick={() => {
                    documentFileInputRef?.current?.click();
                    setShowMobilePlusMenu(false);
                  }}
                  className="flex flex-col items-center justify-center gap-3 aspect-square rounded-2xl transition-all active:scale-95 border bg-[#1a1a24] hover:bg-[#22222f] border-white/[0.06]"
                >
                  <div className="w-12 h-12 rounded-full bg-blue-500/15 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-400" />
                  </div>
                  <span className="text-[11px] text-center leading-tight font-medium text-foreground/90 px-1">
                    Document
                  </span>
                </button>
              )}
              <button
                onClick={() => {
                  setWebSearchEnabled(!webSearchEnabled);
                  setShowMobilePlusMenu(false);
                }}
                className={cn(
                  "flex flex-col items-center justify-center gap-3 aspect-square rounded-2xl transition-all active:scale-95 border",
                  webSearchEnabled
                    ? "bg-cyan-500/10 border-cyan-500/20"
                    : "bg-[#1a1a24] hover:bg-[#22222f] border-white/[0.06]",
                )}
              >
                <div
                  className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center",
                    webSearchEnabled ? "bg-cyan-500/25" : "bg-cyan-500/15",
                  )}
                >
                  <Globe
                    className={cn(
                      "w-5 h-5",
                      webSearchEnabled ? "text-cyan-300" : "text-cyan-400",
                    )}
                  />
                </div>
                <span className="text-xs font-medium text-foreground/90">
                  Web search
                </span>
              </button>
              <button
                onClick={() => {
                  handleSurpriseMe();
                  setShowMobilePlusMenu(false);
                }}
                className="flex flex-col items-center justify-center gap-3 aspect-square rounded-2xl bg-[#1a1a24] hover:bg-[#22222f] border border-white/[0.06] transition-all active:scale-95"
              >
                <div className="w-12 h-12 rounded-full bg-pink-500/15 flex items-center justify-center">
                  <Shuffle className="w-5 h-5 text-pink-400" />
                </div>
                <span className="text-xs font-medium text-foreground/90">
                  Random prompt
                </span>
              </button>
              <button
                onClick={() => {
                  setShowMobileModelSelector(true);
                  setShowMobilePlusMenu(false);
                }}
                className="flex flex-col items-center justify-center gap-2 aspect-square rounded-2xl bg-[#1a1a24] hover:bg-[#22222f] border border-white/[0.06] transition-all active:scale-95"
              >
                <div className="w-12 h-12 rounded-full bg-amber-500/15 flex items-center justify-center overflow-hidden shrink-0">
                  {selectedModel?.organizationImage ? (
                    <img
                      src={selectedModel.organizationImage}
                      alt=""
                      className="w-6 h-6 rounded object-cover"
                    />
                  ) : (
                    <Sparkles className="w-5 h-5 text-amber-400" />
                  )}
                </div>
                <div className="flex flex-col items-center">
                  <span className="text-xs font-medium text-foreground/90">
                    Model
                  </span>
                  {selectedModel && (
                    <span className="text-[9px] text-muted-foreground w-full text-center truncate px-1">
                      {selectedModel.name}
                    </span>
                  )}
                </div>
              </button>
              <button
                onClick={() => {
                  if (!hasSettingsPanel) return;
                  setShowMobileSettings(true);
                  setShowMobilePlusMenu(false);
                }}
                disabled={!hasSettingsPanel}
                className={cn(
                  "flex flex-col items-center justify-center gap-3 aspect-square rounded-2xl transition-all active:scale-95 border",
                  !hasSettingsPanel
                    ? "bg-white/[0.03] opacity-40 border-transparent cursor-not-allowed"
                    : "bg-[#1a1a24] hover:bg-[#22222f] border-white/[0.06]",
                )}
              >
                <div className="w-12 h-12 rounded-full bg-slate-500/15 flex items-center justify-center">
                  <Settings2 className="w-5 h-5 text-slate-400" />
                </div>
                <span className="text-xs font-medium text-foreground/90">
                  Settings
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Hidden file inputs ───────────────────────────────────────────── */}
      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        accept="image/*"
        multiple={selectedModel?.mediaCapabilities?.image?.multipleImages}
        onChange={onFileChange}
        disabled={
          !selectedModel ||
          !(
            selectedModel?.mediaCapabilities?.image?.acceptsInput ||
            selectedModel?.mediaCapabilities?.image?.optional ||
            selectedModel?.mediaCapabilities?.image?.multipleImages
          )
        }
      />
      <input
        type="file"
        ref={videoFileInputRef}
        className="hidden"
        accept="video/mp4,video/quicktime,.mp4,.mov"
        multiple={selectedModel?.mediaCapabilities?.video?.multipleVideos}
        onChange={onVideoFileChange}
      />
      <input
        type="file"
        className="hidden"
        ref={audioFileInputRef}
        onChange={onAudioFileChange}
        accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/x-m4a"
        multiple={selectedModel?.mediaCapabilities?.audio?.multipleAudios}
      />
      <input
        type="file"
        ref={documentFileInputRef}
        className="hidden"
        accept=".pdf,.doc,.docx,.txt,application/pdf,text/plain"
        multiple={Boolean(
          selectedModel?.mediaCapabilities?.file?.multipleFiles,
        )}
        onChange={onDocumentFileChange}
      />
      <input
        type="file"
        ref={startFrameRef}
        className="hidden"
        accept="image/*"
        onChange={_onStartFrameChange}
      />
      <input
        type="file"
        ref={endFrameRef}
        className="hidden"
        accept="image/*"
        onChange={_onEndFrameChange}
      />

      {/* ── WARNING FOR SENSITIVE MODELS (FLOATING ABOVE) ── */}
      {selectedModel &&
        (selectedModel?.mediaCapabilities?.image?.acceptsInput ||
          selectedModel?.mediaCapabilities?.image?.optional) &&
        (selectedModel.slug?.toLowerCase().includes("seedance") ||
          selectedModel.name?.toLowerCase().includes("seedance")) &&
        attachedImages.length === 0 &&
        showWarning && (
          <div className="w-full max-w-3xl mx-auto mb-1 animate-in fade-in slide-in-from-bottom-2">
            <div className="relative overflow-hidden rounded-xl bg-secondary/95 border border-white/10 shadow-lg px-3 py-2">
              <div className="absolute inset-0 pointer-events-none" />
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex flex-col">
                    <p className="text-xs text-white/80 leading-snug mt-0.5">
                      <span className="text-white font-bold">Info: </span>
                      Use{" "}
                      <span className="text-white font-medium">
                        anime, stylized characters, or distorted faces
                      </span>
                      . Real human faces are rejected by the safety filter.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowWarning(false)}
                  className="shrink-0 p-1 rounded-md text-white/50 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

      {/* ── Main card ────────────────────────────────────────────────────── */}
      <div
        className={cn(
          "relative w-full max-w-3xl mx-auto z-20 group",
          className,
        )}
      >
        {/* Animated Shiny Border Layer */}
        {showShinyBorder && (
          <div className="absolute -inset-[1.5px] rounded-[17px] overflow-hidden pointer-events-none opacity-80 group-hover:opacity-100 transition-opacity duration-500 z-0">
            <div className="absolute inset-[-1000%] animate-[spin_3s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,transparent_0%,#a855f7_40%,#e879f9_50%,transparent_60%)]" />
          </div>
        )}

        {/* Content Box */}
        <div className="bg-background/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)] overflow-visible relative transition-all duration-300 z-10">
          {/* ════════════════════════════════════════════════════════════════
              DESKTOP LAYOUT
          ════════════════════════════════════════════════════════════════ */}
          <div className="hidden md:block">
            {/* ── Top tab bar ────────────────────────────────────────────── */}
            <div className="flex items-center justify-between px-3 pt-2 pb-2 border-b border-white/[0.06]">
              {/* Mode tabs */}
              <div className="flex items-center gap-0.5 p-0.5 rounded-full bg-white/[0.03] border border-white/[0.05]">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <Tooltip key={tab.id}>
                      <TooltipTrigger asChild>
                        <button
                          onClick={() => setActiveTab(tab.id as GenerationType)}
                          className={cn(
                            "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 shrink-0",
                            isActive
                              ? "bg-primary text-primary-foreground shadow-sm"
                              : "text-muted-foreground hover:text-foreground",
                          )}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          {tab.label}
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" sideOffset={8}>
                        Switch to {tab.label}
                      </TooltipContent>
                    </Tooltip>
                  );
                })}
              </div>

              {/* Model + Settings */}
              <div className="flex items-center gap-1.5">
                <Tooltip>
                  <DropdownMenu>
                    <TooltipTrigger asChild>
                      <DropdownMenuTrigger asChild>
                        <button className="flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground transition-all max-w-[150px] shrink-0">
                          {selectedModel ? (
                            <div className="flex items-center gap-1.5 min-w-0">
                              {selectedModel.organizationImage && (
                                <img
                                  src={selectedModel.organizationImage}
                                  alt=""
                                  className="w-3.5 h-3.5 rounded object-cover flex-shrink-0"
                                />
                              )}
                              <span className="truncate">
                                {selectedModel.name}
                              </span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">
                              Select Model
                            </span>
                          )}
                          <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />
                        </button>
                      </DropdownMenuTrigger>
                    </TooltipTrigger>
                    {modelList}
                  </DropdownMenu>
                  <TooltipContent side="top" sideOffset={8}>
                    Change AI model
                  </TooltipContent>
                </Tooltip>

                {/* Settings — always visible */}
                <Tooltip>
                  <DropdownMenu>
                    <TooltipTrigger asChild>
                      <DropdownMenuTrigger asChild disabled={!hasSettingsPanel}>
                        <button
                          className={cn(
                            "flex items-center justify-center w-7 h-7 rounded-lg border transition-all shrink-0",
                            hasSettingsPanel
                              ? "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-muted-foreground hover:text-foreground"
                              : "bg-white/[0.02] border-white/[0.06] text-muted-foreground/40 cursor-not-allowed",
                          )}
                        >
                          <Settings2 className="w-3.5 h-3.5" />
                        </button>
                      </DropdownMenuTrigger>
                    </TooltipTrigger>
                    {settingsPanel}
                  </DropdownMenu>
                  <TooltipContent side="top" sideOffset={8}>
                    {hasSettingsPanel
                      ? "Model settings"
                      : "No settings for this model"}
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>

            {/* ── TEXTAREA — rendered directly, never inside a sub-component ─
                 This prevents React from unmounting/remounting the textarea
                 on every keystroke (which would lose focus). ─────────────── */}
            <div className="relative px-4 pt-1.5">
              <div className="relative">
                {/* ── THE TEXTAREA ── */}
                <textarea
                  id="desktop-chat-textarea"
                  ref={chatTextareaRef}
                  rows={1}
                  placeholder="Type to imagine — anything you can describe…"
                  className="w-full min-h-[10px] bg-transparent border-none outline-none focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm resize-none p-0.5 pr-12 placeholder:text-muted-foreground/50 shadow-none overflow-y-auto leading-snug transition-[height] duration-300 max-h-[120px]"
                  style={{
                    boxShadow: "none",
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                    ...(isExpanded
                      ? { height: "420px", maxHeight: "420px" }
                      : {}),
                  }}
                  value={prompt}
                  onInput={(e) => {
                    const el = e.target as HTMLTextAreaElement;
                    if (isExpanded) return;
                    adjustTextareaHeight(el);
                    const overflow = el.scrollHeight > 120;
                    setIsOverflowing(overflow);
                  }}
                  onChange={(e) => setPrompt(e.target.value)}
                  onPaste={handlePaste}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      if (
                        !isGenerating &&
                        !isAnyUploading &&
                        !hasAnyFailed &&
                        prompt.trim()
                      )
                        handleGenerateWrapper();
                    }
                  }}
                />

                {/* Enhance prompt (sparkle) */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={handleMagicPrompt}
                      disabled={isEnhancing || !prompt.trim()}
                      className={cn(
                        "absolute top-0.5 right-0 p-1 rounded-full transition-all duration-200",
                        isEnhancing
                          ? "text-violet-500"
                          : "text-foreground/60 hover:text-violet-500",
                      )}
                    >
                      <Sparkles
                        className={cn("w-3 h-3", isEnhancing && "animate-spin")}
                      />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" sideOffset={8}>
                    {isEnhancing
                      ? "Enhancing…"
                      : !prompt.trim()
                        ? "Type something to enhance"
                        : "AI enhance prompt"}
                  </TooltipContent>
                </Tooltip>

                {/* Expand / Collapse textarea */}
                {(isOverflowing || isExpanded) && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => {
                          const desktopEl = document.getElementById(
                            "desktop-chat-textarea",
                          ) as HTMLTextAreaElement | null;
                          const mobileEl = document.getElementById(
                            "mobile-chat-textarea",
                          ) as HTMLTextAreaElement | null;
                          if (isExpanded) {
                            if (desktopEl) desktopEl.dataset.expanded = "false";
                            if (mobileEl) mobileEl.dataset.expanded = "false";
                            setIsExpanded(false);
                            setTimeout(() => {
                              if (desktopEl) {
                                desktopEl.style.height = "auto";
                                adjustTextareaHeight(desktopEl);
                                setIsOverflowing(desktopEl.scrollHeight > 120);
                              }
                            }, 0);
                          } else {
                            if (desktopEl) {
                              desktopEl.dataset.expanded = "true";
                              desktopEl.style.height = "420px";
                            }
                            if (mobileEl) {
                              mobileEl.dataset.expanded = "true";
                              mobileEl.style.height = "220px";
                            }
                            setIsExpanded(true);
                          }
                        }}
                        className="absolute top-0.5 right-5 p-1 rounded-full text-foreground/60 hover:text-foreground transition-all duration-200"
                      >
                        {isExpanded ? (
                          <Minimize2 className="w-3 h-3" />
                        ) : (
                          <Maximize2 className="w-3 h-3" />
                        )}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" sideOffset={8}>
                      {isExpanded ? "Collapse input" : "Expand input"}
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
            </div>

            {/* Pinned contexts */}
            {pinnedContexts.length > 0 && (
              <div className="flex flex-wrap gap-2 px-4 mt-1.5">
                {pinnedContexts.map((ctx, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 bg-secondary/50 rounded-lg p-1.5 pr-1 border border-border/50 text-xs"
                  >
                    {ctx.type === "image" ? (
                      <ImageIcon className="w-3 h-3 text-purple-500" />
                    ) : (
                      <Type className="w-3 h-3 text-blue-500" />
                    )}
                    <span className="max-w-[150px] truncate">
                      {ctx.content.substring(0, 20)}…
                    </span>
                    <button
                      onClick={() =>
                        setPinnedContexts((p) => p.filter((_, i) => i !== idx))
                      }
                      className="p-0.5 hover:text-destructive opacity-60 hover:opacity-100"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Attached images + video + audio + frames */}
            {(attachedImages.length > 0 ||
              attachedVideos.length > 0 ||
              attachedAudios.length > 0 ||
              isUploadingVideo ||
              isUploadingAudio ||
              attachedFiles.length > 0 ||
              isUploadingFile ||
              startFrame ||
              endFrame) && (
              <div className="flex gap-2 overflow-x-auto px-4 pt-2 pb-1 mt-1">
                {startFrame && (
                  <div className="relative flex-shrink-0 group/img">
                    <img
                      src={startFrame}
                      className={cn(
                        "h-14 w-14 object-cover rounded-2xl border shadow-sm shadow-black/30",
                        startFrameEntry?.status === "failed"
                          ? "border-red-500/60"
                          : "border-emerald-500/40",
                      )}
                      alt="Start Frame"
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="bg-black/50 px-1 rounded text-[8px] text-white">
                        First
                      </div>
                    </div>
                    {startFrameEntry?.status === "uploading" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-2xl pointer-events-none">
                        <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                      </div>
                    )}
                    {startFrameEntry?.status === "failed" && (
                      <button
                        onClick={() => onRetryStartFrame?.()}
                        className="absolute bottom-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 transition-colors"
                        title="Retry upload"
                      >
                        <RefreshCw className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      onClick={() =>
                        onRemoveStartFrame ? onRemoveStartFrame() : undefined
                      }
                      className="absolute -top-1 -right-1 bg-destructive text-white rounded-full p-0.5 opacity-0 group-hover/img:opacity-100 transition-opacity"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                )}
                {endFrame && (
                  <div className="relative flex-shrink-0 group/img">
                    <img
                      src={endFrame}
                      className={cn(
                        "h-14 w-14 object-cover rounded-2xl border shadow-sm shadow-black/30",
                        endFrameEntry?.status === "failed"
                          ? "border-red-500/60"
                          : "border-emerald-500/40",
                      )}
                      alt="End Frame"
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="bg-black/50 px-1 rounded text-[8px] text-white">
                        Last
                      </div>
                    </div>
                    {endFrameEntry?.status === "uploading" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-2xl pointer-events-none">
                        <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                      </div>
                    )}
                    {endFrameEntry?.status === "failed" && (
                      <button
                        onClick={() => onRetryEndFrame?.()}
                        className="absolute bottom-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 transition-colors"
                        title="Retry upload"
                      >
                        <RefreshCw className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      onClick={() =>
                        onRemoveEndFrame ? onRemoveEndFrame() : undefined
                      }
                      className="absolute -top-1 -right-1 bg-destructive text-white rounded-full p-0.5 opacity-0 group-hover/img:opacity-100 transition-opacity"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                )}
                {attachedImages.map((img, idx) => {
                  const entry = imageUploadEntries[idx];
                  const status = entry?.status ?? "uploaded";
                  const isDisabled = entry?.disabled === true;
                  return (
                    <div key={idx} className="relative flex-shrink-0 group/img">
                      <img
                        src={img}
                        className={cn(
                          "h-14 w-14 object-cover rounded-2xl border shadow-sm shadow-black/30",
                          isDisabled
                            ? "border-white/10 opacity-40"
                            : status === "failed"
                              ? "border-red-500/60"
                              : status === "uploading"
                                ? "border-primary/40 opacity-70"
                                : "border-border",
                        )}
                        alt=""
                      />
                      {/* Disabled overlay — pointer-events-none so remove button works */}
                      {isDisabled && (
                        <Tooltip>
                          <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-2xl pointer-events-none">
                            <TooltipTrigger asChild>
                              <span className="cursor-help pointer-events-auto">
                                <X className="w-4 h-4 text-white/60" />
                              </span>
                            </TooltipTrigger>
                          </div>
                          <TooltipContent
                            side="top"
                            sideOffset={6}
                            className="text-xs max-w-[180px] text-center"
                          >
                            Not supported by this model. Switch to a model that
                            accepts more images to use it.
                          </TooltipContent>
                        </Tooltip>
                      )}
                      {/* Uploading overlay */}
                      {!isDisabled && status === "uploading" && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-2xl pointer-events-none">
                          <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                        </div>
                      )}
                      {/* Uploaded checkmark (brief) */}
                      {!isDisabled &&
                        status === "uploaded" &&
                        entry?.uploadedUrl && (
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full flex items-center justify-center pointer-events-none">
                            <CheckCircle2 className="w-2.5 h-2.5 text-white" />
                          </div>
                        )}
                      {/* Failed: retry button */}
                      {!isDisabled && status === "failed" && (
                        <button
                          onClick={() => onRetryImage?.(idx)}
                          className="absolute bottom-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 transition-colors"
                          title="Retry upload"
                        >
                          <RefreshCw className="w-3 h-3" />
                        </button>
                      )}
                      {/* Remove button — always visible on hover, z-10 to stay above overlay */}
                      <button
                        onClick={() =>
                          onRemoveImage && entry
                            ? onRemoveImage(entry._abortKey)
                            : undefined
                        }
                        className="absolute -top-1 -right-1 z-10 bg-destructive text-white rounded-full p-0.5 opacity-0 group-hover/img:opacity-100 transition-opacity"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  );
                })}
                {attachedVideos.map((vid, idx) => {
                  const entry = videoUploadEntries[idx];
                  const isVideoDisabled = entry?.disabled === true;
                  return (
                    <div key={entry?._abortKey ?? idx} className="relative flex-shrink-0 group/vid">
                      <video
                        src={vid}
                        className={cn(
                          "h-14 w-20 object-cover rounded-2xl border shadow-sm shadow-black/30 bg-black",
                          isVideoDisabled
                            ? "border-white/10 opacity-40"
                            : entry?.status === "failed"
                              ? "border-red-500/60"
                              : entry?.status === "uploading"
                                ? "border-violet-500/40 opacity-70"
                                : "border-violet-500/40",
                        )}
                        muted
                      />
                      {/* Disabled overlay — pointer-events-none so remove button works */}
                      {isVideoDisabled && (
                        <Tooltip>
                          <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-2xl pointer-events-none">
                            <TooltipTrigger asChild>
                              <span className="cursor-help pointer-events-auto">
                                <X className="w-4 h-4 text-white/60" />
                              </span>
                            </TooltipTrigger>
                          </div>
                          <TooltipContent
                            side="top"
                            sideOffset={6}
                            className="text-xs max-w-[180px] text-center"
                          >
                            Not supported by this model.
                          </TooltipContent>
                        </Tooltip>
                      )}
                      {/* Failed: retry button */}
                      {!isVideoDisabled && entry?.status === "failed" && (
                        <button
                          onClick={() => onRetryVideo?.(idx)}
                          className="absolute bottom-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 transition-colors"
                          title="Retry upload"
                        >
                          <RefreshCw className="w-3 h-3" />
                        </button>
                      )}
                      {/* Remove button — always visible on hover, z-10 to stay above overlay */}
                      <button
                        onClick={() =>
                          onRemoveVideo && entry
                            ? onRemoveVideo(entry._abortKey)
                            : undefined
                        }
                        className="absolute -top-1 -right-1 z-10 bg-destructive text-white rounded-full p-0.5 opacity-0 group-hover/vid:opacity-100 transition-opacity"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                      {!isVideoDisabled && (
                        <>
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-5 h-5 rounded-full bg-black/50 flex items-center justify-center">
                              <Video className="w-2.5 h-2.5 text-white" />
                            </div>
                          </div>
                          {entry?.status === "uploading" && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-2xl pointer-events-none">
                              <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                            </div>
                          )}
                          {entry?.status === "uploaded" && entry?.uploadedUrl && (
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full flex items-center justify-center pointer-events-none">
                              <CheckCircle2 className="w-2.5 h-2.5 text-white" />
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
                {attachedAudios.map((aud, idx) => {
                  const entry = audioUploadEntries[idx];
                  const isAudioDisabled = entry?.disabled === true;
                  return (
                    <div key={entry?._abortKey ?? idx} className="relative flex-shrink-0 group/aud">
                      <div
                        className={cn(
                          "h-14 w-20 rounded-2xl border flex items-center justify-center shadow-sm shadow-black/30",
                          isAudioDisabled
                            ? "border-white/10 bg-black opacity-40"
                            : entry?.status === "failed"
                              ? "border-red-500/60 bg-black"
                              : "border-orange-500/40 bg-black",
                        )}
                      >
                        <Music className="w-5 h-5 text-orange-400" />
                      </div>
                      {/* Disabled overlay — pointer-events-none so remove button works */}
                      {isAudioDisabled && (
                        <Tooltip>
                          <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-2xl pointer-events-none">
                            <TooltipTrigger asChild>
                              <span className="cursor-help pointer-events-auto">
                                <X className="w-4 h-4 text-white/60" />
                              </span>
                            </TooltipTrigger>
                          </div>
                          <TooltipContent
                            side="top"
                            sideOffset={6}
                            className="text-xs max-w-[180px] text-center"
                          >
                            Not supported by this model.
                          </TooltipContent>
                        </Tooltip>
                      )}
                      {/* Failed: retry button */}
                      {!isAudioDisabled && entry?.status === "failed" && (
                        <button
                          onClick={() => onRetryAudio?.(idx)}
                          className="absolute bottom-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md hover:bg-red-600 transition-colors"
                          title="Retry upload"
                        >
                          <RefreshCw className="w-3 h-3" />
                        </button>
                      )}
                      {/* Remove button — always visible on hover, z-10 to stay above overlay */}
                      <button
                        onClick={() =>
                          onRemoveAudio && entry
                            ? onRemoveAudio(entry._abortKey)
                            : undefined
                        }
                        className="absolute -top-1 -right-1 z-10 bg-destructive text-white rounded-full p-0.5 opacity-0 group-hover/aud:opacity-100 transition-opacity"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                      {!isAudioDisabled && (
                        <>
                          {entry?.status === "uploading" && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-2xl pointer-events-none">
                              <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                            </div>
                          )}
                          {entry?.status === "uploaded" && entry?.uploadedUrl && (
                            <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full flex items-center justify-center pointer-events-none">
                              <CheckCircle2 className="w-2.5 h-2.5 text-white" />
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
                {attachedFiles.map((file, idx) => {
                  const fEntry = fileUploadEntries[idx];
                  const fStatus = fEntry?.status ?? "uploaded";
                  const fDisabled = fEntry?.disabled === true;
                  return (
                    <div key={idx} className="relative flex-shrink-0 group/doc">
                      <div
                        className={cn(
                          "h-14 w-20 rounded-2xl border flex items-center justify-center shadow-sm shadow-black/30",
                          fDisabled
                            ? "border-white/10 bg-black opacity-40"
                            : fStatus === "failed"
                              ? "border-red-500/60 bg-red-900/20"
                              : "border-blue-500/40 bg-black",
                        )}
                      >
                        <FileText className="w-5 h-5 text-blue-400" />
                      </div>
                      {/* Disabled overlay — pointer-events-none so remove button works */}
                      {fDisabled ? (
                        <Tooltip>
                          <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-2xl pointer-events-none">
                            <TooltipTrigger asChild>
                              <span className="cursor-help pointer-events-auto">
                                <X className="w-4 h-4 text-white/60" />
                              </span>
                            </TooltipTrigger>
                          </div>
                          <TooltipContent
                            side="top"
                            sideOffset={6}
                            className="text-xs max-w-[180px] text-center"
                          >
                            Not supported by this model.
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <>
                          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-1">
                            <span className="text-[8px] text-white/80 truncate w-full text-center mt-4">
                              {file.name}
                            </span>
                          </div>
                          {/* Uploading overlay */}
                          {fStatus === "uploading" && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-2xl pointer-events-none">
                              <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                            </div>
                          )}
                          {/* Uploaded checkmark */}
                          {fStatus === "uploaded" &&
                            (file as any).uploadedUrl && (
                              <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full flex items-center justify-center pointer-events-none">
                                <CheckCircle2 className="w-2.5 h-2.5 text-white" />
                              </div>
                            )}
                        </>
                      )}
                      {/* Remove button — always visible on hover, z-10 to stay above overlay */}
                      <button
                        onClick={() =>
                          onRemoveFile && fEntry
                            ? onRemoveFile(fEntry._abortKey)
                            : undefined
                        }
                        className="absolute -top-1 -right-1 z-10 bg-destructive text-white rounded-full p-0.5 opacity-0 group-hover/doc:opacity-100 transition-opacity"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ── BOTTOM ACTION BAR ─────────────────────────────────────── */}
            <div className="flex items-center justify-between px-3 pt-1 pb-2 border-t border-white/[0.04]">
              {/* Left zone */}
              <div className="flex items-center gap-1.5">
                {/* + icon (Upload Image directly) */}
                <div className="flex items-center gap-1">
                  <DropdownMenu>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                          <button
                            disabled={!selectedModel || !hasAnyMediaCapability}
                            onPointerDown={(e) => {
                              if (!selectedModel || !hasAnyMediaCapability) {
                                e.preventDefault();
                              }
                            }}
                            onClick={(e) => {
                              if (!selectedModel || !hasAnyMediaCapability) {
                                e.preventDefault();
                              }
                            }}
                            className={cn(
                              "flex items-center justify-center w-7 h-7 rounded-lg border transition-all shrink-0",
                              !selectedModel || !hasAnyMediaCapability
                                ? "bg-white/[0.02] border-white/[0.06] text-muted-foreground/40 cursor-not-allowed"
                                : "bg-white/[0.04] hover:bg-white/[0.09] border-white/10 text-muted-foreground hover:text-foreground",
                            )}
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </DropdownMenuTrigger>
                      </TooltipTrigger>
                      <TooltipContent
                        side="top"
                        sideOffset={8}
                        className="max-w-[280px] p-4 text-left bg-[#09090b] shadow-2xl border-white/10 z-50 flex flex-col gap-3.5 rounded-xl"
                      >
                        <ModelModalities model={selectedModel} />
                        {selectedModel?.modelInfo && (
                          <>
                            <div className="w-full h-px bg-white/10" />
                            <div className="text-[12px] text-muted-foreground/80 leading-relaxed whitespace-pre-wrap max-h-40 overflow-y-auto no-scrollbar">
                              {selectedModel.modelInfo}
                            </div>
                          </>
                        )}
                      </TooltipContent>
                    </Tooltip>

                    {selectedModel && hasAnyMediaCapability && (
                      <DropdownMenuContent
                        align="start"
                        className="w-48 bg-[#1a1a24] border-white/[0.08] text-foreground"
                      >
                        {selectedModel?.mediaCapabilities?.image
                          ?.startFrame && (
                          <DropdownMenuItem
                            onClick={handleStartFrameUpload}
                            disabled={attachedImages.length > 0}
                            className={cn(
                              "cursor-pointer hover:bg-white/[0.05] flex justify-between items-center group/item",
                              attachedImages.length > 0 &&
                                "opacity-50 pointer-events-none",
                            )}
                          >
                            <span className="flex items-center">
                              <ImageIcon className="w-4 h-4 mr-2 opacity-70" />
                              Add First Frame
                            </span>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span
                                  onClick={(e) => e.stopPropagation()}
                                  className="ml-4 cursor-help text-muted-foreground/40 group-hover/item:text-primary transition-colors"
                                >
                                  <Info className="w-3.5 h-3.5" />
                                </span>
                              </TooltipTrigger>
                              <TooltipContent
                                side="right"
                                sideOffset={10}
                                className="max-w-[200px] text-xs leading-tight bg-popover/95 backdrop-blur-md border-border/50 text-muted-foreground shadow-xl z-50"
                              >
                                Input image for image-to-video generation (first
                                frame). Cannot be combined with reference
                                images.
                              </TooltipContent>
                            </Tooltip>
                          </DropdownMenuItem>
                        )}
                        {selectedModel?.mediaCapabilities?.image?.endFrame && (
                          <DropdownMenuItem
                            onClick={handleEndFrameUpload}
                            disabled={attachedImages.length > 0}
                            className={cn(
                              "cursor-pointer hover:bg-white/[0.05] flex justify-between items-center group/item",
                              attachedImages.length > 0 &&
                                "opacity-50 pointer-events-none",
                            )}
                          >
                            <span className="flex items-center">
                              <ImageIcon className="w-4 h-4 mr-2 opacity-70" />
                              Add Last Frame
                            </span>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span
                                  onClick={(e) => e.stopPropagation()}
                                  className="ml-4 cursor-help text-muted-foreground/40 group-hover/item:text-primary transition-colors"
                                >
                                  <Info className="w-3.5 h-3.5" />
                                </span>
                              </TooltipTrigger>
                              <TooltipContent
                                side="right"
                                sideOffset={10}
                                className="max-w-[200px] text-xs leading-tight bg-popover/95 backdrop-blur-md border-border/50 text-muted-foreground shadow-xl z-50"
                              >
                                Input image for last frame generation. Only
                                works if a first frame image is also provided.
                              </TooltipContent>
                            </Tooltip>
                          </DropdownMenuItem>
                        )}
                        {(selectedModel?.mediaCapabilities?.image
                          ?.acceptsInput ||
                          selectedModel?.mediaCapabilities?.image?.optional ||
                          selectedModel?.mediaCapabilities?.image
                            ?.multipleImages) && (
                          <DropdownMenuItem
                            onClick={handleDirectUpload}
                            disabled={!!startFrame || !!endFrame}
                            className={cn(
                              "cursor-pointer hover:bg-white/[0.05] flex justify-between items-center group/item",
                              (!!startFrame || !!endFrame) &&
                                "opacity-50 pointer-events-none",
                            )}
                          >
                            <span className="flex items-center">
                              <ImageIcon className="w-4 h-4 mr-2 opacity-70" />
                              {selectedModel?.mediaCapabilities?.image
                                ?.startFrame ||
                              selectedModel?.mediaCapabilities?.image?.endFrame
                                ? "Add Reference Image"
                                : "Add Image"}
                            </span>
                            {(selectedModel?.mediaCapabilities?.image
                              ?.startFrame ||
                              selectedModel?.mediaCapabilities?.image
                                ?.endFrame) && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span
                                    onClick={(e) => e.stopPropagation()}
                                    className="ml-4 cursor-help text-muted-foreground/40 group-hover/item:text-primary transition-colors"
                                  >
                                    <Info className="w-3.5 h-3.5" />
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent
                                  side="right"
                                  sideOffset={10}
                                  className="max-w-[200px] text-xs leading-tight bg-popover/95 backdrop-blur-md border-border/50 text-muted-foreground shadow-xl z-50"
                                >
                                  Reference images for character consistency,
                                  style guidance, and scene composition. Cannot
                                  be used together with first/last frame images.
                                  You can reference them in your prompt as
                                  [Image1], [Image2], etc.
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </DropdownMenuItem>
                        )}
                        {(selectedModel?.mediaCapabilities?.video
                          ?.acceptsInput ||
                          selectedModel?.mediaCapabilities?.video
                            ?.optional) && (
                          <DropdownMenuItem
                            onClick={() => videoFileInputRef.current?.click()}
                            className="cursor-pointer hover:bg-white/[0.05]"
                          >
                            <Video className="w-4 h-4 mr-2 opacity-70" /> Add
                            Video
                          </DropdownMenuItem>
                        )}
                        {(selectedModel?.mediaCapabilities?.audio
                          ?.acceptsInput ||
                          selectedModel?.mediaCapabilities?.audio
                            ?.optional) && (
                          <DropdownMenuItem
                            onClick={() => audioFileInputRef?.current?.click()}
                            className="cursor-pointer hover:bg-white/[0.05]"
                          >
                            <Music className="w-4 h-4 mr-2 opacity-70" /> Add
                            Audio
                          </DropdownMenuItem>
                        )}
                        {(selectedModel?.mediaCapabilities?.file
                          ?.acceptsInput ||
                          selectedModel?.mediaCapabilities?.file?.optional) && (
                          <DropdownMenuItem
                            onClick={() =>
                              documentFileInputRef?.current?.click()
                            }
                            className="cursor-pointer hover:bg-white/[0.05]"
                          >
                            <FileText className="w-4 h-4 mr-2 opacity-70" /> Add
                            Document
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    )}
                  </DropdownMenu>
                  {(attachedImages.length > 0 || attachedFiles.length > 0) && (
                    <div className="text-[10px] text-muted-foreground px-1 flex gap-1">
                      {selectedModel?.mediaCapabilities?.image
                        ?.multipleImages &&
                        attachedImages.length > 0 && (
                          <span>
                            {activeImageCount}/
                            {selectedModel?.mediaCapabilities?.image
                              ?.maxInputImages || 9}
                          </span>
                        )}
                      {selectedModel?.mediaCapabilities?.file?.multipleFiles &&
                        attachedFiles.length > 0 && (
                          <span>
                            {attachedFiles.length}/
                            {selectedModel?.mediaCapabilities?.file
                              ?.maxInputFiles || 5}
                          </span>
                        )}
                    </div>
                  )}
                </div>

                {/* Random Prompt — direct one-click button (replaces Tools dropdown) */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={handleSurpriseMe}
                      className="flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground transition-all shrink-0"
                    >
                      <Shuffle className="w-3 h-3" />
                      <span>Random</span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" sideOffset={8}>
                    Fill a random prompt
                  </TooltipContent>
                </Tooltip>

                {/* Web Search - only if activeTab === "text" */}
                {activeTab === "text" && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => setWebSearchEnabled(!webSearchEnabled)}
                        className={cn(
                          "flex items-center justify-center w-7 h-7 rounded-lg border transition-all shrink-0",
                          webSearchEnabled
                            ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400"
                            : "bg-white/[0.03] hover:bg-white/[0.08] border-white/10 text-muted-foreground hover:text-foreground",
                        )}
                      >
                        <Globe className="w-3.5 h-3.5" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" sideOffset={8}>
                      Toggle Web Search
                    </TooltipContent>
                  </Tooltip>
                )}

                {/* Aspect Ratio Selector (Extracted from settings) */}
                {aspectRatioSetting && (
                  <Tooltip>
                    <DropdownMenu>
                      <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                          <button className="flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground hover:text-foreground transition-all shrink-0">
                            <span>
                              {modelSettings?.[aspectRatioSetting.name] ||
                                aspectRatioSetting.default ||
                                aspectRatioSetting.options?.[0] ||
                                "1:1"}
                            </span>
                            <ChevronDown className="w-3 h-3 opacity-60" />
                          </button>
                        </DropdownMenuTrigger>
                      </TooltipTrigger>
                      <DropdownMenuContent
                        className="w-24 min-w-0"
                        align="start"
                        sideOffset={8}
                        onCloseAutoFocus={(e) => e.preventDefault()}
                      >
                        <DropdownMenuLabel className="text-[10px] text-muted-foreground uppercase px-2 py-1">
                          Aspect Ratio
                        </DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <div className="max-h-[250px] overflow-y-auto p-1">
                          {aspectRatioSetting.options?.map((opt: string) => (
                            <DropdownMenuItem
                              key={opt}
                              onClick={() =>
                                handleSettingsChange({
                                  ...modelSettings,
                                  [aspectRatioSetting.name]: opt,
                                })
                              }
                              className={cn(
                                "cursor-pointer text-xs",
                                modelSettings?.[aspectRatioSetting.name] ===
                                  opt &&
                                  "bg-primary/10 text-primary font-medium",
                              )}
                            >
                              {opt}
                            </DropdownMenuItem>
                          ))}
                        </div>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <TooltipContent side="top" sideOffset={8}>
                      Aspect Ratio
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>

              {/* Right zone */}
              <div className="flex items-center gap-1.5 shrink-0">
                {/* Mic */}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={handleVoiceInput}
                      className={cn(
                        "flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-200",
                        isListening
                          ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/20"
                          : "bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {isListening ? (
                        <Volume2 className="w-3.5 h-3.5" />
                      ) : (
                        <Mic className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="top" sideOffset={8}>
                    {isListening ? "Stop listening" : "Voice input"}
                  </TooltipContent>
                </Tooltip>

                {/* Generate — up arrow */}
                {isGenerating ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={handleStopGeneration}
                        className="flex items-center justify-center w-8 h-8 rounded-full bg-red-500 text-white shadow-md shadow-red-500/25 hover:bg-red-600 active:scale-95 transition-all shrink-0"
                      >
                        <Square className="w-3.5 h-3.5 fill-current" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" sideOffset={8}>
                      Stop generation
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={handleGenerateWrapper}
                        disabled={
                          !prompt.trim() ||
                          !selectedModel ||
                          isAnyUploading ||
                          hasAnyFailed ||
                          isSubmitting
                        }
                        className={cn(
                          "flex items-center justify-center w-8 h-8 rounded-full transition-[transform,box-shadow,filter] duration-75 active:duration-75 shrink-0",
                          !prompt.trim() ||
                            !selectedModel ||
                            isAnyUploading ||
                            hasAnyFailed
                            ? "bg-white/[0.04] text-white/20 border border-white/5 cursor-not-allowed"
                            : "bg-primary text-primary-foreground shadow-md shadow-primary/30 hover:shadow-primary/50 hover:brightness-110 active:scale-90 active:brightness-[0.82] active:shadow-none",
                          isSubmitting && "cursor-wait",
                        )}
                      >
                        {isSubmitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <ArrowUp className="w-4 h-4" />
                        )}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" sideOffset={8}>
                      {!selectedModel
                        ? "Select a model first"
                        : isAnyUploading
                          ? "Waiting for uploads to complete…"
                          : hasAnyFailed
                            ? "Some uploads failed — retry or remove them to continue"
                            : !prompt.trim()
                              ? "Type a prompt first"
                              : "Generate"}
                    </TooltipContent>
                  </Tooltip>
                )}
              </div>
            </div>
          </div>

          {/* ════════════════════════════════════════════════════════════════
              MOBILE LAYOUT  (V3 Smart Chips + V4 Action Sheet)
          ════════════════════════════════════════════════════════════════ */}
          <div className="md:hidden">
            {/* ── V3: Active context chips row ────────────────────────────── */}
            <div className="flex items-center gap-1.5 px-3 pt-2.5 pb-1.5 flex-wrap">
              {/* Model chip (Left) */}
              <button
                onClick={() => setShowMobileModelSelector(true)}
                className="flex items-center gap-1.5 h-8 pl-2.5 pr-3 rounded-full bg-white/[0.06] border border-white/[0.1] text-foreground text-xs font-medium shrink-0 active:scale-95 transition-all shadow-sm hover:bg-white/[0.09]"
              >
                {loadingModels ? (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-muted-foreground animate-spin" />
                    <span className="truncate max-w-[100px] text-muted-foreground">
                      Loading...
                    </span>
                  </>
                ) : selectedModel ? (
                  <>
                    {selectedModel.organizationImage && (
                      <img
                        src={selectedModel.organizationImage}
                        alt=""
                        className="w-4 h-4 rounded object-cover flex-shrink-0"
                      />
                    )}
                    <span className="truncate max-w-[100px]">
                      {selectedModel.name}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-50 ml-0.5" />
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="truncate max-w-[100px] text-muted-foreground">
                      Select Model
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-50 ml-0.5" />
                  </>
                )}
              </button>

              {/* Web search chip — only when enabled */}
              {webSearchEnabled && (
                <button
                  onClick={() => setWebSearchEnabled(false)}
                  className="flex items-center gap-1.5 h-8 pl-3 pr-2.5 rounded-full bg-cyan-500/10 border border-cyan-400/20 text-cyan-400 text-xs font-medium shrink-0 active:scale-95 transition-all shadow-sm"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {/* <span>Web search</span> */}
                  <X className="w-3.5 h-3.5 opacity-50" />
                </button>
              )}

              {/* Mode chip (Right) */}
              <button
                onClick={() => setShowMobileModeSelector(true)}
                className="flex items-center gap-1.5 h-8 px-3 rounded-full bg-white/[0.06] border border-white/[0.1] text-foreground text-xs font-medium shrink-0 active:scale-95 transition-all hover:bg-white/[0.09] ml-auto shadow-sm"
              >
                {React.createElement(
                  tabs.find((t) => t.id === activeTab)?.icon || Type,
                  { className: "w-3.5 h-3.5" },
                )}
                <span>{tabs.find((t) => t.id === activeTab)?.label}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-50 ml-0.5" />
              </button>
            </div>

            {/* Attached media previews */}
            {(attachedImages.length > 0 ||
              attachedVideos.length > 0 ||
              attachedAudios.length > 0 ||
              isUploadingVideo ||
              isUploadingAudio ||
              attachedFiles.length > 0 ||
              isUploadingFile ||
              startFrame ||
              endFrame) && (
              <div
                className="flex gap-2.5 overflow-x-auto px-3 pb-2.5 pt-0.5"
                style={{ scrollbarWidth: "none" }}
              >
                {startFrame && (
                  <div className="relative flex-shrink-0">
                    <img
                      src={startFrame}
                      className={cn(
                        "h-14 w-14 object-cover rounded-2xl border shadow-sm shadow-black/30",
                        startFrameEntry?.status === "failed"
                          ? "border-red-500/60"
                          : "border-emerald-500/40",
                      )}
                      alt="Start Frame"
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="bg-black/50 px-1.5 py-0.5 rounded-full text-[9px] text-white font-medium">
                        First
                      </div>
                    </div>
                    {startFrameEntry?.status === "uploading" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-2xl pointer-events-none">
                        <Loader2 className="w-4 h-4 text-white animate-spin" />
                      </div>
                    )}
                    {startFrameEntry?.status === "failed" && (
                      <button
                        onClick={() => onRetryStartFrame?.()}
                        className="absolute bottom-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md"
                      >
                        <RefreshCw className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      onClick={() =>
                        onRemoveStartFrame ? onRemoveStartFrame() : undefined
                      }
                      className="absolute -top-1.5 -right-1.5 bg-destructive text-white rounded-full p-1 shadow-lg ring-2 ring-background active:scale-90 transition-transform"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                {endFrame && (
                  <div className="relative flex-shrink-0">
                    <img
                      src={endFrame}
                      className={cn(
                        "h-14 w-14 object-cover rounded-2xl border shadow-sm shadow-black/30",
                        endFrameEntry?.status === "failed"
                          ? "border-red-500/60"
                          : "border-emerald-500/40",
                      )}
                      alt="End Frame"
                    />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="bg-black/50 px-1.5 py-0.5 rounded-full text-[9px] text-white font-medium">
                        Last
                      </div>
                    </div>
                    {endFrameEntry?.status === "uploading" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-2xl pointer-events-none">
                        <Loader2 className="w-4 h-4 text-white animate-spin" />
                      </div>
                    )}
                    {endFrameEntry?.status === "failed" && (
                      <button
                        onClick={() => onRetryEndFrame?.()}
                        className="absolute bottom-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md"
                      >
                        <RefreshCw className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      onClick={() =>
                        onRemoveEndFrame ? onRemoveEndFrame() : undefined
                      }
                      className="absolute -top-1.5 -right-1.5 bg-destructive text-white rounded-full p-1 shadow-lg ring-2 ring-background active:scale-90 transition-transform"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
                {attachedImages.map((img, idx) => {
                  const mEntry = imageUploadEntries[idx];
                  const mStatus = mEntry?.status ?? "uploaded";
                  const mDisabled = mEntry?.disabled === true;
                  return (
                    <div key={idx} className="relative flex-shrink-0">
                      <img
                        src={img}
                        className={cn(
                          "h-14 w-14 object-cover rounded-2xl border shadow-sm shadow-black/30",
                          mDisabled
                            ? "border-white/10 opacity-40"
                            : mStatus === "failed"
                              ? "border-red-500/60"
                              : "border-white/10",
                          !mDisabled && mStatus === "uploading" && "opacity-70",
                        )}
                        alt=""
                      />
                      {/* Disabled overlay */}
                      {mDisabled && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-2xl cursor-help">
                              <X className="w-4 h-4 text-white/60" />
                            </div>
                          </TooltipTrigger>
                          <TooltipContent
                            side="top"
                            sideOffset={6}
                            className="text-xs max-w-[180px] text-center"
                          >
                            Not supported by this model. Switch to a model that
                            accepts more images to use it.
                          </TooltipContent>
                        </Tooltip>
                      )}
                      {!mDisabled && mStatus === "uploading" && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-2xl pointer-events-none">
                          <Loader2 className="w-4 h-4 text-white animate-spin" />
                        </div>
                      )}
                      {!mDisabled &&
                        mStatus === "uploaded" &&
                        mEntry?.uploadedUrl && (
                          <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full flex items-center justify-center pointer-events-none shadow-sm shadow-black/40 border-[0.5px] border-white/20">
                            <CheckCircle2 className="w-3 h-3 text-white" />
                          </div>
                        )}
                      {!mDisabled && mStatus === "failed" && (
                        <button
                          onClick={() => onRetryImage?.(idx)}
                          className="absolute bottom-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow-md"
                          title="Retry"
                        >
                          <RefreshCw className="w-3 h-3" />
                        </button>
                      )}
                      {/* Remove button — always rendered, z-10 to stay above overlay */}
                      <button
                        onClick={() =>
                          onRemoveImage && mEntry
                            ? onRemoveImage(mEntry._abortKey)
                            : undefined
                        }
                        className="absolute -top-1.5 -right-1.5 z-10 bg-destructive text-white rounded-full p-1 shadow-lg ring-2 ring-background active:scale-90 transition-transform"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
                {attachedVideos.map((vid, idx) => {
                  const entry = videoUploadEntries[idx];
                  const isMVideoDisabled = entry?.disabled === true;
                  return (
                    <div key={entry?._abortKey ?? idx} className="relative flex-shrink-0">
                      <video
                        src={vid}
                        className={cn(
                          "h-14 w-20 object-cover rounded-2xl border bg-black shadow-sm shadow-black/30",
                          isMVideoDisabled
                            ? "border-white/10 opacity-40"
                            : "border-violet-500/40",
                        )}
                        muted
                      />
                      {isMVideoDisabled ? (
                        <Tooltip>
                          <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-2xl pointer-events-none">
                            <TooltipTrigger asChild>
                              <span className="cursor-help pointer-events-auto">
                                <X className="w-4 h-4 text-white/60" />
                              </span>
                            </TooltipTrigger>
                          </div>
                          <TooltipContent
                            side="top"
                            sideOffset={6}
                            className="text-xs max-w-[180px] text-center"
                          >
                            Not supported by this model.
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <>
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-6 h-6 rounded-full bg-black/50 flex items-center justify-center">
                              <Video className="w-3 h-3 text-white" />
                            </div>
                          </div>
                          {entry?.status === "uploading" && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-2xl pointer-events-none">
                              <Loader2 className="w-4 h-4 text-white animate-spin" />
                            </div>
                          )}
                          {entry?.status === "uploaded" && entry?.uploadedUrl && (
                            <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full flex items-center justify-center pointer-events-none shadow-sm shadow-black/40 border-[0.5px] border-white/20">
                              <CheckCircle2 className="w-3 h-3 text-white" />
                            </div>
                          )}
                        </>
                      )}
                      {/* Remove button — always rendered, z-10 to stay above overlay */}
                      <button
                        onClick={() =>
                          onRemoveVideo && entry
                            ? onRemoveVideo(entry._abortKey)
                            : undefined
                        }
                        className="absolute -top-1.5 -right-1.5 z-10 bg-destructive text-white rounded-full p-1 shadow-lg ring-2 ring-background active:scale-90 transition-transform"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
                {attachedAudios.map((aud, idx) => {
                  const entry = audioUploadEntries[idx];
                  const isMAudioDisabled = entry?.disabled === true;
                  return (
                    <div key={entry?._abortKey ?? idx} className="relative flex-shrink-0">
                      <div
                        className={cn(
                          "h-14 w-20 rounded-2xl border flex items-center justify-center shadow-sm shadow-black/30",
                          isMAudioDisabled
                            ? "border-white/10 bg-black opacity-40"
                            : "border-orange-500/40 bg-black",
                        )}
                      >
                        <Music className="w-6 h-6 text-orange-400" />
                      </div>
                      {isMAudioDisabled ? (
                        <Tooltip>
                          <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-2xl pointer-events-none">
                            <TooltipTrigger asChild>
                              <span className="cursor-help pointer-events-auto">
                                <X className="w-4 h-4 text-white/60" />
                              </span>
                            </TooltipTrigger>
                          </div>
                          <TooltipContent
                            side="top"
                            sideOffset={6}
                            className="text-xs max-w-[180px] text-center"
                          >
                            Not supported by this model.
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <>
                          {entry?.status === "uploading" && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-2xl pointer-events-none">
                              <Loader2 className="w-4 h-4 text-white animate-spin" />
                            </div>
                          )}
                          {entry?.status === "uploaded" && entry?.uploadedUrl && (
                            <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full flex items-center justify-center pointer-events-none shadow-sm shadow-black/40 border-[0.5px] border-white/20">
                              <CheckCircle2 className="w-3 h-3 text-white" />
                            </div>
                          )}
                        </>
                      )}
                      {/* Remove button — always rendered, z-10 to stay above overlay */}
                      <button
                        onClick={() =>
                          onRemoveAudio && entry
                            ? onRemoveAudio(entry._abortKey)
                            : undefined
                        }
                        className="absolute -top-1.5 -right-1.5 z-10 bg-destructive text-white rounded-full p-1 shadow-lg ring-2 ring-background active:scale-90 transition-transform"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
                {attachedFiles.map((file, idx) => {
                  const mfEntry = fileUploadEntries[idx];
                  const mfDisabled = mfEntry?.disabled === true;
                  const isUploading = mfEntry?.status === "uploading";
                  return (
                    <div key={idx} className="relative flex-shrink-0 group/doc">
                      <div
                        className={cn(
                          "h-14 w-20 rounded-2xl border flex items-center justify-center shadow-sm shadow-black/30",
                          mfDisabled
                            ? "border-white/10 bg-black opacity-40"
                            : "border-blue-500/40 bg-black",
                        )}
                      >
                        <FileText className="w-6 h-6 text-blue-400" />
                      </div>
                      {mfDisabled ? (
                        <Tooltip>
                          <div className="absolute inset-0 flex items-center justify-center bg-black/70 rounded-2xl pointer-events-none">
                            <TooltipTrigger asChild>
                              <span className="cursor-help pointer-events-auto">
                                <X className="w-4 h-4 text-white/60" />
                              </span>
                            </TooltipTrigger>
                          </div>
                          <TooltipContent
                            side="top"
                            sideOffset={6}
                            className="text-xs max-w-[180px] text-center"
                          >
                            Not supported by this model.
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <>
                          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none p-1">
                            <span className="text-[9px] text-white/80 truncate w-full text-center mt-5">
                              {file.name}
                            </span>
                          </div>
                          {isUploading && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-2xl pointer-events-none">
                              <Loader2 className="w-4 h-4 text-white animate-spin" />
                            </div>
                          )}
                          {mfEntry?.status === "uploaded" &&
                            (file as any).uploadedUrl && (
                              <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full flex items-center justify-center pointer-events-none shadow-sm shadow-black/40 border-[0.5px] border-white/20">
                                <CheckCircle2 className="w-3 h-3 text-white" />
                              </div>
                            )}
                        </>
                      )}
                      {/* Remove button — always rendered, z-10 to stay above overlay */}
                      <button
                        onClick={() =>
                          onRemoveFile && mfEntry
                            ? onRemoveFile(mfEntry._abortKey)
                            : undefined
                        }
                        className="absolute -top-1.5 -right-1.5 z-10 bg-destructive text-white rounded-full p-1 shadow-lg ring-2 ring-background active:scale-90 transition-transform"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* ── V4 main input row: Single Pill [+, textarea, mic/send] ─────── */}
            <div className="px-3 pb-3 pt-1.5">
              <div
                className={cn(
                  "relative flex items-end gap-1.5 bg-gradient-to-b from-white/[0.07] to-white/[0.04] border border-white/[0.1] p-1.5 shadow-lg shadow-black/30 min-h-[58px] transition-all duration-300",
                  isExpanded ? "rounded-[26px]" : "rounded-[30px]",
                )}
              >
                {/* Expand / Collapse — top-right corner of the pill */}
                {(isOverflowing || isExpanded) && (
                  <button
                    onClick={() => {
                      const desktopEl = document.getElementById(
                        "desktop-chat-textarea",
                      ) as HTMLTextAreaElement | null;
                      const mobileEl = document.getElementById(
                        "mobile-chat-textarea",
                      ) as HTMLTextAreaElement | null;
                      if (isExpanded) {
                        if (desktopEl) desktopEl.dataset.expanded = "false";
                        if (mobileEl) mobileEl.dataset.expanded = "false";
                        setIsExpanded(false);
                        setTimeout(() => {
                          if (mobileEl) {
                            mobileEl.style.height = "auto";
                            adjustTextareaHeight(mobileEl);
                            setIsOverflowing(mobileEl.scrollHeight > 120);
                          }
                        }, 0);
                      } else {
                        if (desktopEl) {
                          desktopEl.dataset.expanded = "true";
                          desktopEl.style.height = "420px";
                        }
                        if (mobileEl) {
                          mobileEl.dataset.expanded = "true";
                          mobileEl.style.height = "220px";
                        }
                        setIsExpanded(true);
                      }
                    }}
                    className="absolute top-2 right-2 z-10 p-2 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-muted-foreground/60 hover:text-foreground shadow-md transition-all"
                  >
                    {isExpanded ? (
                      <Minimize2 className="w-5 h-5" />
                    ) : (
                      <Maximize2 className="w-5 h-5" />
                    )}
                  </button>
                )}

                {/* + button — opens action sheet */}
                <div className="flex flex-col items-center justify-center shrink-0 mb-0.5 ml-0.5 relative">
                  <button
                    disabled={!selectedModel}
                    onClick={(e) => {
                      if (!selectedModel) {
                        e.preventDefault();
                        return;
                      }
                      setMobileItemInfo(null);
                      setShowMobilePlusMenu(true);
                    }}
                    className={cn(
                      "flex items-center justify-center w-11 h-11 rounded-full transition-all",
                      !selectedModel
                        ? "text-muted-foreground/40 cursor-not-allowed bg-transparent"
                        : "text-foreground bg-white/[0.06] hover:bg-white/[0.11] active:scale-90 shadow-sm",
                    )}
                  >
                    <Plus className="w-6 h-6" />
                  </button>
                  {(attachedImages.length > 0 || attachedFiles.length > 0) && (
                    <span className="text-[9px] font-medium text-muted-foreground absolute -bottom-2.5 text-center whitespace-nowrap flex gap-1 bg-white/[0.08] border border-white/10 rounded-full px-1.5 py-[1px] shadow-sm backdrop-blur-sm">
                      {selectedModel?.mediaCapabilities?.image
                        ?.multipleImages &&
                        attachedImages.length > 0 && (
                          <span>
                            {activeImageCount}/
                            {selectedModel?.mediaCapabilities?.image
                              ?.maxInputImages || 9}
                          </span>
                        )}
                      {selectedModel?.mediaCapabilities?.file?.multipleFiles &&
                        attachedFiles.length > 0 && (
                          <span>
                            {attachedFiles.length}/
                            {selectedModel?.mediaCapabilities?.file
                              ?.maxInputFiles || 5}
                          </span>
                        )}
                    </span>
                  )}
                </div>

                {/* Textarea */}
                <div className="relative flex-1 flex items-end min-h-[48px]">
                  <textarea
                    id="mobile-chat-textarea"
                    rows={1}
                    placeholder="Message…"
                    className="w-full bg-transparent border-none outline-none focus:ring-0 text-[16px] resize-none pr-1 py-3.5 placeholder:text-muted-foreground/50 shadow-none overflow-y-auto leading-snug max-h-[120px] self-center"
                    style={{
                      boxShadow: "none",
                      scrollbarWidth: "none" as const,
                      ...(isExpanded
                        ? { height: "220px", maxHeight: "220px" }
                        : {}),
                    }}
                    value={prompt}
                    onInput={(e) => {
                      const el = e.target as HTMLTextAreaElement;
                      if (isExpanded) return;
                      adjustTextareaHeight(el);
                      const overflow = el.scrollHeight > 120;
                      setIsOverflowing(overflow);
                    }}
                    onChange={(e) => setPrompt(e.target.value)}
                    onPaste={handlePaste}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        if (
                          !isGenerating &&
                          !isAnyUploading &&
                          !hasAnyFailed &&
                          prompt.trim()
                        )
                          handleGenerateWrapper();
                      }
                    }}
                  />
                </div>

                {/* Enhance ↑ Mic ↔ Send ↔ Stop */}
                <div className="flex flex-col items-center gap-1 shrink-0 mb-0.5 mr-0.5">
                  {/* ✨ Prompt enhancer — stacked above send, appears when typing */}
                  {prompt.trim() && !isGenerating && (
                    <button
                      onClick={handleMagicPrompt}
                      disabled={isEnhancing}
                      className={cn(
                        "flex items-center justify-center p-1 rounded-full transition-all",
                        isEnhancing
                          ? "text-violet-500"
                          : "text-muted-foreground/40 hover:text-violet-500",
                      )}
                    >
                      <Sparkles
                        className={cn("w-5 h-5", isEnhancing && "animate-spin")}
                      />
                    </button>
                  )}

                  {isGenerating ? (
                    <button
                      onClick={handleStopGeneration}
                      className="flex items-center justify-center w-12 h-12 rounded-full bg-red-500 hover:bg-red-600 text-white active:scale-90 transition-all shrink-0 shadow-lg shadow-red-500/25"
                    >
                      <Square className="w-6 h-6 fill-current" />
                    </button>
                  ) : prompt.trim() ? (
                    <button
                      onClick={handleGenerateWrapper}
                      disabled={isAnyUploading || hasAnyFailed || isSubmitting}
                      className={cn(
                        "flex items-center justify-center w-10 h-10 rounded-full transition-[transform,box-shadow,filter] duration-75 active:duration-75 shrink-0 shadow-lg shadow-primary/25",
                        isAnyUploading || hasAnyFailed
                          ? "bg-white/10 text-white/30 cursor-not-allowed shadow-none"
                          : "bg-primary text-primary-foreground hover:brightness-110 active:scale-[0.88] active:brightness-[0.82] active:shadow-none",
                        isSubmitting && "cursor-wait",
                      )}
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <ArrowUp className="w-5 h-5" />
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={handleVoiceInput}
                      className={cn(
                        "flex items-center justify-center w-12 h-12 rounded-full active:scale-90 transition-all shrink-0 border",
                        isListening
                          ? "bg-red-500 border-red-400/40 text-white animate-pulse shadow-lg shadow-red-500/25"
                          : "bg-white/[0.07] border-white/10 text-foreground hover:bg-white/[0.14]",
                      )}
                    >
                      {isListening ? (
                        <Volume2 className="w-7 h-7" />
                      ) : (
                        <Mic className="w-7 h-7" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
