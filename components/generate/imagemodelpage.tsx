"use client";

import React, { useEffect, useState, useRef } from "react";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";
import {
  Copy,
  Sparkles,
  Play,
  BookOpen,
  Code,
  RefreshCw,
  ChevronDown,
  Download,
  Info,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import ModelSettings from "@/components/ModelSettings";
import { track } from "@/lib/analytics";
import { pollPrediction } from "@/lib/modelRun/pollPrediction";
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
import { Textarea } from "@/components/ui/textarea";
import { useSetCoinBalance } from "@/lib/userStore";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { fetchModelBySlug } from "@/services/models/modelServices";
import { useUser } from "@/app/context/UserContext";
import Image from "next/image";
import dynamic from "next/dynamic";
import { BackButton } from "@/components/ui/helper/backbutton";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/Icons";
import ModelApiDropdown from "@/components/ui/ModelApiDropdown";
import ModelShareButton from "@/components/ui/ModelShareButton";
import ModelPageSkeleton from "@/components/ui/ModelPageSkeleton";
import ModelNotFound from "@/components/generate/ModelNotFound";
import { trackActivity } from "@/lib/activity/client";

const ReactMarkdown = dynamic(
  () =>
    import("react-markdown").then((mod) => {
      const Component = mod.default as any;
      return ({ children, ...props }: any) => (
        <Component {...props}>{children}</Component>
      );
    }),
  { ssr: false },
);
const ImageWithAspectRatio = dynamic(
  () => import("@/components/ImageWithAspectRatio"),
  {
    ssr: false,
  },
);
// Multi-output result viewer (main image + thumbnail strip + lightbox).
// Only rendered when a generation returns more than one image — the
// single-image path above (ImageWithAspectRatio, with its editor) is
// unaffected and stays the default for every model that returns one image.
const ImageGallery = dynamic(() => import("@/components/ImageGallery"), {
  ssr: false,
});

export interface Model {
  id: string;
  name: string;
  description: string;
  modelType: string;
  type: "text" | "audio" | "image" | "video" | "vision";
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
  };
  supportsMultipleImages?: boolean;
  maxInputImages?: number;
  supportsStartFrame?: boolean;
  supportsEndFrame?: boolean;
  provider: string;
  examples: {
    prompt?: string;
    example?: string;
    id: string;
    image?: string;
    mediaUrl?: string;
    output?: { media?: { url?: string }; text?: string; answer?: string };
  }[];
  settings: any;
  organizationImage?: string;
  markdownreadme?: string;
  // Usage-based pricing fields
  inputTokenRate?: number;
  outputTokenRate?: number;
  baseImageRate?: number;
  baseResolution?: string;
  costPerSecond?: number;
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
  required,
  disabled,
}: any) => (
  <div
    className={`p-3 border border-border/60 rounded-xl bg-card transition-all duration-300 shadow-sm hover:shadow-md ${disabled ? "opacity-50 pointer-events-none" : ""}`}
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

const ImageModelDetails = ({
  initialModel,
}: {
  initialModel?: Model | null;
}) => {
  const [model, setModel] = useState<Model | null>(initialModel ?? null);
  const [isAdvancedExpanded, setIsAdvancedExpanded] = useState(true);
  const [output, setOutput] = useState<string | undefined>();
  // All image URLs from the current generation (multi-output models return >1).
  // `output` always mirrors `outputs[0]` — every existing single-image code path
  // (download/share/copy/JSON view/examples) is untouched and keeps using `output`.
  const [outputs, setOutputs] = useState<string[]>([]);
  // Which image the gallery is currently showing — drives download/share so
  // those actions follow the selected thumbnail instead of always the first.
  const [selectedOutputIndex, setSelectedOutputIndex] = useState<number>(0);
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(!initialModel);
  const type = "image";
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

  const [isSingleImageOpen, setIsSingleImageOpen] = useState(false);
  const [isRefImagesOpen, setIsRefImagesOpen] = useState(false);
  const [isStartFrameOpen, setIsStartFrameOpen] = useState(false);
  const [isEndFrameOpen, setIsEndFrameOpen] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [isAudioOpen, setIsAudioOpen] = useState(false);
  const [isDocumentOpen, setIsDocumentOpen] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [prompt, setPrompt] = React.useState("");
  const documentFileInputRef = useRef<HTMLInputElement>(null);
  const { user: checkUser, isLoadingUser: userLoading } = useUser();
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
  const outputCardRef = useRef<HTMLDivElement>(null);
  const inputCardRef = useRef<HTMLDivElement>(null);
  const [isButtonFixed, setIsButtonFixed] = useState(false);
  const [inputCardBounds, setInputCardBounds] = useState({ left: 0, width: 0 });
  const sectionRefs = {
    playground: useRef<HTMLDivElement>(null),
    examples: useRef<HTMLDivElement>(null),
    readme: useRef<HTMLDivElement>(null),
  };

  const setCoinBalance = useSetCoinBalance();
  const STORAGE_KEY_FORM = `generateImgForm_${slug}`;
  const isInitialized = useRef(false);
  const currentSlug = useRef(slug);
  const isLoadingData = useRef(false);
  const usedInitialModel = useRef(false);

  // Fix Run/Reset buttons to viewport bottom while form card is visible but extends below viewport
  useEffect(() => {
    const check = () => {
      const card = inputCardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      const extendsBelowViewport = rect.bottom > window.innerHeight;
      setIsButtonFixed(inView && extendsBelowViewport);
      setInputCardBounds({ left: rect.left, width: rect.width });
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check, { passive: true });
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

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
        const outText = matchingEx.output?.text || matchingEx.output?.answer;
        if (outUrl) setOutput(outUrl);
        else if (outText) setOutput(outText);
      } else if (!savedPrompt) {
        const firstEx = fetchedModel.examples[0];
        setPrompt(firstEx.prompt || firstEx.example || "");
        const outUrl =
          firstEx.output?.media?.url || firstEx.image || firstEx.mediaUrl;
        const outText = firstEx.output?.text || firstEx.output?.answer;
        if (outUrl) setOutput(outUrl);
        else if (outText) setOutput(outText);
      }
    }
  };

  // Fetch model
  useEffect(() => {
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

  /**
   * Poll an ASYNC image generation to completion.
   *
   * Most image providers stream the result back over SSE in the same request,
   * but task-based providers (Kie) accept the job and return only a task id —
   * image, not just video, is async there. Without this the JSON branch below
   * would stringify `{ async: true, predictionId }` straight into the output.
   *
   * Config mirrors the video/audio pollers, with a shorter budget: images finish
   * in seconds-to-a-minute, not ten minutes.
   */
  const pollForImage = async (
    predictionId: string,
  ): Promise<{ url: string; urls: string[] } | null> => {
    const outcome = await pollPrediction({
      baseUrl: process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL as string,
      predictionId,
      intervalMs: 3000,
      maxAttempts: 100, // 5 mins at 3s intervals
      sendJsonContentType: true,
      stopOnHttp404: true,
      swallowNetworkErrors: true,
      failedStatuses: ["failed", "error", "canceled", "cancelled"],
    });

    if (!outcome.ok) {
      if (outcome.reason === "failed" && outcome.error) {
        toast.error(outcome.error, { duration: 8000 });
      } else if (outcome.reason === "timedOut") {
        toast.error(
          "This generation is taking longer than expected. Check your assets in a few minutes.",
        );
      }
      return null;
    }

    const url = outcome.url as string;
    return { url, urls: outcome.urls?.length ? outcome.urls : [url] };
  };

  const handleOnSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setOutput("");
    setOutputs([]);
    setSelectedOutputIndex(0);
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
      const selectedFields = {
        image: uploadedImageUrls[0] || undefined,
        prompt: prompt || formObject.prompt || "",
        ...(model?.mediaCapabilities?.image?.multipleImages &&
          uploadedImageUrls.length > 0 && { images: uploadedImageUrls }),
        ...(model?.mediaCapabilities?.image?.startFrame &&
          uploadedStartFrameUrl && { startFrame: uploadedStartFrameUrl }),
        ...(model?.mediaCapabilities?.image?.endFrame &&
          uploadedEndFrameUrl && { endFrame: uploadedEndFrameUrl }),
        ...(hookAttachedFiles.length > 0 && { files: hookAttachedFiles }),
      };
      const modelSettingsWithSeed = modelSettings
        ? {
            ...modelSettings,
            seed: modelSettings.seed
              ? parseInt(modelSettings.seed as string, 10)
              : undefined,
          }
        : model.settings.reduce(
            (acc, setting) => {
              acc[setting.name] = setting.type === "integer" ? 0 : "";
              return acc;
            },
            {} as Record<string, any>,
          );

      track("GENERATE_CLICKED", {
        model_id: model?.id ?? "",
        model_type: "image",
        prompt_length: String(selectedFields.prompt ?? "").length,
      });
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModel/${model?.id}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            obj: selectedFields,
            settings: modelSettingsWithSeed,
            url: uploadedImageUrls[0] || undefined,
            video: uploadedVideoUrl || undefined,
            audio: uploadedAudioUrl || undefined,
            ...(uploadedImageUrls.length > 0 && { images: uploadedImageUrls }),
            ...(uploadedVideoUrls.length > 0 && { videos: uploadedVideoUrls }),
            ...(uploadedAudioUrls.length > 0 && { audios: uploadedAudioUrls }),
            ...(uploadedStartFrameUrl && { startFrame: uploadedStartFrameUrl }),
            ...(uploadedEndFrameUrl && { endFrame: uploadedEndFrameUrl }),
          }),
          credentials: "include",
        },
      );
      if (!response.ok) {
        const errorData = await response.json();
        if (/insufficient/i.test(errorData.message ?? "")) trackActivity("engage.paywall_shown", { reason: "insufficient_balance" });
        else trackActivity("engage.error_shown", { code: response.status === 429 ? "rate_limited" : "generation_failed" });
        toast.error(errorData.message || "Generation failed");
        setSpinLoading(false);
        return;
      }

      const contentType = response.headers.get("content-type");
      let generationSuccess = false;
      // Capture token usage returned by the backend for text models
      let responseUsage: { inputTokens?: number; outputTokens?: number } = {};

      if (contentType && contentType.includes("application/json")) {
        const responseData = await response.json();

        // ── ASYNC (task-based) image providers ───────────────────────────────
        // Kie accepts the job and returns a task id instead of the image, so the
        // result has to be polled. Handled before the generic JSON branch below,
        // which would otherwise JSON.stringify the envelope into the <img> src.
        // Falls through to the shared success path so the balance refresh and
        // saved-form cleanup still run, exactly as for a synchronous run.
        if (responseData.async && responseData.predictionId) {
          const polled = await pollForImage(responseData.predictionId);
          if (!polled) {
            setSpinLoading(false);
            return;
          }
          setOutputs(polled.urls);
          setOutput(polled.url);
          setSelectedOutputIndex(0);
          generationSuccess = true;
          setSpinLoading(false);
        } else if (responseData.success) {
          let finalOutput = "";
          if (typeof responseData.data === "string")
            finalOutput = responseData.data;
          else if (typeof responseData.output === "string")
            finalOutput = responseData.output;
          else if (responseData.output?.result)
            finalOutput = responseData.output.result;
          else if (responseData.data?.result)
            finalOutput = responseData.data.result;
          else if (responseData.url) finalOutput = responseData.url;
          else
            finalOutput = JSON.stringify(
              responseData.output || responseData.data || "",
            );

          // Capture usage data for text token billing
          if (responseData.usage) {
            responseUsage = {
              inputTokens:
                responseData.usage.inputTokens ||
                responseData.usage.prompt_tokens ||
                0,
              outputTokens:
                responseData.usage.outputTokens ||
                responseData.usage.completion_tokens ||
                0,
            };
          }

          setOutput(finalOutput);
          generationSuccess = true;
          setSpinLoading(false);
        } else {
          toast.error(
            responseData.message || responseData.error || "Generation failed",
          );
          setSpinLoading(false);
          return;
        }
      } else {
        // Handle SSE response format
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let imageUrl = "";
        let usageData: any = {};
        let buffer = ""; // Buffer for incomplete SSE messages

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            buffer += chunk;

            // Split by newlines and process complete lines
            const lines = buffer.split("\n");
            // Keep the last potentially incomplete line in buffer
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                try {
                  const data = JSON.parse(line.slice(6));

                  if (data.type === "preview") {
                    // INSTANT: Show preview image immediately
                    imageUrl = data.url;
                    usageData = data.usage || {};

                    // Multi-output: backend sends `urls` (full list) alongside the
                    // back-compat single `url` (= urls[0]). Models that still return
                    // one image just get a 1-element array — no behavior change.
                    const urls: string[] =
                      Array.isArray(data.urls) && data.urls.length > 0
                        ? data.urls
                        : imageUrl
                          ? [imageUrl]
                          : [];
                    setOutputs(urls);

                    // Display preview instantly - use URL directly
                    setOutput(imageUrl);
                    generationSuccess = true;
                    setSpinLoading(false);
                  }

                  if (data.type === "error") {
                    toast.error(data.error || "Generation failed");
                    setSpinLoading(false);
                    return;
                  }
                } catch {
                  // Ignore parse errors for incomplete SSE chunks
                }
              }
            }
          }
        }

        if (!generationSuccess) {
          toast.error(
            "Currently Model are not available, Please try after some time.",
          );
          setSpinLoading(false);
          return;
        }
      }

      // Paid generations are charged SERVER-SIDE now (runModel on the backend),
      // in the same request that produced the output, so the client no longer
      // calls a deduction endpoint (which could be skipped to pay nothing).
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
          if (userData && typeof userData.coinBalance !== "undefined")
            setCoinBalance(userData.coinBalance);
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

  const handleCopy = () => {
    if (output) {
      navigator.clipboard.writeText(output).then(
        () => toast.success("Output copied to clipboard"),
        () => toast.error("Failed to copy output"),
      );
    }
  };

  // The image download/share/save should act on — the currently selected
  // gallery thumbnail when there are multiple outputs, else the single output
  // (unchanged from before this feature existed).
  const activeOutput =
    outputs.length > 1 ? (outputs[selectedOutputIndex] ?? outputs[0]) : output;

  const handleDownloadImage = () => {
    if (!activeOutput) {
      toast.error("No output URL provided for download.");
      return;
    }
    try {
      // Compare real origins: a substring match treats e.g. media.rentprompts.com
      // as same-site, but the `download` attribute is ignored cross-origin.
      const isExternal =
        activeOutput.startsWith("http") &&
        new URL(activeOutput).origin !== window.location.origin;
      const format = modelSettings?.output_format || "png";
      const filename = `image-output.${format}`;
      const fetchUrl = isExternal
        ? `/api/download-proxy?url=${encodeURIComponent(activeOutput)}&filename=${filename}`
        : activeOutput;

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

  const handleShareImage = async () => {
    try {
      const isExternal =
        activeOutput.startsWith("http") && new URL(activeOutput).origin !== window.location.origin;
      const proxyUrl = isExternal
        ? `/api/download-proxy?url=${encodeURIComponent(activeOutput)}`
        : activeOutput;
      const response = await fetch(proxyUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      if (navigator.share) {
        try {
          const file = new File([blob], "shared-image.jpg", {
            type: blob.type,
          });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: "Check this out!",
              text: "Here's the image I generated.",
            });
            return;
          }
        } catch (shareError) {
          console.log("Web Share failed, trying clipboard");
        }
      }
      if (navigator.clipboard && navigator.clipboard.write) {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ [blob.type]: blob }),
          ]);
          toast.success("Image copied to clipboard!");
          return;
        } catch (clipboardError) {
          console.log("Clipboard copy failed");
        }
      }
      setTimeout(() => URL.revokeObjectURL(url), 100);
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
  if (!model) return <ModelNotFound kind="image model" />;

  const isFree =
    !model.cost &&
    !model.baseImageRate &&
    !model.outputTokenRate &&
    !model.inputTokenRate &&
    !model.costPerSecond;

  const getPriceLabel = () => {
    if (isFree) return "Free";
    if (model.baseImageRate)
      return `${Number(model.baseImageRate.toFixed(2))} joules / generation`;
    if (model.costPerSecond)
      return `${Number(model.costPerSecond.toFixed(2))} joules / second`;
    if (model.outputTokenRate || model.inputTokenRate)
      return `${Number((model.outputTokenRate || model.inputTokenRate || 0).toFixed(2))} joules / 1K tokens`;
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
            {/* Left: Icon + Title */}
            <div className="min-w-0 flex-1 flex items-start gap-4">
              <div className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-lg overflow-hidden border border-border bg-secondary">
                {model.organizationImage ? (
                  <Image
                    unoptimized
                    src={model.organizationImage}
                    alt={model.organization || "logo"}
                    width={48}
                    height={48}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Icons.logo className="h-6 w-6 text-primary fill-current" />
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

        {/* Model Controls Row */}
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
            {/* ── INPUT CARD ── */}
            <div
              ref={inputCardRef}
              className="card-border-enhanced rounded-lg px-3 md:px-6 pt-3 md:pt-6 shadow-xl bg-card"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4 md:mb-5">
                <span className="text-lg md:text-xl font-bold text-foreground">
                  Input
                </span>
              </div>

              {/* Body */}
              {inputView === "form" ? (
                <form
                  className="space-y-4"
                  id="pg-form"
                  onSubmit={handleOnSubmit}
                >
                  {/* Prompt field */}
                  {model.enablePrompt && (
                    <div className="space-y-1.5">
                      <label className="text-[15px] md:text-base font-bold text-secondary-foreground block">
                        Enter Prompt: <span className="text-red-500">*</span>
                      </label>
                      <Textarea
                        name="prompt"
                        id="prompt"
                        className="w-full bg-background border-border rounded-xl p-3 text-[13px] min-h-[100px] lg:min-h-[120px] text-foreground placeholder:text-muted-foreground focus:border-primary/50 transition-all resize-none leading-relaxed"
                        placeholder="Type your prompt here..."
                        required
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                      />
                    </div>
                  )}

                  {/* Image upload logic matching videomodelpage.tsx */}
                  <div className="space-y-4">
                    {/* Standard single-image input for non-OpenRouter models */}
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
                          onRemove={() => removeImage(0)}
                        >
                          <ImageUploader
                            model={model}
                            onFileSelect={(file) => addImages([file], model)}
                            uploadEntry={images[0]}
                            setBase64Image={() => {}} // kept for backward compat safety
                          />
                        </UploaderAccordion>
                      )}

                    {/* Multi-image input for models that support it */}
                    {model?.mediaCapabilities?.image?.multipleImages && (
                      <UploaderAccordion
                        count={images.length}
                        max={model?.mediaCapabilities?.image?.maxInputImages ?? 4}
                        title="Reference Images"
                        description="Upload multiple reference images"
                        required={
                          model?.mediaCapabilities?.image?.acceptsInput &&
                          !model?.mediaCapabilities?.image?.optional
                        }
                        isOpen={isRefImagesOpen}
                        onToggle={() => setIsRefImagesOpen(!isRefImagesOpen)}
                        hasValue={images.length > 0}
                        onRemove={() => clearAll()}
                        disabled={
                          !!uploadedStartFrameUrl || !!uploadedEndFrameUrl
                        }
                      >
                        <MultiImageUploader
                          maxCount={
                            model?.mediaCapabilities?.image?.maxInputImages ?? 4
                          }
                          values={[]}
                          onFilesSelect={(files) => addImages(files, model)}
                          uploadEntries={images}
                          onRemove={(idx) => removeImage(idx)}
                          onChange={() => {}}
                          file="imagemodel"
                        />
                      </UploaderAccordion>
                    )}

                    {/* Start frame */}
                    {model?.mediaCapabilities?.image?.startFrame && (
                      <UploaderAccordion
                        count={Number(!!uploadedStartFrameUrl || !!startFrameEntry)}
                        max={1}
                        title="Start Frame"
                        description="Optional start frame for the generation."
                        required={
                          model?.mediaCapabilities?.image?.acceptsInput &&
                          !model?.mediaCapabilities?.image?.optional
                        }
                        isOpen={isStartFrameOpen}
                        onToggle={() => setIsStartFrameOpen(!isStartFrameOpen)}
                        hasValue={!!uploadedStartFrameUrl || !!startFrameEntry}
                        onRemove={() => removeStartFrame()}
                        disabled={images.length > 0}
                      >
                        <SingleFrameUploader
                          label="Start Frame"
                          required={!model?.mediaCapabilities?.image?.optional}
                          value={null}
                          onFileSelect={(file) => addStartFrame(file)}
                          uploadEntry={startFrameEntry}
                          onChange={() => removeStartFrame()}
                        />
                      </UploaderAccordion>
                    )}

                    {/* End frame */}
                    {model?.mediaCapabilities?.image?.endFrame && (
                      <UploaderAccordion
                        count={Number(!!uploadedEndFrameUrl || !!endFrameEntry)}
                        max={1}
                        title="End Frame"
                        description="Last frame of the generation"
                        required={
                          model?.mediaCapabilities?.image?.acceptsInput &&
                          !model?.mediaCapabilities?.image?.optional
                        }
                        isOpen={isEndFrameOpen}
                        onToggle={() => setIsEndFrameOpen(!isEndFrameOpen)}
                        hasValue={!!uploadedEndFrameUrl || !!endFrameEntry}
                        onRemove={() => removeEndFrame()}
                        disabled={images.length > 0}
                      >
                        <SingleFrameUploader
                          label="End Frame"
                          required={!model?.mediaCapabilities?.image?.optional}
                          value={null}
                          onFileSelect={(file) => addEndFrame(file)}
                          uploadEntry={endFrameEntry}
                          onChange={() => removeEndFrame()}
                        />
                      </UploaderAccordion>
                    )}
                  </div>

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
                              model?.mediaCapabilities?.video?.maxInputVideos ??
                              3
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
                              model?.mediaCapabilities?.audio?.maxInputAudios ??
                              3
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

                  {/* Document upload */}
                  {(model?.mediaCapabilities?.file?.acceptsInput ||
                    model?.mediaCapabilities?.file?.optional) && (
                    <div className="space-y-4">
                      <UploaderAccordion
                        count={hookAttachedFiles.length}
                        max={model?.mediaCapabilities?.file?.multipleFiles ? (model?.mediaCapabilities?.file?.maxInputFiles || 5) : 1}
                        title="Upload Document(s)"
                        description={
                          model?.mediaCapabilities?.file?.acceptsInput &&
                          !model?.mediaCapabilities?.file?.optional
                            ? "Required document for the generation."
                            : "Optional document for the generation."
                        }
                        required={
                          model?.mediaCapabilities?.file?.acceptsInput &&
                          !model?.mediaCapabilities?.file?.optional
                        }
                        isOpen={isDocumentOpen}
                        onToggle={() => setIsDocumentOpen(!isDocumentOpen)}
                      >
                        <input
                          ref={documentFileInputRef}
                          type="file"
                          accept=".pdf,.doc,.docx,.txt,.rtf,.md,.csv,.json,.xml"
                          multiple={
                            !!model?.mediaCapabilities?.file?.multipleFiles
                          }
                          onChange={async (e) => {
                            const files = Array.from(e.target.files || []);
                            if (!files.length) return;
                            addFiles(files, model);
                            if (documentFileInputRef.current) {
                              documentFileInputRef.current.value = "";
                            }
                          }}
                          className="hidden"
                        />
                        {hookAttachedFiles.length > 0 ? (
                          <div className="flex flex-col gap-2 mt-3">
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
                            {!!model?.mediaCapabilities?.file?.multipleFiles &&
                              hookAttachedFiles.length <
                                (model.mediaCapabilities.file.maxInputFiles ||
                                  5) && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    documentFileInputRef.current?.click()
                                  }
                                  className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border border-dashed border-border hover:border-primary/50 text-xs text-muted-foreground transition-all mt-1"
                                >
                                  <span>+ Add Another Document</span>
                                </button>
                              )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              documentFileInputRef.current?.click()
                            }
                            className="w-full flex items-center justify-center gap-2 px-3 py-3 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background/40 text-sm text-muted-foreground transition-all"
                          >
                            <span>
                              Upload Document
                              {model?.mediaCapabilities?.file?.multipleFiles
                                ? "s"
                                : ""}
                              {model?.mediaCapabilities?.file?.multipleFiles &&
                                ` (max ${model.mediaCapabilities.file.maxInputFiles || 5})`}
                            </span>
                          </button>
                        )}
                      </UploaderAccordion>
                    </div>
                  )}

                  {/* Advanced settings */}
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

                  {!model.enablePrompt &&
                    !model?.mediaCapabilities?.image?.acceptsInput &&
                    !model?.mediaCapabilities?.image?.optional &&
                    model?.settings?.length === 0 && (
                      <p className="text-[12px] text-muted-foreground/60 italic">
                        This model does not require any input.
                      </p>
                    )}
                </form>
              ) : (
                <div className="bg-background rounded-xl p-4 border border-border font-mono text-[11px] text-primary/80 leading-relaxed overflow-auto max-h-[360px]">
                  <pre>
                    {JSON.stringify(
                      {
                        prompt,
                        base64Image: images.length > 0 ? "[media data]" : null,
                        settings: modelSettings,
                      },
                      null,
                      2,
                    )}
                  </pre>
                </div>
              )}

              {/* Placeholder — always keeps flex layout so card height never shifts */}
              <div
                className={`mt-5 pt-4 pb-3 md:pb-6 border-t border-border flex gap-2 justify-end${isButtonFixed ? " invisible pointer-events-none" : ""}`}
              >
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
                  className="flex items-center gap-2 px-4 py-2 text-[11px] rounded-xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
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
              {/* Fixed overlay — confined to left card width/position */}
              {isButtonFixed && (
                <div
                  className="fixed bottom-0 z-40 bg-background border-t px-4 py-3 flex gap-2 justify-end shadow-lg"
                  style={{
                    left: `${inputCardBounds.left}px`,
                    width: `${inputCardBounds.width}px`,
                  }}
                >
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
                      spinLoading ||
                      userLoading ||
                      isAnyUploading ||
                      hasAnyFailed
                    }
                    variant="gradient"
                    className="flex items-center gap-2 px-4 py-2 text-[11px] rounded-xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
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
              )}
            </div>

            {/* ── OUTPUT CARD ── */}
            <div
              ref={outputCardRef}
              className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card flex flex-col min-w-0"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4 md:mb-5">
                <div className="flex items-center gap-2">
                  <span className="text-lg md:text-xl font-bold text-foreground">
                    Output
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-primary text-[10px] font-bold bg-primary/10 border border-primary/20 uppercase">
                    {model.type === "text"
                      ? "TEXT"
                      : model.type === "audio"
                        ? "AUDIO"
                        : model.type === "video"
                          ? "VIDEO"
                          : "IMAGE"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {output && model.type !== "text" && (
                    <MediaActionsDropdown
                      output={activeOutput}
                      mediaType="image"
                      sourceType="model"
                      modelName={model?.name}
                      user={checkUser}
                      onDownload={handleDownloadImage}
                      onShare={handleShareImage}
                    />
                  )}
                  {output && model.type === "text" && (
                    <button
                      onClick={handleCopy}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-lg border border-border bg-secondary hover:bg-secondary/80 transition-all"
                    >
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </button>
                  )}
                  {/* <div className="flex bg-secondary border border-border p-1 rounded-xl">
                        <button onClick={() => setOutputView("preview")} className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${outputView === "preview" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>Preview</button>
                        <button onClick={() => setOutputView("json")} className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${outputView === "json" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>JSON</button>
                      </div> */}
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 flex flex-col min-w-0">
                {outputView === "preview" ? (
                  output ? (
                    model.type === "text" ? (
                      <div className="relative w-full flex-1 overflow-y-auto no-scrollbar max-h-[500px] animate-in fade-in duration-500 rounded-xl bg-background border border-border p-4">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          rehypePlugins={[rehypeSanitize]}
                          components={{
                            p: ({ children }) => (
                              <p className="mb-3 text-[13px] leading-relaxed text-foreground/90">
                                {children}
                              </p>
                            ),
                            h1: ({ children }) => (
                              <h1 className="text-xl font-bold mb-3 text-foreground">
                                {children}
                              </h1>
                            ),
                            h2: ({ children }) => (
                              <h2 className="text-lg font-bold mb-2 text-foreground">
                                {children}
                              </h2>
                            ),
                            h3: ({ children }) => (
                              <h3 className="text-base font-bold mb-2 text-foreground">
                                {children}
                              </h3>
                            ),
                            code: ({ children, className }) =>
                              className ? (
                                <code className="block bg-secondary/50 rounded-lg p-3 text-[11px] font-mono overflow-auto my-2">
                                  {children}
                                </code>
                              ) : (
                                <code className="bg-secondary/50 rounded px-1.5 py-0.5 text-[11px] font-mono text-primary">
                                  {children}
                                </code>
                              ),
                            ul: ({ children }) => (
                              <ul className="list-disc list-inside mb-3 space-y-1 text-[13px] text-foreground/90">
                                {children}
                              </ul>
                            ),
                            ol: ({ children }) => (
                              <ol className="list-decimal list-inside mb-3 space-y-1 text-[13px] text-foreground/90">
                                {children}
                              </ol>
                            ),
                            strong: ({ children }) => (
                              <strong className="font-bold text-foreground">
                                {children}
                              </strong>
                            ),
                          }}
                        >
                          {output}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <div
                        className={`relative w-full min-w-0 flex-1 flex flex-col animate-in fade-in zoom-in-95 duration-500 rounded-xl ${
                          outputs.length > 1
                            ? "overflow-x-hidden overflow-y-visible"
                            : "overflow-hidden"
                        }`}
                      >
                        {outputs.length > 1 ? (
                          <>
                            <ImageGallery
                              images={outputs}
                              currentIndex={selectedOutputIndex}
                              onIndexChange={setSelectedOutputIndex}
                            />
                            <ImageWithAspectRatio
                              imageSrc={output ?? ""}
                              images={outputs}
                              initialIndex={selectedOutputIndex}
                              onIndexChange={setSelectedOutputIndex}
                              hidePreview
                            />
                          </>
                        ) : (
                          <ImageWithAspectRatio imageSrc={output} />
                        )}
                      </div>
                    )
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-3 py-10 lg:py-16 text-center h-full">
                      <Sparkles
                        className={`w-10 h-10 transition-all duration-1000 ${spinLoading ? "animate-spin text-primary" : "text-foreground/20"}`}
                      />
                      <div>
                        <p className="text-[14px] font-semibold text-foreground/60">
                          {spinLoading
                            ? `Generating ${model.type} (this may take a while)...`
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
                          output: output || null,
                          ...(outputs.length > 1 && { outputs }),
                          type: model.type,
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
          <div className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card flex flex-col">
            <div className="pb-2 md:pb-2 border-b border-border">
              <h3 className="text-xl font-bold text-foreground">Examples</h3>
              <p className="text-muted-foreground text-[13px] mt-1 font-medium">
                Explore different use cases and parameter configurations
              </p>
            </div>
            <div className="py-4 md:py-6">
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
                    const exText = ex.output?.text || ex.output?.answer;
                    return (
                      <div
                        key={ex.id || idx}
                        onClick={() => {
                          setPrompt(ex.prompt || ex.example || "");
                          if (exMediaUrl) setOutput(exMediaUrl);
                          else if (exText) setOutput(exText);
                          else setOutput(undefined);
                          // Scroll directly to the output card so it's always visible
                          // regardless of screen size (stacked layout on mobile needs this)
                          setTimeout(() => {
                            const el = outputCardRef.current;
                            if (el) {
                              const offset = 160;
                              const top =
                                el.getBoundingClientRect().top +
                                window.scrollY -
                                offset;
                              window.scrollTo({ top, behavior: "smooth" });
                            }
                          }, 30);
                        }}
                        className="group relative aspect-square rounded-xl overflow-hidden border border-border bg-background cursor-pointer hover:border-primary/50 transition-all duration-300 active:scale-95 shadow-md"
                      >
                        {exMediaUrl ? (
                          <Image
                            unoptimized
                            src={exMediaUrl}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-700"
                            alt="example"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-card to-background">
                            <BookOpen className="w-6 h-6 text-muted-foreground/30 mb-2" />
                            <p className="text-[10px] text-muted-foreground/50 text-center line-clamp-4 font-medium px-2 italic leading-relaxed">
                              {exText
                                ? exText.slice(0, 120) +
                                  (exText.length > 120 ? "..." : "")
                                : `"${ex.prompt || ex.example}"`}
                            </p>
                          </div>
                        )}
                        <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-[8px] font-black text-white uppercase tracking-wider">
                          {model.type}
                        </div>
                        {/* Download button — stops propagation so click doesn't load into playground */}
                        {exMediaUrl && (
                          <button
                            type="button"
                            aria-label="Download example"
                            onClick={(e) => {
                              e.stopPropagation();
                              const isExternal =
                                exMediaUrl.startsWith("http") && new URL(exMediaUrl).origin !== window.location.origin;
                              const ext =
                                exMediaUrl
                                  .split("?")[0]
                                  .split(".")
                                  .pop()
                                  ?.slice(0, 5) || "png";
                              const filename = `example-${idx + 1}.${ext}`;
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
                        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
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

        {/* ── README ── */}
        {/* <section id="readme" ref={sectionRefs.readme} className="scroll-mt-48">
              <div className="mb-8">
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground mb-2 block">DOCUMENTATION</span>
                <h2 className="text-3xl font-bold text-foreground tracking-tight">Product Guide</h2>
              </div>

              <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-xl hover:border-primary/20 transition-all duration-700">
                <div className="grid grid-cols-1 lg:grid-cols-2">
                  <div className="p-8 md:p-12 flex flex-col justify-center gap-8">
                    <div className="space-y-5">
                      <h3 className="text-3xl md:text-4xl font-black text-foreground leading-[1.1] tracking-tight capitalize">
                        {model.name} <br />
                        <span className="text-primary">AI {model.type.charAt(0).toUpperCase() + model.type.slice(1)} Model</span>
                      </h3>
                      <p className="text-muted-foreground text-[15px] leading-relaxed max-w-md font-medium first-letter:uppercase">{model.description}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/5 px-3 py-0.5 text-[11px] font-semibold text-muted-foreground">Commercial use</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-3 py-0.5 text-[11px] font-semibold text-muted-foreground uppercase">{model.provider}</span>
                    </div>
                  </div>
                  <div className="relative min-h-[280px] lg:min-h-full overflow-hidden group">
                    <img
                      src={model?.examples?.[0]?.image || model?.examples?.[0]?.mediaUrl || "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1010&auto=format&fit=crop"}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-[8000ms]"
                      alt="guide"
                    />
                    <div className="absolute inset-0 bg-gradient-to-l from-card/10 to-card/70" />
                    <div className="absolute bottom-6 left-6 right-6 p-5 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30">
                          <Sparkles className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="text-[13px] font-bold text-white capitalize">{model.name} Pro API</h4>
                          <p className="text-[11px] text-white/50 font-medium">Engineered for production workflows</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {model.markdownreadme && (
                <div className="mt-10 p-8 md:p-12 bg-card rounded-2xl border border-border">
                  <div className="prose prose-invert max-w-none prose-headings:text-foreground prose-strong:text-foreground prose-a:text-primary">
                    <ReactMarkdown>{model.markdownreadme}</ReactMarkdown>
                  </div>
                </div>
              )}
            </section> */}

        {/* ── CAPABILITIES ── */}
        {/* <section className="scroll-mt-48">
              <div className="flex items-center justify-between mb-12 px-4 md:px-0">
                <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-border" />
                <span className="px-10 text-[10px] font-black uppercase tracking-[0.5em] text-muted-foreground/50 leading-none">CORE CAPABILITIES</span>
                <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-border" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { icon: <Share2 className="w-5 h-5" />, title: "Vector Art", description: "Industry-leading SVG output with precise node control for infinite scalability." },
                  { icon: <Maximize2 className="w-5 h-5" />, title: "High-res Raster", description: "Hyper-realistic textures and neural upscaling reaching up to 8K resolution." },
                  { icon: <Sparkles className="w-5 h-5" />, title: "Consistent Sets", description: "Generate entire icon families with strictly unified visual weight." },
                  { icon: <RefreshCw className="w-5 h-5" />, title: "Latent Reframing", description: "Intelligently expand aspect ratios without losing semantic detail." },
                ].map((cap, i) => (
                  <div key={i} className="group p-8 rounded-2xl bg-card border border-border hover:border-primary/20 transition-all duration-500 hover:shadow-2xl hover:-translate-y-1">
                    <div className="w-12 h-12 rounded-2xl bg-secondary border border-border flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 mb-8 shadow-xl">
                      {cap.icon}
                    </div>
                    <h4 className="text-[17px] font-bold text-foreground mb-4 tracking-tight">{cap.title}</h4>
                    <p className="text-[14px] text-muted-foreground font-medium leading-[1.6] group-hover:text-foreground/70 transition-colors">{cap.description}</p>
                  </div>
                ))}
              </div>
            </section> */}
      </main>
    </div>
  );
};

export default ImageModelDetails;
