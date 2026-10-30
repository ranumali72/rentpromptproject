"use client";

import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";
import { trackActivity } from "@/lib/activity/client";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { motion, AnimatePresence } from "framer-motion";
// surprisePromptsData loaded lazily on first use to avoid bundling ~100KB on every page
import {
  ImageIcon,
  Type,
  Palette,
  Plus,
  Send,
  Loader2,
  Mic,
  Volume2,
  Zap,
  MoreVertical,
  HelpCircle,
  Settings,
  Swords,
  LayoutGrid,
  Music,
  Video,
  Sparkles,
  Copy,
  Download,
  MessageSquare,
  ChevronDown,
  Shuffle,
  RefreshCw,
  Wand2,
  Play,
  Pause,
  ExternalLink,
  Pin,
  Pencil,
  Share2,
  Upload,
  Search,
  X,
  Settings2,
  Bookmark,
  Globe,
  SquarePen,
  ArrowRight,
  Menu,
  FileText,
  CheckCircle2,
  FolderOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { compressImage } from "@/lib/imageUtils";
import {
  fetchModelBySlug,
  fetchModelsByType,
} from "@/services/models/modelServices";
import ModelSettings from "@/components/ModelSettings";
import ImageUploader from "@/components/ui/ImageUploader";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { pollPrediction } from "@/lib/modelRun/pollPrediction";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { BackButton } from "@/components/ui/helper/backbutton";
import { MultiGenHistorySidebar } from "./MultiGenHistorySidebar";
import ChatShareButton from "./ChatShareButton";
import {
  getMultiGenChats,
  getMultiGenChatById,
  createMultiGenChat,
  updateMultiGenChat,
  deleteMultiGenChat,
  MultiGenChat,
} from "@/services/chats/multiGenChatServices";
import { uploadChatImages } from "@/services/chats/chatImageService";
import { useMediaUploadState } from "@/hooks/useMediaUploadState";
import { useSetCoinBalance } from "@/lib/userStore";
import {
  useStartGeneration,
  useCompleteGeneration,
  useFailGeneration,
  useClearGeneration,
  useSetCurrentViewingChatId,
  useUpdateGenerationChatId,
  useSetIsInFullChatMode,
} from "@/lib/backgroundGenerationStore";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
import {
  type MultiGenChat as MultiGenChatType,
  type Message as ServiceMessage,
} from "@/services/chats/multiGenChatServices";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { TextOutputFormatter } from "@/components/generate/TextOutputFormatter";
import { SaveMediaButton } from "@/components/SaveMediaButton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { CommunityRemixGallery } from "./CommunityRemixGallery";
import { PromptBattleArena } from "./PromptBattleArena";
import InfiniteDiscoverSection from "./InfiniteDiscoverSection";
import { PublishModal } from "@/components/ui/PublishModal";

// PromptSuggestions replaced by Reels + Masonry gallery in GeneratePageContent
import { StyleSelector } from "./StyleSelector";
import { MessageList } from "./MessageList";
import { ChatInputArea } from "./ChatInputArea";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { WebSearchSources } from "./WebSearchSources";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";

export type GenerationType = "text" | "image" | "audio" | "video";

// The per-tab model list and the selected model's details are the same public data
// every time this component mounts — on /generate's landing bar, then again on
// /generate/ai-chat after the landing bar hands a prompt over, and on every tab
// switch. They used to be re-downloaded (list, THEN details) each time before the
// composer had a model to send with. They now go through the app's React Query
// cache, so a remount / tab switch within MODEL_DATA_STALE_MS is served locally.
// Same requests (services/models/modelServices); a response that is not a valid
// payload is dropped from the cache so it is never reused.
const MODEL_DATA_STALE_MS = 60_000;

async function fetchModelsByTypeCached(queryClient: QueryClient, type: string) {
  const queryKey = ["generate-models-by-type", type, 1, 100];
  const res = await queryClient.fetchQuery({
    queryKey,
    queryFn: () => fetchModelsByType(type, 1, 100),
    staleTime: MODEL_DATA_STALE_MS,
  });
  const list = res?.data || res?.docs;
  if (!Array.isArray(list) || list.length === 0) {
    queryClient.removeQueries({ queryKey, exact: true });
  }
  return res;
}

async function fetchModelBySlugCached(queryClient: QueryClient, slug: string) {
  const queryKey = ["generate-model-by-slug", slug];
  const data = await queryClient.fetchQuery({
    queryKey,
    queryFn: () => fetchModelBySlug(slug),
    staleTime: MODEL_DATA_STALE_MS,
  });
  if (!data?.data) {
    queryClient.removeQueries({ queryKey, exact: true });
  }
  return data;
}

interface Model {
  id: string;
  name: string;
  description: string;
  modelInfo?: string | null;
  type: string;
  cost: number;
  commission: number;
  provider: string;
  examples: { example: string; id: string }[];
  settings: any;
  slug: string;
  enablePrompt?: boolean;
  mediaCapabilities?: {
    image?: {
      acceptsInput?: boolean;
      optional?: boolean;
      multipleImages?: boolean;
      maxInputImages?: number;
      startFrame?: boolean;
      endFrame?: boolean;
    };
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
  inputTokenRate?: number;
  outputTokenRate?: number;
  baseImageRate?: number;
  costPerSecond?: number;
  organizationImage?: string;
}

interface PinnedContext {
  id: string;
  type: string;
  content: string;
}

export interface Message {
  role: "user" | "assistant" | "system";
  content: any; // string for text, url/base64 for media
  // Every image URL for a multi-output image message (num_images > 1 on the
  // underlying model). `content` always mirrors `contentUrls[0]` — every
  // existing single-image code path (download/share/save/pin) is untouched
  // and keeps using `content`. Only ever set for type: "image" messages.
  contentUrls?: string[];
  type: GenerationType;
  modelName?: string;
  timestamp: number;
  attachments?: any[]; // Allow for both string[] and object[] for now to avoid breaking existing logic
  sources?: Array<{ title: string; url: string; snippet: string }>; // Web search sources
  outputFormat?: string; // Original generation format (e.g. 'png', 'jpeg', 'webp')
}

const tabs = [
  { id: "text", label: "Text", icon: Type },
  { id: "image", label: "Image", icon: ImageIcon },
  { id: "audio", label: "Audio", icon: Music },
  { id: "video", label: "Video", icon: Video },
];

// Helper function to sanitize messages for database storage
// Strips large base64 images to prevent payload size issues
// Backend content field is a textarea (expects string), not an object
const sanitizeMessagesForDB = (messages: Message[]): Message[] => {
  return messages.map((msg) => {
    if (msg.role === "user" && msg.content && typeof msg.content === "object") {
      // User message with images - convert to string content
      const content = msg.content as any;
      if (
        content.images ||
        content.image ||
        content.video ||
        content.audio ||
        content.files
      ) {
        const imageCount = content.images?.length || (content.image ? 1 : 0);
        const promptText = content.prompt || "";
        // Preserve real attachments (images + video + files) if already set on the message,
        // otherwise fall back to placeholder so the DB at least knows media was present
        const hasRealAttachments =
          msg.attachments && msg.attachments.some((a: any) => a.url || a.data);
        return {
          ...msg,
          // Only show prompt text. If no prompt, leave empty string (UI renders attachments instead).
          content: promptText,
          attachments: hasRealAttachments
            ? msg.attachments
            : [{ type: "image", url: "", name: `${imageCount} images` }],
        };
      }
    }
    return msg;
  });
};

interface MultiGenChatbotProps {
  isChatActive?: boolean;
  onChatStart?: () => void;
  onTabChange?: (setTab: (tab: GenerationType) => void) => void;
  initialChatId?: string | null; // For loading specific chat from URL
  landingBar?: boolean; // Render only the fixed-bottom input bar (for /generate landing page)
  inlineCentered?: boolean; // Render only the input bar inline (centered in document flow)
}

export const MultiGenChatbot = ({
  isChatActive = false,
  onChatStart,
  onTabChange,
  initialChatId,
  landingBar = false,
  inlineCentered = false,
}: MultiGenChatbotProps) => {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const urlType = searchParams.get("type") as GenerationType | null;
  const urlPrompt = searchParams.get("prompt");
  const urlModelId = searchParams.get("modelId");
  const urlWebSearch = searchParams.get("webSearch") === "true";

  const [activeTab, setActiveTab] = useState<GenerationType>(urlType || "text");
  const [models, setModels] = useState<any[]>([]);
  const [selectedModel, setSelectedModel] = useState<Model | null>(null);
  const [loadingModels, setLoadingModels] = useState(false);
  const [pinnedContexts, setPinnedContexts] = useState<PinnedContext[]>([]);
  const [showRemixGallery, setShowRemixGallery] = useState(false);
  const [showBattleArena, setShowBattleArena] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [showMobileSettings, setShowMobileSettings] = useState(false);
  const [showChatSearch, setShowChatSearch] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState("");
  const [publishData, setPublishData] = useState<any>(null);

  const router = useRouter();
  const { openModal } = useAuthModal();

  // Generation State
  const [prompt, setPrompt] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  // ── Media upload state (pre-upload on selection) ──────────────────────────
  const mediaState = useMediaUploadState();
  const {
    attachedImages,
    attachedVideos,
    attachedAudios,
    attachedFiles,
    startFramePreview: startFrame,
    endFramePreview: endFrame,
    isAnyUploading,
    hasAnyFailed,
    images: imageUploadEntries,
    videos: videoUploadEntries,
    audios: audioUploadEntries,
    files: fileUploadEntries,
    startFrame: startFrameEntry,
    endFrame: endFrameEntry,
    uploadedImageUrls,
    uploadedVideoUrls,
    uploadedAudioUrls,
    uploadedStartFrameUrl,
    uploadedEndFrameUrl,
    addImages,
    addVideos,
    addAudios,
    addFiles,
    addStartFrame,
    addEndFrame,
    restoreImages,
    restoreVideos,
    restoreAudios,
    restoreStartFrame,
    restoreEndFrame,
    restoreFiles,
    removeImage,
    removeVideo,
    removeAudio,
    removeFile,
    removeStartFrame,
    removeEndFrame,
    retryImage,
    retryVideo,
    retryAudio,
    retryStartFrame,
    retryEndFrame,
    disableImages,
    disableFiles,
    disableVideos,
    disableAudios,
    clearAll: clearAllMedia,
  } = mediaState;

  // Legacy booleans for backward-compat with ChatInputArea thumbnail display
  const isUploadingVideo = videoUploadEntries.some(
    (v) => v.status === "uploading",
  );
  const isUploadingAudio = audioUploadEntries.some(
    (a) => a.status === "uploading",
  );
  const isUploadingFile = fileUploadEntries.some(
    (f) => f.status === "uploading",
  );
  const [modelSettings, setModelSettings] = useState<Record<string, any>>({});
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showWarning, setShowWarning] = useState(true);

  useEffect(() => {
    setShowWarning(true);
  }, [selectedModel?.id]);

  const [isStreaming, setIsStreaming] = useState(false); // Tracks active text streaming
  const [webSearchEnabled, setWebSearchEnabled] = useState(urlWebSearch); // Toggle for web search
  const abortControllerRef = useRef<AbortController | null>(null); // For cancelling fetch requests
  const axiosCancelTokenRef = useRef<any>(null); // For cancelling axios requests
  const isCancelledRef = useRef(false); // Track if user cancelled generation
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  // Covers the window between the send click and isGenerating / navigation taking over.
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkUser, setCheckUser] = useState<any>(null);
  const { user: ctxUser, isLoadingUser } = useUser();
  const { requireAuth } = useAuthGuard();

  // Chat History State
  const [chats, setChats] = useState<MultiGenChat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  // A generation keeps running when the user switches chats, but its callbacks see stale
  // state. They read the chat on screen from this ref and only touch `messages` while it is
  // still the chat the generation belongs to; the turn is kept in pendingTurnRef so it can
  // be shown again if the user switches back before it is saved.
  const activeChatIdRef = useRef<string | null>(null);
  activeChatIdRef.current = activeChatId;
  const [generatingChatId, setGeneratingChatId] = useState<string | null>(null);
  const pendingTurnRef = useRef<{
    chatIdRef: { current: string | null };
    user: Message;
    userTimestamps: (number | undefined)[];
    assistant: Message | null;
  } | null>(null);
  const [isLoadingChats, setIsLoadingChats] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Close sidebar on mobile by default
  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  }, []);

  // ...unless we arrived from "My Chats", whose whole purpose is to land on the
  // history list. Runs after the mobile-close effect above, so it wins on mobile too.
  useEffect(() => {
    if (searchParams?.get("sidebar") === "open") setIsSidebarOpen(true);
  }, [searchParams]);

  // Background Generation Store Hooks
  const startBackgroundGeneration = useStartGeneration();
  const completeBackgroundGeneration = useCompleteGeneration();
  const failBackgroundGeneration = useFailGeneration();
  const clearBackgroundGeneration = useClearGeneration();
  const setCurrentViewingChatId = useSetCurrentViewingChatId();
  const updateGenerationChatId = useUpdateGenerationChatId();
  const setIsInFullChatMode = useSetIsInFullChatMode();
  const backgroundGenIdRef = useRef<string | null>(null);
  const autoGenStartedRef = useRef(false);
  // Guards the landing-bar → /generate/ai-chat redirect below (handleGenerateWrapper).
  // Unlike handleGenerate, that branch never flips `isGenerating`, so the Send button/
  // Enter key stay live for the whole router.push() transition — a double-click or a
  // held Enter key can fire it twice, producing two redirected navigations and, in turn,
  // two independent auto-gen effect runs (duplicate prompt bubble + duplicate request).
  const isRedirectingToChatRef = useRef(false);
  // True only for the /generate → /generate/ai-chat hand-off, so the send button's
  // spinner survives until this component unmounts with the page.
  const navigatingToChatRef = useRef(false);
  const intendedModelSlugRef = useRef<string | null>(null);
  const pendingRedirectSettingsRef = useRef<Record<string, any> | null>(null);

  // Sync activeChatId to store for banner visibility logic
  useEffect(() => {
    setCurrentViewingChatId(activeChatId);
  }, [activeChatId, setCurrentViewingChatId]);

  // Sync isChatActive to store - hide banner when in full chat mode
  useEffect(() => {
    setIsInFullChatMode(isChatActive);
  }, [isChatActive, setIsInFullChatMode]);

  // Handle URL params from /generate landing page redirect - just for initial prompt sync
  // Image handling is done in the auto-gen useEffect below to prevent race conditions

  // Track if chats have been loaded to prevent repeated API calls
  const hasLoadedChatsRef = useRef(false);

  // Load chats
  const loadChats = async () => {
    if (!checkUser?.id) return;
    setIsLoadingChats(true);
    try {
      const chatData = await getMultiGenChats(
        checkUser.id,
        50,
        "multigen-chatbot",
      );
      setChats(chatData.docs || []);
    } catch (error) {
      console.error("Failed to load chats", error);
      toast.error("Failed to load history");
    } finally {
      setIsLoadingChats(false);
    }
  };

  // Load chats only ONCE when user is first available (not on every checkUser update)
  useEffect(() => {
    if (checkUser?.id && !hasLoadedChatsRef.current) {
      hasLoadedChatsRef.current = true;
      loadChats();
    }
  }, [checkUser]);

  // Latched from searchParams, NOT window.location: on a client-side router.push()
  // (which is how "Pin as input" arrives here from a shared chat) window.location can
  // still hold the previous URL while this route first renders, so reading it at mount
  // saw no ?hasImages and let the reset below wipe the hand-off. useSearchParams is
  // always correct for the route being rendered. Latched during render — before any
  // effect runs — and sticky, so the guard survives the flag later disappearing.
  const hasMediaHandoffParam = searchParams?.get("hasImages") === "true";
  const arrivedWithMediaHandoffRef = useRef(false);
  if (hasMediaHandoffParam) arrivedWithMediaHandoffRef.current = true;

  // Reset to new chat state when entering from landing page (not in chat mode)
  // BUT don't reset if we have an initialChatId from URL, and preserve urlPrompt if present
  useEffect(() => {
    if (!isChatActive && !initialChatId) {
      setActiveChatId(null);
      setMessages([]);
      // setPrompt(""); // Don't clear to preserve suggested prompts
      // ...but never wipe media handed over from another page ("Pin as input" on a
      // shared chat). StrictMode re-fires this effect on the dev remount, i.e. AFTER
      // the restore below has run, so without this the composer comes up empty.
      if (!arrivedWithMediaHandoffRef.current) clearAllMedia();
      setPinnedContexts([]);
    }
  }, [isChatActive, initialChatId]);

  // Pre-fill prompt from URL (works in both landing and chat mode, with or without auth)
  useEffect(() => {
    if (urlPrompt) {
      setPrompt(urlPrompt);
    }
  }, [urlPrompt]);

  useEffect(() => {
    if (!isChatActive) return;

    const pendingSettings = sessionStorage.getItem("pendingGenerateSettings");
    if (!pendingSettings) return;

    try {
      pendingRedirectSettingsRef.current = JSON.parse(pendingSettings);
    } catch (error) {
      console.error("Failed to parse pending generate settings:", error);
      sessionStorage.removeItem("pendingGenerateSettings");
    }
  }, [isChatActive]);

  // When autoSend=true in URL but user is not logged in, prompt sign-in immediately.
  // Use ctxUser (not checkUser) so both the user value and isLoadingUser come from
  // the same context and update in the same render — avoids a one-render gap where
  // isLoadingUser=false but checkUser hasn't been synced yet, which would falsely
  // open the modal for logged-in users.
  useEffect(() => {
    const urlAutoSend = searchParams?.get("autoSend") === "true";
    if (urlAutoSend && urlPrompt && !isLoadingUser && !ctxUser) {
      openModal("signin");
    }
  }, [searchParams, urlPrompt, ctxUser, isLoadingUser]);

  // Load specific chat when initialChatId is provided (from URL params like background gen banner click)
  useEffect(() => {
    if (initialChatId && checkUser?.id) {
      const loadInitialChat = async () => {
        setIsLoadingMessages(true);
        try {
          const chat = await getMultiGenChatById(initialChatId);
          if (chat) {
            setActiveChatId(chat.id);
            setMessages(chat.messages || []);
          }
        } catch (err) {
          console.error("Failed to load initial chat:", err);
        } finally {
          setIsLoadingMessages(false);
        }
      };
      loadInitialChat();
    }
  }, [initialChatId, checkUser?.id]);

  // Auto-generation logic when entering from URL with prompt
  useEffect(() => {
    if (searchParams) {
      const urlMode = searchParams.get("mode");
      // Handle Deep Linking for Modes (Battle/Remix) - GLOBAL ACCESS (Auth not required to view)
      if (urlMode === "battle") {
        router.push("/generate/ai-chat/prompt-battle");
      }
      if (urlMode === "remix") {
        setShowRemixGallery(true);
      }
    }
  }, [searchParams]);

  // Landing-bar media restore. The big effect below only runs when isChatActive,
  // so media handed to /generate (e.g. "Pin as input" from a shared chat) was
  // written to sessionStorage and then never picked up — the composer looked empty
  // despite the success toast. This restores it into the landing composer, using
  // the same already-uploaded-URL contract as the chat-page path.
  const landingRestoreDoneRef = useRef(false);
  useEffect(() => {
    if (isChatActive || landingRestoreDoneRef.current) return;
    if (!arrivedWithMediaHandoffRef.current) return;


    const pending = sessionStorage.getItem("pendingChatImages");
    if (!pending) return;
    // Latch before restoring: StrictMode invokes this twice in dev, and without the
    // synchronous flip both passes run before state flushes and the image lands twice.
    landingRestoreDoneRef.current = true;
    try {
      const urls: string[] = JSON.parse(pending);
      if (urls.length > 0) restoreImages(urls);
    } catch (e) {
      console.error("Failed to parse pending images on /generate:", e);
    }
    // One-shot: a refresh shouldn't silently re-attach media the user removed.
    sessionStorage.removeItem("pendingChatImages");
  }, [isChatActive, restoreImages, hasMediaHandoffParam]);

  useEffect(() => {
    if (
      isChatActive &&
      searchParams &&
      !isGenerating &&
      messages.length === 0 &&
      !autoGenStartedRef.current &&
      checkUser
    ) {
      const urlPrompt = searchParams.get("prompt");
      const urlType = searchParams.get("type") as GenerationType;
      const urlModelId = searchParams.get("modelId");
      const urlModelSlug = searchParams.get("modelSlug");
      const urlWebSearch = searchParams.get("webSearch");
      // const urlMode = searchParams.get('mode'); // Mode handled in separate effect

      // 0. Sync Web Search setting
      if (urlWebSearch === "true") {
        setWebSearchEnabled(true);
      }

      // 1. Sync Tab — return early so the effect re-fires once the new tab's models are loaded
      if (urlType && urlType !== activeTab) {
        setActiveTab(urlType);
        return;
      }

      // 2. Sync Model — match by id (legacy) or slug (from reels)
      const needsModelSync =
        (urlModelId && urlModelId !== selectedModel?.id) ||
        (urlModelSlug && urlModelSlug !== selectedModel?.slug);

      if (needsModelSync) {
        const model = urlModelId
          ? models.find((m) => m.id === urlModelId)
          : models.find((m) => m.slug === urlModelSlug);
        if (model) {
          fetchFullModelDetails(model.slug);
          return; // Wait for model state to settle in next render
        }
      }

      if (pendingRedirectSettingsRef.current) {
        setModelSettings((prev) => ({
          ...prev,
          ...pendingRedirectSettingsRef.current,
        }));
        return;
      }

      // 3. Check for pending images, videos, audios, frames, and files
      const pendingImages = sessionStorage.getItem("pendingChatImages");
      const hasPendingImages =
        pendingImages && JSON.parse(pendingImages).length > 0;

      const pendingVideos = sessionStorage.getItem("pendingChatVideos");
      const hasPendingVideos =
        pendingVideos && JSON.parse(pendingVideos).length > 0;

      const pendingAudios = sessionStorage.getItem("pendingChatAudios");
      const hasPendingAudios =
        pendingAudios && JSON.parse(pendingAudios).length > 0;

      const pendingStartFrame = sessionStorage.getItem("pendingChatStartFrame");
      const hasPendingStartFrame = !!pendingStartFrame;

      const pendingEndFrame = sessionStorage.getItem("pendingChatEndFrame");
      const hasPendingEndFrame = !!pendingEndFrame;

      const pendingFiles = sessionStorage.getItem("pendingChatFiles");
      const hasPendingFiles =
        pendingFiles && JSON.parse(pendingFiles).length > 0;

      // 4. Pre-fill prompt — auto-submit when autoSend=true (set by /generate page)
      const urlAutoSend = searchParams.get("autoSend") === "true";

      if (
        (urlPrompt ||
          hasPendingImages ||
          hasPendingVideos ||
          hasPendingAudios ||
          hasPendingStartFrame ||
          hasPendingEndFrame ||
          hasPendingFiles) &&
        !selectedModel &&
        models.length === 0
      ) {
        // Models not loaded yet - wait for next render
        console.log("[AI-Chat] Models not yet loaded, waiting...");
        return;
      }

      if (
        urlPrompt ||
        hasPendingImages ||
        hasPendingVideos ||
        hasPendingAudios ||
        hasPendingStartFrame ||
        hasPendingEndFrame ||
        hasPendingFiles
      ) {
        // Only mark as started once we actually process it
        if (!selectedModel) {
          // Still waiting for model to be selected
          console.log("[AI-Chat] Waiting for selected model to populate...");
          if (urlPrompt) setPrompt(urlPrompt);
          return;
        }

        autoGenStartedRef.current = true;

        if (urlPrompt) setPrompt(urlPrompt);

        // All pending media is already-uploaded permanent R2 URLs (the /generate
        // landing page pre-uploads on selection, same as this page) — restore*()
        // wraps each URL in an already-`uploaded` entry via a real state update,
        // so it shows up immediately and needs no re-upload.
        let parsedImages: string[] = [];
        if (hasPendingImages) {
          try {
            parsedImages = JSON.parse(pendingImages!);
            if (parsedImages.length > 0) restoreImages(parsedImages);
          } catch (e) {
            console.error("Failed to parse pending images:", e);
          }
        }

        let parsedVideos: string[] = [];
        if (hasPendingVideos) {
          try {
            parsedVideos = JSON.parse(pendingVideos!);
            if (parsedVideos.length > 0) restoreVideos(parsedVideos);
          } catch (e) {
            console.error("Failed to parse pending videos:", e);
          }
        }

        let parsedAudios: string[] = [];
        if (hasPendingAudios) {
          try {
            parsedAudios = JSON.parse(pendingAudios!);
            if (parsedAudios.length > 0) restoreAudios(parsedAudios);
          } catch (e) {
            console.error("Failed to parse pending audios:", e);
          }
        }

        let parsedFiles: any[] = [];
        if (hasPendingFiles) {
          try {
            parsedFiles = JSON.parse(pendingFiles!);
            if (parsedFiles.length > 0) restoreFiles(parsedFiles);
          } catch (e) {
            console.error("Failed to parse pending files:", e);
          }
        }

        if (hasPendingStartFrame) {
          restoreStartFrame(pendingStartFrame!);
        }

        if (hasPendingEndFrame) {
          restoreEndFrame(pendingEndFrame!);
        }

        router.replace("/generate/ai-chat", { scroll: false });

        if (urlAutoSend && urlPrompt && selectedModel) {
          if (hasPendingImages) sessionStorage.removeItem("pendingChatImages");
          if (hasPendingVideos) sessionStorage.removeItem("pendingChatVideos");
          if (hasPendingAudios) sessionStorage.removeItem("pendingChatAudios");
          if (hasPendingStartFrame)
            sessionStorage.removeItem("pendingChatStartFrame");
          if (hasPendingEndFrame)
            sessionStorage.removeItem("pendingChatEndFrame");
          if (hasPendingFiles) sessionStorage.removeItem("pendingChatFiles");

          handleGenerate(
            urlPrompt,
            urlWebSearch === "true",
            parsedImages.length > 0 ? parsedImages : undefined,
            hasPendingStartFrame ? pendingStartFrame : undefined,
            hasPendingEndFrame ? pendingEndFrame : undefined,
            parsedFiles.length > 0 ? parsedFiles : undefined,
            parsedVideos.length > 0 ? parsedVideos : undefined,
            parsedAudios.length > 0 ? parsedAudios : undefined,
          );
        }
      }
    }
  }, [
    isChatActive,
    searchParams,
    selectedModel,
    isGenerating,
    messages.length,
    activeTab,
    models,
    checkUser,
  ]);

  // Restore pending generate data after sign-in redirect
  useEffect(() => {
    if (isChatActive && checkUser && !autoGenStartedRef.current) {
      const pendingData = sessionStorage.getItem("pendingGenerateData");
      if (pendingData) {
        try {
          const data = JSON.parse(pendingData);

          // Restore prompt
          if (data.prompt) {
            setPrompt(data.prompt);
          }

          // Restore tab/type
          if (data.type && data.type !== activeTab) {
            setActiveTab(data.type);
          }

          // Restore model selection hint so the correct model is re-selected
          // after the destination tab's models finish loading.
          if (data.modelSlug) {
            intendedModelSlugRef.current = data.modelSlug;
          }

          // Restore images — these are base64 strings from sessionStorage.
          // We cannot easily convert them back to File objects, so we restore
          // them via the legacy direct-inject path (they'll show as previews
          // and will upload in the background through the hook).
          if (data.images && data.images.length > 0) {
            // Legacy restore: inject directly as entries. The hook's clearAll
            // will handle cleanup. Upload is handled by the hook internals.
            data.images.forEach((src: string) => {
              // Kick off upload for any base64 images
              if (!src.startsWith("http")) {
                // Create a synthetic Blob from base64 and upload via addImages
                try {
                  const arr = src.split(",");
                  const mime = arr[0].match(/:(.*?);/)?.[1] || "image/png";
                  const bstr = atob(arr[1]);
                  const n = bstr.length;
                  const u8arr = new Uint8Array(n);
                  for (let i = 0; i < n; i++) u8arr[i] = bstr.charCodeAt(i);
                  const file = new File([u8arr], "restored.png", {
                    type: mime,
                  });
                  addImages([file], selectedModel);
                } catch {
                  // If conversion fails, skip
                }
              }
            });
          }

          if (data.startFrame && !data.startFrame.startsWith("http")) {
            try {
              const arr = data.startFrame.split(",");
              const mime = arr[0].match(/:(.*?);/)?.[1] || "image/png";
              const bstr = atob(arr[1]);
              const n = bstr.length;
              const u8arr = new Uint8Array(n);
              for (let i = 0; i < n; i++) u8arr[i] = bstr.charCodeAt(i);
              addStartFrame(
                new File([u8arr], "start-frame.png", { type: mime }),
              );
            } catch {
              /* skip */
            }
          }

          if (data.endFrame && !data.endFrame.startsWith("http")) {
            try {
              const arr = data.endFrame.split(",");
              const mime = arr[0].match(/:(.*?);/)?.[1] || "image/png";
              const bstr = atob(arr[1]);
              const n = bstr.length;
              const u8arr = new Uint8Array(n);
              for (let i = 0; i < n; i++) u8arr[i] = bstr.charCodeAt(i);
              addEndFrame(new File([u8arr], "end-frame.png", { type: mime }));
            } catch {
              /* skip */
            }
          }

          // Restore webSearch
          if (data.webSearch !== undefined) {
            setWebSearchEnabled(data.webSearch);
          }

          if (data.modelSettings) {
            pendingRedirectSettingsRef.current = data.modelSettings;
          }

          // Clear the pending data
          sessionStorage.removeItem("pendingGenerateData");
        } catch (e) {
          console.error("Failed to parse pending generate data:", e);
          sessionStorage.removeItem("pendingGenerateData");
        }
      }
    }
  }, [isChatActive, checkUser]);

  // Messages loaded for `chatId`, plus the in-flight turn when that chat is still
  // generating and the turn isn't stored yet (it is saved as user + reply together).
  const withPendingTurn = (chatId: string, loaded: Message[]): Message[] => {
    const pending = pendingTurnRef.current;
    if (!pending || pending.chatIdRef.current !== chatId) return loaded;
    const userIdx = loaded.findIndex(
      (m) => m.role === "user" && pending.userTimestamps.includes(m.timestamp),
    );
    if (userIdx >= 0 && userIdx < loaded.length - 1) return loaded;
    return [
      ...loaded,
      ...(userIdx < 0 ? [pending.user] : []),
      ...(pending.assistant ? [pending.assistant] : []),
    ];
  };

  const handleSelectChat = async (chat: MultiGenChat) => {
    activeChatIdRef.current = chat.id;
    setActiveChatId(chat.id);
    // Optimistic set from list if available, otherwise sets to empty while loading
    setMessages(withPendingTurn(chat.id, chat.messages || []));
    setIsLoadingMessages(true);

    // Fetch full details to ensure all content (especially deep nested or large fields) matches
    try {
      const fullChat = await getMultiGenChatById(chat.id);
      // Skip if the user already moved on to another chat while this loaded.
      if (fullChat?.messages && activeChatIdRef.current === chat.id) {
        setMessages(withPendingTurn(chat.id, fullChat.messages));
      }
    } catch (err) {
      console.error("Failed to fetch full chat details", err);
    } finally {
      setIsLoadingMessages(false);
    }

    // Ensure we are in chat mode logic if triggered somehow
    if (onChatStart) onChatStart();
  };

  const handleNewChat = () => {
    activeChatIdRef.current = null;
    setActiveChatId(null);
    setGeneratingChatId(null);
    pendingTurnRef.current = null;
    setMessages([]);
    setPrompt("");
    clearAllMedia();
    setPinnedContexts([]);

    // Clear all generation states to prevent loading animations from showing in new chat
    setIsGenerating(false);
    setIsStreaming(false);
    isCancelledRef.current = false;

    // Cancel any ongoing requests
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (axiosCancelTokenRef.current) {
      axiosCancelTokenRef.current.cancel?.("New chat started");
      axiosCancelTokenRef.current = null;
    }

    // Clear background generation state to hide any ongoing generation from previous chat
    clearBackgroundGeneration();

    // Dismiss remix gallery and strip all URL params so ?mode=remix doesn't re-trigger
    setShowRemixGallery(false);
    router.replace("/generate/ai-chat", { scroll: false });
  };

  const handleDeleteChat = async (chatId: string) => {
    try {
      await deleteMultiGenChat(chatId);
      setChats((prev) => prev.filter((c) => c.id !== chatId));
      if (activeChatId === chatId) {
        handleNewChat();
      }
      toast.success("Chat deleted");
    } catch (error) {
      console.error("Failed to delete chat", error);
      toast.error("Failed to delete chat");
    }
  };

  // Handle Community Remix
  const handleRemix = useCallback(
    async (prompt: string, modelName: string, generationId: string) => {
      setPrompt(prompt);

      // Auto-switch to image tab since community gallery is for images
      setActiveTab("image");

      // Auto-select the model if we can find it in the models list
      if (modelName && models.length > 0) {
        // Try to find a matching model by name (case-insensitive partial match)
        const matchingModel = models.find(
          (m: any) =>
            m.name?.toLowerCase().includes(modelName.toLowerCase()) ||
            modelName.toLowerCase().includes(m.name?.toLowerCase()) ||
            m.slug
              ?.toLowerCase()
              .includes(modelName.toLowerCase().replace(/\s+/g, "-")),
        );

        if (matchingModel) {
          setSelectedModel(matchingModel);
        }
      }

      // Track the remix to reward creator
      try {
        const { trackRemix } =
          await import("@/services/community/communityServices");
        await trackRemix(generationId);
      } catch (error) {
        console.error("Failed to track remix:", error);
        // Don't block UI if tracking fails
      }
    },
    [models],
  );

  const handleImageRemix = (imageUrl: string) => {
    // Placeholder for future image-to-image or image context feature
    toast.info("Image remix coming soon");
  };

  const handlePublishClick = useCallback(
    (msg: Message) => {
      if (!msg.content || typeof msg.content !== "string") return; // Only support string content (url) for now
      setPublishData({
        prompt:
          msg.role === "assistant"
            ? messages[messages.indexOf(msg) - 1]?.content?.prompt ||
              messages[messages.indexOf(msg) - 1]?.content // Try to get prompt from previous user msg
            : "",
        image: msg.content,
        modelId: selectedModel?.id,
        modelName: msg.modelName,
      });
      setShowPublishModal(true);
    },
    [messages, selectedModel],
  );

  // New Engagement States
  const [isEnhancing, setIsEnhancing] = useState(false);
  const voiceBaseTextRef = useRef(""); // Ref for voice input base text

  // NOTE: stylePresets data is now in StyleSelector.tsx component
  // NOTE: promptSuggestions data is now in PromptSuggestions.tsx component

  // Surprise Me — lazy-loads the prompt dataset only on first click
  const handleSurpriseMe = async () => {
    const { surprisePromptsData } = await import("./surprisePromptsData");
    const prompts =
      surprisePromptsData[activeTab as keyof typeof surprisePromptsData];
    if (prompts && prompts.length > 0) {
      const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
      setPrompt(randomPrompt);
    } else {
      toast.error("No surprise prompts available for this category.");
    }
  };

  const setCoinBalance = useSetCoinBalance();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoFileInputRef = useRef<HTMLInputElement>(null);
  const audioFileInputRef = useRef<HTMLInputElement>(null);
  const documentFileInputRef = useRef<HTMLInputElement>(null);
  const chatTextareaRef = useRef<HTMLTextAreaElement>(null);

  const landingTextareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustTextareaHeight = (element: HTMLTextAreaElement | null) => {
    if (!element) return;
    if (element.dataset.expanded === "true") return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  };

  useLayoutEffect(() => {
    adjustTextareaHeight(landingTextareaRef.current);
    adjustTextareaHeight(chatTextareaRef.current);
  }, [prompt, activeTab, messages.length, isLoadingMessages, activeChatId]);

  // Expose setActiveTab to parent
  useEffect(() => {
    if (onTabChange) {
      onTabChange(setActiveTab);
    }
  }, [onTabChange]);

  // Sync checkUser from UserContext (avoids separate meapi fetch & race conditions)
  useEffect(() => {
    if (ctxUser) {
      setCheckUser(ctxUser);
    } else if (!isLoadingUser) {
      // Only clear when we KNOW the user is logged out (not while loading)
      setCheckUser(null);
    }
  }, [ctxUser, isLoadingUser]);

  // Listen for global generate-remix event (e.g. from GenerateMasonryGallery)
  useEffect(() => {
    const handleRemixEvent = (e: Event) => {
      const customEvent = e as CustomEvent;
      const { prompt, modelName, id } = customEvent.detail;
      handleRemix(prompt, modelName, id);

      // Focus the input
      setTimeout(() => {
        if (landingTextareaRef.current) {
          landingTextareaRef.current.focus();
        } else if (chatTextareaRef.current) {
          chatTextareaRef.current.focus();
        }
      }, 100);
    };

    window.addEventListener("generate-remix", handleRemixEvent);
    return () => window.removeEventListener("generate-remix", handleRemixEvent);
  }, [models]);

  // Fetch Models when Tab Changes
  useEffect(() => {
    const loadModels = async () => {
      setLoadingModels(true);
      // Don't fully reset models immediately to avoid flickering if possible,
      // but simple reset is safer for now.
      setModels([]);
      setSelectedModel(null);
      // setMessages([]); // PERSIST HISTORY: Don't clear messages on tab change
      // if (!urlPrompt) setPrompt(""); // Don't clear to preserve suggested prompts or tab switching
      // NOTE: Do NOT call clearAllMedia() here. Media compatibility is handled
      // by disableImages() in handleModelSelect / fetchFullModelDetails once the
      // new model is known. Clearing here would discard images even when the
      // new model supports them (e.g. switching Image → Video → Image).
      setModelSettings({});
      // Reset intended slug only when there's no URL-requested model, so a normal
      // tab switch still auto-selects the first model in the new tab.
      const pendingSlug = new URLSearchParams(window.location.search).get(
        "modelSlug",
      );
      if (pendingSlug) {
        intendedModelSlugRef.current = pendingSlug;
      } else {
        intendedModelSlugRef.current = null;
      }

      try {
        // Fetch with limit 100 to get "all" models as requested
        const res = await fetchModelsByTypeCached(queryClient, activeTab);
        // Handle both 'data' (from user example) and 'docs' (standard Payload)
        const modelList = res?.data || res?.docs || [];

        if (modelList.length > 0) {
          setModels(modelList);
          // Only auto-select the first model if no specific model is being requested via URL
          if (!intendedModelSlugRef.current) {
            fetchFullModelDetails(modelList[0].slug);
          }
        } else {
          // Fallback empty state is handled by UI
        }
      } catch (error) {
        console.error("Failed to load models", error);
        toast.error("Failed to load models");
      } finally {
        setLoadingModels(false);
      }
    };
    loadModels();
    // urlPrompt intentionally excluded: models depend only on the active tab, not the prompt.
    // Including urlPrompt caused loadModels to re-run (and reset to model #1) when the
    // auto-gen effect cleans up URL params via router.replace after generation starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const fetchFullModelDetails = async (slug: string) => {
    intendedModelSlugRef.current = slug;
    try {
      const data = await fetchModelBySlugCached(queryClient, slug);
      // Discard if a newer fetchFullModelDetails call has since taken over
      if (data?.data && intendedModelSlugRef.current === slug) {
        setSelectedModel(data.data);
        applyModelDefaults(data.data);

        // Disable/re-enable ALL media types based on the newly loaded model's
        // capabilities (covers images, files, video, audio consistently).
        applyMediaDisability(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch full model details", error);
    }
  };

  const getDefaultOutputFormat = (model: any): string => {
    if (model?.settings && Array.isArray(model.settings)) {
      const formatSetting = model.settings.find(
        (s: any) => s.name === "output_format",
      );
      if (formatSetting && formatSetting.defaultValueString) {
        return formatSetting.defaultValueString;
      }
    }
    return "png"; // Global fallback if model has no output_format setting
  };

  const applyModelDefaults = (model: any) => {
    if (model?.settings && Array.isArray(model.settings)) {
      const defaults: Record<string, any> = {};
      model.settings.forEach((setting: any) => {
        if (!setting.name) return;
        if (
          ["integer", "float"].includes(setting.type) &&
          setting.defaultValue !== undefined
        ) {
          // numeric default
          defaults[setting.name] = setting.defaultValue;
        } else if (
          ["string", "select"].includes(setting.type) &&
          setting.defaultValueString !== undefined &&
          setting.defaultValueString !== ""
        ) {
          // text/select default
          defaults[setting.name] = setting.defaultValueString;
        } else if (
          setting.type === "boolean" &&
          setting.defaultValueBoolean !== undefined
        ) {
          // boolean default
          defaults[setting.name] = setting.defaultValueBoolean;
        }
      });
      const redirectOverrides = pendingRedirectSettingsRef.current;
      setModelSettings(
        redirectOverrides ? { ...defaults, ...redirectOverrides } : defaults,
      );
      if (redirectOverrides) {
        pendingRedirectSettingsRef.current = null;
        sessionStorage.removeItem("pendingGenerateSettings");
      }
      return;
    }

    setModelSettings({});
  };

  const [modelSearch, setModelSearch] = useState("");

  // Filter Models
  const filteredModels = useMemo(() => {
    if (!modelSearch) return models;
    return models.filter(
      (m) =>
        m.name.toLowerCase().includes(modelSearch.toLowerCase()) ||
        m.provider.toLowerCase().includes(modelSearch.toLowerCase()),
    );
  }, [models, modelSearch]);

  const filteredSearchChats = useMemo(() => {
    if (!searchQuery) return chats.slice(0, 5);
    return chats.filter((c) =>
      (c.title || "Untitled").toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [chats, searchQuery]);

  /**
   * Apply disable/re-enable state to ALL media types based on the given model's
   * capabilities. Called whenever the active model changes (manual selection or
   * auto-selection after a tab switch).
   */
  const applyMediaDisability = useCallback(
    (model: any) => {
      const caps = model?.mediaCapabilities;

      // ── Images ──────────────────────────────────────────────────────────────
      const imgCaps = caps?.image;
      const modelAcceptsImages =
        imgCaps?.acceptsInput || imgCaps?.optional || imgCaps?.multipleImages;
      const maxImages = modelAcceptsImages
        ? imgCaps?.multipleImages
          ? (imgCaps?.maxInputImages ?? 1)
          : 1
        : 0;
      disableImages(maxImages);

      // ── Files ───────────────────────────────────────────────────────────────
      const fileCaps = caps?.file;
      const modelAcceptsFiles = fileCaps?.acceptsInput || fileCaps?.optional;
      const maxFiles = modelAcceptsFiles
        ? fileCaps?.multipleFiles
          ? (fileCaps?.maxInputFiles ?? 1)
          : 1
        : 0;
      disableFiles(maxFiles);

      // ── Video ───────────────────────────────────────────────────────────────
      const videoCaps = caps?.video;
      const modelAcceptsVideo = !!(
        videoCaps?.acceptsInput || videoCaps?.optional
      );
      const maxVideos = modelAcceptsVideo
        ? videoCaps?.multipleVideos
          ? (videoCaps?.maxInputVideos ?? 1)
          : 1
        : 0;
      disableVideos(maxVideos);

      // ── Audio ───────────────────────────────────────────────────────────────
      const audioCaps = caps?.audio;
      const modelAcceptsAudio = !!(
        audioCaps?.acceptsInput || audioCaps?.optional
      );
      const maxAudios = modelAcceptsAudio
        ? audioCaps?.multipleAudios
          ? (audioCaps?.maxInputAudios ?? 1)
          : 1
        : 0;
      disableAudios(maxAudios);
    },
    [disableImages, disableFiles, disableVideos, disableAudios],
  );

  const handleModelSelect = (model: any) => {
    // Apply the model from the already-loaded list immediately so selection
    // doesn't depend entirely on the follow-up slug fetch succeeding.
    setSelectedModel(model);
    applyModelDefaults(model);

    // Disable/re-enable all media types based on the new model's capabilities.
    applyMediaDisability(model);

    if (model?.slug) {
      fetchFullModelDetails(model.slug);
    }
  };

  const handleSettingsChange = (updatedSettings: Record<string, any>) => {
    setModelSettings((prev) => ({ ...prev, ...updatedSettings }));
  };

  // ── File change handlers — now delegate immediately to useMediaUploadState ──

  // Image upload: compress + upload to R2 immediately on selection
  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    addImages(Array.from(files), selectedModel);
    e.target.value = "";
  };

  // Video upload: upload to R2 immediately on selection
  const onVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    addVideos(Array.from(files), selectedModel);
    if (videoFileInputRef.current) videoFileInputRef.current.value = "";
  };

  // Audio upload: upload to R2 immediately on selection
  const onAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    addAudios(Array.from(files), selectedModel);
    if (audioFileInputRef.current) audioFileInputRef.current.value = "";
  };

  // Document upload: read as base64 immediately on selection (no server upload)
  const onDocumentFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    addFiles(Array.from(files), selectedModel);
    if (documentFileInputRef.current) documentFileInputRef.current.value = "";
  };

  // Frame handlers — defined here so they can call the hook
  const onStartFrameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    addStartFrame(file);
    e.target.value = "";
  };

  const onEndFrameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    addEndFrame(file);
    e.target.value = "";
  };

  // Voice Input Handler - click to start, click again to stop
  const {
    isListening,
    startListening,
    stopListening,
    isSupported: voiceSupported,
  } = useVoiceInput({
    onTranscript: (text) =>
      setPrompt(
        voiceBaseTextRef.current ? `${voiceBaseTextRef.current} ${text}` : text,
      ),
    onError: (err) => toast.error(err),
  });

  const handleVoiceInput = () => {
    if (!voiceSupported) {
      toast.error("Voice input is not supported in this browser.");
      return;
    }
    if (isListening) {
      stopListening();
      return;
    }
    voiceBaseTextRef.current = prompt.trim();
    startListening();
  };

  // Magic Prompt Handler
  const handleMagicPrompt = async () => {
    // Guard: still loading or localStorage token present → don't show modal
    if (!requireAuth("signin")) return;

    // requireAuth passes on a stale localStorage token even when the user context
    // hasn't resolved. If checkUser is still null after that pass, we know the
    // session is invalid — show the auth modal instead of enhancing.
    if (!checkUser) {
      if (!isLoadingUser) openModal("signin");
      return;
    }

    if (!prompt.trim()) {
      toast.error("Please enter a prompt to enhance.");
      return;
    }

    setIsEnhancing(true);
    try {
      // 1. Find a text model to use (reuse existing if possible or fetch 'gpt-4o-mini' equivalent)
      // We'll try to find a cheap/fast text model from the list or fetch one.
      // For reliability, let's fetch 'gpt-4o-mini' directly or use the first available text model.
      let enhancerModel = models.find(
        (m) => m.slug.includes("gpt-4o") || m.type === "text",
      );

      if (!enhancerModel) {
        // Fallback fetch
        const res = await fetchModelsByType("text", 1, 5);
        const list = res?.data || res?.docs || [];
        if (list.length > 0) enhancerModel = list[0];
      }

      if (!enhancerModel) {
        toast.error("No model available for enhancement.");
        setIsEnhancing(false);
        return;
      }

      const magicPrompt = `Rewrite the following user prompt to be more descriptive, detailed, and optimized for an AI generator. Keep the core intent but add artistic style, lighting, and mood details suitable for ${activeTab} generation. Return ONLY the enhanced prompt, no conversational filler.\n\nUser Prompt: "${prompt}"`;

      const payload = {
        obj: {
          prompt: magicPrompt,
        },
        settings: {}, // default
      };

      const { data: runResponse } = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModel/${enhancerModel.id}`,
        payload,
        { withCredentials: true },
      );

      if (runResponse.success && runResponse.output) {
        let enhancedText = "";
        const raw = runResponse.output;
        if (typeof raw === "string") {
          try {
            const parsed = JSON.parse(raw);
            enhancedText = parsed.result || parsed.text || raw;
          } catch {
            enhancedText = raw;
          }
        } else {
          enhancedText = raw.result || raw.text || JSON.stringify(raw);
        }

        // Clean up quotes if present
        enhancedText = enhancedText.replace(/^"|"$/g, "").trim();

        setPrompt(enhancedText);
        toast.success("Prompt enhanced!");
      } else {
        toast.error("Could not enhance prompt.");
      }
    } catch (error) {
      console.error("Magic prompt failed", error);
      toast.error("Magic prompt failed.");
    } finally {
      setIsEnhancing(false);
    }
  };

  // Stop generation - aborts current requests and cleans up
  const handleStopGeneration = () => {
    // Mark as cancelled
    isCancelledRef.current = true;

    // Cancel fetch (for streaming)
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }

    // Cancel axios (for non-streaming)
    if (axiosCancelTokenRef.current) {
      axiosCancelTokenRef.current.cancel("Generation stopped by user");
      axiosCancelTokenRef.current = null;
    }

    // Remove any empty assistant messages (blank box fix)
    setMessages((prev) => {
      const lastMsg = prev[prev.length - 1];
      if (
        lastMsg &&
        lastMsg.role === "assistant" &&
        (!lastMsg.content || lastMsg.content === "")
      ) {
        return prev.slice(0, -1); // Remove the empty last message
      }
      return prev;
    });

    setIsGenerating(false);
    setIsStreaming(false);
    toast.info("Generation stopped");
  };

  // Helper to get audio/video duration from URL for billing
  const getMediaDuration = (
    url: string,
    type: "audio" | "video",
  ): Promise<number> => {
    return new Promise((resolve) => {
      const element =
        type === "audio" ? new Audio() : document.createElement("video");
      element.src = url;
      element.onloadedmetadata = () => {
        const duration = element.duration;
        resolve(isFinite(duration) ? duration : 0);
      };
      element.onerror = () => {
        console.warn(`[Billing] Could not get ${type} duration`);
        resolve(0);
      };
      // Timeout fallback
      setTimeout(() => resolve(0), 5000);
    });
  };

  const handleGenerate = async (
    overridePrompt?: string,
    overrideWebSearch?: boolean,
    overrideImages?: string[],
    overrideStartFrame?: string | null,
    overrideEndFrame?: string | null,
    overrideFiles?: any[],
    overrideVideos?: string[],
    overrideAudios?: string[],
  ) => {
    // Guard: still loading or localStorage token present → don't show modal
    if (!requireAuth("signin")) return;

    // requireAuth passes on a stale localStorage token even when the user context
    // hasn't resolved. If checkUser is still null after that pass, we know the
    // session is invalid — show the auth modal instead of hitting the balance check.
    if (!checkUser) {
      if (!isLoadingUser) openModal("signin");
      return;
    }

    if (!selectedModel) return;

    // Prevent multiple concurrent generations
    if (isGenerating) {
      toast.warning("Please wait for the current generation to complete.");
      return;
    }

    // Reset cancellation flag at start of new generation
    isCancelledRef.current = false;

    // Snapshot messages BEFORE any setMessages calls so DB saves don't double-count
    // the new user message (which gets added optimistically to React state below).
    const messagesBeforeGeneration = messages;

    // Process Pinned Contexts
    const pinnedText = pinnedContexts
      .filter((c) => c.type === "text" || c.type === "code")
      .map((c) => c.content)
      .join("\n\n");

    const pinnedImages = pinnedContexts
      .filter((c) => c.type === "image")
      .map((c) => c.content);

    const currentPrompt = overridePrompt ?? prompt;
    const effectivePrompt = pinnedText
      ? `[Context]:\n${pinnedText}\n\n[User]:\n${currentPrompt}`
      : currentPrompt;
    // Images disabled by disableImages() (e.g. after switching to a model with a
    // lower maxInputImages) are excluded, mirroring uploadedImageUrls so the
    // validation/display below matches what's actually sent.
    const activeAttachedImages = attachedImages.filter(
      (_, idx) => !imageUploadEntries[idx]?.disabled,
    );
    const allImages = [
      ...(overrideImages || activeAttachedImages),
      ...pinnedImages,
    ];
    // Video/audio have no local-preview vs. uploaded-URL split at this point (both
    // are already permanent R2 URLs), so a single override is enough — used by the
    // /generate → /generate/ai-chat sessionStorage handoff, which restores media
    // into hook state asynchronously and can't rely on it being live yet here.
    const effectiveVideoUrls =
      overrideVideos && overrideVideos.length > 0
        ? overrideVideos
        : uploadedVideoUrls;
    const effectiveAudioUrls =
      overrideAudios && overrideAudios.length > 0
        ? overrideAudios
        : uploadedAudioUrls;

    // Explicit Prompt Validation
    const isPromptRequired = selectedModel.enablePrompt !== false; // defaults to true
    if (isPromptRequired && !effectivePrompt.trim()) {
      toast.error("Please enter a prompt.");
      return;
    }

    if (
      !effectivePrompt.trim() &&
      allImages.length === 0 &&
      effectiveVideoUrls.length === 0 &&
      effectiveAudioUrls.length === 0 &&
      (overrideFiles || attachedFiles).length === 0
    ) {
      toast.error(
        "Please enter a prompt or upload an image/video/audio/document.",
      );
      return;
    }

    const effectiveStartFrame =
      overrideStartFrame !== undefined ? overrideStartFrame : startFrame;
    const effectiveEndFrame =
      overrideEndFrame !== undefined ? overrideEndFrame : endFrame;

    // Check if model requires image and/or video but they are not provided
    // A model that supports startFrame/endFrame is satisfied if EITHER a reference image
    // OR at least one frame (startFrame / endFrame) is uploaded.
    const hasAnyFrameOrImage =
      allImages.length > 0 || !!effectiveStartFrame || !!effectiveEndFrame;
    const modelSupportsFrames =
      selectedModel?.mediaCapabilities?.image?.startFrame ||
      selectedModel?.mediaCapabilities?.image?.endFrame;

    // Validate multiple images count
    if (
      selectedModel?.mediaCapabilities?.image?.multipleImages &&
      selectedModel?.mediaCapabilities?.image?.maxInputImages &&
      allImages.length > selectedModel?.mediaCapabilities?.image?.maxInputImages
    ) {
      toast.error(
        `This model accepts at most ${selectedModel?.mediaCapabilities?.image?.maxInputImages} images. Please remove some images.`,
      );
      return;
    }

    // Validate multiple videos count
    if (
      selectedModel?.mediaCapabilities?.video?.multipleVideos &&
      selectedModel?.mediaCapabilities?.video?.maxInputVideos &&
      effectiveVideoUrls.length >
        selectedModel?.mediaCapabilities?.video?.maxInputVideos
    ) {
      toast.error(
        `This model accepts at most ${selectedModel?.mediaCapabilities?.video?.maxInputVideos} videos. Please remove some videos.`,
      );
      return;
    }

    // Validate multiple audios count
    if (
      selectedModel?.mediaCapabilities?.audio?.multipleAudios &&
      selectedModel?.mediaCapabilities?.audio?.maxInputAudios &&
      effectiveAudioUrls.length >
        selectedModel?.mediaCapabilities?.audio?.maxInputAudios
    ) {
      toast.error(
        `This model accepts at most ${selectedModel?.mediaCapabilities?.audio?.maxInputAudios} audio files. Please remove some audio files.`,
      );
      return;
    }

    const missingInputs: string[] = [];

    // 1. Multiple Images Requirement
    if (
      selectedModel?.mediaCapabilities?.image?.multipleImages &&
      !selectedModel?.mediaCapabilities?.image?.optional &&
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
      selectedModel?.mediaCapabilities?.image?.acceptsInput &&
      !selectedModel?.mediaCapabilities?.image?.optional &&
      !selectedModel?.mediaCapabilities?.image?.multipleImages &&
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
      selectedModel?.mediaCapabilities?.video?.acceptsInput &&
      !selectedModel?.mediaCapabilities?.video?.optional &&
      effectiveVideoUrls.length === 0
    ) {
      missingInputs.push("a video");
    }

    // 4. Audio Requirement
    if (
      selectedModel?.mediaCapabilities?.audio?.acceptsInput &&
      !selectedModel?.mediaCapabilities?.audio?.optional &&
      effectiveAudioUrls.length === 0
    ) {
      missingInputs.push("audio");
    }

    // 5. File Requirement
    if (
      selectedModel?.mediaCapabilities?.file?.acceptsInput &&
      !selectedModel?.mediaCapabilities?.file?.optional &&
      (overrideFiles || attachedFiles).length === 0
    ) {
      if (selectedModel?.mediaCapabilities?.file?.multipleFiles) {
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

    // Check if user has images but model doesn't support images
    const modelSupportsImages =
      selectedModel?.mediaCapabilities?.image?.acceptsInput ||
      selectedModel?.mediaCapabilities?.image?.optional ||
      selectedModel?.mediaCapabilities?.image?.multipleImages;
    if (allImages.length > 0 && !modelSupportsImages) {
      toast.error(
        "This model does not support image input. Please remove images or select a different model.",
      );
      return;
    }

    // Check if user has a video attached but model doesn't support video input
    const modelSupportsVideo =
      selectedModel?.mediaCapabilities?.video?.acceptsInput ||
      selectedModel?.mediaCapabilities?.video?.optional;
    if (effectiveVideoUrls.length > 0 && !modelSupportsVideo) {
      toast.error(
        "This model does not support video input. Please remove the video or select a different model.",
      );
      return;
    }

    // Check if user has audio attached but model doesn't support audio input
    const modelSupportsAudio =
      selectedModel?.mediaCapabilities?.audio?.acceptsInput ||
      selectedModel?.mediaCapabilities?.audio?.optional;
    if (effectiveAudioUrls.length > 0 && !modelSupportsAudio) {
      toast.error(
        "This model does not support audio input. Please remove the audio or select a different model.",
      );
      return;
    }

    // Check if user has file attached but model doesn't support file input
    const modelSupportsFiles =
      selectedModel?.mediaCapabilities?.file?.acceptsInput ||
      selectedModel?.mediaCapabilities?.file?.optional ||
      selectedModel?.mediaCapabilities?.file?.multipleFiles;

    if ((overrideFiles || attachedFiles).length > 0 && !modelSupportsFiles) {
      toast.error(
        "This model does not support document input. Please remove the document or select a different model.",
      );
      return;
    }

    // PRE-FLIGHT BALANCE CHECK with FREE TIER SUPPORT
    const userBalance = checkUser?.coinBalance || 0;
    const freeTextTokensUsed = checkUser?.freeTextTokensUsed || 0;
    const freeImageGenerationsUsed = checkUser?.freeImageGenerationsUsed || 0;

    const FREE_TEXT_TOKEN_LIMIT = 100000; // 100K tokens free
    const FREE_IMAGE_LIMIT = 2; // 2 free image generations

    let estimatedCost = 0;
    let useFreeTier = false;
    const isVerified = checkUser?.isVerified || false;

    const selModel = selectedModel as any;

    // This is a UX pre-flight only — the server re-checks the balance
    // authoritatively before it spends anything (runModel / runModelStream). So
    // it must never invent a price: a guessed cost can block a run the server
    // would happily allow, which is worse than letting the server reject it with
    // its real number. Where the model declares no price for the active
    // modality, `estimatedCost` stays 0 and we defer to the server.
    const flatCost = Number(selModel.cost) || 0;

    if (activeTab === "text") {
      // TEXT: free while within the shared 100K-token allowance.
      if (isVerified && freeTextTokensUsed < FREE_TEXT_TOKEN_LIMIT) {
        useFreeTier = true;
        estimatedCost = 0;
      } else {
        const inputTokenRate = Number(selModel.inputTokenRate) || 0;
        // Token-priced models bill on actual usage, so this is only a floor to
        // catch an empty wallet — not a quote.
        estimatedCost =
          inputTokenRate > 0 ? Math.max(inputTokenRate * 0.35, 0.5) : flatCost;
      }
    } else if (activeTab === "image") {
      // IMAGE: first 2 free, then per-image.
      if (isVerified && freeImageGenerationsUsed < FREE_IMAGE_LIMIT) {
        useFreeTier = true;
        estimatedCost = 0;
      } else {
        estimatedCost = Number(selModel.baseImageRate) || flatCost;
      }
    } else if (activeTab === "video") {
      const costPerSecond = Number(selModel.costPerSecond) || 0;
      // 8s is the shortest run worth pre-checking; with no per-second rate the
      // model is flat-priced (or unpriced), so use that instead of a made-up rate.
      estimatedCost = costPerSecond > 0 ? costPerSecond * 8 : flatCost;
    } else if (activeTab === "audio") {
      const costPerSecond = Number(selModel.costPerSecond) || 0;
      estimatedCost = costPerSecond > 0 ? costPerSecond * 10 : flatCost;
    }

    // A model with no flat cost and no rates is free. `!selModel.cost` rather
    // than `=== 0`, so a model whose cost field is absent from the payload counts
    // as free instead of falling through as "priced but unknown".
    const isTrulyFree =
      !selModel.cost &&
      !selModel.inputTokenRate &&
      !selModel.outputTokenRate &&
      !selModel.baseImageRate &&
      !selModel.costPerSecond;

    if (isTrulyFree) {
      estimatedCost = 0;
    }

    // Only check balance if not using free tier and model has cost
    if (!useFreeTier && estimatedCost > 0 && userBalance < estimatedCost) {
      // Log the inputs to this decision. Blocking a generation before the
      // request is even sent is indistinguishable from a broken model at the
      // UI, so the reason has to be inspectable rather than inferred.
      console.warn("[Generate] Blocked by client-side balance pre-flight", {
        model: selectedModel?.name,
        modelType: selModel.type,
        activeTab,
        userBalance,
        estimatedCost,
        isVerified,
        freeTextTokensUsed,
        freeImageGenerationsUsed,
        pricing: {
          cost: selModel.cost,
          baseImageRate: selModel.baseImageRate,
          inputTokenRate: selModel.inputTokenRate,
          outputTokenRate: selModel.outputTokenRate,
          costPerSecond: selModel.costPerSecond,
        },
      });
      trackActivity("engage.paywall_shown", { reason: "insufficient_balance" });
      toast.error("You have insufficient balance, please recharge");
      setTimeout(() => {
        router.push("/pricing");
      }, 1500);
      return;
    }

    setIsGenerating(true);

    // Register with background generation store for global notification
    const genId = startBackgroundGeneration({
      chatId: activeChatId,
      type: activeTab,
      prompt: effectivePrompt.substring(0, 100), // Truncate for display
      modelName: selectedModel.name,
    });
    backgroundGenIdRef.current = genId;

    // ── All media is already uploaded (pre-upload on selection) ──────────────
    // Read the pre-uploaded permanent URLs from the hook. No upload happens here.
    // Prefer override* when the caller passed it (the /generate → /generate/ai-chat
    // redirect restore path): those are already-uploaded URLs pulled from sessionStorage
    // into a FRESH mount. restoreImages()/restoreStartFrame()/restoreEndFrame() do update
    // real hook state, but React state updates are async — by the time this synchronous
    // call runs, uploadedImageUrls/uploadedStartFrameUrl/uploadedEndFrameUrl still reflect
    // the PREVIOUS (empty) render, not the just-restored media. Falling back to the raw
    // override silently sends zero media to the model even though it's visibly "attached".
    const uploadedImageUrlsRef = {
      current: (overrideImages && overrideImages.length > 0
        ? overrideImages
        : uploadedImageUrls) as string[],
    };
    const uploadedStartFrameRef = {
      current: (overrideStartFrame !== undefined && overrideStartFrame !== null
        ? overrideStartFrame
        : uploadedStartFrameUrl) as string | null,
    };
    const uploadedEndFrameRef = {
      current: (overrideEndFrame !== undefined && overrideEndFrame !== null
        ? overrideEndFrame
        : uploadedEndFrameUrl) as string | null,
    };

    // Fallback: if any image is still base64 (e.g. upload failed silently), upload now
    if (checkUser) {
      const stillBase64 = uploadedImageUrlsRef.current.filter(
        (u) => !u.startsWith("http"),
      );
      if (stillBase64.length > 0) {
        try {
          const urls = await uploadChatImages(stillBase64);
          uploadedImageUrlsRef.current = [
            ...uploadedImageUrlsRef.current.filter((u) => u.startsWith("http")),
            ...urls,
          ];
        } catch (err) {
          console.error("[Generate] Fallback image upload failed:", err);
        }
      }
    }

    // Combine all images for the local ChatBubble display
    const displayImages = [...allImages];
    if (effectiveStartFrame) displayImages.push(effectiveStartFrame);
    if (effectiveEndFrame) displayImages.push(effectiveEndFrame);

    // Add User Message IMMEDIATELY with base64 images for instant display
    // NO attachments here - they're only for DB storage to avoid duplicate display
    const filesToUse = (overrideFiles || attachedFiles).filter(
      (f) => !(f as any).disabled,
    );
    // Video/audio previews are `blob:` object URLs (createObjectURL) — clearAllMedia()
    // below revokes them right after this message is built, which would leave the chat
    // bubble pointing at a dead blob (unplayable / blank). Images avoid this because they
    // stay as base64 data URIs, which revokeObjectURL doesn't touch. So for video/audio we
    // use the already-uploaded permanent R2 URLs instead (Send is disabled during upload,
    // so these are guaranteed to be populated by the time we get here).
    const userMessage: Message = {
      role: "user",
      content:
        displayImages.length > 0 ||
        effectiveVideoUrls.length > 0 ||
        effectiveAudioUrls.length > 0 ||
        filesToUse.length > 0
          ? {
              prompt: effectivePrompt,
              image: displayImages[0] || null,
              images: displayImages,
              ...(effectiveVideoUrls.length > 0
                ? { video: effectiveVideoUrls[0], videos: effectiveVideoUrls }
                : {}),
              ...(effectiveAudioUrls.length > 0
                ? { audio: effectiveAudioUrls[0], audios: effectiveAudioUrls }
                : {}),
              ...(filesToUse.length > 0 ? { files: filesToUse } : {}),
            }
          : effectivePrompt,
      type: activeTab,
      timestamp: Date.now(),
      // Don't add attachments here - will be added to DB message only
    };
    setMessages((prev) => [...prev, userMessage]);

    // Create a DB-friendly version of user message (without base64, will add URLs later)
    // Backend content field is a textarea (expects string), so we store only the prompt text
    // The uploadedImageUrlsRef will be populated by the time we save to DB
    const userMessageForDB: Message = {
      role: "user",
      content:
        effectivePrompt ||
        (displayImages.length > 0
          ? `[${displayImages.length} image(s)]`
          : "") ||
        (filesToUse.length > 0 ? `[${filesToUse.length} file(s)]` : ""),
      type: activeTab,
      timestamp: Date.now(),
      // Note: attachments will be added later when we have the uploaded URLs
    };

    // Snapshot ALL uploaded permanent URLs before clearAllMedia() wipes hook state.
    // attachedVideo/Audio are blob: preview URLs — we must use the uploaded R2 URLs for the API.
    const uploadedVideosSnapshot = [...effectiveVideoUrls];
    const uploadedVideoSnapshot = uploadedVideosSnapshot[0] ?? null;
    const uploadedAudiosSnapshot = [...effectiveAudioUrls];
    const uploadedAudioSnapshot = uploadedAudiosSnapshot[0] ?? null;
    const uploadedImagesSnapshot = [...uploadedImageUrlsRef.current];
    const uploadedStartFrameSnapshot = uploadedStartFrameRef.current;
    const uploadedEndFrameSnapshot = uploadedEndFrameRef.current;
    const attachedFilesSnapshot = [...filesToUse];

    // Clear Input immediately for better feel
    setPrompt("");
    clearAllMedia();
    setPinnedContexts([]);

    if (fileInputRef.current) fileInputRef.current.value = "";
    if (videoFileInputRef.current) videoFileInputRef.current.value = "";
    if (audioFileInputRef.current) audioFileInputRef.current.value = "";
    if (documentFileInputRef.current) documentFileInputRef.current.value = "";

    // Create chat EARLY if not exists - RUNS IN BACKGROUND (non-blocking)
    // Using a ref to capture the chat ID for the DB save that happens later
    const chatIdRef = { current: activeChatId };

    pendingTurnRef.current = {
      chatIdRef,
      user: userMessage,
      userTimestamps: [userMessage.timestamp, userMessageForDB.timestamp],
      assistant: null,
    };
    setGeneratingChatId(activeChatId);
    const isViewingThisChat = () => activeChatIdRef.current === chatIdRef.current;
    // Every on-screen update below goes through this, so a result never lands in (or
    // overwrites the last message of) a different chat the user switched to.
    const setThisChatMessages: typeof setMessages = (update) => {
      if (isViewingThisChat()) setMessages(update);
    };
    const trackAssistant = (message: Message | null) => {
      if (pendingTurnRef.current?.chatIdRef === chatIdRef) pendingTurnRef.current.assistant = message;
    };

    if (!activeChatId && checkUser?.id) {
      let title = effectivePrompt.trim();
      if (!title) {
        title =
          activeTab === "image"
            ? "Image Generation"
            : activeTab === "audio"
              ? "Audio Generation"
              : activeTab === "video"
                ? "Video Generation"
                : "New Chat";
      } else {
        title = title.length > 30 ? title.substring(0, 30) + "..." : title;
      }

      // Fire and forget - don't await, creation happens in parallel with generation
      createMultiGenChat({
        title: title,
        messages: [userMessageForDB],
        model: selectedModel.id,
        isPinned: false,
      })
        .then((newChat) => {
          if (newChat && newChat.id) {
            const wasViewing = isViewingThisChat();
            chatIdRef.current = newChat.id;
            if (pendingTurnRef.current?.chatIdRef === chatIdRef) setGeneratingChatId(newChat.id);
            if (wasViewing && pendingTurnRef.current?.chatIdRef === chatIdRef) {
              activeChatIdRef.current = newChat.id;
              setActiveChatId(newChat.id);
            }
            // Create a proper chat object for the list
            const chatForList = {
              id: newChat.id,
              title: title,
              messages: [userMessageForDB],
              model: selectedModel.id,
              isPinned: false,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              user: checkUser.id,
            };
            setChats((prev) => [chatForList, ...prev]);

            // Update background generation chatId so banner navigates to correct chat
            if (backgroundGenIdRef.current) {
              updateGenerationChatId(backgroundGenIdRef.current, newChat.id);
            }
          }
        })
        .catch((err) => {
          console.error("[DEBUG] Background chat creation failed:", err);
        });
    }

    // Use chatIdRef instead of currentChatId for later operations
    let currentChatId = chatIdRef.current;

    const requestPayload = {
      obj: {
        prompt: effectivePrompt,
        source: "chatbot", // Identifies this as chatbot generation for free tier logic
        ...(activeTab === "text" && systemPrompt.trim()
          ? { systemPrompt: systemPrompt }
          : {}),
        image: uploadedImagesSnapshot[0] || null,
        images: uploadedImagesSnapshot,
        webSearchEnabled:
          (overrideWebSearch ?? webSearchEnabled) && activeTab === "text", // Only for text models
      },
      settings: modelSettings,
      url: uploadedImagesSnapshot[0] || null,
      // Pass video/audio using permanent R2 URLs (not blob preview URLs)
      ...(uploadedVideoSnapshot ? { video: uploadedVideoSnapshot } : {}),
      ...(uploadedVideosSnapshot.length > 0
        ? { videos: uploadedVideosSnapshot }
        : {}),
      ...(uploadedAudioSnapshot ? { audio: uploadedAudioSnapshot } : {}),
      ...(uploadedAudiosSnapshot.length > 0
        ? { audios: uploadedAudiosSnapshot }
        : {}),
      ...(uploadedStartFrameSnapshot
        ? { startFrame: uploadedStartFrameSnapshot }
        : {}),
      ...(uploadedEndFrameSnapshot
        ? { endFrame: uploadedEndFrameSnapshot }
        : {}),
      ...(uploadedImagesSnapshot.length > 0
        ? { images: uploadedImagesSnapshot }
        : {}),
      ...(attachedFilesSnapshot.length > 0
        ? { files: attachedFilesSnapshot }
        : {}),
    };

    // Use streaming for text models (OpenAI/OpenRouter providers)
    const shouldStream = activeTab === "text";

    try {
      if (shouldStream) {
        // Streaming text generation
        const assistantMessage: Message = {
          role: "assistant",
          content: "",
          type: "text",
          modelName: selectedModel.name,
          timestamp: Date.now(),
        };

        // Add empty message that will be progressively updated
        setThisChatMessages((prev) => [...prev, assistantMessage]);
        trackAssistant(assistantMessage);
        setIsStreaming(true); // Start streaming indicator

        // Create AbortController for cancellation
        abortControllerRef.current = new AbortController();

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModelStream/${selectedModel.id}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(requestPayload),
            credentials: "include",
            signal: abortControllerRef.current.signal, // For cancellation
          },
        );

        if (!response.ok) {
          const errorData = await response.json();
          // Check both `message` (user-friendly, set by our error sanitizer) and `error` (raw fallback)
          const errorText =
            errorData.message || errorData.error || "Generation failed";
          toast.error(errorText, { duration: 8000 });
          setIsGenerating(false);
          setIsStreaming(false);
          // Fail the background generation notification
          if (backgroundGenIdRef.current) {
            failBackgroundGeneration(backgroundGenIdRef.current, errorText);
          }
          // Remove the empty assistant message
          setThisChatMessages((prev) => prev.slice(0, -1));
          return;
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let accumulatedContent = "";
        let webSources: Array<{ title: string; url: string; snippet: string }> =
          [];

        if (reader) {
          // A network read can end mid-line, so keep the trailing partial line
          // and prepend it to the next read. Parsing each read on its own
          // silently dropped any SSE event split across two chunks (lost text,
          // or a lost `done`/`error` event).
          let sseLineBuffer = "";
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            sseLineBuffer += decoder.decode(value, { stream: true });
            const lines = sseLineBuffer.split("\n");
            sseLineBuffer = lines.pop() ?? "";

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                try {
                  const data = JSON.parse(line.slice(6));

                  if (data.error) {
                    toast.error(data.error);
                    setIsGenerating(false);
                    setIsStreaming(false);
                    // Fail the background generation notification
                    if (backgroundGenIdRef.current) {
                      failBackgroundGeneration(
                        backgroundGenIdRef.current,
                        data.error,
                      );
                    }
                    // Remove the empty assistant message
                    setThisChatMessages((prev) => prev.slice(0, -1));
                    return;
                  }

                  // Handle web search sources
                  if (data.type === "sources" && data.sources) {
                    webSources = data.sources;
                    // Update message with sources
                    setThisChatMessages((prev) => {
                      const newMessages = [...prev];
                      const lastIdx = newMessages.length - 1;
                      if (
                        lastIdx >= 0 &&
                        newMessages[lastIdx].role === "assistant"
                      ) {
                        newMessages[lastIdx] = {
                          ...newMessages[lastIdx],
                          sources: webSources,
                        };
                      }
                      return newMessages;
                    });
                  }

                  if (data.content) {
                    accumulatedContent += data.content;
                    trackAssistant({
                      ...assistantMessage,
                      content: accumulatedContent,
                      ...(webSources.length > 0 && { sources: webSources }),
                    });

                    // Update the last message with accumulated content
                    setThisChatMessages((prev) => {
                      const newMessages = [...prev];
                      const lastIdx = newMessages.length - 1;
                      if (
                        lastIdx >= 0 &&
                        newMessages[lastIdx].role === "assistant"
                      ) {
                        newMessages[lastIdx] = {
                          ...newMessages[lastIdx],
                          content: accumulatedContent,
                          sources:
                            webSources.length > 0
                              ? webSources
                              : newMessages[lastIdx].sources,
                        };
                      }
                      return newMessages;
                    });
                  }

                  if (data.done) {
                    setIsGenerating(false);

                    // The answer was cut off by the token limit, not finished.
                    if (data.truncated) {
                      toast.warning(
                        "The response was cut off because it reached the Max Tokens limit. Increase Max Tokens in the model settings to get the full answer.",
                        { duration: 8000 },
                      );
                    }

                    // Handle purchase in background
                    handlePurchase(selectedModel, data.usage || {});
                  }
                } catch (e) {
                  // Ignore parse errors for incomplete chunks
                }
              }
            }
          }
        }

        setIsGenerating(false);
        setIsStreaming(false); // Stop cursor animation

        // Guard against a stream that produced no text at all (cancelled
        // before the first token, upstream returned only tool/search events,
        // dropped connection mid-stream). The backend's `content` field is
        // required, so saving an empty string 500s the chat-history PATCH.
        if (!accumulatedContent) {
          accumulatedContent = "[No response generated. Please try again.]";
          setThisChatMessages((prev) => {
            const newMessages = [...prev];
            const lastIdx = newMessages.length - 1;
            if (lastIdx >= 0 && newMessages[lastIdx].role === "assistant") {
              newMessages[lastIdx] = {
                ...newMessages[lastIdx],
                content: accumulatedContent,
              };
            }
            return newMessages;
          });
        }

        // Complete background generation notification
        if (backgroundGenIdRef.current) {
          const resultMessage: Message = {
            role: "assistant",
            content: accumulatedContent,
            type: "text",
            modelName: selectedModel.name,
            timestamp: Date.now(),
          };
          completeBackgroundGeneration(
            backgroundGenIdRef.current,
            resultMessage,
          );
        }

        // Save chat history with final accumulated content
        const finalAssistantMessage: Message = {
          role: "assistant",
          content: accumulatedContent,
          type: "text",
          modelName: selectedModel.name,
          timestamp: Date.now(),
        };

        // Save Chat History
        try {
          // Use chatIdRef.current which captures the background-created chat ID
          const saveChatId = chatIdRef.current;

          if (saveChatId) {
            const currentChat = chats.find((c) => c.id === saveChatId);
            let newTitle = undefined;
            if (
              currentChat &&
              (currentChat.title === "New Chat" ||
                currentChat.title === "Untitled" ||
                currentChat.title === "Image Generation") &&
              effectivePrompt.trim()
            ) {
              newTitle =
                effectivePrompt.length > 30
                  ? effectivePrompt.substring(0, 30) + "..."
                  : effectivePrompt;
            }

            // Add uploaded image URLs to the DB message if available
            if (uploadedImageUrlsRef.current.length > 0) {
              userMessageForDB.attachments = [
                ...(userMessageForDB.attachments || []),
                ...uploadedImageUrlsRef.current
                  .filter((url) => url)
                  .map((url) => ({
                    type: "image",
                    url,
                    name: "Attached image",
                  })),
              ];
            }

            if (uploadedStartFrameRef.current) {
              userMessageForDB.attachments = [
                ...(userMessageForDB.attachments || []),
                {
                  type: "image",
                  url: uploadedStartFrameRef.current,
                  name: "Start Frame",
                },
              ];
            }

            if (uploadedEndFrameRef.current) {
              userMessageForDB.attachments = [
                ...(userMessageForDB.attachments || []),
                {
                  type: "image",
                  url: uploadedEndFrameRef.current,
                  name: "End Frame",
                },
              ];
            }

            // Also persist the video/audio URLs as attachments for chat reload
            if (uploadedVideosSnapshot.length > 0) {
              userMessageForDB.attachments = [
                ...(userMessageForDB.attachments || []),
                ...uploadedVideosSnapshot.map((url) => ({
                  type: "video",
                  url,
                  name: "Attached video",
                })),
              ];
            }
            if (uploadedAudiosSnapshot.length > 0) {
              userMessageForDB.attachments = [
                ...(userMessageForDB.attachments || []),
                ...uploadedAudiosSnapshot.map((url) => ({
                  type: "audio",
                  url,
                  name: "Attached audio",
                })),
              ];
            }
            if (attachedFilesSnapshot && attachedFilesSnapshot.length > 0) {
              userMessageForDB.attachments = [
                ...(userMessageForDB.attachments || []),
                ...attachedFilesSnapshot.map((file) => ({
                  type: "file",
                  url: (file as any).uploadedUrl || "",
                  name: file.name,
                  data: file.data, // Temporary: Store data to keep it across reloads
                })),
              ];
            }

            const updatedMessages = sanitizeMessagesForDB([
              ...messagesBeforeGeneration,
              userMessageForDB,
              finalAssistantMessage,
            ]);
            const updatePayload: any = { messages: updatedMessages };
            if (newTitle) updatePayload.title = newTitle;

            await updateMultiGenChat(saveChatId, updatePayload);

            setChats((prev) =>
              prev.map((c) =>
                c.id === saveChatId
                  ? {
                      ...c,
                      messages: updatedMessages,
                      ...(newTitle ? { title: newTitle } : {}),
                      updatedAt: new Date().toISOString(),
                    }
                  : c,
              ),
            );
          } else {
            // Background chat creation didn't complete yet - create new chat with full messages
            let title = effectivePrompt.trim();
            if (!title) {
              title = "New Chat";
            } else {
              title =
                title.length > 30 ? title.substring(0, 30) + "..." : title;
            }

            const newChat = await createMultiGenChat({
              title: title,
              messages: [userMessageForDB, finalAssistantMessage],
              model: selectedModel.id,
              isPinned: false,
            });

            if (newChat) {
              const wasViewing = isViewingThisChat();
              chatIdRef.current = newChat.id;
              if (wasViewing) {
                activeChatIdRef.current = newChat.id;
                setActiveChatId(newChat.id);
              }
              setChats((prev) => [newChat, ...prev]);
            }
          }
        } catch (saveError) {
          console.error("Failed to save chat history", saveError);
        }
      } else {
        // SSE for image/audio/video - instant preview, then permanent URL for DB
        abortControllerRef.current = new AbortController();

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModel/${selectedModel.id}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(requestPayload),
            credentials: "include",
            signal: abortControllerRef.current.signal,
          },
        );

        if (!response.ok) {
          const errorData = await response.json();
          // Check both `message` (user-friendly, set by our error sanitizer) and `error` (raw fallback)
          const errorMessage =
            errorData.message || errorData.error || "Generation failed";
          toast.error(errorMessage, { duration: 8000 });
          setIsGenerating(false);

          // Fail background generation notification
          if (backgroundGenIdRef.current) {
            failBackgroundGeneration(backgroundGenIdRef.current, errorMessage);
          }
          return;
        }

        // Check if cancelled
        if (isCancelledRef.current) return;

        const decoder = new TextDecoder();
        let previewUrl = "";
        let permanentUrl = "";
        let previewUrls: string[] = [];
        let permanentUrls: string[] = [];
        let usageData: any = {};
        let assistantMessage: Message | null = null;

        // ── ASYNC PATH: Replicate video models return JSON {async:true, predictionId} ──
        const contentType = response.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          const json = await response.json();

          if (json.async && json.predictionId) {
            // Async is no longer video-only: Kie runs image and audio generation
            // as tasks too, so the copy has to follow the active modality rather
            // than always claiming a video is on the way.
            const asyncLabel =
              activeTab === "image"
                ? "Generating image"
                : activeTab === "audio"
                  ? "Generating audio"
                  : "Generating video";
            toast.info(`${asyncLabel}... this may take a few minutes.`);

            // Poll until the asset is ready — via the shared poller. Wait-first 5s × 120,
            // parse the body unconditionally, swallow network errors, and respect
            // cancellation.
            const outcome = await pollPrediction({
              baseUrl: process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL as string,
              predictionId: json.predictionId,
              intervalMs: 5000,
              maxAttempts: 120, // 10 minutes
              waitFirst: true,
              checkResponseOk: false,
              swallowNetworkErrors: true,
              isCancelled: () => isCancelledRef.current,
            });

            let polledUrl: string | null = null;
            let polledUrls: string[] = [];
            if (outcome.ok) {
              polledUrl = outcome.url ?? null;
              // Multi-output runs (Kie returns every asset in `resultUrls`) come
              // back as a list; single-output providers omit it.
              polledUrls = outcome.urls?.length
                ? outcome.urls
                : polledUrl
                  ? [polledUrl]
                  : [];
            } else if (outcome.reason === "failed") {
              toast.error(outcome.error || `${asyncLabel} failed.`);
              setIsGenerating(false);
              if (backgroundGenIdRef.current) {
                failBackgroundGeneration(
                  backgroundGenIdRef.current,
                  outcome.error || "Generation failed",
                );
              }
              return;
            }

            if (!polledUrl) {
              if (!isCancelledRef.current) {
                toast.error(`${asyncLabel} timed out. Please try again.`);
              }
              setIsGenerating(false);
              if (backgroundGenIdRef.current) {
                failBackgroundGeneration(
                  backgroundGenIdRef.current,
                  "Timed out",
                );
              }
              return;
            }

            permanentUrl = polledUrl;
            previewUrl = polledUrl;
            permanentUrls = polledUrls;
            previewUrls = polledUrls;
            assistantMessage = {
              role: "assistant",
              content: permanentUrl,
              type: activeTab,
              modelName: selectedModel.name,
              timestamp: Date.now(),
              outputFormat:
                modelSettings?.output_format ||
                getDefaultOutputFormat(selectedModel),
              // Same convention as the streaming path: only attach the list when
              // there is genuinely more than one asset to show.
              ...(polledUrls.length > 1 && { contentUrls: polledUrls }),
            };
            setThisChatMessages((prev) => [...prev, assistantMessage!]);
            trackAssistant(assistantMessage);
            setIsGenerating(false);
          } else if (!json.success) {
            // Check both `message` and `error` fields for user-friendly error
            const errText = json.message || json.error || "Generation failed";
            toast.error(errText, { duration: 8000 });
            setIsGenerating(false);
            if (backgroundGenIdRef.current) {
              failBackgroundGeneration(backgroundGenIdRef.current, errText);
            }
            return;
          }
        } else {
          // ── SSE PATH: image / audio / non-async video models ──
          const reader = response.body?.getReader();
          if (!reader) {
            toast.error("Failed to read response");
            setIsGenerating(false);
            return;
          }

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (isCancelledRef.current) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split("\n");

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                try {
                  const data = JSON.parse(line.slice(6));

                  if (data.type === "preview") {
                    // INSTANT: Show preview immediately
                    previewUrl = data.url;
                    usageData = data.usage || {};
                    // Multi-output: backend sends `urls` (full list) alongside
                    // the back-compat single `url`. Models that still return
                    // one image just get a 1-element array — no behavior change.
                    previewUrls =
                      Array.isArray(data.urls) && data.urls.length > 0
                        ? data.urls
                        : previewUrl
                          ? [previewUrl]
                          : [];

                    assistantMessage = {
                      role: "assistant",
                      content: previewUrl,
                      ...(previewUrls.length > 1 && {
                        contentUrls: previewUrls,
                      }),
                      type: activeTab,
                      modelName: selectedModel.name,
                      timestamp: Date.now(),
                      outputFormat:
                        modelSettings?.output_format ||
                        getDefaultOutputFormat(selectedModel),
                    };
                    setThisChatMessages((prev) => [...prev, assistantMessage!]);
                    trackAssistant(assistantMessage);
                    setIsGenerating(false);
                  }

                  if (data.type === "permanent" && data.done) {
                    // Update with permanent URL for DB save
                    permanentUrl = data.url;
                    usageData = data.usage || usageData;
                    permanentUrls =
                      Array.isArray(data.urls) && data.urls.length > 0
                        ? data.urls
                        : permanentUrl
                          ? [permanentUrl]
                          : [];

                    // Update the message with permanent URL
                    if (assistantMessage) {
                      assistantMessage = {
                        ...assistantMessage,
                        content: permanentUrl,
                        ...(permanentUrls.length > 1 && {
                          contentUrls: permanentUrls,
                        }),
                      };

                      trackAssistant(assistantMessage);
                      // Update displayed message with permanent URL
                      setThisChatMessages((prev) => {
                        const newMessages = [...prev];
                        const lastIdx = newMessages.length - 1;
                        if (
                          lastIdx >= 0 &&
                          newMessages[lastIdx].role === "assistant"
                        ) {
                          newMessages[lastIdx] = {
                            ...newMessages[lastIdx],
                            content: permanentUrl,
                            ...(permanentUrls.length > 1 && {
                              contentUrls: permanentUrls,
                            }),
                          };
                        }
                        return newMessages;
                      });
                    }
                  }

                  if (data.type === "error") {
                    toast.error(data.error || "Generation failed");
                    setIsGenerating(false);

                    // A "preview" event may have already added an assistant
                    // message optimistically (instant low-res/temp preview)
                    // before the later permanent-upload/moderation step failed.
                    // Without this, that message is left in the chat forever
                    // pointing at a URL that never resolves — a broken-image
                    // icon with the full success toolbar (download/share/
                    // publish) still attached. Remove it, same as the other
                    // two error paths in this function already do.
                    if (assistantMessage) {
                      setThisChatMessages((prev) => prev.slice(0, -1));
                      assistantMessage = null;
                      trackAssistant(null);
                    }

                    // Fail background generation notification
                    if (backgroundGenIdRef.current) {
                      failBackgroundGeneration(
                        backgroundGenIdRef.current,
                        data.error || "Generation failed",
                      );
                    }
                  }
                } catch (e) {
                  // Ignore parse errors
                }
              }
            }
          }
        }

        // Handle purchase after generation - get actual duration for audio/video
        if (
          (activeTab === "audio" || activeTab === "video") &&
          (permanentUrl || previewUrl)
        ) {
          // Get actual media duration for billing
          const mediaUrl = permanentUrl || previewUrl;
          const actualDuration = await getMediaDuration(
            mediaUrl,
            activeTab as "audio" | "video",
          );
          // Round to nearest whole second for usage-based billing (video models)
          usageData.duration =
            activeTab === "video" ? Math.round(actualDuration) : actualDuration;
        }
        handlePurchase(selectedModel, usageData);

        // Save Chat History with PERMANENT URL
        if (assistantMessage && permanentUrl) {
          try {
            // Use permanent URL for DB save
            const messageToSave: Message = {
              ...assistantMessage,
              content: permanentUrl,
            };

            // Use chatIdRef.current which captures the background-created chat ID
            const saveChatId = chatIdRef.current;

            if (saveChatId) {
              const currentChat = chats.find((c) => c.id === saveChatId);
              let newTitle = undefined;
              if (
                currentChat &&
                (currentChat.title === "New Chat" ||
                  currentChat.title === "Untitled" ||
                  currentChat.title === "Image Generation") &&
                effectivePrompt.trim()
              ) {
                newTitle =
                  effectivePrompt.length > 30
                    ? effectivePrompt.substring(0, 30) + "..."
                    : effectivePrompt;
              }

              // Add uploaded image URLs to the DB message if available
              if (uploadedImageUrlsRef.current.length > 0) {
                userMessageForDB.attachments = [
                  ...(userMessageForDB.attachments || []),
                  ...uploadedImageUrlsRef.current
                    .filter((url) => url)
                    .map((url) => ({
                      type: "image",
                      url,
                      name: "Attached image",
                    })),
                ];
              }

              if (uploadedStartFrameRef.current) {
                userMessageForDB.attachments = [
                  ...(userMessageForDB.attachments || []),
                  {
                    type: "image",
                    url: uploadedStartFrameRef.current,
                    name: "Start Frame",
                  },
                ];
              }

              if (uploadedEndFrameRef.current) {
                userMessageForDB.attachments = [
                  ...(userMessageForDB.attachments || []),
                  {
                    type: "image",
                    url: uploadedEndFrameRef.current,
                    name: "End Frame",
                  },
                ];
              }

              // Also persist the video/audio URLs as attachments for chat reload
              if (uploadedVideosSnapshot.length > 0) {
                userMessageForDB.attachments = [
                  ...(userMessageForDB.attachments || []),
                  ...uploadedVideosSnapshot.map((url) => ({
                    type: "video",
                    url,
                    name: "Attached video",
                  })),
                ];
              }
              if (uploadedAudiosSnapshot.length > 0) {
                userMessageForDB.attachments = [
                  ...(userMessageForDB.attachments || []),
                  ...uploadedAudiosSnapshot.map((url) => ({
                    type: "audio",
                    url,
                    name: "Attached audio",
                  })),
                ];
              }

              // Get latest messages from state
              const updatedMessages = sanitizeMessagesForDB([
                ...messagesBeforeGeneration,
                userMessageForDB,
                messageToSave,
              ]);
              const updatePayload: any = { messages: updatedMessages };
              if (newTitle) updatePayload.title = newTitle;

              await updateMultiGenChat(saveChatId, updatePayload);

              setChats((prev) =>
                prev.map((c) =>
                  c.id === saveChatId
                    ? {
                        ...c,
                        messages: updatedMessages,
                        ...(newTitle ? { title: newTitle } : {}),
                        updatedAt: new Date().toISOString(),
                      }
                    : c,
                ),
              );
            } else {
              // Background chat creation didn't complete yet - create new chat with full messages
              let title = effectivePrompt.trim();
              if (!title) {
                title =
                  activeTab === "image"
                    ? "Image Generation"
                    : activeTab === "audio"
                      ? "Audio Generation"
                      : activeTab === "video"
                        ? "Video Generation"
                        : "New Chat";
              } else {
                title =
                  title.length > 30 ? title.substring(0, 30) + "..." : title;
              }

              const newChat = await createMultiGenChat({
                title: title,
                messages: [userMessageForDB, messageToSave],
                model: selectedModel.id,
                isPinned: false,
              });

              if (newChat) {
                const wasViewing = isViewingThisChat();
                chatIdRef.current = newChat.id;
                if (wasViewing) {
                  activeChatIdRef.current = newChat.id;
                  setActiveChatId(newChat.id);
                }
                setChats((prev) => [newChat, ...prev]);

                // Update background generation chatId so banner navigates to correct chat
                if (backgroundGenIdRef.current) {
                  updateGenerationChatId(
                    backgroundGenIdRef.current,
                    newChat.id,
                  );
                }
              }
            }
          } catch (saveError) {
            console.error("Failed to save chat history", saveError);
          }
        }

        // Complete background generation notification for media
        if (backgroundGenIdRef.current && assistantMessage) {
          completeBackgroundGeneration(
            backgroundGenIdRef.current,
            assistantMessage,
          );
        }
      }

      setIsGenerating(false);
    } catch (error: any) {
      // Don't show error if user cancelled the request
      if (axios.isCancel(error) || isCancelledRef.current) {
        // Clear background generation on cancel
        if (backgroundGenIdRef.current) {
          clearBackgroundGeneration();
        }
        return;
      }
      // Handle fetch abort (for streaming)
      if (error.name === "AbortError") {
        // Clear background generation on abort
        if (backgroundGenIdRef.current) {
          clearBackgroundGeneration();
        }
        return;
      }
      console.error("Generation failed", error);
      toast.error("Generation failed. Please try again.");

      // Fail background generation notification
      if (backgroundGenIdRef.current) {
        failBackgroundGeneration(
          backgroundGenIdRef.current,
          error.message || "Generation failed",
        );
      }

      // Remove any empty assistant message (blank box fix)
      setThisChatMessages((prev) => {
        const lastMsg = prev[prev.length - 1];
        if (
          lastMsg &&
          lastMsg.role === "assistant" &&
          (!lastMsg.content || lastMsg.content === "")
        ) {
          return prev.slice(0, -1);
        }
        return prev;
      });

      setIsGenerating(false);
      setIsStreaming(false);
    } finally {
      // Guarantee that the user message (with attachments!) is saved if generation was cancelled/failed
      // before it reached the normal DB save block.
      const saveChatId = chatIdRef.current;
      if (
        saveChatId &&
        (isCancelledRef.current || abortControllerRef.current?.signal.aborted)
      ) {
        try {
          // Make sure latest attachments are on the message
          if (uploadedImageUrlsRef.current.length > 0) {
            userMessageForDB.attachments = [
              ...(userMessageForDB.attachments || []),
              ...uploadedImageUrlsRef.current
                .filter((url) => url)
                .map((url) => ({ type: "image", url, name: "Attached image" })),
            ];
          }

          if (uploadedStartFrameRef.current) {
            userMessageForDB.attachments = [
              ...(userMessageForDB.attachments || []),
              {
                type: "image",
                url: uploadedStartFrameRef.current,
                name: "Start Frame",
              },
            ];
          }

          if (uploadedEndFrameRef.current) {
            userMessageForDB.attachments = [
              ...(userMessageForDB.attachments || []),
              {
                type: "image",
                url: uploadedEndFrameRef.current,
                name: "End Frame",
              },
            ];
          }
          if (uploadedVideosSnapshot.length > 0) {
            userMessageForDB.attachments = [
              ...(userMessageForDB.attachments || []),
              ...uploadedVideosSnapshot.map((url) => ({
                type: "video",
                url,
                name: "Attached video",
              })),
            ];
          }
          if (uploadedAudiosSnapshot.length > 0) {
            userMessageForDB.attachments = [
              ...(userMessageForDB.attachments || []),
              ...uploadedAudiosSnapshot.map((url) => ({
                type: "audio",
                url,
                name: "Attached audio",
              })),
            ];
          }
          if (attachedFilesSnapshot && attachedFilesSnapshot.length > 0) {
            userMessageForDB.attachments = [
              ...(userMessageForDB.attachments || []),
              ...attachedFilesSnapshot.map((file) => ({
                type: "file",
                url: (file as any).uploadedUrl || "",
                name: file.name,
                data: file.data, // Temporary: Store data to keep it across reloads
              })),
            ];
          }

          // Find if userMessageForDB is already in there, if not, append it
          // OR better: we know it's a new or existing chat. The cleanest fallback is to just save
          // the messages array cleanly. We can just use the sanitizeMessages function.
          // Because state might be delayed, we can prepend to messagesBeforeGeneration
          const fallbackMessages = sanitizeMessagesForDB([
            ...messagesBeforeGeneration,
            userMessageForDB,
          ]);

          await updateMultiGenChat(saveChatId, { messages: fallbackMessages });

          setChats((prev) =>
            prev.map((c) =>
              c.id === saveChatId
                ? {
                    ...c,
                    messages: fallbackMessages,
                    updatedAt: new Date().toISOString(),
                  }
                : c,
            ),
          );
        } catch (e) {
          console.error("Failed to save cancelled chat state", e);
        }
      }
    }
  };

  const handlePurchase = async (model: any, usage: any = {}) => {
    // Billing is fully SERVER-SIDE now: runModel / runModelStream charge coins on
    // the paid tier and advance the free-tier counters (tokens for text, one
    // generation for image) on the free tier — both in the same request that
    // produced the output, so nothing here can be skipped to game it. The client
    // only refreshes the user to reflect the new balance / free allowance.
    try {
      const userRes = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
        { credentials: "include" },
      );
      if (userRes.ok) {
        const userData = await userRes.json();
        if (typeof userData?.data?.coinBalance !== "undefined") {
          setCoinBalance(userData.data.coinBalance);
        }
        setCheckUser(userData.data);
      }
    } catch (err) {
      console.error("Balance refresh error:", err);
    }
  };

  /* handleDownload removed in favor of handleMessageDownload */

  const scrollToBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollToBottomRef.current) {
      scrollToBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isGenerating]);

  // Handle Download for a specific message
  const handleMessageDownload = useCallback(
    async (msg: Message) => {
      if (!msg.content) return;
      toast.info("Downloading...");
      try {
        let url =
          typeof msg.content === "string"
            ? msg.content
            : (msg.content as any)?.url || "";
        if (!url) {
          toast.error("No content to download");
          return;
        }

        // Helper: derive extension from a MIME type string
        const extFromMime = (mime: string): string | null => {
          if (mime.includes("jpeg") || mime.includes("jpg")) return "jpeg";
          if (mime.includes("png")) return "png";
          if (mime.includes("webp")) return "webp";
          if (mime.includes("gif")) return "gif";
          if (mime.includes("mp4")) return "mp4";
          if (mime.includes("mp3") || mime.includes("mpeg")) return "mp3";
          if (mime.includes("wav")) return "wav";
          return null;
        };

        // Any real network URL (our own R2/CDN, or an external AI provider's
        // CDN like Replicate/Fal/OpenRouter/OpenAI) needs the proxy: the
        // anchor `download` attribute is silently ignored by the browser for
        // cross-origin URLs, so without this the tab just navigates to the
        // raw provider link instead of downloading. Only data:/blob: URIs
        // (already same-origin, handled below) skip the proxy — the proxy's
        // own allowlist (app/api/download-proxy/route.ts) is what actually
        // decides which external hosts are permitted.
        if (url.startsWith("http://") || url.startsWith("https://")) {
          try {
            const proxyUrl = `/api/download-proxy?url=${encodeURIComponent(url)}`;
            const response = await fetch(proxyUrl);

            if (response.ok) {
              const blob = await response.blob();

              // Determine extension from the blob's real Content-Type (most accurate)
              // Fall back to: modelSettings.output_format → URL path → type-default
              const mimeExt = extFromMime(blob.type || "");
              const urlExt = (() => {
                const p = url.split("?")[0];
                const m = p.match(/\.(jpeg|jpg|png|webp|gif|mp4|mp3|wav)$/i);
                return m ? m[1].toLowerCase() : null;
              })();
              const ext =
                msg.type === "image"
                  ? msg.outputFormat ||
                    mimeExt ||
                    modelSettings?.output_format ||
                    urlExt ||
                    "png"
                  : msg.type === "audio"
                    ? mimeExt || urlExt || "wav"
                    : mimeExt || urlExt || "mp4";

              const filename = `generated-${msg.type}-${Date.now()}.${ext}`;
              const blobUrl = window.URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = blobUrl;
              link.download = filename;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              window.URL.revokeObjectURL(blobUrl);
              toast.dismiss();
              toast.success("Downloaded!");
              return;
            } else {
              throw new Error("Proxy download failed");
            }
          } catch (e) {
            console.error("Proxy download error:", e);
            // Fallback: Open in new tab
            window.open(url, "_blank");
            toast.info("Right-click and 'Save As' to download");
            return;
          }
        }

        // For blob/data URLs — detect ext from the data URI prefix
        const dataUriMime = url.match(/^data:(image\/[a-z+]+);/)?.[1] || "";
        const ext =
          msg.type === "image"
            ? extFromMime(dataUriMime) || modelSettings?.output_format || "png"
            : msg.type === "audio"
              ? "wav"
              : "mp4";
        const filename = `generated-${msg.type}-${Date.now()}.${ext}`;

        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (error) {
        console.error("Download error:", error);
        toast.error("Download failed");
      }
    },
    [modelSettings],
  );

  // Use external prop control if provided, otherwise fallback to local message state
  const handleFullLayout = isChatActive;

  // Immediate click feedback. runGenerateFlow has two very different tails: in-chat
  // it hands off to handleGenerate (which flips isGenerating), but on /generate it
  // router.push()es to /generate/ai-chat and returns — nothing ever set isGenerating,
  // so the button sat completely inert for the whole client-side navigation and the
  // click read as "didn't register". isSubmitting covers both gaps from the first tick.
  const handleGenerateWrapper = async () => {
    if (isSubmitting) return;
    navigatingToChatRef.current = false;
    setIsSubmitting(true);
    try {
      await runGenerateFlow();
    } finally {
      // On the navigation path this component unmounts with the page — clearing here
      // would blank the spinner mid-navigation, which is the exact dead air we're
      // fixing. Every other path (validation reject, or handoff to isGenerating)
      // releases it.
      if (!navigatingToChatRef.current) setIsSubmitting(false);
    }
  };

  const runGenerateFlow = async () => {
    if (isListening) stopListening();
    // Block generation if any upload is still in progress or has failed
    if (isAnyUploading) {
      toast.warning(
        "Please wait for all uploads to complete before generating.",
      );
      return;
    }
    if (hasAnyFailed) {
      toast.error(
        "Some uploads failed. Please retry or remove the failed files before generating.",
      );
      return;
    }

    if (!isChatActive) {
      if (isRedirectingToChatRef.current) return;
      isRedirectingToChatRef.current = true;

      const settingsToPersist =
        modelSettings && Object.keys(modelSettings).length > 0
          ? modelSettings
          : null;

      // Save pending generate context before the auth check so it's available
      // after the user signs in (regardless of which branch opens the modal).
      if (!checkUser) {
        sessionStorage.setItem(
          "pendingGenerateData",
          JSON.stringify({
            prompt,
            type: activeTab,
            modelId: selectedModel?.id,
            modelSlug: selectedModel?.slug,
            modelSettings: settingsToPersist,
            images: attachedImages,
            webSearch: webSearchEnabled,
            startFrame: startFrame,
            endFrame: endFrame,
          }),
        );
      }

      // requireAuth handles all cases: logged in, stale token, loading, logged out.
      // It opens the sign-in modal when the user is definitively not authenticated.
      if (!requireAuth("signin")) {
        isRedirectingToChatRef.current = false;
        return;
      }

      // Validate required image/video BEFORE redirecting
      if (selectedModel) {
        const allImages = attachedImages;
        const needsImage =
          selectedModel?.mediaCapabilities?.image?.acceptsInput &&
          !selectedModel?.mediaCapabilities?.image?.optional &&
          allImages.length === 0;
        const needsVideo =
          selectedModel?.mediaCapabilities?.video?.acceptsInput &&
          !selectedModel?.mediaCapabilities?.video?.optional &&
          attachedVideos.length === 0;

        if (needsImage && needsVideo) {
          toast.error(
            "Image and video both are required. Please upload both to continue.",
          );
          isRedirectingToChatRef.current = false;
          return;
        }
        if (needsImage) {
          toast.error(
            "This model requires an image. Please upload an image to continue.",
          );
          isRedirectingToChatRef.current = false;
          return;
        }
        if (needsVideo) {
          toast.error(
            "This model requires a video. Please upload a video to continue.",
          );
          isRedirectingToChatRef.current = false;
          return;
        }
      }

      // Direct redirection to dedicated AI-chat page with context
      const params = new URLSearchParams();
      if (prompt) params.set("prompt", prompt);
      params.set("type", activeTab);
      if (selectedModel?.id) params.set("modelId", selectedModel.id);
      if (selectedModel?.slug) params.set("modelSlug", selectedModel.slug);
      if (webSearchEnabled) params.set("webSearch", "true");
      params.set("autoSend", "true"); // auto-trigger generation on arrival

      if (settingsToPersist) {
        sessionStorage.setItem(
          "pendingGenerateSettings",
          JSON.stringify(settingsToPersist),
        );
      } else {
        sessionStorage.removeItem("pendingGenerateSettings");
      }

      // Store attached images in sessionStorage (can't pass via URL). Persist the
      // already-uploaded URLs, not the raw base64 local previews in `attachedImages` —
      // previews are large enough (esp. with several images attached) to blow past
      // sessionStorage's ~5-10MB quota, and the restore logic below only re-hydrates
      // http(s) URLs anyway.
      if (uploadedImageUrls.length > 0) {
        try {
          sessionStorage.setItem(
            "pendingChatImages",
            JSON.stringify(uploadedImageUrls),
          );
          params.set("hasImages", "true");
        } catch (e) {
          console.error("Failed to save images to session storage:", e);
          toast.error(
            "Images are too large to carry over automatically. Please re-attach them.",
          );
        }
      }

      // Store attached files in sessionStorage
      if (attachedFiles.length > 0) {
        try {
          sessionStorage.setItem(
            "pendingChatFiles",
            JSON.stringify(attachedFiles),
          );
          params.set("hasFiles", "true");
        } catch (e) {
          console.error("Failed to save files to session storage:", e);
          toast.error(
            "File is too large to carry over automatically. Please re-attach it.",
          );
        }
      }

      // Store attached video(s) in sessionStorage. Persist the already-uploaded
      // permanent URLs, not the blob: local previews in `attachedVideos` — those
      // get revoked by clearAllMedia() and/or die with the page's JS context on
      // navigation, which left the ai-chat page with a dead reference.
      if (uploadedVideoUrls.length > 0) {
        try {
          sessionStorage.setItem(
            "pendingChatVideos",
            JSON.stringify(uploadedVideoUrls),
          );
          params.set("hasVideo", "true");
        } catch (e) {
          console.error("Failed to save video to session storage:", e);
          toast.error(
            "Video is too large to carry over automatically. Please re-attach it.",
          );
        }
      }

      // Store attached audio(s) in sessionStorage — same permanent-URL rationale as video.
      if (uploadedAudioUrls.length > 0) {
        try {
          sessionStorage.setItem(
            "pendingChatAudios",
            JSON.stringify(uploadedAudioUrls),
          );
          params.set("hasAudio", "true");
        } catch (e) {
          console.error("Failed to save audio to session storage:", e);
          toast.error(
            "Audio is too large to carry over automatically. Please re-attach it.",
          );
        }
      }

      if (startFrame) {
        sessionStorage.setItem("pendingChatStartFrame", startFrame);
        params.set("hasStartFrame", "true");
      }

      if (endFrame) {
        sessionStorage.setItem("pendingChatEndFrame", endFrame);
        params.set("hasEndFrame", "true");
      }

      // Keeps the send button's spinner alive across the navigation (see the note
      // in handleGenerateWrapper) — this component unmounts with the page.
      navigatingToChatRef.current = true;
      router.push(`/generate/ai-chat?${params.toString()}`);
      return;
    }
    await handleGenerate();
  };
  // Compatibility shim for MessageList's setAttachedImages — called with already-uploaded URLs
  // (e.g. when the user clicks "Reuse image" from chat history). We inject them directly
  // as uploaded entries so they don't get re-uploaded.
  const setAttachedImagesCompat = useCallback(
    (imagesOrUpdater: string[] | ((prev: string[]) => string[])) => {
      const newImages =
        typeof imagesOrUpdater === "function"
          ? imagesOrUpdater(attachedImages)
          : imagesOrUpdater;

      // Clear existing images then inject as already-uploaded entries
      clearAllMedia();
      if (newImages.length > 0) {
        newImages.forEach(async (src) => {
          try {
            if (src.startsWith("http")) {
              const resp = await fetch(src);
              const blob = await resp.blob();
              addImages(
                [new File([blob], "history-image.png", { type: blob.type })],
                selectedModel,
              );
            } else {
              // base64 — convert to File
              const arr = src.split(",");
              const mime = arr[0].match(/:(.*?);/)?.[1] || "image/png";
              const bstr = atob(arr[1] || arr[0]);
              const u8arr = new Uint8Array(bstr.length);
              for (let i = 0; i < bstr.length; i++)
                u8arr[i] = bstr.charCodeAt(i);
              addImages(
                [new File([u8arr], "history-image.png", { type: mime })],
                selectedModel,
              );
            }
          } catch (err) {
            console.error(
              "[setAttachedImagesCompat] Failed to convert image:",
              err,
            );
          }
        });
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [attachedImages, clearAllMedia, addImages, selectedModel],
  );

  const chatInputAreaProps = {
    prompt,
    setPrompt,
    activeTab,
    setActiveTab,
    isGenerating,
    isSubmitting,
    handleGenerateWrapper,
    handleStopGeneration,
    handleMagicPrompt,
    isEnhancing,
    pinnedContexts,
    setPinnedContexts,
    // ── Media state from hook ──
    attachedImages,
    // Setters for legacy thumbnail remove buttons in ChatInputArea
    // (no longer used — removal is handled by onRemoveImage callback)
    setAttachedImages: setAttachedImagesCompat,
    // Rich upload entries for enhanced thumbnail rendering
    imageUploadEntries,
    videoUploadEntries,
    audioUploadEntries,
    fileUploadEntries,
    startFrameEntry,
    endFrameEntry,
    // Remove callbacks
    onRemoveImage: removeImage,
    onRemoveVideo: removeVideo,
    onRemoveAudio: removeAudio,
    onRemoveFile: removeFile,
    onRemoveStartFrame: removeStartFrame,
    onRemoveEndFrame: removeEndFrame,
    // Retry callbacks
    onRetryImage: retryImage,
    onRetryVideo: retryVideo,
    onRetryAudio: retryAudio,
    onRetryStartFrame: retryStartFrame,
    onRetryEndFrame: retryEndFrame,
    // Upload state flags
    isAnyUploading,
    hasAnyFailed,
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
    onPasteImages: (files: File[]) => addImages(files, selectedModel),
    videoFileInputRef,
    onVideoFileChange,
    attachedVideos,
    attachedAudios,
    startFrame,
    endFrame,
    isUploadingVideo,
    isUploadingAudio,
    chatTextareaRef,
    adjustTextareaHeight,
    audioFileInputRef,
    onAudioFileChange,
    documentFileInputRef,
    onDocumentFileChange,
    // Frame change handlers (moved from ChatInputArea internals to here)
    onStartFrameChange,
    onEndFrameChange,
    attachedFiles,
    isUploadingFile,
    tabs: [
      { id: "text", label: "Text", icon: Type },
      { id: "image", label: "Image", icon: ImageIcon },
      { id: "audio", label: "Audio", icon: Music },
      { id: "video", label: "Video", icon: Video },
    ] as { id: string; label: string; icon: any }[],
    checkUser,
  };

  // Whether the free-tier indicator (mobile pill / desktop strip) should render.
  // Shared across every input layout (landing bar, chat empty state, chat state)
  // so all of them show the exact same UI and wording.
  const showFreeTierStrip = !!(
    checkUser &&
    checkUser?.isVerified &&
    ((activeTab === "text" && (checkUser?.freeTextTokensUsed || 0) < 100000) ||
      (activeTab === "image" && (checkUser?.freeImageGenerationsUsed || 0) < 2))
  );

  // Inline-centered mode: input bar rendered in normal document flow (centered).
  // Parent detects scroll-out and shows a floating FAB instead.
  if (inlineCentered) {
    return (
      <div className="w-full">
        <ChatInputArea {...chatInputAreaProps} className="w-full" />
      </div>
    );
  }

  // Landing-bar mode: render ONLY the input bar fixed at the bottom of the page.
  // All state/hooks above are still initialised so model loading, surprise-me, etc. work.
  if (landingBar) {
    return (
      <div
        className="fixed -bottom-3 md:-bottom-1 left-0 right-0 lg:left-[180px] z-50 px-3"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        {/* Mobile Free tier pill — above the input */}
        <div className="flex md:hidden justify-center w-full mb-3 pointer-events-auto min-h-[28px]">
          {checkUser &&
            checkUser?.isVerified &&
            ((activeTab === "text" &&
              (checkUser?.freeTextTokensUsed || 0) < 100000) ||
              (activeTab === "image" &&
                (checkUser?.freeImageGenerationsUsed || 0) < 2)) && (
              <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#0a0a0f]/80 backdrop-blur-xl border border-emerald-500/10 shadow-sm">
                {activeTab === "text" && (
                  <div className="inline-flex items-center gap-1.5 text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-emerald-400 font-medium">
                      Free:{" "}
                      {(
                        (100000 - (checkUser?.freeTextTokensUsed || 0)) /
                        1000
                      ).toFixed(0)}
                      K/100K tokens left
                    </span>
                  </div>
                )}
                {activeTab === "image" && (
                  <div className="inline-flex items-center gap-1.5 text-xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
                    <span className="text-violet-400 font-medium">
                      Free: {2 - (checkUser?.freeImageGenerationsUsed || 0)}/2
                      images left
                    </span>
                  </div>
                )}
              </div>
            )}
        </div>
        <div className="relative max-w-3xl mx-auto">
          {/* My Chats — jumps to the dedicated AI chat page (signed-in users only) */}
          {checkUser?.id && (
            <button
              type="button"
              onClick={() => router.push("/generate/ai-chat?sidebar=open")}
              aria-label="Open my chats"
              className="group/chats absolute bottom-full left-2 mb-1 z-30 flex items-center gap-1.5 h-8 md:h-9 pl-2.5 pr-3 md:pr-3.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold border border-white/15 shadow-lg shadow-primary/40 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/60 active:scale-95 active:translate-y-0"
            >
              <span className="pointer-events-none absolute -inset-1.5 -z-10 rounded-full bg-primary/40 blur-md opacity-70 animate-pulse group-hover/chats:opacity-100" />
              <FolderOpen className="w-3.5 h-3.5 shrink-0 transition-transform duration-300 group-hover/chats:-rotate-6 group-hover/chats:scale-110" />
              <span className="hidden sm:inline">My Chats</span>
            </button>
          )}
          <ChatInputArea {...chatInputAreaProps} className="mb-4 md:mb-0" />
        </div>

        {/* Desktop Free tier strip — black bar below the input */}
        {showFreeTierStrip ? (
          <div className="hidden md:flex max-w-3xl mx-auto w-full bg-background/95 backdrop-blur-2xl border-x border-b border-white/[0.05] items-center justify-center gap-4 py-1 mb-0 rounded-b-xl min-h-[24px]">
            {activeTab === "text" && (
              <div className="inline-flex items-center gap-1.5 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-emerald-400 font-medium">
                  Free:{" "}
                  {(
                    (100000 - (checkUser?.freeTextTokensUsed || 0)) /
                    1000
                  ).toFixed(0)}
                  K/100K tokens left
                </span>
              </div>
            )}
            {activeTab === "image" && (
              <div className="inline-flex items-center gap-1.5 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
                <span className="text-violet-400 font-medium">
                  Free: {2 - (checkUser?.freeImageGenerationsUsed || 0)}/2
                  images left
                </span>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden md:block w-full min-h-[24px] mb-0 pointer-events-none" />
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full w-full overflow-hidden bg-background relative">
      {/* Hide Global Sidebar Trigger in Full Chat Mode */}
      {isChatActive && (
        <style jsx global>{`
          [data-sidebar="trigger"] {
            display: none !important;
          }
        `}</style>
      )}

      {/* History Sidebar */}
      {isChatActive && (
        <MultiGenHistorySidebar
          isOpen={isSidebarOpen}
          toggleOpen={() => setIsSidebarOpen(!isSidebarOpen)}
          chats={chats}
          activeChatId={activeChatId}
          onSelectChat={handleSelectChat}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
          isLoading={isLoadingChats}
          activeTab={activeTab}
          onSearchClick={() => setIsSearchOpen(true)}
          onUpdateChat={(chatId, newTitle) => {
            setChats((prev) =>
              prev.map((c) =>
                c.id === chatId ? { ...c, title: newTitle } : c,
              ),
            );
          }}
          onShowBattleArena={() =>
            router.push("/generate/ai-chat/prompt-battle")
          }
          onShowRemixGallery={() => router.push("/generate/ai-chat?mode=remix")}
          user={checkUser}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative h-full overflow-hidden min-w-0">
        <div className="flex flex-col h-full w-full max-w-full relative overflow-hidden">
          {/* Feature Overlays */}
          <CommunityRemixGallery
            isOpen={showRemixGallery}
            onClose={() => setShowRemixGallery(false)}
            user={checkUser}
            onRemix={(prompt, model, genId) => {
              handleRemix(prompt, model, genId);
              toast.success("Prompt loaded");
              setShowRemixGallery(false);
            }}
          />

          {/* Mobile Settings Bottom Sheet */}
          {showMobileSettings && (
            <div
              className="md:hidden fixed inset-0 z-[100] flex items-end"
              onTouchMove={(e) => e.stopPropagation()}
            >
              <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => setShowMobileSettings(false)}
              />
              <div className="relative w-full bg-background rounded-t-2xl border-t border-border/40 max-h-[82vh] flex flex-col animate-in slide-in-from-bottom duration-300">
                {/* Drag handle */}
                <div className="flex justify-center pt-3 pb-1 shrink-0">
                  <div className="w-9 h-1 rounded-full bg-border/60" />
                </div>

                {/* Header */}
                <div className="flex items-center justify-between px-5 py-3 shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Settings2 className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        Model Settings
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate max-w-[200px]">
                        {selectedModel?.name}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowMobileSettings(false)}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-secondary/60 hover:bg-secondary transition-colors"
                  >
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>

                <div className="h-px bg-border/30 mx-5 shrink-0" />

                {/* Content */}
                <div
                  className="flex-1 overflow-y-auto overflow-x-hidden px-5 py-4 no-scrollbar overscroll-contain"
                  style={{
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                    overscrollBehavior: "contain",
                  }}
                >
                  {selectedModel?.settings &&
                  Object.keys(selectedModel.settings).length > 0 ? (
                    <ModelSettings
                      settings={modelSettings}
                      model={selectedModel}
                      onSettingsChange={handleSettingsChange}
                      showAdvancedSettings={true}
                      compact={true}
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-10 text-muted-foreground">
                      <Settings2 className="w-8 h-8 opacity-20" />
                      <p className="text-sm">
                        No configurable settings for this model
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Mobile Chat Search Bottom Sheet */}
          {showChatSearch && (
            <div className="md:hidden fixed inset-0 z-[100] flex items-end">
              <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => {
                  setShowChatSearch(false);
                  setChatSearchQuery("");
                }}
              />
              <div className="relative w-full bg-background rounded-t-3xl border-t border-border/50 max-h-[80vh] overflow-hidden animate-in slide-in-from-bottom duration-300">
                <div className="flex items-center justify-between p-4 border-b border-border/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Search className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Search Chats</h3>
                      <p className="text-xs text-muted-foreground">
                        {chats.length} conversations
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowChatSearch(false);
                      setChatSearchQuery("");
                    }}
                    className="p-2 rounded-full hover:bg-secondary"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-4 border-b border-border/50">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search by title..."
                      value={chatSearchQuery}
                      onChange={(e) => setChatSearchQuery(e.target.value)}
                      className="w-full bg-secondary/50 rounded-xl py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                      autoFocus
                    />
                  </div>
                </div>
                <div className="overflow-y-auto max-h-[50vh] p-3 no-scrollbar space-y-2">
                  {chats
                    .filter(
                      (c) =>
                        !chatSearchQuery ||
                        (c.title || "Untitled")
                          .toLowerCase()
                          .includes(chatSearchQuery.toLowerCase()),
                    )
                    .map((chat) => (
                      <button
                        key={chat.id}
                        onClick={() => {
                          handleSelectChat(chat);
                          setShowChatSearch(false);
                          setChatSearchQuery("");
                        }}
                        className={cn(
                          "w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left",
                          activeChatId === chat.id
                            ? "bg-primary/10 border border-primary/30"
                            : "hover:bg-secondary/50",
                        )}
                      >
                        <div className="w-10 h-10 rounded-lg bg-secondary/50 flex items-center justify-center shrink-0">
                          <MessageSquare className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">
                            {chat.title || "Untitled"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(chat.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </button>
                    ))}
                  {chats.filter(
                    (c) =>
                      !chatSearchQuery ||
                      (c.title || "Untitled")
                        .toLowerCase()
                        .includes(chatSearchQuery.toLowerCase()),
                  ).length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      No chats found
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
          <div className="relative z-10 flex flex-col h-full w-full">
            {/* Back Button & Mobile Sidebar Toggle */}
            {handleFullLayout && (
              <div className="absolute top-3 sm:top-4 left-3 sm:left-4 z-50 flex items-center gap-2">
                <BackButton fallbackUrl="/generate" file="ai-chat" className="flex-shrink-0" />

                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="md:hidden flex items-center justify-center w-9 h-9 bg-secondary/95 hover:bg-secondary text-secondary-foreground rounded-xl transition-colors shadow-xl backdrop-blur-md border border-border/50"
                >
                  <Menu className="w-4 h-4" />
                </button>

                {/* Mobile New Chat Button */}
                <button
                  onClick={handleNewChat}
                  className="md:hidden flex items-center justify-center w-9 h-9 bg-primary/90 hover:bg-primary text-primary-foreground rounded-xl transition-colors shadow-xl backdrop-blur-md border border-primary/50"
                  title="New Chat"
                >
                  <SquarePen className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Share Button — top-right, mirrors Back button's styling.
                Disabled mid-generation / mid-stream so a link can't be minted from a
                half-written answer, and hidden entirely until there's a saved chat. */}
            {handleFullLayout && checkUser?.id && activeChatId && messages.length > 0 && (
              <div className="absolute top-3 sm:top-4 right-3 sm:right-4 z-50 flex items-center gap-2">
                {/* Mobile — icon only, matches the Menu/New Chat buttons on the left */}
                <div className="sm:hidden">
                  <ChatShareButton
                    chatId={activeChatId}
                    title={chats.find((c) => c.id === activeChatId)?.title}
                    disabled={isGenerating || isStreaming}
                    variant="icon"
                    triggerClassName="flex items-center justify-center w-9 h-9 bg-secondary/95 hover:bg-secondary text-secondary-foreground rounded-xl transition-colors shadow-xl backdrop-blur-md border border-border/50"
                  />
                </div>
                {/* Desktop — icon + label pill */}
                <div className="hidden sm:block">
                  <ChatShareButton
                    chatId={activeChatId}
                    title={chats.find((c) => c.id === activeChatId)?.title}
                    disabled={isGenerating || isStreaming}
                    label="Share"
                    triggerClassName="flex items-center gap-2 px-4 py-2 bg-secondary/95 hover:bg-secondary text-secondary-foreground rounded-full text-sm font-medium transition-colors shadow-xl backdrop-blur-md border border-border/50"
                  />
                </div>
              </div>
            )}

            {/* Landing hero + input removed — handled by GeneratePageContent fixed bottom bar */}
            {false && !handleFullLayout && (
              <div className="min-h-screen flex flex-col items-center justify-start text-center p-6 pt-32 md:pt-40 relative overflow-hidden">
                {/* Visual Accent - Subtle Background Glows */}
                <div className="absolute top-1/4 left-1/4 w-[32rem] h-[32rem] bg-indigo-500/10 rounded-full blur-[140px] -z-10 animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-[32rem] h-[32rem] bg-violet-500/10 rounded-full blur-[140px] -z-10 animate-pulse delay-1000" />
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="relative mb-4"
                >
                  <h1 className="text-5xl md:text-7xl font-black pb-2 tracking-tighter leading-none uppercase relative overflow-hidden flex items-center justify-center gap-3 md:gap-4">
                    {/* "Magic" word with animation */}
                    <motion.span
                      initial={{ opacity: 0, x: -30, rotateY: -90 }}
                      animate={{
                        opacity: 1,
                        x: 0,
                        rotateY: 0,
                        y: [0, -5, 0],
                      }}
                      transition={{
                        opacity: { duration: 0.6, delay: 0.2 },
                        x: { duration: 0.6, delay: 0.2 },
                        rotateY: { duration: 0.6, delay: 0.2 },
                        y: {
                          duration: 2,
                          repeat: Infinity,
                          ease: "easeInOut",
                          delay: 1,
                        },
                      }}
                      className="bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-400 to-violet-500 inline-block"
                    >
                      RE-IMAGINE
                    </motion.span>
                  </h1>
                  {/* Animated glow underline */}
                  <motion.div
                    className="absolute -inset-x-0 -bottom-2 h-1 bg-gradient-to-r from-transparent via-indigo-500/70 to-transparent blur-md rounded-full mx-auto w-2/3"
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  <div className="absolute -inset-x-0 -bottom-2 h-0.5 bg-gradient-to-r from-transparent via-primary/50 to-transparent mx-auto w-1/2" />
                </motion.div>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="text-white/60 text-lg md:text-2xl max-w-3xl mb-10 tracking-tight font-medium"
                >
                  Pro level creation, re-imagine with ease
                </motion.p>

                {/* Prompt Box integrated into hero for landing view */}
                <div className="w-full max-w-3xl animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300">
                  {/* ── WARNING FOR SENSITIVE MODELS (FLOATING ABOVE) ── */}
                  {selectedModel &&
                    (selectedModel?.mediaCapabilities?.image?.acceptsInput ||
                      selectedModel?.mediaCapabilities?.image?.optional) &&
                    (selectedModel.slug?.toLowerCase().includes("seedance") ||
                      selectedModel.name?.toLowerCase().includes("seedance")) &&
                    attachedImages.length === 0 &&
                    showWarning && (
                      <div className="w-full max-w-3xl mb-1 animate-in fade-in slide-in-from-bottom-2">
                        <div className="relative overflow-hidden rounded-xl bg-secondary/95 border border-white/10 shadow-lg px-3 py-2">
                          <div className="absolute inset-0 pointer-events-none" />
                          <div className="relative z-10 flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="mt-0.5 shrink-0 bg-violet-500/20 p-1.5 rounded-lg border border-violet-500/30">
                                <Sparkles className="w-4 h-4 text-violet-400" />
                              </div>
                              <div className="flex flex-col">
                                <p className="text-xs text-white/80 leading-snug mt-0.5">
                                  <span className="text-white font-bold">
                                    Info:{" "}
                                  </span>
                                  Use{" "}
                                  <span className="text-white font-medium">
                                    anime, stylized characters, or distorted
                                    faces
                                  </span>
                                  . Real human faces are rejected by the safety
                                  filter.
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

                  <div className="bg-background/40 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl overflow-visible relative transition-all duration-500 hover:border-white/25 group/box">
                    <div className="px-5 py-3 relative z-10">
                      <textarea
                        ref={landingTextareaRef}
                        placeholder={`Describe the ${activeTab} content you want to generate...`}
                        className="w-full min-h-[32px] max-h-[100px] bg-transparent border-none outline-none focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none text-base resize-none p-0.5 pr-10 placeholder:text-muted-foreground/40 scrollbar-hide shadow-none dark:shadow-none overflow-y-auto"
                        style={{
                          boxShadow: "none",
                          scrollbarWidth: "none",
                          msOverflowStyle: "none",
                        }}
                        value={prompt}
                        onInput={(e) =>
                          adjustTextareaHeight(e.target as HTMLTextAreaElement)
                        }
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            if (!isGenerating && prompt.trim()) {
                              handleGenerateWrapper();
                            }
                          }
                        }}
                      />

                      {/* Magic Prompt Button (Inside Textarea) */}
                      <div className="absolute top-2.5 right-3">
                        <button
                          onClick={handleMagicPrompt}
                          disabled={isEnhancing || !prompt.trim()}
                          className={cn(
                            "p-1.5 rounded-lg transition-all duration-200 group/magic",
                            isEnhancing
                              ? "bg-violet-500/20 text-violet-600"
                              : "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-muted-foreground hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:text-violet-600 hover:scale-110",
                          )}
                          title="Enhance prompt with AI"
                        >
                          <Sparkles
                            className={cn(
                              "w-3.5 h-3.5",
                              isEnhancing && "animate-spin",
                            )}
                          />
                        </button>
                      </div>

                      {/* Voice & Magic Buttons (Inside Textarea) */}

                      {/* Pinned Contexts */}
                      {pinnedContexts.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-2 px-1">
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
                                {ctx.content.substring(0, 20)}...
                              </span>
                              <button
                                onClick={() =>
                                  setPinnedContexts((prev) =>
                                    prev.filter((p) => p !== ctx),
                                  )
                                }
                                className="p-0.5 hover:text-destructive transition-colors opacity-60 hover:opacity-100"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Attached Images & Videos inline */}
                      {(attachedImages.length > 0 ||
                        attachedVideos.length > 0 ||
                        isUploadingVideo ||
                        attachedFiles.length > 0 ||
                        isUploadingFile) && (
                        <div className="flex gap-2 overflow-x-auto p-1 mb-2 custom-scrollbar">
                          {attachedImages.map((img, idx) => {
                            const heroImgEntry = imageUploadEntries[idx];
                            return (
                              <div
                                key={idx}
                                className="relative inline-block group/image flex-shrink-0"
                              >
                                <img
                                  src={img}
                                  alt="Reference"
                                  className="h-16 w-16 object-cover rounded-lg border border-border shadow-sm"
                                />
                                <button
                                  onClick={() =>
                                    heroImgEntry &&
                                    removeImage(heroImgEntry._abortKey)
                                  }
                                  className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-1 shadow-md opacity-0 group-hover/image:opacity-100 transition-opacity duration-200"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            );
                          })}

                          {/* Uploaded Video Thumbnails */}
                          {attachedVideos.map((vid, idx) => {
                            const vidEntry = videoUploadEntries[idx];
                            return (
                              <div
                                key={vidEntry?._abortKey ?? idx}
                                className="relative inline-block group/video flex-shrink-0"
                              >
                                <video
                                  src={vid}
                                  className="h-16 w-24 object-cover rounded-lg border border-violet-500/40 shadow-sm bg-black"
                                  muted
                                />
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                  <div className="w-6 h-6 rounded-full bg-black/50 flex items-center justify-center">
                                    <Video className="w-3 h-3 text-white" />
                                  </div>
                                </div>
                                <button
                                  onClick={() =>
                                    vidEntry && removeVideo(vidEntry._abortKey)
                                  }
                                  className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-1 shadow-md opacity-0 group-hover/video:opacity-100 transition-opacity duration-200"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            );
                          })}

                          {/* Uploaded Files */}
                          {attachedFiles.map((file, idx) => {
                            const status = (file as any).status || "uploaded";
                            const heroFileEntry = fileUploadEntries[idx];
                            return (
                              <div
                                key={`file-${idx}`}
                                className="relative inline-block group/file flex-shrink-0"
                              >
                                <div
                                  className={cn(
                                    "h-16 w-24 rounded-lg border shadow-sm flex flex-col items-center justify-center gap-1 overflow-hidden p-1 relative",
                                    status === "failed"
                                      ? "bg-red-900/20 border-red-500/60"
                                      : "bg-secondary/80 border-border",
                                  )}
                                >
                                  <FileText
                                    className={cn(
                                      "w-5 h-5 flex-shrink-0",
                                      status === "failed"
                                        ? "text-red-400"
                                        : "text-blue-500",
                                    )}
                                  />
                                  <span className="text-[8px] text-muted-foreground w-full text-center truncate px-1">
                                    {file.name}
                                  </span>

                                  {/* Uploading overlay */}
                                  {status === "uploading" && (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 pointer-events-none">
                                      <Loader2 className="w-4 h-4 text-white animate-spin" />
                                    </div>
                                  )}

                                  {/* Uploaded checkmark */}
                                  {status === "uploaded" &&
                                    (file as any).uploadedUrl && (
                                      <div className="absolute bottom-1 right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full flex items-center justify-center pointer-events-none">
                                        <CheckCircle2 className="w-2.5 h-2.5 text-white" />
                                      </div>
                                    )}
                                </div>
                                <button
                                  onClick={() =>
                                    heroFileEntry &&
                                    removeFile(heroFileEntry._abortKey)
                                  }
                                  className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-1 shadow-md opacity-0 group-hover/file:opacity-100 transition-opacity duration-200"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            );
                          })}

                          {/* Video uploading placeholder */}
                          {isUploadingVideo && (
                            <div className="h-16 w-24 rounded-lg border border-violet-500/30 bg-violet-500/10 flex flex-col items-center justify-center gap-1 flex-shrink-0">
                              <Loader2 className="w-4 h-4 text-violet-500 animate-spin" />
                              <span className="text-[9px] text-violet-500">
                                Uploading...
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Style Presets List (Image/Video Only) - Hidden on Mobile */}
                    {(activeTab === "image" || activeTab === "video") && (
                      <div className="hidden md:block">
                        <StyleSelector
                          prompt={prompt}
                          onApplyStyle={(newPrompt, styleLabel) => {
                            setPrompt(newPrompt);
                            toast.success(`Applied ${styleLabel} style`);
                          }}
                        />
                      </div>
                    )}

                    {/* Bottom Toolbar - Responsive Layout */}
                    <div className="flex items-center justify-between gap-2 py-1.5 px-4 bg-black/5 backdrop-blur-3xl rounded-b-2xl border-t border-white/[0.03]">
                      {/* MOBILE VIEW */}
                      <div className="flex md:hidden items-center justify-between w-full gap-2">
                        {/* Left: Plus + Mode + Model */}
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          {/* Plus Button */}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="flex items-center justify-center w-12 h-12 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-all shrink-0">
                                <Plus className="w-6 h-6" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-56">
                              <DropdownMenuItem
                                onSelect={() => fileInputRef.current?.click()}
                                className="gap-3 py-2.5"
                              >
                                <ImageIcon className="w-4 h-4 text-emerald-500" />
                                <span>Upload Image</span>
                              </DropdownMenuItem>
                              {(selectedModel?.mediaCapabilities?.video
                                ?.acceptsInput ||
                                selectedModel?.mediaCapabilities?.video
                                  ?.optional) && (
                                <DropdownMenuItem
                                  onSelect={() =>
                                    videoFileInputRef.current?.click()
                                  }
                                  className="gap-3 py-2.5"
                                >
                                  <Video className="w-4 h-4 text-violet-500" />
                                  <span>
                                    {isUploadingVideo
                                      ? "Uploading..."
                                      : "Upload Video"}
                                  </span>
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onSelect={handleSurpriseMe}
                                className="gap-3 py-2.5"
                              >
                                <Shuffle className="w-4 h-4 text-pink-500" />
                                <span>Surprise Me</span>
                              </DropdownMenuItem>
                              {/* <DropdownMenuItem onSelect={() => setShowRemixGallery(true)} className="gap-3 py-2.5">
                                                                <Sparkles className="w-4 h-4 text-purple-500" />
                                                                <span>Community Remix</span>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem onSelect={() => setShowBattleArena(true)} className="gap-3 py-2.5">
                                                                <Swords className="w-4 h-4 text-amber-500" />
                                                                <span>Prompt Battle</span>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator /> */}
                              {activeTab === "text" && (
                                <>
                                  {(selectedModel?.mediaCapabilities?.video
                                    ?.acceptsInput ||
                                    selectedModel?.mediaCapabilities?.video
                                      ?.optional) && (
                                    <DropdownMenuItem
                                      onSelect={() =>
                                        videoFileInputRef.current?.click()
                                      }
                                      className="gap-3 py-2.5"
                                    >
                                      <Video className="w-4 h-4 text-violet-500" />
                                      <span>
                                        {isUploadingVideo
                                          ? "Uploading..."
                                          : "Upload Video"}
                                      </span>
                                    </DropdownMenuItem>
                                  )}
                                  {(selectedModel?.mediaCapabilities?.file
                                    ?.acceptsInput ||
                                    selectedModel?.mediaCapabilities?.file
                                      ?.optional) && (
                                    <DropdownMenuItem
                                      onSelect={() =>
                                        documentFileInputRef.current?.click()
                                      }
                                      className="gap-3 py-2.5"
                                    >
                                      <FileText className="w-4 h-4 text-blue-500" />
                                      <span>
                                        {isUploadingFile
                                          ? "Reading..."
                                          : "Upload Document"}
                                      </span>
                                    </DropdownMenuItem>
                                  )}
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    onSelect={() =>
                                      setWebSearchEnabled(!webSearchEnabled)
                                    }
                                    className="gap-3 py-2.5"
                                  >
                                    <Globe
                                      className={cn(
                                        "w-4 h-4",
                                        webSearchEnabled
                                          ? "text-cyan-500"
                                          : "text-cyan-500",
                                      )}
                                    />
                                    <span>Web Search</span>
                                    {webSearchEnabled && (
                                      <span className="ml-auto text-xs bg-cyan-500/20 text-cyan-500 px-1.5 py-0.5 rounded-full animate-pulse">
                                        ON
                                      </span>
                                    )}
                                  </DropdownMenuItem>
                                </>
                              )}
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onSelect={() => setShowMobileSettings(true)}
                                className="gap-3 py-2.5"
                              >
                                <Settings2 className="w-4 h-4 text-slate-500" />
                                <span>Model Settings</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>

                          {/* Mode Selector */}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="flex items-center justify-center w-12 h-12 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-all shrink-0">
                                {React.createElement(
                                  tabs.find((t) => t.id === activeTab)?.icon ||
                                    Type,
                                  { className: "w-6 h-6" },
                                )}
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start">
                              {tabs.map((tab) => {
                                const Icon = tab.icon;
                                return (
                                  <DropdownMenuItem
                                    key={tab.id}
                                    onClick={() =>
                                      setActiveTab(tab.id as GenerationType)
                                    }
                                    className="gap-2 py-2"
                                  >
                                    <Icon className="w-4 h-4" />
                                    <span>{tab.label}</span>
                                  </DropdownMenuItem>
                                );
                              })}
                            </DropdownMenuContent>
                          </DropdownMenu>

                          {/* Model Selector */}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button className="flex items-center gap-2 h-12 px-3 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary transition-all min-w-0 flex-1 max-w-[120px]">
                                <span className="truncate text-sm font-medium">
                                  {selectedModel?.name || "Model"}
                                </span>
                                <ChevronDown className="w-4 h-4 opacity-50 shrink-0" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              className="w-64 p-0"
                              align="start"
                            >
                              <div className="p-2 border-b">
                                <div className="relative">
                                  <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-muted-foreground" />
                                  <input
                                    className="w-full bg-secondary/50 rounded-md py-1.5 pl-7 pr-2 text-sm"
                                    placeholder="Search..."
                                    value={modelSearch}
                                    onChange={(e) =>
                                      setModelSearch(e.target.value)
                                    }
                                    onClick={(e) => e.stopPropagation()}
                                    onKeyDown={(e) => e.stopPropagation()}
                                  />
                                </div>
                              </div>
                              <div className="max-h-[250px] overflow-y-auto no-scrollbar p-1">
                                {loadingModels ? (
                                  <div className="p-4 text-center text-sm text-muted-foreground">
                                    <Sparkles className="w-4 h-4 animate-spin mx-auto" />
                                  </div>
                                ) : filteredModels.length === 0 ? (
                                  <div className="p-4 text-center text-sm text-muted-foreground">
                                    No models
                                  </div>
                                ) : (
                                  filteredModels.map((m) => (
                                    <DropdownMenuItem
                                      key={m.id}
                                      onClick={() => handleModelSelect(m)}
                                      className={cn(
                                        "cursor-pointer flex items-center justify-between py-2",
                                        selectedModel?.id === m.id &&
                                          "bg-primary/5",
                                      )}
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        {/* Organization Logo */}
                                        {m.organizationImage && (
                                          <img
                                            src={m.organizationImage}
                                            alt={m.provider}
                                            className="w-5 h-5 rounded object-cover flex-shrink-0"
                                          />
                                        )}
                                        <div className="flex flex-col min-w-0">
                                          <span className="font-medium text-sm truncate">
                                            {m.name}
                                          </span>
                                          {/* <span className="text-[10px] text-muted-foreground">{m.provider}</span> */}
                                        </div>
                                      </div>
                                      {m.type === "image" && m.baseImageRate ? (
                                        <span className="text-[10px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded-full whitespace-nowrap">
                                          {parseFloat(
                                            m.baseImageRate.toFixed(2),
                                          )}
                                          /img
                                        </span>
                                      ) : (m.type === "audio" ||
                                          m.type === "video") &&
                                        m.costPerSecond ? (
                                        <span className="text-[10px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded-full whitespace-nowrap">
                                          {parseFloat(
                                            m.costPerSecond.toFixed(2),
                                          )}
                                          /sec
                                        </span>
                                      ) : m.type === "text" &&
                                        m.outputTokenRate ? (
                                        <span className="text-[10px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded-full whitespace-nowrap">
                                          {parseFloat(
                                            m.outputTokenRate.toFixed(2),
                                          )}
                                          /1K
                                        </span>
                                      ) : m.cost === 0 ? (
                                        <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded-full whitespace-nowrap">
                                          Free
                                        </span>
                                      ) : (
                                        <span className="text-[10px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded-full whitespace-nowrap">
                                          {parseFloat(m.cost.toFixed(2))}
                                        </span>
                                      )}
                                    </DropdownMenuItem>
                                  ))
                                )}
                              </div>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>

                        {/* Right: Mic + Generate */}
                        <div className="flex items-center gap-2">
                          {/* Mic Button */}
                          <button
                            onClick={handleVoiceInput}
                            className={cn(
                              "flex items-center justify-center w-12 h-12 rounded-xl transition-all shrink-0",
                              isListening
                                ? "bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/30"
                                : "bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-muted-foreground",
                            )}
                            title="Voice input"
                          >
                            {isListening ? (
                              <Volume2 className="w-6 h-6" />
                            ) : (
                              <Mic className="w-6 h-6" />
                            )}
                          </button>

                          {/* Send Button */}
                          <button
                            onClick={handleGenerateWrapper}
                            disabled={
                              isGenerating || !prompt.trim() || !selectedModel
                            }
                            className={cn(
                              "flex items-center justify-center w-12 h-12 rounded-xl transition-all shrink-0",
                              isGenerating || !prompt.trim() || !selectedModel
                                ? "bg-zinc-800 text-zinc-500"
                                : "bg-primary text-primary-foreground shadow-lg shadow-primary/30",
                            )}
                          >
                            {isGenerating ? (
                              <Zap className="w-6 h-6 animate-pulse" />
                            ) : (
                              <Send className="w-6 h-6" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* DESKTOP VIEW — clean 4-item toolbar: [+] [Type▾] [Model▾] ... [mic][gen] */}
                      <div className="hidden md:flex items-center gap-1.5 overflow-x-auto scrollbar-hide">
                        {/* ── + Menu: all secondary tools consolidated ── */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 transition-all shrink-0">
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start" className="w-52">
                            {/* Attachments */}
                            <DropdownMenuLabel className="text-[10px] text-muted-foreground uppercase tracking-wider">
                              Attachments
                            </DropdownMenuLabel>
                            <DropdownMenuItem
                              onSelect={() => fileInputRef.current?.click()}
                              disabled={
                                !selectedModel ||
                                !(
                                  selectedModel?.mediaCapabilities?.image
                                    ?.acceptsInput ||
                                  selectedModel?.mediaCapabilities?.image
                                    ?.optional
                                )
                              }
                              className="cursor-pointer gap-2"
                            >
                              <ImageIcon className="w-4 h-4 text-emerald-500" />
                              <span>Upload Image</span>
                            </DropdownMenuItem>
                            {(selectedModel?.mediaCapabilities?.video
                              ?.acceptsInput ||
                              selectedModel?.mediaCapabilities?.video
                                ?.optional) && (
                              <DropdownMenuItem
                                onSelect={() =>
                                  videoFileInputRef.current?.click()
                                }
                                className="cursor-pointer gap-2"
                              >
                                <Video className="w-4 h-4 text-violet-500" />
                                <span>
                                  {isUploadingVideo
                                    ? "Uploading…"
                                    : "Upload Video"}
                                </span>
                              </DropdownMenuItem>
                            )}
                            {(selectedModel?.mediaCapabilities?.file
                              ?.acceptsInput ||
                              selectedModel?.mediaCapabilities?.file
                                ?.optional) && (
                              <DropdownMenuItem
                                onSelect={() =>
                                  documentFileInputRef.current?.click()
                                }
                                className="cursor-pointer gap-2"
                              >
                                <FileText className="w-4 h-4 text-blue-500" />
                                <span>
                                  {isUploadingFile
                                    ? "Reading…"
                                    : "Upload Document"}
                                </span>
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            {/* Tools */}
                            <DropdownMenuLabel className="text-[10px] text-muted-foreground uppercase tracking-wider">
                              Tools
                            </DropdownMenuLabel>
                            <DropdownMenuItem
                              onClick={handleSurpriseMe}
                              className="cursor-pointer gap-2"
                            >
                              <Shuffle className="w-4 h-4 text-pink-500" />
                              <span>Surprise Me</span>
                            </DropdownMenuItem>
                            {activeTab === "text" && (
                              <DropdownMenuItem
                                onClick={() =>
                                  setWebSearchEnabled(!webSearchEnabled)
                                }
                                className="cursor-pointer gap-2"
                              >
                                <Globe
                                  className={cn(
                                    "w-4 h-4",
                                    webSearchEnabled
                                      ? "text-cyan-400"
                                      : "text-muted-foreground",
                                  )}
                                />
                                <span>Web Search</span>
                                {webSearchEnabled && (
                                  <span className="ml-auto text-[10px] text-cyan-400 font-medium">
                                    ON
                                  </span>
                                )}
                              </DropdownMenuItem>
                            )}
                            {/* Model Settings sub-menu (only when settings exist) */}
                            {selectedModel?.settings &&
                              Object.keys(selectedModel.settings || {}).length >
                                0 && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuSub>
                                    <DropdownMenuSubTrigger className="gap-2">
                                      <Settings2 className="w-4 h-4 text-slate-400" />
                                      <span>Model Settings</span>
                                    </DropdownMenuSubTrigger>
                                    <DropdownMenuSubContent className="w-[290px] p-0 overflow-hidden">
                                      <div className="px-4 py-2.5 border-b border-border/50">
                                        <p className="text-xs font-semibold text-foreground">
                                          {selectedModel?.name}
                                        </p>
                                      </div>
                                      <div
                                        className="p-3 max-h-[340px] overflow-y-auto overflow-x-hidden no-scrollbar"
                                        style={{
                                          scrollbarWidth: "none",
                                          msOverflowStyle: "none",
                                        }}
                                      >
                                        <ModelSettings
                                          settings={modelSettings}
                                          model={selectedModel}
                                          onSettingsChange={
                                            handleSettingsChange
                                          }
                                          showAdvancedSettings={true}
                                          compact={true}
                                        />
                                      </div>
                                    </DropdownMenuSubContent>
                                  </DropdownMenuSub>
                                </>
                              )}
                          </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Hidden File Inputs */}
                        <input
                          type="file"
                          ref={fileInputRef}
                          className="hidden"
                          accept="image/*"
                          multiple
                          onChange={onFileChange}
                          disabled={
                            !selectedModel ||
                            !(
                              selectedModel?.mediaCapabilities?.image
                                ?.acceptsInput ||
                              selectedModel?.mediaCapabilities?.image?.optional
                            )
                          }
                        />
                        <input
                          type="file"
                          ref={videoFileInputRef}
                          className="hidden"
                          accept="video/mp4,video/quicktime,.mp4,.mov"
                          onChange={onVideoFileChange}
                        />
                        <input
                          type="file"
                          ref={documentFileInputRef}
                          className="hidden"
                          accept=".pdf,.doc,.docx,.txt,application/pdf,text/plain"
                          multiple
                          onChange={onDocumentFileChange}
                        />

                        {/* Web Search active pill — quick-toggle off */}
                        {activeTab === "text" && webSearchEnabled && (
                          <button
                            onClick={() => setWebSearchEnabled(false)}
                            className="flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 shrink-0 transition-all hover:bg-cyan-500/20"
                            title="Web search on — click to disable"
                          >
                            <Globe className="w-3 h-3" />
                            <span>Web</span>
                            <span className="w-1 h-1 rounded-full bg-cyan-400 animate-pulse" />
                          </button>
                        )}

                        {/* ── Type Selector ── */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 transition-all text-muted-foreground hover:text-foreground shrink-0">
                              {React.createElement(
                                tabs.find((t) => t.id === activeTab)?.icon ||
                                  Type,
                                { className: "w-3 h-3" },
                              )}
                              <span>
                                {tabs.find((t) => t.id === activeTab)?.label}
                              </span>
                              <ChevronDown className="w-2.5 h-2.5 opacity-40" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            className="w-44"
                            align="start"
                            sideOffset={8}
                          >
                            {tabs.map((tab) => {
                              const Icon = tab.icon;
                              return (
                                <DropdownMenuItem
                                  key={tab.id}
                                  onClick={() =>
                                    setActiveTab(tab.id as GenerationType)
                                  }
                                  className={cn(
                                    "cursor-pointer flex items-center gap-2",
                                    activeTab === tab.id &&
                                      "bg-primary/10 text-primary font-medium",
                                  )}
                                >
                                  <Icon className="w-4 h-4" />
                                  {tab.label}
                                </DropdownMenuItem>
                              );
                            })}
                          </DropdownMenuContent>
                        </DropdownMenu>

                        {/* ── Model Selector ── */}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary transition-all max-w-[150px] shrink-0">
                              {selectedModel ? (
                                <span className="truncate">
                                  {selectedModel.name}
                                </span>
                              ) : (
                                <span className="text-muted-foreground">
                                  Select Model
                                </span>
                              )}
                              <ChevronDown className="w-2.5 h-2.5 opacity-60 shrink-0" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            className="w-64 p-0"
                            align="start"
                            sideOffset={8}
                          >
                            <div className="p-2 border-b">
                              <div className="relative">
                                <Search className="absolute left-2 top-1.5 h-3.5 w-3.5 text-muted-foreground" />
                                <input
                                  className="w-full bg-secondary/50 rounded-md py-1 pl-7 pr-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary/20 placeholder:text-muted-foreground/50"
                                  placeholder="Search models..."
                                  value={modelSearch}
                                  onChange={(e) =>
                                    setModelSearch(e.target.value)
                                  }
                                  onClick={(e) => e.stopPropagation()}
                                  onKeyDown={(e) => e.stopPropagation()}
                                  autoFocus={false}
                                />
                              </div>
                            </div>

                            <div className="max-h-[280px] overflow-y-auto no-scrollbar p-1">
                              <DropdownMenuLabel className="text-xs text-muted-foreground">
                                Available Models
                              </DropdownMenuLabel>
                              <DropdownMenuSeparator />
                              {loadingModels ? (
                                <div className="p-4 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
                                  <Sparkles className="w-4 h-4 animate-spin" />
                                  Loading...
                                </div>
                              ) : filteredModels.length === 0 ? (
                                <div className="p-4 text-center text-sm text-muted-foreground">
                                  No models found
                                </div>
                              ) : (
                                filteredModels.map((m) => {
                                  return (
                                    <DropdownMenuItem
                                      key={m.id}
                                      onClick={() => handleModelSelect(m)}
                                      className={cn(
                                        "cursor-pointer flex items-center justify-between py-2",
                                        selectedModel?.id === m.id &&
                                          "bg-primary/5",
                                      )}
                                    >
                                      <div className="flex items-center gap-2 min-w-0">
                                        {/* Organization Logo */}
                                        {m.organizationImage && (
                                          <img
                                            src={m.organizationImage}
                                            alt={m.provider}
                                            className="w-5 h-5 rounded object-cover flex-shrink-0"
                                          />
                                        )}
                                        <div className="flex flex-col min-w-0">
                                          <span className="font-medium text-sm truncate">
                                            {m.name}
                                          </span>
                                          {/* <span className="text-[10px] text-muted-foreground">{m.provider}</span> */}
                                        </div>
                                      </div>

                                      {/* Dynamic Pricing Display - Prioritize Usage Based */}
                                      {m.type === "text" &&
                                      (m.inputTokenRate ||
                                        m.outputTokenRate) ? (
                                        <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                          <Image
                                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                            alt="Joules"
                                            width={10}
                                            height={10}
                                            className="object-contain"
                                          />
                                          <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                            {parseFloat(
                                              (
                                                m.outputTokenRate ||
                                                m.inputTokenRate ||
                                                0
                                              ).toFixed(2),
                                            )}
                                            /1K
                                          </span>
                                        </div>
                                      ) : m.type === "image" &&
                                        m.baseImageRate ? (
                                        <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                          <Image
                                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                            alt="Joules"
                                            width={10}
                                            height={10}
                                            className="object-contain"
                                          />
                                          <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                            {parseFloat(
                                              m.baseImageRate.toFixed(2),
                                            )}
                                            /img
                                          </span>
                                        </div>
                                      ) : (m.type === "audio" ||
                                          m.type === "video") &&
                                        m.costPerSecond ? (
                                        <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                          <Image
                                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                            alt="Joules"
                                            width={10}
                                            height={10}
                                            className="object-contain"
                                          />
                                          <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                            {parseFloat(
                                              m.costPerSecond.toFixed(2),
                                            )}
                                            /sec
                                          </span>
                                        </div>
                                      ) : m.cost === 0 ? (
                                        <span className="shrink-0 text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded-full">
                                          Free
                                        </span>
                                      ) : (
                                        <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                          <Image
                                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                            alt="Joules"
                                            width={10}
                                            height={10}
                                            className="object-contain"
                                          />
                                          <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                            {parseFloat(m.cost.toFixed(2))}
                                          </span>
                                        </div>
                                      )}
                                    </DropdownMenuItem>
                                  );
                                })
                              )}
                            </div>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>

                      {/* Send Button Group - Desktop Only */}
                      <div className="hidden md:flex items-center gap-1 shrink-0">
                        {/* Voice Button */}
                        <button
                          onClick={handleVoiceInput}
                          className={cn(
                            "flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-200",
                            isListening
                              ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/20"
                              : "bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground hover:text-foreground",
                          )}
                          title="Speak to type"
                        >
                          {isListening ? (
                            <Volume2 className="w-3.5 h-3.5" />
                          ) : (
                            <Mic className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {/* Send Button - Compact Style */}
                        <button
                          onClick={handleGenerateWrapper}
                          disabled={
                            isGenerating || !prompt.trim() || !selectedModel
                          }
                          className={cn(
                            "relative inline-flex items-center justify-center gap-1.5 px-4 h-7 rounded-lg transition-all duration-300 overflow-hidden font-medium text-[11px] border shrink-0 group",
                            isGenerating || !prompt.trim() || !selectedModel
                              ? "bg-white/[0.02] text-white/10 border-white/5 cursor-not-allowed"
                              : "bg-primary text-primary-foreground shadow-md shadow-primary/25 hover:shadow-primary/40 active:scale-95 border-white/10",
                          )}
                        >
                          <span className="relative z-10 flex items-center gap-1.5">
                            {isGenerating ? (
                              <Zap className="w-3 h-3 animate-pulse" />
                            ) : (
                              "Generate"
                            )}
                            {!isGenerating && (
                              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-300" />
                            )}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* FREE TIER USAGE INDICATOR */}
                {checkUser && checkUser?.isVerified && (
                  <div className="flex justify-center mt-2">
                    {activeTab === "text" &&
                      (checkUser?.freeTextTokensUsed || 0) < 100000 && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                            Free:{" "}
                            {(
                              (100000 - (checkUser?.freeTextTokensUsed || 0)) /
                              1000
                            ).toFixed(0)}
                            K/100K left
                          </span>
                        </div>
                      )}
                    {activeTab === "image" &&
                      (checkUser?.freeImageGenerationsUsed || 0) < 2 && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse"></span>
                          <span className="text-violet-600 dark:text-violet-400 font-medium">
                            Free:{" "}
                            {2 - (checkUser?.freeImageGenerationsUsed || 0)}/2
                            images left
                          </span>
                        </div>
                      )}
                  </div>
                )}

                {/* PromptSuggestions removed — replaced by Reels + Masonry gallery below */}
              </div>
            )}

            {/* Chat History Area - Skeleton, Discover (empty state), or MessageList */}
            {handleFullLayout &&
              (isLoadingMessages ? (
                <div className="flex-1 overflow-y-auto no-scrollbar px-3 md:px-4 pt-20 pb-4 space-y-6 w-full max-w-5xl mx-auto z-10 animate-pulse">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={cn(
                        "flex flex-col gap-2",
                        i % 2 === 0 ? "items-start" : "items-end",
                      )}
                    >
                      <div
                        className={cn(
                          "h-4 bg-white/5 rounded-full",
                          i % 2 === 0 ? "w-48" : "w-32",
                        )}
                      />
                      <div
                        className={cn(
                          "h-24 bg-white/[0.03] border border-white/5 rounded-2xl w-full max-w-[80%]",
                          i % 2 === 0 ? "rounded-tl-none" : "rounded-tr-none",
                        )}
                      />
                    </div>
                  ))}
                </div>
              ) : messages.length === 0 && !activeChatId ? (
                /* Empty state: gallery fills the full container height (behind the input overlay) */
                <InfiniteDiscoverSection
                  className="absolute inset-0 z-0"
                  onRemix={handleRemix}
                />
              ) : (
                <MessageList
                  messages={messages}
                  isGenerating={isGenerating && generatingChatId === activeChatId}
                  isStreaming={isStreaming && generatingChatId === activeChatId}
                  setPrompt={setPrompt}
                  setAttachedImages={setAttachedImagesCompat}
                  setPinnedContexts={setPinnedContexts}
                  handlePublishClick={handlePublishClick}
                  handleMessageDownload={handleMessageDownload}
                  modelSettings={modelSettings}
                  scrollToBottomRef={scrollToBottomRef}
                  activeTab={activeTab}
                  selectedModel={selectedModel}
                />
              ))}

            {/* ── EMPTY STATE: input overlaid at bottom over the gallery ── */}
            {handleFullLayout &&
              messages.length === 0 &&
              !activeChatId &&
              !isLoadingMessages && (
                <div className="absolute bottom-0 inset-x-0 z-10 pointer-events-none">
                  <div className="pointer-events-auto px-3">
                    {/* Mobile Free tier pill — above the input */}
                    <div className="flex md:hidden justify-center w-full mb-3 pointer-events-auto min-h-[28px]">
                      {showFreeTierStrip && (
                        <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#0a0a0f]/80 backdrop-blur-xl border border-emerald-500/10 shadow-sm">
                          {activeTab === "text" && (
                            <div className="inline-flex items-center gap-1.5 text-xs">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              <span className="text-emerald-400 font-medium">
                                Free:{" "}
                                {(
                                  (100000 -
                                    (checkUser?.freeTextTokensUsed || 0)) /
                                  1000
                                ).toFixed(0)}
                                K/100K tokens left
                              </span>
                            </div>
                          )}
                          {activeTab === "image" && (
                            <div className="inline-flex items-center gap-1.5 text-xs">
                              <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
                              <span className="text-violet-400 font-medium">
                                Free:{" "}
                                {2 - (checkUser?.freeImageGenerationsUsed || 0)}
                                /2 images left
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <ChatInputArea
                      {...chatInputAreaProps}
                      className="max-w-3xl mx-auto w-full mb-4 md:mb-0"
                    />
                    {/* Desktop Free tier strip — black bar below the input */}
                    {showFreeTierStrip ? (
                      <div className="hidden md:flex max-w-3xl mx-auto w-full bg-background/95 backdrop-blur-2xl border-x border-b border-white/[0.05] items-center justify-center gap-4 py-1 rounded-b-xl min-h-[24px]">
                        {activeTab === "text" && (
                          <div className="inline-flex items-center gap-1.5 text-xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-emerald-400 font-medium">
                              Free:{" "}
                              {(
                                (100000 -
                                  (checkUser?.freeTextTokensUsed || 0)) /
                                1000
                              ).toFixed(0)}
                              K/100K tokens left
                            </span>
                          </div>
                        )}
                        {activeTab === "image" && (
                          <div className="inline-flex items-center gap-1.5 text-xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
                            <span className="text-violet-400 font-medium">
                              Free:{" "}
                              {2 - (checkUser?.freeImageGenerationsUsed || 0)}/2
                              images left
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="hidden md:block w-full min-h-[24px] mb-0 pointer-events-none" />
                    )}
                  </div>
                </div>
              )}

            {/* ── CHAT STATE: input anchored at bottom in normal flex flow ── */}
            {handleFullLayout && (messages.length > 0 || !!activeChatId) && (
              <>
                {/* Mobile Free tier pill — above the input */}
                <div className="flex-none flex md:hidden justify-center w-full px-3 mb-2 pointer-events-auto min-h-[28px]">
                  {showFreeTierStrip && (
                    <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-[#0a0a0f]/80 backdrop-blur-xl border border-emerald-500/10 shadow-sm">
                      {activeTab === "text" && (
                        <div className="inline-flex items-center gap-1.5 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-emerald-400 font-medium">
                            Free:{" "}
                            {(
                              (100000 - (checkUser?.freeTextTokensUsed || 0)) /
                              1000
                            ).toFixed(0)}
                            K/100K tokens left
                          </span>
                        </div>
                      )}
                      {activeTab === "image" && (
                        <div className="inline-flex items-center gap-1.5 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
                          <span className="text-violet-400 font-medium">
                            Free:{" "}
                            {2 - (checkUser?.freeImageGenerationsUsed || 0)}/2
                            images left
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <ChatInputArea
                  {...chatInputAreaProps}
                  className="flex-none mb-4 md:mb-0 pt-2 px-3 md:px-0"
                />
                {/* Desktop Free tier strip — black bar below the input */}
                <div className="hidden md:block flex-none px-0 mb-0">
                  {showFreeTierStrip ? (
                    <div className="max-w-3xl mx-auto w-full bg-background/95 backdrop-blur-2xl border-x border-b border-white/[0.05] flex items-center justify-center gap-4 py-1 rounded-b-xl min-h-[24px]">
                      {activeTab === "text" && (
                        <div className="inline-flex items-center gap-1.5 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-emerald-400 font-medium">
                            Free:{" "}
                            {(
                              (100000 - (checkUser?.freeTextTokensUsed || 0)) /
                              1000
                            ).toFixed(0)}
                            K/100K tokens left
                          </span>
                        </div>
                      )}
                      {activeTab === "image" && (
                        <div className="inline-flex items-center gap-1.5 text-xs">
                          <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
                          <span className="text-violet-400 font-medium">
                            Free:{" "}
                            {2 - (checkUser?.freeImageGenerationsUsed || 0)}/2
                            images left
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="w-full min-h-[24px] mb-0 pointer-events-none" />
                  )}
                </div>
              </>
            )}
            <CommunityRemixGallery
              isOpen={showRemixGallery}
              onClose={() => setShowRemixGallery(false)}
              user={checkUser}
              onRemix={handleRemix}
            />

            <PromptBattleArena
              isOpen={showBattleArena}
              onClose={() => setShowBattleArena(false)}
            />

            <PublishModal
              isOpen={showPublishModal}
              onClose={() => setShowPublishModal(false)}
              data={publishData}
            />

            {/* Search Overlay */}
            <AnimatePresence>
              {isSearchOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsSearchOpen(false)}
                    className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                  />
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="relative w-full max-w-lg bg-card border border-border/50 rounded-2xl shadow-2xl overflow-hidden"
                  >
                    <div className="p-4 border-b border-border/50 flex items-center gap-3">
                      <Search className="w-5 h-5 text-muted-foreground" />
                      <input
                        autoFocus
                        className="flex-1 bg-transparent border-none outline-none text-base placeholder:text-muted-foreground/50 shadow-none focus:ring-0 focus:outline-none"
                        placeholder="Search chats..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") setIsSearchOpen(false);
                        }}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIsSearchOpen(false)}
                        className="h-8 w-8 text-muted-foreground hover:bg-transparent"
                      >
                        <X size={18} />
                      </Button>
                    </div>

                    <div className="p-2">
                      <Button
                        variant="ghost"
                        className="w-full justify-start gap-3 h-12 px-4 hover:bg-accent/50 group rounded-xl"
                        onClick={() => {
                          handleNewChat();
                          setIsSearchOpen(false);
                        }}
                      >
                        <SquarePen
                          size={18}
                          className="text-muted-foreground group-hover:text-foreground"
                        />
                        <span className="font-medium text-sm">New chat</span>
                      </Button>

                      <div className="mt-4 px-4 pb-2">
                        <span className="text-[10px] font-bold text-muted-foreground/60 tracking-widest uppercase">
                          Recent
                        </span>
                      </div>

                      <div className="space-y-1 max-h-[300px] overflow-y-auto no-scrollbar pb-2">
                        {filteredSearchChats.map((chat) => (
                          <div
                            key={chat.id}
                            onClick={() => {
                              handleSelectChat(chat);
                              setIsSearchOpen(false);
                            }}
                            className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-accent/50 group rounded-xl transition-colors mx-1"
                          >
                            <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30 group-hover:bg-primary transition-colors" />
                            <span className="text-sm text-foreground/80 group-hover:text-foreground line-clamp-1">
                              {chat.title || "Untitled"}
                            </span>
                          </div>
                        ))}
                        {filteredSearchChats.length === 0 && (
                          <div className="py-10 text-center text-sm text-muted-foreground">
                            No chats found
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
