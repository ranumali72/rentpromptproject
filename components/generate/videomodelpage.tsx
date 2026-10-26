"use client";

import React, { useEffect, useState, useRef } from "react";
import { toast } from "sonner";
import {
  Copy,
  Play,
  BookOpen,
  Code,
  RefreshCw,
  ChevronDown,
  Video,
  Download,
  Info,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import ModelSettings from "@/components/ModelSettings";
import ImageUploader from "@/components/ui/ImageUploader";
import VideoUploader from "@/components/ui/VideoUploader";
import AudioUploader from "@/components/ui/AudioUploader";
import MultiVideoUploader from "@/components/ui/MultiVideoUploader";
import MultiAudioUploader from "@/components/ui/MultiAudioUploader";
import {
  SingleFrameUploader,
  MultiImageUploader,
} from "@/components/ui/FrameImageUploader";
import { useMediaUploadState } from "@/hooks/useMediaUploadState";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { track } from "@/lib/analytics";
import { pollPrediction } from "@/lib/modelRun/pollPrediction";
import { Textarea } from "@/components/ui/textarea";
import { useSetCoinBalance } from "@/lib/userStore";
import { trackActivity } from "@/lib/activity/client";
import { cn } from "@/lib/utils";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { fetchModelBySlug } from "@/services/models/modelServices";
import { useUser } from "@/app/context/UserContext";
import Image from "next/image";
import { BackButton } from "@/components/ui/helper/backbutton";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/Icons";
import ModelApiDropdown from "@/components/ui/ModelApiDropdown";
import ModelShareButton from "@/components/ui/ModelShareButton";
import ModelPageSkeleton from "@/components/ui/ModelPageSkeleton";
import ModelNotFound from "@/components/generate/ModelNotFound";

export interface Model {
  settings: any;
  id: string;
  name: string;
  description: string;
  modelType: string;
  type: string;
  organization: string;
  cost: number;
  commission: number;
  enablePrompt: boolean;
  mediaCapabilities?: {
    image?: { acceptsInput?: boolean; optional?: boolean };
    video?: {
      acceptsInput?: boolean;
      optional?: boolean;
      multipleVideos?: boolean;
      maxInputVideos?: number;
    };
    audio?: {
      acceptsInput?: boolean;
      optional?: boolean;
      multipleAudios?: boolean;
      maxInputAudios?: number;
    };
    file?: {
      acceptsInput?: boolean;
      optional?: boolean;
      multipleFiles?: boolean;
      maxInputFiles?: number;
    };
  };

  maxInputImages?: number;
  provider: string;
  examples: {
    example: string;
    id: string;
    mediaUrl?: string;
    image?: string;
  }[];
  replicatetextsettings: string[];
  costPerSecond?: number;
  organizationImage?: string;
  markdownreadme?: string;
}

const TABS = [
  {
    id: "playground",
    label: "Playground",
    icon: <Play className="w-3.5 h-3.5" />,
  },
  { id: "examples", label: "Examples", icon: <BookOpen className="w-4 h-4" /> },
  // { id: "readme", label: "README", icon: <FileText className="w-4 h-4" /> },
  { id: "api", label: "API", icon: <Code className="w-4 h-4" /> },
];

const UploaderAccordion = ({
  title,
  description,
  isOpen,
  onToggle,
  children,
  hasValue,
  count,
  max,
  onRemove,
  disabled,
  required,
}: any) => (
  <div
    className={cn(
      "p-3 border border-border/60 rounded-xl bg-card transition-all duration-300 shadow-sm hover:shadow-md",
      disabled && "opacity-50 pointer-events-none",
    )}
  >
    <button
      type="button"
      onClick={onToggle}
      className={`flex items-center justify-between w-full text-left outline-none hover:bg-secondary/30 transition-colors rounded-t-xl ${isOpen ? "" : "rounded-b-xl"}`}
    >
      <div className="flex items-center gap-2 pr-4">
        <span className="text-[14px] font-bold text-foreground">
          {title}
          {required && <span className="text-red-500 text-xs ml-1">*</span>}
        </span>
        {description && (
          <div className="relative group shrink-0 flex items-center justify-center">
            <Info className="w-4 h-4 text-primary/70 hover:text-primary transition-colors cursor-help" />
            <div className="absolute z-50 left-1/2 -translate-x-1/2 bottom-full mb-2 w-64 p-3 bg-popover border border-border rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none text-xs text-muted-foreground leading-relaxed font-normal text-center">
              {description}
            </div>
          </div>
        )}
        {max !== undefined && (
          <span className="ml-1 text-[11px] font-medium text-muted-foreground tabular-nums">
            {count}/{max}
          </span>
        )}
      </div>
      <div className="flex items-center gap-3">
        {hasValue && onRemove && (
          <span
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
            className="text-[11px] text-red-500/70 hover:text-red-500 px-3 py-1 rounded-full transition-colors font-medium"
          >
            Remove
          </span>
        )}
        <ChevronDown
          className={`w-4 h-4 text-muted-foreground transition-transform duration-300 shrink-0 ${isOpen ? "rotate-180 text-primary" : ""}`}
        />
      </div>
    </button>
    {isOpen && (
      <div className="pt-0 border-t border-border/40 [&>div>label]:hidden [&>div]:mb-0 mt-2 animate-in fade-in slide-in-from-top-2">
        {children}
      </div>
    )}
  </div>
);

const VideoModelDetails = ({
  initialModel,
}: {
  initialModel?: Model | null;
}) => {
  const [model, setModel] = useState<Model | null>(initialModel ?? null);
  const [isAdvancedExpanded, setIsAdvancedExpanded] = useState(true);
  const [output, setOutput] = useState<string | undefined>();
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(!initialModel);
  const type = "video";
  const { slug } = useParams();

  const {
    images,
    video,
    videos,
    audio: audioEntry,
    audios,
    startFrame: startFrameEntry,
    endFrame: endFrameEntry,
    isAnyUploading,
    hasAnyFailed,
    uploadedImageUrls,
    uploadedVideoUrl,
    uploadedVideoUrls,
    uploadedAudioUrl,
    uploadedAudioUrls,
    uploadedStartFrameUrl,
    uploadedEndFrameUrl,
    attachedFiles: hookAttachedFiles,
    addImages,
    addVideo,
    addVideos,
    addAudio,
    addAudios,
    addStartFrame,
    addEndFrame,
    addFiles,
    removeImage,
    removeVideo,
    removeAudio,
    removeStartFrame,
    removeEndFrame,
    removeFile,
    trimVideos,
    trimAudios,
    clearAll,
  } = useMediaUploadState();

  const documentFileInputRef = useRef<HTMLInputElement>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [prompt, setPrompt] = React.useState("");
  const { user: ctxUser, isLoadingUser: userLoading } = useUser();
  const [modelSettings, setModelSettings] = useState<
    Record<string, number | string>
  >({});
  const router = useRouter();
  const { openModal } = useAuthModal();
  const { requireAuth } = useAuthGuard();

  // UI state
  const [activeTab, setActiveTab] = useState("playground");
  const [inputView, setInputView] = useState<"form" | "json">("form");
  const [outputView, setOutputView] = useState<"preview" | "json">("preview");

  // Accordion UI state
  const [isStartFrameOpen, setIsStartFrameOpen] = useState(false);
  const [isEndFrameOpen, setIsEndFrameOpen] = useState(false);
  const [isRefImagesOpen, setIsRefImagesOpen] = useState(false);
  const [isSingleImageOpen, setIsSingleImageOpen] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isAudioOpen, setIsAudioOpen] = useState(false);
  const [isDocumentOpen, setIsDocumentOpen] = useState(false);

  const outputCardRef = useRef<HTMLDivElement>(null);
  const sectionRefs = {
    playground: useRef<HTMLDivElement>(null),
    examples: useRef<HTMLDivElement>(null),
    readme: useRef<HTMLDivElement>(null),
  };

  const setCoinBalance = useSetCoinBalance();
  const STORAGE_KEY_FORM = `generateVideoForm_${slug}`;
  const isInitialized = useRef(false);
  const currentSlug = useRef(slug);
  const isLoadingData = useRef(false);
  const usedInitialModel = useRef(false);

  // Tab bar active state
  useEffect(() => {
    // Throttle to at most one update per animation frame — without this, a
    // scroll/resize handler that calls setState can, on some layouts, retrigger
    // itself (e.g. via scroll-anchoring when section heights shift) faster than
    // React can settle, tripping "Maximum update depth exceeded".
    let rafId: number | null = null;
    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        setActiveTab((prev) => {
          if (prev === "api") return prev;
          let currentSection = prev;
          const scrollPosition = window.scrollY + 250;

          TABS.forEach((tab) => {
            if (tab.id === "api") return;
            const element = document.getElementById(tab.id);
            if (element) {
              const top = element.getBoundingClientRect().top + window.scrollY;
              if (top <= scrollPosition) {
                currentSection = tab.id;
              }
            }
          });
          return currentSection;
        });
      });
    };
    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleScroll);
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  const scrollToSection = (id: string) => {
    if (id === "api") {
      setActiveTab("api");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (activeTab === "api") setActiveTab("playground");
    setTimeout(() => {
      const element = sectionRefs[id as keyof typeof sectionRefs]?.current;
      if (element) {
        const offset = 160;
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = element.getBoundingClientRect().top;
        window.scrollTo({
          top: elementRect - bodyRect - offset,
          behavior: "smooth",
        });
      }
      setActiveTab(id);
    }, 10);
  };

  // Load from localStorage
  useEffect(() => {
    if (typeof window === "undefined" || !slug) return;
    if (currentSlug.current !== slug) {
      isInitialized.current = false;
      currentSlug.current = slug;
    }
    isLoadingData.current = true;
    const savedData = localStorage.getItem(STORAGE_KEY_FORM);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setPrompt(parsed.prompt || "");
        setModelSettings(parsed.modelSettings || {});
      } catch (error) {
        console.error("Failed to parse saved form data:", error);
      }
    }
    setTimeout(() => {
      isLoadingData.current = false;
      isInitialized.current = true;
    }, 0);
  }, [slug, STORAGE_KEY_FORM]);

  // Save to localStorage
  useEffect(() => {
    if (!isInitialized.current || isLoadingData.current || !slug) return;
    if (typeof window === "undefined") return;
    const dataToSave = { prompt, modelSettings };
    localStorage.setItem(STORAGE_KEY_FORM, JSON.stringify(dataToSave));
  }, [prompt, modelSettings, STORAGE_KEY_FORM, slug]);

  // Apply defaults/examples derived from a model payload, whether it came
  // from the server-rendered initialModel or a client-side refetch.
  const applyFetchedModel = (fetchedModel: Model) => {
    const initialSettings: Record<string, any> = {};
    if (Array.isArray(fetchedModel.settings)) {
      fetchedModel.settings.forEach((setting: any) => {
        if (!setting.name) return;
        let defVal;
        if (setting.type === "boolean") {
          defVal = setting.defaultValueBoolean;
        } else if (["string", "select", "text"].includes(setting.type)) {
          defVal = setting.defaultValueString;
        } else if (["number", "integer", "float"].includes(setting.type)) {
          defVal = setting.defaultValue;
        } else {
          defVal =
            setting.defaultValue ??
            setting.defaultValueString ??
            setting.defaultValueBoolean;
        }
        if (defVal !== undefined) {
          initialSettings[setting.name] = defVal;
        }
      });
    }
    setModelSettings((prev) => {
      return { ...initialSettings, ...prev };
    });

    const savedData = localStorage.getItem(STORAGE_KEY_FORM);
    const parsed = savedData ? JSON.parse(savedData) : null;
    const savedPrompt = parsed?.prompt || "";

    if (fetchedModel?.examples?.length > 0) {
      const matchingEx = fetchedModel.examples.find(
        (ex: any) => (ex.prompt || ex.example) === savedPrompt,
      );
      if (matchingEx) {
        setPrompt(matchingEx.prompt || matchingEx.example || "");
        const outUrl =
          matchingEx.output?.media?.url ||
          matchingEx.image ||
          matchingEx.mediaUrl;
        if (outUrl) setOutput(outUrl);
      } else if (!savedPrompt) {
        const firstEx = fetchedModel.examples[0];
        setPrompt(firstEx.prompt || firstEx.example || "");
        const outUrl =
          firstEx.output?.media?.url || firstEx.image || firstEx.mediaUrl;
        if (outUrl) setOutput(outUrl);
      }
    }
  };

  // Fetch model
  useEffect(() => {
    if (!slug) return;

    // The server already fetched this exact slug for us (see page.tsx) and
    // handed it down as initialModel, so the first render can skip straight
    // to processing it instead of re-hitting the backend after hydration.
    // Subsequent slug changes (client-side navigation) still fetch fresh.
    if (initialModel && !usedInitialModel.current) {
      usedInitialModel.current = true;
      setModel(initialModel);
      applyFetchedModel(initialModel);
      setLoading(false);
      return;
    }

    const fetchModel = async () => {
      setLoading(true);
      try {
        const data = await fetchModelBySlug(slug);
        const fetchedModel = data.data;
        setModel(fetchedModel);
        applyFetchedModel(fetchedModel);
      } catch (error) {
        console.error("Error fetching model:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchModel();
  }, [slug, type]);

  const getRemoteVideoDuration = (videoUrl: string): Promise<number> => {
    return new Promise((resolve) => {
      const video = document.createElement("video");
      video.src = videoUrl;
      video.crossOrigin = "anonymous";
      video.onloadedmetadata = () => resolve(video.duration);
      video.onerror = () => resolve(0);
    });
  };

  const pollForVideo = async (predictionId: string): Promise<string | null> => {
    // Behaviour is identical to the previous inline loop, now via the shared
    // poller (lib/modelRun/pollPrediction): 4s × 150, stop on HTTP 404, treat
    // failed/error/canceled/cancelled as terminal, and SWALLOW network errors
    // (keep polling). Only observable side effect kept: the failure toast.
    const outcome = await pollPrediction({
      baseUrl: process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL as string,
      predictionId,
      intervalMs: 4000,
      maxAttempts: 150, // 10 mins at 4s intervals
      sendJsonContentType: true,
      stopOnHttp404: true,
      swallowNetworkErrors: true,
      failedStatuses: ["failed", "error", "canceled", "cancelled"],
    });

    if (!outcome.ok) {
      // Preserve the one toast the old loop showed: a terminal failure with a message.
      if (outcome.reason === "failed" && outcome.error) {
        toast.error(outcome.error, { duration: 8000 });
      }
      return null;
    }
    return outcome.url ?? null;
  };

  const handleOnSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setOutput("");

    if (!requireAuth("signin")) return;

    const missingInputs: string[] = [];

    const allImages = uploadedImageUrls;
    const modelSupportsFrames =
      model?.mediaCapabilities?.image?.startFrame ||
      model?.mediaCapabilities?.image?.endFrame;
    const hasAnyFrameOrImage =
      allImages.length > 0 || uploadedStartFrameUrl || uploadedEndFrameUrl;

    // 1. Multiple Images Requirement
    if (
      model?.mediaCapabilities?.image?.multipleImages &&
      !model?.mediaCapabilities?.image?.optional &&
      allImages.length === 0 &&
      !hasAnyFrameOrImage
    ) {
      missingInputs.push(
        modelSupportsFrames
          ? "at least one image, first frame, or last frame"
          : "at least one image",
      );
    }
    // 2. Single Image Requirement
    else if (
      model?.mediaCapabilities?.image?.acceptsInput &&
      !model?.mediaCapabilities?.image?.optional &&
      !model?.mediaCapabilities?.image?.multipleImages &&
      allImages.length === 0 &&
      !(modelSupportsFrames && hasAnyFrameOrImage)
    ) {
      missingInputs.push(
        modelSupportsFrames
          ? "a reference image, first frame, or last frame"
          : "an image",
      );
    }

    // 3. Video Requirement
    if (
      model?.mediaCapabilities?.video?.acceptsInput &&
      !model?.mediaCapabilities?.video?.optional &&
      !uploadedVideoUrl
    ) {
      missingInputs.push("a video");
    }

    // 4. Audio Requirement
    if (
      model?.mediaCapabilities?.audio?.acceptsInput &&
      !model?.mediaCapabilities?.audio?.optional &&
      !uploadedAudioUrl
    ) {
      missingInputs.push("audio");
    }

    // 5. File Requirement
    if (
      model?.mediaCapabilities?.file?.acceptsInput &&
      !model?.mediaCapabilities?.file?.optional &&
      (!hookAttachedFiles || hookAttachedFiles.length === 0)
    ) {
      if (model?.mediaCapabilities?.file?.multipleFiles) {
        missingInputs.push("at least one document");
      } else {
        missingInputs.push("a document");
      }
    }

    if (missingInputs.length > 0) {
      let errorMessage = "This model requires ";
      if (missingInputs.length === 1) {
        errorMessage += missingInputs[0] + ".";
      } else if (missingInputs.length === 2) {
        errorMessage += missingInputs[0] + " and " + missingInputs[1] + ".";
      } else {
        errorMessage +=
          missingInputs.slice(0, -1).join(", ") +
          ", and " +
          missingInputs[missingInputs.length - 1] +
          ".";
      }
      errorMessage += " Please upload the required media to continue.";
      toast.error(errorMessage);
      return;
    }

    try {
      setSpinLoading(true);

      const formData = new FormData(e.currentTarget);
      const formObject = Object.fromEntries(formData.entries());

      track("GENERATE_CLICKED", {
        model_id: model?.id ?? "",
        model_type: "video",
        prompt_length: String(formObject.prompt ?? "").length,
      });
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModel/${model?.id}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            obj: formObject,
            settings: modelSettings,
            // Use the hook's uploaded-URL accessors (they return the permanent R2
            // URL and exclude entries that are still uploading / failed / disabled).
            url: uploadedImageUrls[0] || undefined,
            video: uploadedVideoUrl || undefined,
            audio: uploadedAudioUrl || undefined,
            ...(uploadedImageUrls.length > 0 && {
              images: uploadedImageUrls,
            }),
            ...(uploadedVideoUrls.length > 0 && {
              videos: uploadedVideoUrls,
            }),
            ...(uploadedAudioUrls.length > 0 && {
              audios: uploadedAudioUrls,
            }),
            ...(uploadedStartFrameUrl && {
              startFrame: uploadedStartFrameUrl,
            }),
            ...(uploadedEndFrameUrl && {
              endFrame: uploadedEndFrameUrl,
            }),
            ...(hookAttachedFiles.length > 0 && {
              files: hookAttachedFiles
                .filter((f) => f.uploadedUrl)
                .map((f) => ({
                  name: f.name,
                  url: f.uploadedUrl,
                })),
            }),
          }),
          credentials: "include",
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        const errorText =
          errorData.message || errorData.error || "Generation failed";
        if (/insufficient/i.test(errorText)) trackActivity("engage.paywall_shown", { reason: "insufficient_balance" });
        else trackActivity("engage.error_shown", { code: response.status === 429 ? "rate_limited" : "generation_failed" });
        toast.error(errorText, { duration: 8000 });
        setSpinLoading(false);
        return;
      }

      let videoUrl = "";
      const contentType = response.headers.get("content-type");

      if (contentType && contentType.includes("application/json")) {
        const json = await response.json();

        if (json.async && json.predictionId) {
          const polledUrl = await pollForVideo(json.predictionId);
          if (!polledUrl) {
            setSpinLoading(false);
            toast.error("Video generation failed or timed out.");
            return;
          }
          videoUrl = polledUrl;
        } else if (json.url) {
          videoUrl = json.url;
        } else {
          setSpinLoading(false);
          toast.error("Failed to parse response.");
          return;
        }
      } else {
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            buffer += chunk;
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                try {
                  const data = JSON.parse(line.slice(6));
                  if (data.type === "preview") {
                    videoUrl = data.url;
                  }
                  if (data.type === "error") {
                    toast.error(data.error || "Generation failed");
                    setSpinLoading(false);
                    return;
                  }
                } catch (e) {
                  // Ignore
                }
              }
            }
          }
        }
      }

      if (!videoUrl) {
        toast.error("No video returned from model.");
        return;
      }

      setOutput(videoUrl);

      // Video generations are charged SERVER-SIDE now: checkPrediction settles
      // the joules when the async prediction completes. The client no longer
      // calls a deduction endpoint — doing so would double-charge, and skipping
      // it previously let a client generate for free.
      toast.success("Model run successfully");

      try {
        const userRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          {
            credentials: "include",
            headers: { "Content-Type": "application/json" },
          },
        );
        if (userRes.ok) {
          const data = await userRes.json();
          const userData = data.data || data.user || data;
          if (userData && typeof userData.coinBalance !== "undefined") {
            setCoinBalance(userData.coinBalance);
          }
        }
      } catch {
        // Balance refresh failed silently — UI will sync on next navigation
      }

      localStorage.removeItem(STORAGE_KEY_FORM);
    } catch {
      setSpinLoading(false);
      toast.error("An error occurred. Please try again.");
    } finally {
      setSpinLoading(false);
    }
  };

  const handleDownloadVideo = () => {
    if (!output) return;
    try {
      const isExternal =
        output.startsWith("http") && !output.includes(window.location.host);
      // Try to get extension from URL or default to mp4
      const urlExt = output.split("?")[0].split(".").pop();
      const format = urlExt && urlExt.length <= 4 ? urlExt : "mp4";
      const filename = `video-output.${format}`;
      const fetchUrl = isExternal
        ? `/api/download-proxy?url=${encodeURIComponent(output)}&filename=${filename}`
        : output;

      const link = document.createElement("a");
      link.href = fetchUrl;
      link.download = filename;
      link.setAttribute("data-nprogress-disable", "true");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      toast.error("Download failed");
    }
  };

  const handleShareVideo = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Check this out!",
          text: "Here's the video I generated.",
          url: output,
        });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(output);
        toast.success("Video URL copied to clipboard!");
      }
    } catch (error) {
      console.error("Sharing failed:", error);
    }
  };

  const handleSettingsChange = (
    updatedSettings: Record<string, number | string>,
  ) => {
    setModelSettings(updatedSettings);
  };

  if (loading) return <ModelPageSkeleton />;
  if (!model) return <ModelNotFound kind="video model" />;

  const isFree = !model.cost && !model.costPerSecond;

  const getPriceLabel = () => {
    if (isFree) return "Free";
    if (model.costPerSecond && model.costPerSecond > 0)
      return `${Number(model.costPerSecond.toFixed(2))} joules / second`;
    return `${Number((model.cost || 0).toFixed(2))} joules / generation`;
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans pt-[80px] md:pt-[100px] px-4 md:px-6">
      {/* ── MODEL HEADER ── */}
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-0">
        <div className="mb-4 flex w-full justify-start">
          <BackButton fallbackUrl="/generate" />
        </div>

        <div className="flex w-full flex-col gap-4">
          <div className="flex w-full flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="min-w-0 flex-1 flex items-start gap-4">
              <div className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-lg overflow-hidden border border-border bg-secondary">
                {model.organizationImage ? (
                  <Image
                    unoptimized
                    src={model.organizationImage || ""}
                    alt={model.organization || "logo"}
                    width={48}
                    height={48}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Icons.logo className="h-6 w-6 text-primary" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] text-muted-foreground font-medium capitalize mb-1">
                  {model.organization || "replicate"}
                </p>
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight leading-tight capitalize">
                    {model.name}
                  </h1>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(model.name);
                      toast.success("Copied!");
                    }}
                    className="flex items-center justify-center rounded-lg p-1.5 text-muted-foreground hover:text-foreground transition-all"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-3 py-0.5 text-[11px] font-semibold text-muted-foreground">
                    Commercial use
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-3 py-0.5 text-[11px] font-semibold text-muted-foreground uppercase">
                    {model.type}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Action Buttons */}
            <div className="flex flex-row md:flex-col items-center md:items-end gap-4 shrink-0 w-full md:w-auto">
              <ModelApiDropdown modelName={model.name} />
              <ModelShareButton modelName={model.name} />
            </div>
          </div>

          {/* Description */}
          <div className="w-full">
            <p className="max-w-3xl text-[14px] leading-relaxed text-muted-foreground font-medium first-letter:uppercase">
              {model.description}
            </p>
          </div>
        </div>

        <div className="flex flex-col xl:flex-row items-start xl:items-center gap-6 w-full mt-6 mb-6">
          <div className="flex flex-row items-center gap-4">
            <span className="text-muted-foreground font-bold uppercase tracking-[0.2em] whitespace-nowrap text-[11px]">
              Model Type
            </span>
            <div className="flex flex-row items-center gap-3 flex-wrap">
              <Button
                variant="outline"
                className="px-6 py-2 text-[12px] rounded-xl cursor-default bg-secondary/50 border-border"
              >
                Text To{" "}
                {model.type.charAt(0).toUpperCase() + model.type.slice(1)}
              </Button>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-2xl border border-border shadow-sm">
            <Image
              unoptimized
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
              alt="coin"
              width={16}
              height={16}
              className="w-4 h-4 object-contain"
            />
            <p className="text-[12px] font-semibold text-muted-foreground">
              Pricing:{" "}
              <span className="text-foreground">{getPriceLabel()}</span>
            </p>
          </div>
        </div>
      </div>

      {/* ── TABS BAR ── */}
      <div className="mb-10">
        <div className="relative z-[49] bg-background/90 backdrop-blur-md border-y border-border shadow-sm transition-all duration-300">
          <div className="max-w-7xl mx-auto">
            <div className="flex overflow-x-auto no-scrollbar gap-2 py-2.5">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() =>
                    t.id === "api"
                      ? window.open("/apidocs", "_blank")
                      : scrollToSection(t.id)
                  }
                  className={`relative px-5 py-2 rounded-full text-[13px] font-semibold transition-all duration-200 whitespace-nowrap flex items-center gap-2 ${activeTab === t.id ? "bg-secondary text-secondary-foreground border border-border shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"}`}
                >
                  <span>{t.icon}</span>
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <main className="max-w-7xl mx-auto  space-y-24">
        {/* ── PLAYGROUND ── */}
        <section
          id="playground"
          ref={sectionRefs.playground}
          className="scroll-mt-40"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 items-start">
            {/* INPUT CARD */}
            <div className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card flex flex-col">
              <div className="flex items-center justify-between mb-4 md:mb-5">
                <span className="text-lg md:text-xl font-bold text-foreground">
                  Input
                </span>
              </div>
              <div className="flex-1">
                {inputView === "form" ? (
                  <form
                    className="space-y-4"
                    id="pg-form"
                    onSubmit={handleOnSubmit}
                  >
                    {model.name?.toLowerCase().includes("seedance") && (
                      <div className="w-full mb-4 animate-in fade-in slide-in-from-bottom-2">
                        <div className="relative overflow-hidden rounded-xl bg-secondary/60 border border-border px-4 py-3">
                          <div className="relative z-10 flex items-start gap-3">
                            <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                            <p className="text-[13px] text-muted-foreground leading-snug">
                              <span className="text-foreground font-bold">
                                Info:{" "}
                              </span>
                              Use{" "}
                              <span className="text-foreground font-medium">
                                anime, stylized characters, or distorted faces
                              </span>
                              . Real human faces are rejected by the safety
                              filter.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                    {model.enablePrompt && (
                      <div className="space-y-1.5">
                        <label className="text-[15px] md:text-base font-bold text-secondary-foreground block">
                          Enter Prompt: <span className="text-red-500">*</span>
                        </label>
                        <Textarea
                          name="prompt"
                          id="prompt"
                          className="w-full bg-background border-border rounded-xl p-3 text-[13px] min-h-[100px] lg:min-h-[120px] text-foreground placeholder:text-muted-foreground focus:border-primary/50 transition-all resize-none leading-relaxed"
                          placeholder="Describe the video you want to generate..."
                          required
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                        />
                      </div>
                    )}

                    {model.provider === "openrouter" ? (
                      <div className="space-y-4">
                        {(model?.mediaCapabilities?.image?.startFrame ||
                          model?.mediaCapabilities?.image?.endFrame) &&
                          model?.mediaCapabilities?.image?.multipleImages && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="relative flex items-center gap-2 cursor-help w-max mb-2">
                                  <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 transition-colors hover:bg-primary/20">
                                    <Info className="h-3.5 w-3.5 text-primary" />
                                  </div>
                                  <span className="text-[13px] font-semibold text-primary transition-colors">
                                    Image Input Modes Guide
                                  </span>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent
                                side="top"
                                align="start"
                                className="w-[320px] p-4 z-50"
                              >
                                <p className="font-bold mb-3 text-foreground text-[14px]">
                                  Image Input Modes
                                </p>
                                <div className="space-y-3 text-[12px]">
                                  <p className="text-muted-foreground leading-relaxed">
                                    <span className="font-semibold text-foreground block mb-1">
                                      🎯 Start + End Frame
                                    </span>
                                    Anchors the video to your exact images. Best
                                    for preserving identity.
                                  </p>
                                  <p className="text-muted-foreground leading-relaxed">
                                    <span className="font-semibold text-foreground block mb-1">
                                      🖼 Reference Images
                                    </span>
                                    Loose visual guidance for style or
                                    character. Cannot be combined with frames.
                                  </p>
                                </div>
                              </TooltipContent>
                            </Tooltip>
                          )}

                        {model?.mediaCapabilities?.image?.startFrame && (
                          <UploaderAccordion
                            count={Number(!!startFrameEntry)}
                            max={1}
                            title="Start Frame"
                            description="Input image for image-to-video generation (first frame). Cannot be combined with reference images."
                            required={
                              model?.mediaCapabilities?.image?.acceptsInput &&
                              !model?.mediaCapabilities?.image?.optional
                            }
                            isOpen={isStartFrameOpen}
                            onToggle={() =>
                              setIsStartFrameOpen(!isStartFrameOpen)
                            }
                            hasValue={!!startFrameEntry}
                            onRemove={() => removeStartFrame()}
                            disabled={images.length > 0}
                          >
                            <SingleFrameUploader
                              label="Start Frame"
                              required={
                                !model?.mediaCapabilities?.image?.optional
                              }
                              value={null}
                              onFileSelect={(file) => addStartFrame(file)}
                              uploadEntry={startFrameEntry}
                              onChange={() => removeStartFrame()}
                            />
                          </UploaderAccordion>
                        )}

                        {model?.mediaCapabilities?.image?.endFrame && (
                          <UploaderAccordion
                            count={Number(!!endFrameEntry)}
                            max={1}
                            title="End Frame"
                            description="Input image for last frame generation. Only works if a first frame image is also provided."
                            required={
                              model?.mediaCapabilities?.image?.acceptsInput &&
                              !model?.mediaCapabilities?.image?.optional
                            }
                            isOpen={isEndFrameOpen}
                            onToggle={() => setIsEndFrameOpen(!isEndFrameOpen)}
                            hasValue={!!endFrameEntry}
                            onRemove={() => removeEndFrame()}
                            disabled={images.length > 0}
                          >
                            <SingleFrameUploader
                              label="End Frame"
                              required={
                                !model?.mediaCapabilities?.image?.optional
                              }
                              value={null}
                              onFileSelect={(file) => addEndFrame(file)}
                              uploadEntry={endFrameEntry}
                              onChange={() => removeEndFrame()}
                            />
                          </UploaderAccordion>
                        )}

                        {model?.mediaCapabilities?.image?.multipleImages && (
                          <UploaderAccordion
                            count={images.length}
                            max={model?.mediaCapabilities?.image?.maxInputImages ?? 9}
                            title="Reference Images"
                            description="Reference images for character consistency, style guidance, and scene composition. Cannot be used together with first/last frame images. You can reference them in your prompt as [Image1], [Image2], etc."
                            required={
                              model?.mediaCapabilities?.image?.acceptsInput &&
                              !model?.mediaCapabilities?.image?.optional
                            }
                            isOpen={isRefImagesOpen}
                            onToggle={() =>
                              setIsRefImagesOpen(!isRefImagesOpen)
                            }
                            hasValue={images.length > 0}
                            onRemove={() => clearAll()}
                            disabled={!!startFrameEntry || !!endFrameEntry}
                          >
                            <MultiImageUploader
                              maxCount={
                                model?.mediaCapabilities?.image
                                  ?.maxInputImages ?? 9
                              }
                              values={[]}
                              onFilesSelect={(files) => addImages(files, model)}
                              uploadEntries={images}
                              onRemove={(idx) => removeImage(idx)}
                              onChange={() => {}}
                              file="videomodel"
                            />
                          </UploaderAccordion>
                        )}

                        {!model?.mediaCapabilities?.image?.multipleImages &&
                          !model?.mediaCapabilities?.image?.startFrame &&
                          !model?.mediaCapabilities?.image?.endFrame &&
                          (model?.mediaCapabilities?.image?.acceptsInput ||
                            model?.mediaCapabilities?.image?.optional) && (
                            <UploaderAccordion
                              count={images.length}
                              max={1}
                              title="Reference Image"
                              description="Optional reference image for the generation."
                              isOpen={isSingleImageOpen}
                              onToggle={() =>
                                setIsSingleImageOpen(!isSingleImageOpen)
                              }
                              hasValue={images.length > 0}
                              onRemove={() => clearAll()}
                            >
                              <MultiImageUploader
                                maxCount={1}
                                values={[]}
                                onFilesSelect={(files) =>
                                  addImages(files, model)
                                }
                                uploadEntries={images}
                                onRemove={(idx) => removeImage(idx)}
                                onChange={() => {}}
                                file="videomodel"
                              />
                            </UploaderAccordion>
                          )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {(model?.mediaCapabilities?.image?.acceptsInput ||
                          model?.mediaCapabilities?.image?.optional) &&
                          !model?.mediaCapabilities?.image?.multipleImages && (
                            <UploaderAccordion
                              count={images.length}
                              max={1}
                              title="Upload Image"
                              description={
                                model?.mediaCapabilities?.image?.acceptsInput &&
                                !model?.mediaCapabilities?.image?.optional
                                  ? "Required reference image for the generation."
                                  : "Optional reference image for the generation."
                              }
                              required={
                                model?.mediaCapabilities?.image?.acceptsInput &&
                                !model?.mediaCapabilities?.image?.optional
                              }
                              isOpen={isSingleImageOpen}
                              onToggle={() =>
                                setIsSingleImageOpen(!isSingleImageOpen)
                              }
                              hasValue={images.length > 0}
                              onRemove={() => clearAll()}
                            >
                              <MultiImageUploader
                                maxCount={1}
                                values={[]}
                                onFilesSelect={(files) =>
                                  addImages(files, model)
                                }
                                uploadEntries={images}
                                onRemove={(idx) => removeImage(idx)}
                                onChange={() => {}}
                                file="videomodel"
                              />
                            </UploaderAccordion>
                          )}

                        {model?.mediaCapabilities?.image?.multipleImages && (
                          <UploaderAccordion
                            count={images.length}
                            max={model?.mediaCapabilities?.image?.maxInputImages ?? 9}
                            title="Reference Images"
                            description="Upload multiple reference images"
                            required={
                              model?.mediaCapabilities?.image?.acceptsInput &&
                              !model?.mediaCapabilities?.image?.optional
                            }
                            isOpen={isRefImagesOpen}
                            onToggle={() =>
                              setIsRefImagesOpen(!isRefImagesOpen)
                            }
                            hasValue={images.length > 0}
                            onRemove={() => clearAll()}
                            disabled={!!startFrameEntry || !!endFrameEntry}
                          >
                            <MultiImageUploader
                              maxCount={
                                model?.mediaCapabilities?.image
                                  ?.maxInputImages ?? 4
                              }
                              values={[]}
                              onFilesSelect={(files) => addImages(files, model)}
                              uploadEntries={images}
                              onRemove={(idx) => removeImage(idx)}
                              onChange={() => {}}
                              file="videomodel"
                            />
                          </UploaderAccordion>
                        )}

                        {model?.mediaCapabilities?.image?.startFrame && (
                          <UploaderAccordion
                            count={Number(!!startFrameEntry)}
                            max={1}
                            title="Start Frame"
                            description="Optional start frame for the video."
                            required={
                              model?.mediaCapabilities?.image?.acceptsInput &&
                              !model?.mediaCapabilities?.image?.optional
                            }
                            isOpen={isStartFrameOpen}
                            onToggle={() =>
                              setIsStartFrameOpen(!isStartFrameOpen)
                            }
                            hasValue={!!startFrameEntry}
                            onRemove={() => removeStartFrame()}
                            disabled={images.length > 0}
                          >
                            <SingleFrameUploader
                              label="Start Frame"
                              required={
                                !model?.mediaCapabilities?.image?.optional
                              }
                              value={null}
                              onFileSelect={(file) => addStartFrame(file)}
                              uploadEntry={startFrameEntry}
                              onChange={() => removeStartFrame()}
                            />
                          </UploaderAccordion>
                        )}

                        {model?.mediaCapabilities?.image?.endFrame && (
                          <UploaderAccordion
                            count={Number(!!endFrameEntry)}
                            max={1}
                            title="End Frame"
                            description="Last frame of the video"
                            required={
                              model?.mediaCapabilities?.image?.acceptsInput &&
                              !model?.mediaCapabilities?.image?.optional
                            }
                            isOpen={isEndFrameOpen}
                            onToggle={() => setIsEndFrameOpen(!isEndFrameOpen)}
                            hasValue={!!endFrameEntry}
                            onRemove={() => removeEndFrame()}
                            disabled={images.length > 0}
                          >
                            <SingleFrameUploader
                              label="End Frame"
                              required={
                                !model?.mediaCapabilities?.image?.optional
                              }
                              value={null}
                              onFileSelect={(file) => addEndFrame(file)}
                              uploadEntry={endFrameEntry}
                              onChange={() => removeEndFrame()}
                            />
                          </UploaderAccordion>
                        )}
                      </div>
                    )}

                    {/* ── VIDEO INPUT ── */}
                    {(model?.mediaCapabilities?.video?.acceptsInput ||
                      model?.mediaCapabilities?.video?.optional) && (
                      <div className="mt-4">
                        <UploaderAccordion
                          count={model?.mediaCapabilities?.video?.multipleVideos ? videos.length : video ? 1 : 0}
                          max={model?.mediaCapabilities?.video?.multipleVideos ? (model?.mediaCapabilities?.video?.maxInputVideos ?? 3) : 1}
                          title={
                            model?.mediaCapabilities?.video?.multipleVideos
                              ? "Upload Videos"
                              : "Upload Video"
                          }
                          description={
                            model?.mediaCapabilities?.video?.acceptsInput &&
                            !model?.mediaCapabilities?.video?.optional
                              ? "Required video input for generation."
                              : "Optional video input for generation."
                          }
                          required={
                            model?.mediaCapabilities?.video?.acceptsInput &&
                            !model?.mediaCapabilities?.video?.optional
                          }
                          isOpen={isVideoOpen}
                          onToggle={() => setIsVideoOpen(!isVideoOpen)}
                          hasValue={
                            model?.mediaCapabilities?.video?.multipleVideos
                              ? videos.length > 0
                              : !!video
                          }
                          onRemove={() =>
                            model?.mediaCapabilities?.video?.multipleVideos
                              ? trimVideos(0)
                              : video && removeVideo(video._abortKey)
                          }
                        >
                          {model?.mediaCapabilities?.video?.multipleVideos ? (
                            <MultiVideoUploader
                              maxCount={
                                model?.mediaCapabilities?.video
                                  ?.maxInputVideos ?? 3
                              }
                              onFilesSelect={(files) => addVideos(files, model)}
                              uploadEntries={videos}
                              onRemove={(idx) => removeVideo(idx)}
                            />
                          ) : (
                            <VideoUploader
                              model={model}
                              onFileSelect={(file) => addVideo(file)}
                              uploadEntry={video}
                            />
                          )}
                        </UploaderAccordion>
                      </div>
                    )}

                    {/* ── AUDIO INPUT ── */}
                    {(model?.mediaCapabilities?.audio?.acceptsInput ||
                      model?.mediaCapabilities?.audio?.optional) && (
                      <div className="mt-4">
                        <UploaderAccordion
                          count={model?.mediaCapabilities?.audio?.multipleAudios ? audios.length : audioEntry ? 1 : 0}
                          max={model?.mediaCapabilities?.audio?.multipleAudios ? (model?.mediaCapabilities?.audio?.maxInputAudios ?? 3) : 1}
                          title={
                            model?.mediaCapabilities?.audio?.multipleAudios
                              ? "Upload Audio Files"
                              : "Upload Audio"
                          }
                          description={
                            model?.mediaCapabilities?.audio?.acceptsInput &&
                            !model?.mediaCapabilities?.audio?.optional
                              ? "Required audio input for generation."
                              : "Optional audio input for generation."
                          }
                          required={
                            model?.mediaCapabilities?.audio?.acceptsInput &&
                            !model?.mediaCapabilities?.audio?.optional
                          }
                          isOpen={isAudioOpen}
                          onToggle={() => setIsAudioOpen(!isAudioOpen)}
                          hasValue={
                            model?.mediaCapabilities?.audio?.multipleAudios
                              ? audios.length > 0
                              : !!audioEntry
                          }
                          onRemove={() =>
                            model?.mediaCapabilities?.audio?.multipleAudios
                              ? trimAudios(0)
                              : audioEntry && removeAudio(audioEntry._abortKey)
                          }
                        >
                          {model?.mediaCapabilities?.audio?.multipleAudios ? (
                            <MultiAudioUploader
                              maxCount={
                                model?.mediaCapabilities?.audio
                                  ?.maxInputAudios ?? 3
                              }
                              onFilesSelect={(files) => addAudios(files, model)}
                              uploadEntries={audios}
                              onRemove={(idx) => removeAudio(idx)}
                            />
                          ) : (
                            <AudioUploader
                              model={model}
                              onFileSelect={(file) => addAudio(file)}
                              uploadEntry={audioEntry}
                            />
                          )}
                        </UploaderAccordion>
                      </div>
                    )}

                    {/* ── FILE INPUT ── */}
                    {(model?.mediaCapabilities?.file?.acceptsInput ||
                      model?.mediaCapabilities?.file?.optional) && (
                      <div className="mt-4">
                        <UploaderAccordion
                          count={hookAttachedFiles.length}
                          max={model?.mediaCapabilities?.file?.multipleFiles ? (model?.mediaCapabilities?.file?.maxInputFiles || 5) : 1}
                          title="Upload Document"
                          description={
                            model?.mediaCapabilities?.file?.acceptsInput &&
                            !model?.mediaCapabilities?.file?.optional
                              ? "Required document input for generation."
                              : "Optional document input for generation."
                          }
                          required={
                            model?.mediaCapabilities?.file?.acceptsInput &&
                            !model?.mediaCapabilities?.file?.optional
                          }
                          isOpen={isDocumentOpen}
                          onToggle={() => setIsDocumentOpen(!isDocumentOpen)}
                        >
                          <div className="flex flex-col items-center justify-center border-2 border-dashed border-border/60 rounded-xl p-8 hover:bg-secondary/20 transition-colors">
                            <input
                              type="file"
                              ref={documentFileInputRef}
                              onChange={async (e) => {
                                const files = Array.from(e.target.files || []);
                                if (!files.length) return;
                                addFiles(files, model);
                                if (documentFileInputRef.current) {
                                  documentFileInputRef.current.value = "";
                                }
                              }}
                              accept=".pdf,.doc,.docx,.txt,.rtf,.md,.csv,.json,.xml"
                              multiple={
                                !!model?.mediaCapabilities?.file?.multipleFiles
                              }
                              className="hidden"
                              id="videomodel-document-upload"
                            />
                            <label
                              htmlFor="videomodel-document-upload"
                              className="cursor-pointer flex flex-col items-center gap-3"
                            >
                              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                <Info className="w-5 h-5 text-primary" />
                              </div>
                              <div className="text-center">
                                <p className="text-sm font-semibold text-foreground">
                                  Click to upload document
                                  {model?.mediaCapabilities?.file
                                    ?.multipleFiles && "s"}
                                  {!!model?.mediaCapabilities?.file
                                    ?.multipleFiles &&
                                    hookAttachedFiles.length <
                                      (model.mediaCapabilities.file
                                        .maxInputFiles || 5) && (
                                      <span>
                                        {" "}
                                        (max{" "}
                                        {model.mediaCapabilities.file
                                          .maxInputFiles || 5}
                                        )
                                      </span>
                                    )}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {hookAttachedFiles.length} file(s) currently
                                  attached
                                </p>
                              </div>
                            </label>
                            {hookAttachedFiles.length > 0 && (
                              <div className="flex flex-col gap-2 mt-3 w-full">
                                {hookAttachedFiles.map((file, idx) => (
                                  <div
                                    key={idx}
                                    className="flex items-center gap-2.5 bg-secondary/30 rounded p-2 text-xs"
                                  >
                                    <span className="truncate flex-1 font-medium">
                                      {file.name}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => removeFile(idx)}
                                      className="text-red-500 hover:text-red-600 transition-colors px-1"
                                    >
                                      Remove
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </UploaderAccordion>
                      </div>
                    )}

                    {model?.settings?.length > 0 && (
                      <div className="mt-4 border border-border/60 rounded-xl bg-secondary/10 overflow-hidden transition-all duration-300">
                        <button
                          type="button"
                          onClick={() =>
                            setIsAdvancedExpanded(!isAdvancedExpanded)
                          }
                          className="flex items-center justify-between w-full p-3.5 text-left group outline-none hover:bg-secondary/30 transition-colors"
                        >
                          <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest group-hover:text-foreground transition-colors">
                            Advanced Settings
                          </p>
                          <ChevronDown
                            className={`w-4 h-4 text-muted-foreground group-hover:text-foreground transition-transform duration-300 ${isAdvancedExpanded ? "rotate-180" : ""}`}
                          />
                        </button>
                        {isAdvancedExpanded && (
                          <div className="p-4 pt-1 border-t border-border/40">
                            <ModelSettings
                              settings={modelSettings}
                              model={model}
                              onSettingsChange={handleSettingsChange}
                              showAdvancedSettings={true}
                              compact={true}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </form>
                ) : (
                  <div className="bg-background rounded-xl p-4 border border-border font-mono text-[11px] text-primary/80 leading-relaxed overflow-auto max-h-[360px]">
                    <pre>
                      {JSON.stringify(
                        {
                          prompt,
                          base64Video: video?.localPreview
                            ? "[media data]"
                            : null,
                          base64Image:
                            images.length > 0 ? "[media data]" : null,
                          settings: modelSettings,
                        },
                        null,
                        2,
                      )}
                    </pre>
                  </div>
                )}
              </div>
              <div className="mt-5 pt-4 border-t border-border flex gap-2 justify-end">
                <Button
                  type="button"
                  onClick={() => {
                    setPrompt("");
                    clearAll();
                    setModelSettings({});
                  }}
                  variant="outline"
                  className="px-4 py-2 text-[11px] rounded-xl hover:scale-105 transition-all"
                >
                  RESET
                </Button>
                <Button
                  form="pg-form"
                  type="submit"
                  disabled={
                    spinLoading || userLoading || isAnyUploading || hasAnyFailed
                  }
                  variant="gradient"
                  className="flex items-center gap-2 px-4 py-2 text-[11px] rounded-xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {spinLoading ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Play className="w-3 h-3 fill-current" />
                  )}
                  {userLoading
                    ? "Loading..."
                    : spinLoading
                      ? "Generating..."
                      : isAnyUploading
                        ? "Uploading..."
                        : hasAnyFailed
                          ? "Upload Failed"
                          : "RUN"}
                </Button>
              </div>
            </div>

            {/* OUTPUT CARD */}
            <div
              ref={outputCardRef}
              className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card flex flex-col"
            >
              <div className="flex items-center justify-between mb-4 md:mb-5">
                <div className="flex items-center gap-2">
                  <span className="text-lg md:text-xl font-bold text-foreground">
                    Output
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-primary text-[10px] font-bold bg-primary/10 border border-primary/20 uppercase">
                    VIDEO
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {output && (
                    <MediaActionsDropdown
                      output={output}
                      mediaType="video"
                      sourceType="model"
                      modelName={model?.name}
                      user={ctxUser}
                      onDownload={handleDownloadVideo}
                      onShare={handleShareVideo}
                    />
                  )}
                  {/* <div className="flex bg-secondary border border-border p-1 rounded-xl">
                        <button onClick={() => setOutputView("preview")} className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${outputView === "preview" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Preview</button>
                        <button onClick={() => setOutputView("json")} className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${outputView === "json" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>JSON</button>
                      </div> */}
                </div>
              </div>
              <div className="flex-1 flex flex-col">
                {outputView === "preview" ? (
                  output ? (
                    <div className="relative w-full animate-in fade-in zoom-in-95 duration-500">
                      <video
                        src={output}
                        controls
                        loop
                        autoPlay
                        playsInline
                        className="w-full rounded-xl"
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-3 py-10 lg:py-16 text-center h-full">
                      <Video
                        className={`w-10 h-10 transition-all duration-1000 ${spinLoading ? "animate-pulse text-primary" : "text-foreground/20"}`}
                      />
                      <div>
                        <p className="text-[14px] font-semibold text-foreground/60">
                          {spinLoading
                            ? "Generating video (this may take a while)..."
                            : "Output will be displayed here"}
                        </p>
                        {!spinLoading && (
                          <p className="text-[12px] text-muted-foreground/50 mt-1 max-w-[260px] mx-auto">
                            Fill in the inputs on the left and hit RUN to
                            preview the results.
                          </p>
                        )}
                      </div>
                    </div>
                  )
                ) : (
                  <div className="bg-background rounded-xl p-4 border border-border font-mono text-[11px] text-primary/80 leading-relaxed overflow-auto max-h-[360px]">
                    <pre>
                      {JSON.stringify(
                        {
                          url: output || null,
                          timestamp: new Date().toISOString(),
                        },
                        null,
                        2,
                      )}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ── EXAMPLES ── */}
        <section
          id="examples"
          ref={sectionRefs.examples}
          className="scroll-mt-48"
        >
          <div className="bg-card rounded-2xl border border-border shadow-xl overflow-hidden">
            <div className="p-6 md:p-8 border-b border-border">
              <h3 className="text-xl font-bold text-foreground">Examples</h3>
              <p className="text-muted-foreground text-[13px] mt-1 font-medium">
                Explore different use cases and parameter configurations
              </p>
            </div>
            <div className="p-6 md:p-8">
              {loading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div
                      key={i}
                      className="aspect-square rounded-xl bg-secondary/40 animate-pulse border border-border/40"
                    />
                  ))}
                </div>
              ) : model.examples?.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {model.examples.map((ex: any, idx: number) => {
                    const exMediaUrl =
                      ex.output?.media?.url || ex.image || ex.mediaUrl;
                    return (
                      <div
                        key={ex.id || idx}
                        onClick={() => {
                          setPrompt(ex.prompt || ex.example);
                          if (exMediaUrl) setOutput(exMediaUrl);
                          setTimeout(() => {
                            const el = outputCardRef.current;
                            if (el) {
                              const top =
                                el.getBoundingClientRect().top +
                                window.scrollY -
                                160;
                              window.scrollTo({ top, behavior: "smooth" });
                            }
                          }, 30);
                        }}
                        className="group relative rounded-xl overflow-hidden border border-border bg-background cursor-pointer hover:border-primary/50 transition-all duration-300 active:scale-95 shadow-md aspect-square"
                      >
                        {exMediaUrl ? (
                          <video
                            src={exMediaUrl}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-card to-background">
                            <Video className="w-6 h-6 text-muted-foreground/30 mb-2" />
                            <p className="text-[10px] text-muted-foreground/50 text-center line-clamp-2 font-medium px-2 italic">
                              &quot;{ex.prompt || ex.example}&quot;
                            </p>
                          </div>
                        )}
                        {/* Load into playground */}
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                          <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center shadow-lg shadow-primary/30 scale-90 group-hover:scale-100 transition-all">
                            <Play className="w-4 h-4 text-white ml-0.5" />
                          </div>
                        </div>
                        <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-[8px] font-black text-white uppercase tracking-wider">
                          VIDEO
                        </div>
                        {/* Download button */}
                        {exMediaUrl && (
                          <button
                            type="button"
                            aria-label="Download video example"
                            onClick={(e) => {
                              e.stopPropagation();
                              const ext =
                                exMediaUrl
                                  .split("?")[0]
                                  .split(".")
                                  .pop()
                                  ?.slice(0, 5) || "mp4";
                              const filename = `video-example-${idx + 1}.${ext}`;
                              const isExternal =
                                exMediaUrl.startsWith("http") &&
                                !exMediaUrl.includes(window.location.host);
                              const href = isExternal
                                ? `/api/download-proxy?url=${encodeURIComponent(exMediaUrl)}&filename=${filename}`
                                : exMediaUrl;
                              const a = document.createElement("a");
                              a.href = href;
                              a.download = filename;
                              a.click();
                            }}
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/60 backdrop-blur-sm hover:bg-primary text-white shadow"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-20 border border-dashed border-border rounded-2xl">
                  <p className="text-muted-foreground/40 text-[11px] uppercase font-black tracking-[0.5em]">
                    No examples yet...
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default VideoModelDetails;
