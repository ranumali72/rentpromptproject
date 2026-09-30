"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { fetchModelsByType } from "@/services/models/modelServices";
import {
  Send,
  Plus,
  X,
  Sparkles,
  Settings2,
  Copy,
  Download,
  Share2,
  Image as ImageIcon,
  Expand,
  Edit2,
  RefreshCw,
  Mic,
  Volume2,
  Shuffle,
  SquarePen,
  History,
  Square,
  Zap,
  ChevronDown,
  ThumbsUp,
  ThumbsDown,
  ImagePlus,
} from "lucide-react";
import { surprisePromptsData } from "./surprisePromptsData";
import { pollPrediction } from "@/lib/modelRun/pollPrediction";
import { ModelDropdown } from "./ModelDropdown";
import {
  IMAGE_REQUIRED_ERROR,
  getImageInputMode,
  requiresImageInput,
} from "./imageInputRequirement";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import FullScreenImageEditor from "@/components/ImageWithAspectRatio";
import ImageFullScreenViewer from "@/components/ImageFullScreenViewer";
import Image from "next/image";
import axios from "axios";
import { toast } from "sonner";
import { useSetCoinBalance, useCoinBalance } from "@/lib/userStore";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SaveMediaButton } from "@/components/SaveMediaButton";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/Icons";
import TextareaAutosize from "react-textarea-autosize";
import HistorySidebar from "@/components/chat/history-sidebar";
import { BackButton } from "@/components/ui/helper/backbutton";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";

export interface Model {
  id: string;
  name: string;
  description: string;
  modelType: string;
  type: "text" | "audio" | "image" | "video";
  organization: string;
  cost: number;
  baseImageRate?: number;
  costPerSecond?: number;
  enablePrompt: boolean;
  mediaCapabilities?: any;
  provider: string;
  examples: { example: string; id: string }[];
  settings: any;
  modelImage?: { url: string }[];
  organizationImage?: { url: string }[];
}

// Commission is baked into rate fields by the backend.
// For image models, the commission-inclusive price is in baseImageRate, not cost.
const getModelEffectiveCost = (m: Model) => m.baseImageRate ?? m.costPerSecond ?? m.cost

export interface ChatTurn {
  id: string;
  prompt: string;
  base64Image?: string | null;
  results: Record<
    string,
    {
      url?: string;
      // Every image URL this model returned (multi-output models, e.g.
      // num_images > 1). `url` always mirrors `urls[0]` — undefined/1-element
      // for every model that returns a single image.
      urls?: string[];
      loading: boolean;
      error?: string;
      prompt?: string;
      feedback?: "like" | "dislike";
    }
  >;
  timestamp: number;
}

// Small marker on a model chip: amber while the model needs an image that
// hasn't been attached yet, muted once satisfied / when the image is optional.
const ImageInputBadge = ({
  model,
  hasImage,
}: {
  model: Model;
  hasImage: boolean;
}) => {
  const mode = getImageInputMode(model);
  if (mode === "none") return null;
  const missing = mode === "required" && !hasImage;
  return (
    <span
      title={
        mode === "optional"
          ? "Image input optional"
          : hasImage
            ? "Image input required (attached)"
            : "Image input required — upload an image or this model will be skipped"
      }
      className={cn(
        "flex items-center shrink-0",
        missing ? "text-amber-500" : "text-muted-foreground",
      )}
    >
      <ImageIcon className="w-3 h-3" />
    </span>
  );
};

const MultiModelInterface = () => {
  const [models, setModels] = useState<Model[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [selectedModels, setSelectedModels] = useState<Model[]>([]);
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<
    Record<
      string,
      {
        url?: string;
        urls?: string[];
        loading: boolean;
        error?: string;
        prompt?: string;
      }
    >
  >({});
  // Per-card selected thumbnail index for multi-output results, keyed by
  // `${turnId}-${modelId}`. Defaults to 0 (first image) when absent.
  const [selectedResultIndex, setSelectedResultIndex] = useState<
    Record<string, number>
  >({});
  const [chatHistory, setChatHistory] = useState<ChatTurn[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null); // Track current conversation for appending messages
  const currentChatIdRef = useRef<string | null>(null); // Ref for synchronous access
  const isSavingRef = useRef<boolean>(false); // Prevent concurrent saves
  const chatHistoryRef = useRef<ChatTurn[]>([]);

  const [viewState, setViewState] = useState<"hero" | "results">("hero");
  const setCoinBalance = useSetCoinBalance();
  const coinBalance = useCoinBalance();
  const [openModelSelect, setOpenModelSelect] = useState(false);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const { user: checkUser, isLoadingUser: isAuthLoading } = useUser();
  const router = useRouter();
  const { openModal } = useAuthModal();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  // Set alongside previewImage only when expanding a multi-output card, so the
  // fullscreen viewer offers prev/next across every image that model returned.
  const [previewGallery, setPreviewGallery] = useState<{
    images: string[];
    index: number;
  } | null>(null);

  // New engagement states for enhanced features
  const [isEnhancing, setIsEnhancing] = useState(false);
  const voiceBaseTextRef = useRef("");
  const abortControllerRef = useRef<AbortController | null>(null);

  // History sidebar state
  const [isHistorySidebarOpen, setIsHistorySidebarOpen] = useState(false);
  const [historyRefreshTrigger, setHistoryRefreshTrigger] = useState(0);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [modelToReplace, setModelToReplace] = useState<Model | null>(null);

  // Refs for auto-scrolling
  const heroModelListRef = useRef<HTMLDivElement>(null);
  const resultsModelListRef = useRef<HTMLDivElement>(null);

  const scrollToCenter = (
    element: HTMLElement,
    container: HTMLDivElement | null,
    strictVisibility: boolean = false,
  ): boolean => {
    if (!container) return false;

    // FIX: If container is not scrollable (content fits), never block clicks
    // This fixes the Desktop issue where items wrap and don't need scrolling
    if (container.scrollWidth <= container.clientWidth) {
      return false;
    }

    const containerWidth = container.clientWidth;
    const elementWidth = element.clientWidth;
    const elementLeft = element.offsetLeft;
    const currentScroll = container.scrollLeft;

    // Define a safety margin (padding) for strict visibility check
    const safetyMargin = strictVisibility ? 24 : 0;

    // Check if element is currently fully visible
    // Special check: If item is at the start (within padding area) and we're at scroll 0,
    // consider it visible even if strict margin logic would fail.
    // (First item usually has offsetLeft around 16px due to padding)
    const isAtStart = elementLeft <= 20 && currentScroll === 0;

    const isFullyVisible =
      isAtStart ||
      (elementLeft >= currentScroll + safetyMargin &&
        elementLeft + elementWidth <=
          currentScroll + containerWidth - safetyMargin);

    // If it is fully visible, allows the click immediately
    if (isFullyVisible) return false;

    // Calculate the scroll position to center the element
    const targetScrollLeft =
      elementLeft - containerWidth / 2 + elementWidth / 2;

    // Always smooth scroll to center for better UX
    if (Math.abs(currentScroll - targetScrollLeft) > 5) {
      container.scrollTo({
        left: targetScrollLeft,
        behavior: "smooth",
      });
      // We triggered a scroll, so block the click
      return true;
    }

    // If we didn't scroll (already centered enough) but strict check failed,
    // we should still allow the click if it's visible "enough" (handled by isFullyVisible logic above)
    // But sticking to original logic pattern: if not visible, block.
    return !isFullyVisible;
  };

  // Model settings state
  const [modelSettings, setModelSettings] = useState<Record<string, any>>({});
  const [settingsPopoverOpen, setSettingsPopoverOpen] = useState<string | null>(
    null,
  );

  // Free generations state
  const [freeGenerationsRemaining, setFreeGenerationsRemaining] =
    useState<number>(0);
  // Refs are always up-to-date regardless of closure staleness
  const freeGenerationsRemainingRef = useRef<number>(0);
  const coinBalanceRef = useRef<number>(0); // mirrors global coinBalance store
  // Tracks models whose results were actually received by the frontend during SSE.
  // Used by both normal completion and stop handler to call purchaseMultipleModels
  // with EXACTLY the right models — not what the backend ran, but what WE got.
  // NOTE: Only modelId is sent — backend fetches price from DB (security fix).
  const receivedSuccessfulModelsRef = useRef<
    { modelId: string }[]
  >([]);
  // Async models (currently Kie image) are not finished when the SSE stream
  // sends "complete" — they return a task id and are polled separately. Showing
  // the "N coins deducted" toast on "complete" therefore fired while other
  // tiles still read "CREATING IMAGE…". Count the outstanding polls, and if any
  // are still running when "complete" arrives, hold the toast until the last
  // one settles.
  const pendingAsyncPollsRef = useRef<number>(0);
  const deferredSummaryToastRef = useRef<(() => void) | null>(null);

  const flushDeferredSummaryToast = () => {
    if (pendingAsyncPollsRef.current > 0) return;
    const show = deferredSummaryToastRef.current;
    deferredSummaryToastRef.current = null;
    show?.();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBase64Image(reader.result as string);

        // Check if any selected models don't support image input
        const incompatibleModels = selectedModels.filter(
          (model) => !model?.mediaCapabilities?.image?.acceptsInput && !model?.mediaCapabilities?.image?.optional,
        );

        if (incompatibleModels.length > 0) {
          const modelNames = incompatibleModels.map((m) => m.name).join(", ");
          const count = incompatibleModels.length;
          toast.warning(
            count > 1
              ? `The models ${modelNames} don't support image input, so they have been automatically removed.`
              : `The model ${modelNames} doesn't support image input, so it has been automatically removed.`,
            { duration: 5000 },
          );

          // Remove incompatible models from selected list
          setSelectedModels((prev) =>
            prev.filter((model) => model?.mediaCapabilities?.image?.acceptsInput || model?.mediaCapabilities?.image?.optional),
          );
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setBase64Image(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const triggerImageUpload = () => {
    fileInputRef.current?.click();
  };

  // Keep refs in sync with state/store so stop-handler always reads the latest value
  useEffect(() => {
    freeGenerationsRemainingRef.current = freeGenerationsRemaining;
  }, [freeGenerationsRemaining]);

  useEffect(() => {
    coinBalanceRef.current = coinBalance;
  }, [coinBalance]);

  // Sync free generations when user changes
  useEffect(() => {
    if (checkUser?.freeGenerationsRemaining !== undefined) {
      setFreeGenerationsRemaining(checkUser.freeGenerationsRemaining);
    }
  }, [checkUser]);

  useEffect(() => {
    chatHistoryRef.current = chatHistory;
  }, [chatHistory]);

  useEffect(() => {
    fetchModels();

    // Restore prompt from localStorage on mount
    const savedPrompt = localStorage.getItem("imageArena_draftPrompt");
    if (savedPrompt) {
      setPrompt(savedPrompt);
    }

    // DO NOT auto-restore chatId - let it start fresh
    // Chat will be created on first generation
    // Only load chat when explicitly clicking from history sidebar
  }, []);

  // Save prompt to localStorage whenever it changes
  useEffect(() => {
    if (prompt) {
      localStorage.setItem("imageArena_draftPrompt", prompt);
    } else {
      localStorage.removeItem("imageArena_draftPrompt");
    }
  }, [prompt]);

  // Save chatId to localStorage whenever it changes
  useEffect(() => {
    if (currentChatId) {
      localStorage.setItem("imageArena_currentChatId", currentChatId);
    } else {
      localStorage.removeItem("imageArena_currentChatId");
    }
  }, [currentChatId]);

  // Auto-scroll to bottom (latest generation) when chat history loads or updates
  useEffect(() => {
    if (chatHistory.length > 0 && scrollContainerRef.current) {
      // Small delay to ensure DOM is updated
      setTimeout(() => {
        scrollContainerRef.current?.scrollTo({
          top: scrollContainerRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 100);
    }
  }, [chatHistory.length, currentChatId]);

  // Load chat history when currentChatId is set (e.g., when navigating back to existing chat)
  useEffect(() => {
    const loadChatHistory = async () => {
      if (!currentChatId) return;

      // Don't load if currently generating
      if (isGenerating) return;

      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/${currentChatId}`,
          { withCredentials: true },
        );

        if (response.data && response.data.messages) {
          const chat = response.data;
          const messages = chat.messages || [];

          // Convert server messages back to ChatTurn format
          const turns: ChatTurn[] = [];
          let currentTurn: ChatTurn | null = null;

          messages.forEach((msg: any, index: number) => {
            if (msg.role === "user") {
              // Start a new turn
              if (currentTurn) {
                turns.push(currentTurn);
              }

              currentTurn = {
                id: `turn-${Date.now()}-${index}`,
                prompt: msg.content,
                base64Image: msg.inputImageUrl || null,
                results: {},
                timestamp: msg.timestamp || Date.now(),
              };
            } else if (msg.role === "assistant" && currentTurn) {
              // Add assistant response to current turn
              // Find the actual model ID from the model name
              const modelName = msg.modelName || `model-${index}`;

              // Look up the model ID from selectedModels or models list
              const matchedModel =
                selectedModels.find((m) => m.name === modelName) ||
                models.find((m) => m.name === modelName);

              const modelId = matchedModel?.id || modelName;

              if (msg.type === "image") {
                currentTurn.results[modelId] = {
                  url: msg.content,
                  loading: false,
                  feedback: msg.feedback,
                };
              } else {
                currentTurn.results[modelId] = {
                  loading: false,
                  error: msg.content,
                  feedback: msg.feedback,
                };
              }
            }
          });

          // Push the last turn
          if (currentTurn) {
            turns.push(currentTurn);
          }

          if (turns.length > 0) {
            setChatHistory(turns);
            // Don't show toast - silent load for better UX
          } else {
            console.warn("⚠️ No turns created from messages");
          }
        } else {
          console.warn("⚠️ Invalid API response structure:", response.data);
        }
      } catch (error: any) {
        console.error("❌ Failed to load chat history:", error);
        console.error("Error response:", error.response?.data);
        console.error("Error status:", error.response?.status);
        // Don't show error toast - chat might be new
      }
    };
    loadChatHistory();
  }, [currentChatId]); // DISABLED: Empty deps array + early return prevents auto-loading
  // TODO: Call loadChatHistory explicitly when clicking from history sidebar

  /**
   * Download image from Replicate URL and upload to permanent storage
   * @param replicateUrl - The temporary Replicate delivery URL
   * @returns Permanent URL from media collection, or original URL if upload fails
   */
  const downloadAndUploadImage = async (
    replicateUrl: string,
  ): Promise<string> => {
    try {
      // Download image from Replicate
      const response = await axios.get(replicateUrl, {
        responseType: "blob",
        timeout: 30000, // 30 second timeout
      });

      const blob = response.data;

      // Create FormData for upload
      const formData = new FormData();
      const extension = blob.type.split("/")[1] || "png";
      const filename = `generated-${Date.now()}.${extension}`;
      formData.append("file", blob, filename);
      formData.append("alt", "AI Generated Image");

      // Upload to permanent storage
      const uploadResponse = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media`,
        formData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      if (uploadResponse.data?.doc?.url) {
        const permanentUrl = uploadResponse.data.doc.url;
        return permanentUrl;
      } else {
        return replicateUrl; // Fallback to original URL
      }
    } catch (error) {
      console.error("❌ Failed to download/upload image:", error);
      return replicateUrl; // Fallback to original URL
    }
  };


  const fetchModels = async () => {
    setLoadingModels(true);
    try {
      let allModels: Model[] = [];
      let currentPage = 1;
      let hasMorePages = true;
      const PAGE_LIMIT = 20; // Use a reasonable page size
      const MAX_PAGES = 100; // Safety limit to prevent infinite loops

      // Fetch all pages with safety limits
      while (hasMorePages && currentPage <= MAX_PAGES) {
        const data = await fetchModelsByType("image", currentPage, PAGE_LIMIT);

        if (data?.data && data.data.length > 0) {
          allModels = [...allModels, ...data.data];

          // Check if there are more pages
          if (data.totalPages) {
            // Use totalPages if provided by API
            hasMorePages = currentPage < data.totalPages;
          } else if (data.hasNextPage !== undefined) {
            // Use hasNextPage if provided by API
            hasMorePages = data.hasNextPage;
          } else {
            // Fallback: if we got less than PAGE_LIMIT, it's the last page
            hasMorePages = data.data.length >= PAGE_LIMIT;
          }

          currentPage++;
        } else {
          // No data returned, stop fetching
          hasMorePages = false;
        }
      }

      if (currentPage > MAX_PAGES) {
        console.warn(
          `Reached maximum page limit (${MAX_PAGES}). There may be more models available.`,
        );
      }

      setModels(allModels);

      // Pre-select first 2 models if none selected.
      // Prefer free-eligible models (cost <= 5) so free-trial users can generate immediately.
      if (selectedModels.length === 0 && allModels.length > 0) {
        const freeModels = allModels.filter((m) => getModelEffectiveCost(m) <= 5);
        const pool = freeModels.length >= 2 ? freeModels : allModels;
        const defaults = pool.slice(0, Math.min(2, pool.length));
        setSelectedModels(defaults);
      }
    } catch (error) {
      console.error("Failed to fetch models", error);
    } finally {
      setLoadingModels(false);
    }
  };

  const toggleModel = (model: Model) => {
    // If we're in replacement mode
    if (modelToReplace) {
      // Check if the selected model is already in the list (excluding the one being replaced)
      const isDuplicate = selectedModels.some(
        (m) => m.id === model.id && m.id !== modelToReplace.id,
      );

      if (isDuplicate) {
        toast.error("This model is already selected");
        setModelToReplace(null);
        setOpenModelSelect(false);
        return;
      }

      // Replace the model
      setSelectedModels((prev) =>
        prev.map((m) => (m.id === modelToReplace.id ? model : m)),
      );
      // Clear replacement mode and close dropdown
      setModelToReplace(null);
      setOpenModelSelect(false);
      return;
    }

    // Normal toggle behavior (add/remove)
    if (selectedModels.find((m) => m.id === model.id)) {
      // Guard: first model is locked — it can only be swapped via the ChevronDown replace mode
      if (selectedModels[0]?.id === model.id) {
        return;
      }
      setSelectedModels((prev) => prev.filter((m) => m.id !== model.id));
    } else {
      if (selectedModels.length < 4) {
        setSelectedModels((prev) => [...prev, model]);
        // Close dropdown if we just added the 4th model
        if (selectedModels.length === 3) {
          setOpenModelSelect(false);
        }
        // Keep dropdown open for multiple selections (when less than 3)
      } else {
        toast.error("You can select up to 4 models");
      }
    }
  };

  const getTotalCost = () =>
    selectedModels.reduce((sum, m) => sum + getModelEffectiveCost(m), 0);

  // Edit prompt handler - populates bottom input area
  const handleStartEdit = (turn: ChatTurn) => {
    // Populate the prompt in the bottom input
    setPrompt(turn.prompt);

    // If there's an input image, set it
    if (turn.base64Image) {
      setBase64Image(turn.base64Image);
    }

    // Scroll to bottom input area
    setTimeout(() => {
      const inputArea = document.querySelector(
        'textarea[placeholder="Ask me anything..."]',
      );
      if (inputArea) {
        inputArea.scrollIntoView({ behavior: "smooth", block: "nearest" });
        (inputArea as HTMLTextAreaElement).focus();
      }
    }, 100);
  };

  // History button handler with auth check
  const handleHistoryClick = () => {
    // Wait silently while auth is still loading — don't treat loading as 'logged out'
    if (isAuthLoading) return;
    if (!checkUser) {
      openModal("signin");
      return;
    }
    setIsHistorySidebarOpen(!isHistorySidebarOpen);
  };

  // Stop generation handler
  const handleStopGeneration = async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsGenerating(false);

    // This handler reports the stop outcome itself, so drop any summary toast
    // that was waiting on async polls — otherwise both would appear.
    deferredSummaryToastRef.current = null;
    pendingAsyncPollsRef.current = 0;

    // Snapshot values NOW (synchronously, before any async work)
    // Use refs so we always read the latest value even if React state hasn't re-rendered.
    const balanceBefore = coinBalanceRef.current; // from global store, updated after every gen
    const freeGensBefore = freeGenerationsRemainingRef.current;

    // Update chat history to mark all loading results as cancelled
    setChatHistory((prev) => {
      const updated = prev.map((turn) => {
        const updatedResults = { ...turn.results };
        Object.keys(updatedResults).forEach((modelId) => {
          if (updatedResults[modelId].loading) {
            updatedResults[modelId] = {
              ...updatedResults[modelId],
              loading: false,
              error: "Generation cancelled by user",
            };
          }
        });
        return { ...turn, results: updatedResults };
      });

      // Save the last turn (with cancelled results) to history
      const latestUpdatedTurn = updated[updated.length - 1];
      if (latestUpdatedTurn) {
        saveChatToHistory(latestUpdatedTurn);
      }

      return updated;
    });

    // Helper to fetch updated user data from backend
    const fetchUpdatedUser = async () => {
      const { data: userData } = await axios.get(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
        { withCredentials: true },
      );
      return userData;
    };

    // Deduction is now handled SERVER-SIDE in /api/runMultipleModels — it charges
    // for exactly the models that produced a result for this client (it already
    // excludes anything discarded after a stop). The client no longer calls
    // /api/purchaseMultipleModels, which could be skipped to run for free.

    // Short wait to give the server-side deduction time to settle before we
    // fetch the updated balance for the toast comparison.
    await new Promise((resolve) => setTimeout(resolve, 500));

    try {
      let userData = await fetchUpdatedUser();

      // Retry once if the balance / free-gen count hasn't changed yet —
      // this handles cases where the backend DB write is still in-flight.
      if (
        userData.data &&
        userData.data.coinBalance === balanceBefore &&
        userData.data.freeGenerationsRemaining === freeGensBefore
      ) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        userData = await fetchUpdatedUser();
      }

      if (userData.data) {
        const balanceAfter = userData.data.coinBalance;

        // Always sync freeGenerationsRemaining from the backend
        if (userData.data.freeGenerationsRemaining !== undefined) {
          setFreeGenerationsRemaining(userData.data.freeGenerationsRemaining);
        }

        // Update global coin balance state
        if (userData.data.coinBalance !== undefined) {
          setCoinBalance(userData.data.coinBalance);

          // Calculate actual deducted amount using the pre-stop snapshots
          const actualDeducted = balanceBefore - balanceAfter;
          const freeGensUsed =
            userData.data.freeGenerationsRemaining !== undefined
              ? freeGensBefore - userData.data.freeGenerationsRemaining
              : 0;

          // Show toast with accurate deduction/free-gen info
          if (freeGensUsed > 0) {
            const remaining = userData.data.freeGenerationsRemaining;
            toast.info(
              `Generation stopped. 1 free generation used. ${remaining} free generation${
                remaining === 1 ? "" : "s"
              } remaining.`,
            );
          } else if (actualDeducted > 0) {
            toast.info(
              `Generation stopped. ${actualDeducted.toFixed(2)} coins deducted for completed models.`,
            );
          } else {
            toast.info("Generation stopped. No coins deducted.");
          }
        } else {
          console.warn("⚠️ coinBalance is undefined in user data");
          toast.info("Generation stopped");
        }
      } else {
        console.warn("⚠️ No data in response:", userData);
        toast.info("Generation stopped");
      }
    } catch (error) {
      console.error("❌ Failed to fetch updated balance:", error);
      // Fallback toast if balance fetch fails
      toast.info("Generation stopped");
    }
  };

  /**
   * Resolve an ASYNC arena result (currently: Kie image models) to completion.
   *
   * Fire-and-forget from the `pending` SSE event handler — must NOT block
   * reading the rest of the stream, since other models' results keep arriving
   * on the same connection while this polls independently in the background.
   *
   * Billing settles server-side inside checkPrediction the moment it observes
   * the task succeed (via the billing context executeProvider recorded when it
   * created the task) — this function only updates the tile, it never charges
   * anything itself.
   */
  const pollArenaModel = async (
    turnId: string,
    modelId: string,
    predictionId: string,
  ) => {
    const outcome = await pollPrediction({
      baseUrl: process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL as string,
      predictionId,
      intervalMs: 3000,
      maxAttempts: 100, // 5 minutes
      sendJsonContentType: true,
      stopOnHttp404: true,
      swallowNetworkErrors: true,
      failedStatuses: ["failed", "error", "canceled", "cancelled"],
    });

    const applyToTile = (patch: {
      url?: string;
      urls?: string[];
      error?: string;
    }) => {
      setChatHistory((prev) =>
        prev.map((turn) =>
          turn.id === turnId
            ? {
                ...turn,
                results: {
                  ...turn.results,
                  [modelId]: {
                    ...turn.results[modelId],
                    loading: false,
                    ...patch,
                  },
                },
              }
            : turn,
        ),
      );
    };

    if (!outcome.ok) {
      const message =
        outcome.reason === "timedOut"
          ? "This is taking longer than expected. Check your assets shortly."
          : outcome.error || "Model unavailable";
      applyToTile({ error: message });
      pendingAsyncPollsRef.current = Math.max(
        0,
        pendingAsyncPollsRef.current - 1,
      );
      flushDeferredSummaryToast();
      return;
    }

    const url = outcome.url as string;
    // Multi-output: Kie can return several images from one generation —
    // billing already accounted for every one of them server-side, so drop
    // none of them here.
    const urls = outcome.urls && outcome.urls.length > 1 ? outcome.urls : undefined;
    receivedSuccessfulModelsRef.current = [
      ...receivedSuccessfulModelsRef.current,
      { modelId },
    ];
    applyToTile({ url, urls });
    pendingAsyncPollsRef.current = Math.max(
      0,
      pendingAsyncPollsRef.current - 1,
    );
    flushDeferredSummaryToast();
  };

  const handleGenerate = async () => {
    if (isListening) stopListening();
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }
    if (selectedModels.length === 0) {
      toast.error("Please select at least one model");
      return;
    }

    // Check authentication
    if (isAuthLoading) return; // Still loading — wait, don't redirect
    if (!checkUser) {
      openModal("signin");
      return;
    }

    // Models that can't run without an input image are skipped when none is
    // attached (instead of being sent to the provider to fail), so the models
    // that CAN run still produce output for the comparison.
    const skippedModels = base64Image
      ? []
      : selectedModels.filter(requiresImageInput);
    const runnableModels = selectedModels.filter(
      (m) => !skippedModels.includes(m),
    );
    if (runnableModels.length === 0) {
      const names = skippedModels.map((m) => m.name).join(", ");
      toast.error(
        skippedModels.length > 1
          ? `${names} need an input image. Upload an image to generate.`
          : `${names} needs an input image. Upload an image to generate.`,
        {
          action: { label: "Upload image", onClick: triggerImageUpload },
          duration: 6000,
        },
      );
      return;
    }

    // Free trial restriction: only models with cost <= 5 are allowed
    if (freeGenerationsRemaining > 0) {
      const blockedModels = runnableModels.filter((m) => getModelEffectiveCost(m) > 5);
      if (blockedModels.length > 0) {
        const names = blockedModels.map((m) => m.name).join(", ");
        toast.error(
          `You can't use these models on free trial: ${names}. Only models costing 5 coins or less are available during free trial.`,
          { duration: 5000 },
        );
        return;
      }
    }

    // Check coin balance before starting generation
    const totalCost = runnableModels.reduce(
      (sum, m) => sum + getModelEffectiveCost(m),
      0,
    );
    if (
      totalCost > 0 &&
      freeGenerationsRemaining <= 0 &&
      coinBalance < totalCost
    ) {
      toast.error(
        "You don't have enough coins to generate. Please recharge your balance.",
        {
          action: {
            label: "Recharge",
            onClick: () => router.push("/pricing"),
          },
          duration: 5000,
        },
      );
      router.push("/pricing");
      return;
    }

    setViewState("results");
    setIsGenerating(true);

    if (skippedModels.length > 0) {
      toast.info(
        `${skippedModels.map((m) => m.name).join(", ")} skipped — ${
          skippedModels.length > 1 ? "they need" : "it needs"
        } an input image. No coins charged for ${
          skippedModels.length > 1 ? "them" : "it"
        }.`,
        { duration: 5000 },
      );
    }

    // Create new turn
    const turnId = Date.now().toString();
    const initialResults: Record<
      string,
      { url?: string; loading: boolean; error?: string; prompt?: string }
    > = {};

    selectedModels.forEach((model) => {
      initialResults[model.id] = skippedModels.includes(model)
        ? { loading: false, error: IMAGE_REQUIRED_ERROR, prompt: prompt }
        : { loading: true, prompt: prompt };
    });

    const newTurn: ChatTurn = {
      id: turnId,
      prompt: prompt,
      base64Image: base64Image,
      results: initialResults,
      timestamp: Date.now(),
    };

    setChatHistory((prev) => [...prev, newTurn]);

    // Clear input immediately for better UX
    const currentPrompt = prompt;
    const currentBase64 = base64Image;
    setPrompt("");
    setBase64Image(null);
    if (fileInputRef.current) fileInputRef.current.value = "";

    // Create chat in history BEFORE generation starts (for new chats only)
    if (!currentChatIdRef.current) {
      try {
        const title =
          currentPrompt.slice(0, 50) + (currentPrompt.length > 50 ? "..." : "");

        // Upload image first if present
        let uploadedImageUrl: string | undefined = undefined;
        if (currentBase64) {
          try {
            // Check if it's already a URL
            if (currentBase64.startsWith("http")) {
              uploadedImageUrl = currentBase64;
            } else {
              // It's base64, need to upload
              const base64Data = currentBase64.split(",")[1];
              if (!base64Data) {
                throw new Error("Invalid base64 image format");
              }

              const mimeType =
                currentBase64.match(/data:(.*?);base64/)?.[1] || "image/png";
              const byteCharacters = atob(base64Data);
              const byteNumbers = new Array(byteCharacters.length);
              for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
              }
              const byteArray = new Uint8Array(byteNumbers);
              const blob = new Blob([byteArray], { type: mimeType });

              const formData = new FormData();
              formData.append("file", blob, `input-${Date.now()}.png`);

              const uploadResponse = await axios.post(
                `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media`,
                formData,
                {
                  headers: { "Content-Type": "multipart/form-data" },
                  withCredentials: true,
                },
              );

              if (uploadResponse.data?.doc?.url) {
                uploadedImageUrl = uploadResponse.data.doc.url;
              }
            }
          } catch (uploadError) {
            console.error("Failed to upload input image:", uploadError);
            // Continue without image if upload fails
          }
        }

        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/create`,
          {
            title,
            source: "image-arena",
            messages: [], // Empty - will be populated by saveChatToHistory
            model: selectedModels.map((m) => m.name).join(", "),
          },
          { withCredentials: true },
        );

        if (response.data.success) {
          const chatId = response.data.id;
          // Set both state and ref immediately
          currentChatIdRef.current = chatId;
          setCurrentChatId(chatId);

          // Update the chat turn to use the uploaded image URL instead of base64
          // This prevents duplicate uploads in saveChatToHistory
          if (uploadedImageUrl && currentBase64) {
            setChatHistory((prev) =>
              prev.map((turn) =>
                turn.id === turnId
                  ? { ...turn, base64Image: uploadedImageUrl }
                  : turn,
              ),
            );
          }

          // Trigger history sidebar refresh so chat appears immediately
          setHistoryRefreshTrigger((prev) => prev + 1);
        }
      } catch (error: any) {
        console.error("❌ Failed to create chat before generation:", error);
        // Continue with generation even if chat creation fails
      }
    }

    // Reset received models tracker for this generation
    receivedSuccessfulModelsRef.current = [];
    // ...and the async-poll bookkeeping, so a previous turn can never leave a
    // stale count or an unshown summary toast behind.
    pendingAsyncPollsRef.current = 0;
    deferredSummaryToastRef.current = null;

    try {
      // Create abort controller for this generation
      abortControllerRef.current = new AbortController();

      const modelIds = runnableModels.map((model) => model.id);
      const formObject = {
        image: currentBase64 || "",
        prompt: currentPrompt || "",
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runMultipleModels`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          signal: abortControllerRef.current.signal,
          body: JSON.stringify({
            modelIds,
            obj: formObject,
            url: currentBase64,
            settingsMap: modelSettings,
          }),
        },
      );

      if (!response.ok) {
        // 403 = insufficient coins — parse the backend message and show a friendly toast
        if (response.status === 403) {
          let detail = "Insufficient coins to generate.";
          try {
            const errBody = await response.json();
            if (errBody?.message) detail = errBody.message;
            else if (errBody?.error) detail = errBody.error;
          } catch {
            /* ignore parse errors */
          }
          toast.error(detail, {
            action: {
              label: "Recharge",
              onClick: () => router.push("/pricing"),
            },
            duration: 6000,
          });
          router.push("/pricing");
          return;
        }
        // 401 = session expired
        if (response.status === 401) {
          toast.error("Session expired. Please log in again.");
          openModal("signin");
          return;
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));

              if (data.type === "result") {
                const result = data.data;
                const model = selectedModels.find(
                  (m) => m.id === result.modelId,
                );
                if (!model) continue;

                if (!result.success || result.error) {
                  setChatHistory((prev) =>
                    prev.map((turn) => {
                      if (turn.id === turnId) {
                        return {
                          ...turn,
                          results: {
                            ...turn.results,
                            [model.id]: {
                              ...turn.results[model.id],
                              loading: false,
                              error: result.error || "Model unavailable",
                            },
                          },
                        };
                      }
                      return turn;
                    }),
                  );
                  continue;
                }

                const imageUrl = result.output?.Url;
                // Multi-output: backend includes `urls` (every returned image)
                // when there's more than one — falls back to the single
                // imageUrl otherwise, so a model still returning one image is
                // unaffected.
                const imageUrls: string[] | undefined =
                  Array.isArray(result.urls) && result.urls.length > 0
                    ? result.urls
                    : undefined;
                if (imageUrl) {
                  // Track this as a model we actually received (for deduction)
                  // Only send modelId — backend fetches price from DB (security fix)
                  receivedSuccessfulModelsRef.current = [
                    ...receivedSuccessfulModelsRef.current,
                    { modelId: result.modelId },
                  ];
                  // Store the URL directly instead of converting to base64
                  setChatHistory((prev) =>
                    prev.map((turn) => {
                      if (turn.id === turnId) {
                        return {
                          ...turn,
                          results: {
                            ...turn.results,
                            [model.id]: {
                              ...turn.results[model.id],
                              loading: false,
                              url: imageUrl, // Store URL directly
                              ...(imageUrls && { urls: imageUrls }),
                            },
                          },
                        };
                      }
                      return turn;
                    }),
                  );
                } else {
                  // Handle error case
                  setChatHistory((prev) =>
                    prev.map((turn) => {
                      if (turn.id === turnId) {
                        return {
                          ...turn,
                          results: {
                            ...turn.results,
                            [model.id]: {
                              ...turn.results[model.id],
                              loading: false,
                              error: "Failed to load image",
                            },
                          },
                        };
                      }
                      return turn;
                    }),
                  );
                }
              } else if (data.type === "pending") {
                // ── ASYNC model (currently: Kie image) ─────────────────────────
                // The backend didn't wait for this one — it only returned a task
                // id, to avoid holding the whole batch's connection open for a
                // single slow model. Poll it independently; the tile stays in its
                // existing `loading: true` state (set when generation started)
                // until this resolves, so no new UI state is needed. Fire-and-
                // forget: must not block reading the rest of this SSE stream,
                // since other models' results are still arriving on it.
                const { modelId, predictionId } = data.data || {};
                if (modelId && predictionId) {
                  pendingAsyncPollsRef.current += 1;
                  void pollArenaModel(turnId, modelId, predictionId);
                }
              } else if (data.type === "complete") {
                const summary = data.data?.summary;
                const usedFreeGeneration = summary?.usedFreeGeneration || false;
                const freeGensRemaining = summary?.freeGenerationsRemaining;

                // Only update free generations count if backend explicitly provides it
                if (freeGensRemaining !== undefined) {
                  setFreeGenerationsRemaining(freeGensRemaining);
                }

                // Build the summary toast, then show it only once every model
                // has settled. Async models are still polling at this point, so
                // firing now would report the cost while tiles still say
                // "CREATING IMAGE…".
                const showSummaryToast = () => {
                  if (usedFreeGeneration) {
                    if ((freeGensRemaining ?? 0) === 0) {
                      toast.success(
                        "You have used all 2 free generations. Future generations will use coins.",
                      );
                    } else {
                      toast.success(
                        `Free generation used! ${freeGensRemaining} free generation${
                          freeGensRemaining === 1 ? "" : "s"
                        } remaining.`,
                      );
                    }
                    return;
                  }

                  const successfulCount = summary?.successful || 0;
                  const failedCount = summary?.failed || 0;
                  const actualCost = summary?.actualCost || 0;

                  // Only show success toast if at least one model succeeded
                  if (successfulCount > 0) {
                    if (actualCost > 0) {
                      toast.success(`${actualCost.toFixed(2)} coins deducted`);
                    } else {
                      toast.success("Models run successfully");
                    }
                  } else if (failedCount > 0) {
                    // All models failed
                    toast.error(
                      "All models failed to generate. No joules were deducted.",
                    );
                  }
                };

                deferredSummaryToastRef.current = showSummaryToast;
                flushDeferredSummaryToast();

                // Save chat to history after successful generation
                // Use setChatHistory callback to get the latest state
                setChatHistory((currentHistory) => {
                  const latestTurn = currentHistory[currentHistory.length - 1];
                  if (latestTurn) {
                    saveChatToHistory(latestTurn);
                  } else {
                    console.warn("⚠️ No chat turn found to save");
                  }
                  return currentHistory;
                });

                // Deduction is now handled SERVER-SIDE in /api/runMultipleModels
                // (it charges for exactly the models that produced a result for
                // this client), so the client no longer calls
                // /api/purchaseMultipleModels — which could be skipped to run for free.

                // Update user balance after the server-side deduction
                try {
                  const { data: userData } = await axios.get(
                    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
                    { withCredentials: true },
                  );
                  if (userData.data) {
                    if (userData.data.coinBalance !== undefined) {
                      setCoinBalance(userData.data.coinBalance);
                    }
                    if (userData.data.freeGenerationsRemaining !== undefined) {
                      setFreeGenerationsRemaining(
                        userData.data.freeGenerationsRemaining,
                      );
                    }
                  }
                } catch (error) {
                  console.error("Failed to update user data:", error);
                }

                setIsGenerating(false);
              } else if (data.type === "error") {
                toast.error(data.data.message || "Failed to generate");
                setIsGenerating(false);
              }
            } catch (error) {
              console.error("Error parsing SSE message:", error);
            }
          }
        }
      }
    } catch (error: any) {
      // Don't show error if user cancelled
      if (error.name === "AbortError") {
        return;
      }

      console.error("Generation error:", error);
      toast.error(error.message || "Failed to generate");
      setIsGenerating(false);
    } finally {
      abortControllerRef.current = null;
    }
  };

  // Save chat to MultiGenChats collection (conversational mode)
  const saveChatToHistory = async (chatTurn: ChatTurn) => {
    // Prevent concurrent saves
    if (isSavingRef.current) {
      return;
    }

    try {
      isSavingRef.current = true;

      // Upload input image to storage if present
      let inputImageUrl: string | undefined = undefined;
      if (chatTurn.base64Image) {
        try {
          // Check if it's already a URL (starts with http)
          if (chatTurn.base64Image.startsWith("http")) {
            // It's already a URL, use it directly
            inputImageUrl = chatTurn.base64Image;
          } else {
            // It's base64, need to upload

            // Convert base64 to Blob
            const base64Data = chatTurn.base64Image.split(",")[1];
            if (!base64Data) {
              throw new Error(
                "Invalid base64 image format - no comma separator found",
              );
            }

            const mimeType =
              chatTurn.base64Image.match(/data:([^;]+);/)?.[1] || "image/png";
            const byteCharacters = atob(base64Data);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: mimeType });

            // Create FormData
            const formData = new FormData();
            const extension = mimeType.split("/")[1] || "png";
            const filename = `input-image-${Date.now()}.${extension}`;
            formData.append("file", blob, filename);
            formData.append("alt", "Input image for generation");

            // Upload to media endpoint
            const uploadResponse = await axios.post(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media`,
              formData,
              {
                withCredentials: true,
                headers: {
                  "Content-Type": "multipart/form-data",
                },
              },
            );

            if (uploadResponse.data?.doc?.url) {
              inputImageUrl = uploadResponse.data.doc.url;
            } else {
              console.error(
                "❌ Upload response missing URL:",
                uploadResponse.data,
              );
            }
          }
        } catch (uploadError: any) {
          console.error("❌ Failed to process input image:", uploadError);
          console.error("Upload error response:", uploadError.response?.data);
          console.error("Upload error message:", uploadError.message);
          // Continue without input image if upload fails
        }
      } else {
      }

      // Build new messages for this turn
      // ALWAYS include user message + assistant messages for each turn
      // Backend will append these to existing messages
      const newMessages: any[] = [];

      // 1. Add user message for this turn
      newMessages.push({
        role: "user",
        content: chatTurn.prompt,
        type: "text",
        timestamp: chatTurn.timestamp,
        inputImageUrl: inputImageUrl,
      });

      // 2. Add assistant messages for each model result
      // We need to ensure messages are added in the SAME ORDER as selectedModels
      // previously, errors were added first (sync) and images later (async), messing up the order

      const modelMessages: Record<string, any> = {};
      const uploadPromises: Promise<void>[] = [];

      Object.entries(chatTurn.results).forEach(([modelId, result]) => {
        const model = selectedModels.find((m) => m.id === modelId);

        if (result.url) {
          // Upload image in background
          const uploadPromise = downloadAndUploadImage(result.url)
            .then((permanentUrl) => {
              modelMessages[modelId] = {
                role: "assistant",
                content: permanentUrl || "", // Use permanent URL
                type: "image",
                modelName: model?.name || "Unknown Model",
                timestamp: Date.now(),
              };
            })
            .catch((err) => {
              console.error(`Failed to upload image for ${modelId}`, err);
              // Fallback to error message if upload fails
              modelMessages[modelId] = {
                role: "assistant",
                content: "Failed to save generated image",
                type: "text",
                modelName: model?.name || "Unknown Model",
                timestamp: Date.now(),
              };
            });

          uploadPromises.push(uploadPromise);
        } else if (result.error) {
          // Add error messages to map
          modelMessages[modelId] = {
            role: "assistant",
            content: result.error,
            type: "text",
            modelName: model?.name || "Unknown Model",
            timestamp: Date.now(),
          };
        }
      });

      // Wait for all image uploads to complete
      if (uploadPromises.length > 0) {
        await Promise.all(uploadPromises);
      }

      // Now append messages in the correct order (matching selectedModels)
      // This ensures that when we load the chat later, the models appear in the correct order
      selectedModels.forEach((model) => {
        if (modelMessages[model.id]) {
          newMessages.push(modelMessages[model.id]);
        }
      });

      // Also check for any results from models that might not be in selectedModels anymore (rare edge case)
      // or if we missed any from chatTurn.results
      Object.keys(chatTurn.results).forEach((modelId) => {
        const model = selectedModels.find((m) => m.id === modelId);
        if (!model && modelMessages[modelId]) {
          newMessages.push(modelMessages[modelId]);
        }
      });

      // Use ref for synchronous access to chat ID
      if (currentChatIdRef.current) {
        // Append to existing chat
        const response = await axios.patch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/${currentChatIdRef.current}`,
          {
            messages: newMessages,
            // Save the current selected models order to persist User's specific arrangement
            model: selectedModels.map((m) => m.name).join(", "),
          },
          { withCredentials: true },
        );
      } else {
        console.warn(
          "⚠️ No chat ID found - chat should have been created before generation",
        );
      }
    } catch (error: any) {
      console.error("❌ Failed to save chat to history:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);
      console.error("Error message:", error.message);
      console.error("Chat ID:", currentChatIdRef.current);
      console.error("Turn being saved:", chatTurn);
      toast.error("Failed to save chat to history");
    } finally {
      isSavingRef.current = false;
    }
  };

  const handleMessageFeedback = async (
    turnId: string,
    modelId: string,
    feedback: "like" | "dislike" | null,
  ) => {
    if (!checkUser) return;

    // 1. Optimistic update locally
    setChatHistory((prev) =>
      prev.map((turn) => {
        if (turn.id === turnId) {
          return {
            ...turn,
            results: {
              ...turn.results,
              [modelId]: {
                ...turn.results[modelId],
                feedback,
              },
            },
          };
        }
        return turn;
      }),
    );

    // 2. Map turn ID + modelId to flat message index in MultiGenChats
    const trySendFeedback = async (retryCount = 0) => {
      try {
        const activeChatId = currentChatIdRef.current;
        if (!activeChatId) {
          if (retryCount < 5) {
            setTimeout(() => trySendFeedback(retryCount + 1), 2000);
            return;
          }
          toast.error("Failed to save feedback: chat not yet saved");
          return;
        }

        const latestHistory = chatHistoryRef.current;
        let flatIndex = 0;
        let foundTurn = false;
        let turnIndex = -1;

        for (let i = 0; i < latestHistory.length; i++) {
          const turn = latestHistory[i];
          if (turn.id === turnId) {
            foundTurn = true;
            turnIndex = i;
            break;
          }
          flatIndex += 1; // User message
          flatIndex += Object.keys(turn.results).length; // Assistant messages
        }

        if (!foundTurn) {
          if (retryCount < 5) {
            setTimeout(() => trySendFeedback(retryCount + 1), 2000);
            return;
          }
          console.error("Turn not found with id", turnId);
          toast.error("Failed to save feedback");
          return;
        }

        const turn = latestHistory[turnIndex];
        const modelKeys = Object.keys(turn.results);
        const assistantInnerIndex = modelKeys.indexOf(modelId);

        if (assistantInnerIndex !== -1) {
          const finalFlatIndex = flatIndex + 1 + assistantInnerIndex;

          await axios.post(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/feedback`,
            {
              chatId: activeChatId,
              messageIndex: finalFlatIndex,
              feedback,
            },
            { withCredentials: true },
          );

          if (retryCount === 0) {
            toast.success("Your feedback received");
          }
        } else {
          if (retryCount < 5) {
            setTimeout(() => trySendFeedback(retryCount + 1), 2000);
            return;
          }
          console.error(
            "Model output not found for modelId",
            modelId,
            "in turn",
            turnId,
          );
          toast.error("Failed to save feedback");
        }
      } catch (error: any) {
        if (retryCount < 5) {
          setTimeout(() => trySendFeedback(retryCount + 1), 2000);
        } else {
          console.error("Failed to submit feedback:", error);
          toast.error("Failed to save feedback");
        }
      }
    };

    trySendFeedback(0);
  };

  const handleDownloadImage = async (imageUrl: string, modelName: string) => {
    if (imageUrl) {
      try {
        const response = await axios.get(imageUrl, { responseType: "blob" });
        const blob = new Blob([response.data], {
          type: response.headers["content-type"] || "image/png",
        });

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${modelName}-output.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (error) {
        toast.error("Download failed");
        console.error("Download error:", error);
      }
    } else {
      toast.error("No output URL provided for download.");
    }
  };

  const handleShareImage = async (imageUrl: string) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);

      // Check for Web Share API (mobile browsers)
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
        } catch (shareError) {}
      }

      // Check for Clipboard API (modern browsers)
      if (navigator.clipboard && navigator.clipboard.write) {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({
              [blob.type]: blob,
            }),
          ]);
          toast.success(
            "Image copied to clipboard! You can paste it in chats or emails.",
          );
          return;
        } catch (clipboardError) {}
      }

      setTimeout(() => URL.revokeObjectURL(url), 100);
    } catch (error) {
      console.error("Sharing failed:", error);
      toast.error("Sharing failed");
    }
  };

  const handleUseAsInput = (imageUrl: string) => {
    setBase64Image(imageUrl);
    toast.success("Image added as input for next generation");
  };

  // New Chat Handler
  const handleNewChat = () => {
    setChatHistory([]);
    setCurrentChatId(null); // Reset chat ID for new conversation
    currentChatIdRef.current = null; // Also reset ref

    setPrompt("");
    setBase64Image(null);
    setViewState("hero");
    setIsHistorySidebarOpen(false);
  };

  // Delete Chat Handler - reset to new chat if deleted chat is currently active
  const handleDeleteChat = (deletedChatId: string) => {
    // If the deleted chat is the currently active chat, reset to new chat state
    if (deletedChatId === currentChatId) {
      // Reset chat state but keep sidebar open
      setChatHistory([]);
      setCurrentChatId(null);
      currentChatIdRef.current = null;

      setPrompt("");
      setBase64Image(null);
      setViewState("hero");
      // Note: We don't close the sidebar here so user can continue browsing history
    }
  };

  // Load Chat Handler - for loading chat from history
  const handleLoadChat = async (chat: any) => {
    try {
      // Show blank loading state immediately to show user that click happened
      setIsLoadingChat(true);
      setChatHistory([]);

      // Fetch full chat data
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/${chat.id}`,
        { withCredentials: true },
      );

      if (response.data) {
        const chatData = response.data;

        // Extract unique models from the chat and update selectedModels
        // This ensures models appear in a stable order (same as models list)
        // rather than the order they finished generating (which causes jumping)
        // Determine selected models:
        // 1. Try to use the explicit 'model' field from chat metadata (Saves user's exact order)
        // 2. Fallback to extracting from messages + alphabetical sort (Legacy behavior)

        let newSelectedModels: Model[] = [];

        if (chatData.model && typeof chatData.model === "string") {
          const modelNames = chatData.model
            .split(",")
            .map((s: string) => s.trim());

          // Map names to actual model objects, preserving order
          newSelectedModels = modelNames
            .map((name: string) => models.find((m) => m.name === name))
            .filter((m: Model | undefined): m is Model => !!m);
        }

        // Fallback if metadata is empty or invalid
        if (newSelectedModels.length === 0) {
          const uniqueModelNames = new Set<string>();
          chatData.messages.forEach((msg: any) => {
            if (msg.role === "assistant" && msg.modelName) {
              uniqueModelNames.add(msg.modelName);
            }
          });

          if (uniqueModelNames.size > 0) {
            newSelectedModels = models.filter((m) =>
              uniqueModelNames.has(m.name),
            );

            // Sort by the order they appeared in the messages (which is now guaranteed to be correct for new chats)
            // We do NOT want alphabetical sort here as it destroys the user's custom order
            newSelectedModels.sort((a, b) => {
              const namesArray = Array.from(uniqueModelNames);
              return namesArray.indexOf(a.name) - namesArray.indexOf(b.name);
            });
          }
        }

        if (newSelectedModels.length > 0) {
          setSelectedModels(newSelectedModels);
        }

        // Reconstruct chat history from messages
        const reconstructedHistory: ChatTurn[] = [];
        let currentTurn: Partial<ChatTurn> | null = null;

        chatData.messages.forEach((msg: any) => {
          if (msg.role === "user") {
            // Start a new turn
            if (currentTurn) {
              reconstructedHistory.push(currentTurn as ChatTurn);
            }
            currentTurn = {
              id: `turn-${msg.timestamp || Date.now()}-${Math.random()}`,
              prompt: msg.content,
              base64Image: msg.inputImageUrl || null,
              results: {},
              timestamp: msg.timestamp || Date.now(),
            };
          } else if (msg.role === "assistant" && currentTurn) {
            // Add result to current turn
            // Try to find the actual model ID by matching the model name from the FULL models array
            const matchedModel = models.find((m) => m.name === msg.modelName);

            if (matchedModel) {
              // Use the actual model ID from the models array
              const modelId = matchedModel.id;

              if (msg.type === "image") {
                currentTurn.results![modelId] = {
                  url: msg.content,
                  loading: false,
                  prompt: currentTurn.prompt,
                  feedback: msg.feedback,
                };
              } else {
                currentTurn.results![modelId] = {
                  loading: false,
                  error: msg.content,
                  prompt: currentTurn.prompt,
                  feedback: msg.feedback,
                };
              }
            } else {
              console.warn(
                "⚠️ Could not find model in models array for:",
                msg.modelName,
              );
              // Still try to display it with a fallback ID
              const fallbackId = `model-${msg.modelName}`;
              if (msg.type === "image") {
                currentTurn.results![fallbackId] = {
                  url: msg.content,
                  loading: false,
                  prompt: currentTurn.prompt,
                  feedback: msg.feedback,
                };
              } else {
                currentTurn.results![fallbackId] = {
                  loading: false,
                  error: msg.content,
                  prompt: currentTurn.prompt,
                  feedback: msg.feedback,
                };
              }
            }
          }
        });

        // Add the last turn
        if (currentTurn) {
          reconstructedHistory.push(currentTurn as ChatTurn);
        }

        setChatHistory(reconstructedHistory);
        setViewState("results");
        // Set the current chat ID so future generations append to this chat
        setCurrentChatId(chat.id);
        currentChatIdRef.current = chat.id;
        // Mark that this is an existing chat, so future saves should include user messages

        // Auto-close sidebar after loading chat (only on mobile and medium screens)
        if (typeof window !== "undefined" && window.innerWidth < 1024) {
          setIsHistorySidebarOpen(false);
        }
        // toast.success(`Loaded chat: ${chat.title}`);
      }
    } catch (error) {
      console.error("Error loading chat:", error);
      toast.error("Failed to load chat");
    } finally {
      setIsLoadingChat(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  // Surprise Me - Random prompt generator
  const handleSurpriseMe = () => {
    const prompts = surprisePromptsData.image;
    if (prompts && prompts.length > 0) {
      const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
      setPrompt(randomPrompt);
    } else {
      toast.error("No surprise prompts available.");
    }
  };

  // Voice Input Handler - click to start, click again to stop
  const {
    isListening,
    startListening,
    stopListening,
    isSupported: voiceSupported,
  } = useVoiceInput({
    onTranscript: (text) =>
      setPrompt(voiceBaseTextRef.current ? `${voiceBaseTextRef.current} ${text}` : text),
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

  // Magic Prompt Handler - Enhance prompt with AI
  const handleMagicPrompt = async () => {
    // Check authentication first
    if (isAuthLoading) return; // Still loading — wait, don't redirect
    if (!checkUser) {
      openModal("signin");
      return;
    }

    if (!prompt.trim()) {
      toast.error("Please enter a prompt to enhance.");
      return;
    }

    setIsEnhancing(true);
    try {
      // Find a text model to use for enhancement
      let enhancerModel = models.find(
        (m) => m.name?.toLowerCase().includes("gpt-4o") || m.type === "text",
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

      const magicPrompt = `Rewrite the following user prompt to be more descriptive, detailed, and optimized for an AI image generator. Keep the core intent but add artistic style, lighting, and mood details suitable for image generation. Return ONLY the enhanced prompt, no conversational filler.\n\nUser Prompt: "${prompt}"`;

      const payload = {
        obj: {
          prompt: magicPrompt,
        },
        settings: {},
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

  return (
    <div
      className={cn(
        "h-screen max-h-screen flex flex-col w-full bg-background text-foreground relative transition-all duration-300",
        isHistorySidebarOpen && "lg:ml-[192px] lg:w-[calc(100%-160px)]",
      )}
    >
      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative flex flex-col mt-[4.5rem]">
        {viewState === "hero" ? (
          /* Hero View - Redesigned to match text page */
          <div className="flex-1 flex flex-col md:p-4 pt-0 relative">
            {/* Blur Overlay when sidebar is open - only on medium screens */}
            {/* Blur Overlay when sidebar is open - only on medium screens */}
            {isHistorySidebarOpen && (
              <div className="hidden md:block lg:hidden absolute inset-0 bg-background/30 backdrop-blur-sm z-40" />
            )}
            {/* Top Bar with Selected Models, New Chat, and History - Always show */}
            <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-2 md:mb-4 mt-2 md:mt-4 relative z-30">
              {/* Left/Top Group: Back Button + Mobile Actions */}
              <div className="flex items-center justify-between w-full md:w-auto md:px-0 md:mx-0 shrink-0">
                <div className="flex items-center gap-2">
                  <BackButton
                    className="!py-1.5 !px-3 !mb-0 !mt-0 shadow-sm"
                    fallbackUrl="/generate"
                    file="image-arena"
                  />

                  {/* Mobile Actions: New Chat & History */}
                  <div className="flex items-center gap-1 md:hidden ml-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleNewChat}
                      className="p-0 border-none hover:bg-[hsl(var(--accent))] transition-all rounded-lg"
                      title="New Chat"
                    >
                      <SquarePen className="h-5 w-5" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={handleHistoryClick}
                      className="p-0 border-none hover:bg-[hsl(var(--accent))] transition-all rounded-lg"
                      title="History"
                    >
                      <History className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                {/* Mobile: Total Cost Badge */}
                <div className="md:hidden">
                  <div className="bg-secondary text-card-foreground px-2 py-1 rounded-md shadow-sm border border-border/50">
                    <span className="flex items-center font-bold text-[11px] whitespace-nowrap">
                      Cost:
                      {getTotalCost() === 0 ? (
                        <span className="font-bold text-green-500 ml-1">
                          Free
                        </span>
                      ) : (
                        <span className="font-bold text-[11px] text-card-foreground ml-1 flex items-center">
                          {getTotalCost().toFixed(1)}
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            alt="Coin"
                            width={14}
                            height={14}
                            className="inline ml-[2px]"
                          />
                        </span>
                      )}
                    </span>
                  </div>
                </div>
              </div>

              {/* Center Group: Model Badges */}
              <div
                ref={heroModelListRef}
                className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 md:flex-wrap pr-12 md:pr-0 relative flex-1"
              >
                {selectedModels.map((model, index) => {
                  const hasSettings =
                    model.settings && Object.keys(model.settings).length > 0;
                  return (
                    <div
                      key={model.id}
                      className={cn(
                        "group h-9 md:h-8 px-2 lg:px-4 flex justify-center items-center gap-1.5 transition-all rounded-lg border bg-gradient-to-r from-[hsl(var(--accent))] to-[hsl(var(--accent)/0.7)] text-[hsl(var(--foreground))] border-[hsl(var(--border))] hover:shadow-md shrink-0",
                      )}
                    >
                      {selectedModels.length === 4 ? (
                        <Popover
                          open={
                            openModelSelect && modelToReplace?.id === model.id
                          }
                          onOpenChange={(open) => {
                            if (!open) {
                              setOpenModelSelect(false);
                              setModelToReplace(null);
                            }
                          }}
                        >
                          <PopoverTrigger asChild>
                            <button
                              onClick={(e) => {
                                const scrolled = scrollToCenter(
                                  e.currentTarget.closest(
                                    ".group",
                                  ) as HTMLElement,
                                  heroModelListRef.current,
                                );
                                if (!scrolled) {
                                  setModelToReplace(model);
                                  setOpenModelSelect(true);
                                }
                              }}
                              className="text-[11px] font-bold hover:underline cursor-pointer whitespace-nowrap !px-1"
                            >
                              {model.name}
                            </button>
                          </PopoverTrigger>
                          <ModelDropdown
                            models={models}
                            selectedModels={selectedModels}
                            base64Image={base64Image}
                            onToggleModel={toggleModel}
                            align="start"
                            freeGenerationsRemaining={freeGenerationsRemaining}
                          />
                        </Popover>
                      ) : (
                        <button
                          onClick={(e) => {
                            const scrolled = scrollToCenter(
                              e.currentTarget.closest(".group") as HTMLElement,
                              heroModelListRef.current,
                            );
                            if (!scrolled) {
                              setModelToReplace(model);
                              setOpenModelSelect(true);
                            }
                          }}
                          className="text-[11px] font-bold hover:underline cursor-pointer whitespace-nowrap !px-1"
                        >
                          {model.name}
                        </button>
                      )}

                      <ImageInputBadge
                        model={model}
                        hasImage={!!base64Image}
                      />

                      {/* Settings Icon - Always show, but disabled if no settings */}
                      <Popover
                        open={hasSettings && settingsPopoverOpen === model.id}
                        onOpenChange={(open) =>
                          hasSettings &&
                          setSettingsPopoverOpen(open ? model.id : null)
                        }
                      >
                        <PopoverTrigger asChild>
                          <button
                            className={`flex justify-center items-center transition-colors !p-0 !min-h-0 ${
                              hasSettings
                                ? "text-muted-foreground hover:text-foreground cursor-pointer"
                                : "text-muted-foreground/30 cursor-not-allowed"
                            }`}
                            title={
                              hasSettings
                                ? "Model Settings"
                                : "Settings not available for this model"
                            }
                            onClick={(e) => {
                              if (!hasSettings) {
                                e.preventDefault();
                                toast.info(
                                  "Settings are not available for this model",
                                );
                              }
                            }}
                            disabled={!hasSettings}
                          >
                            <Settings2 className="w-3 h-3" />
                          </button>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-[95vw] md:w-80 z-50 p-4"
                          align="center"
                          sideOffset={18}
                        >
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <h4 className="font-semibold text-sm">
                                {model.name} Settings
                              </h4>
                              <p className="text-xs text-muted-foreground">
                                Configure generation parameters
                              </p>
                            </div>

                            <div className="space-y-3">
                              {Array.isArray(model.settings)
                                ? model.settings.map(
                                    (setting: any, index: number) => (
                                      <div key={index} className="space-y-1">
                                        <label className="text-xs font-medium capitalize flex items-center justify-between">
                                          <span>
                                            {setting.name ||
                                              setting.label ||
                                              `Setting ${index + 1}`}
                                          </span>
                                          {(setting.type === "integer" ||
                                            setting.type === "float") &&
                                            (setting.minValue !== undefined ||
                                              setting.maxValue !==
                                                undefined) && (
                                              <span className="text-[10px] text-muted-foreground font-normal">
                                                Range:{" "}
                                                {setting.minValue !== undefined
                                                  ? setting.minValue
                                                  : "−∞"}{" "}
                                                -{" "}
                                                {setting.maxValue !== undefined
                                                  ? setting.maxValue
                                                  : "∞"}
                                              </span>
                                            )}
                                        </label>
                                        {setting.type === "select" &&
                                        setting.options ? (
                                          <select
                                            value={
                                              modelSettings[model.id]?.[
                                                setting.name
                                              ] || ""
                                            }
                                            onChange={(e) => {
                                              setModelSettings((prev) => ({
                                                ...prev,
                                                [model.id]: {
                                                  ...prev[model.id],
                                                  [setting.name]:
                                                    e.target.value,
                                                },
                                              }));
                                            }}
                                            className="w-full px-2 py-1.5 text-xs border rounded-md bg-background"
                                          >
                                            <option value="">
                                              Select {setting.name}
                                            </option>
                                            {setting.options.map((opt: any) => (
                                              <option key={opt} value={opt}>
                                                {opt}
                                              </option>
                                            ))}
                                          </select>
                                        ) : (
                                          <input
                                            type={
                                              setting.type === "integer" ||
                                              setting.type === "float"
                                                ? "number"
                                                : "text"
                                            }
                                            value={
                                              modelSettings[model.id]?.[
                                                setting.name
                                              ] !== undefined
                                                ? modelSettings[model.id][
                                                    setting.name
                                                  ]
                                                : (setting.defaultValue ?? "")
                                            }
                                            onChange={(e) => {
                                              setModelSettings((prev) => ({
                                                ...prev,
                                                [model.id]: {
                                                  ...prev[model.id],
                                                  [setting.name]:
                                                    e.target.value,
                                                },
                                              }));
                                            }}
                                            placeholder={
                                              setting.placeholder ||
                                              (setting.defaultValue !==
                                              undefined
                                                ? `${setting.defaultValue}`
                                                : `Enter ${setting.name}`)
                                            }
                                            min={setting.minValue}
                                            max={setting.maxValue}
                                            step={
                                              setting.type === "float"
                                                ? "0.1"
                                                : "1"
                                            }
                                            className="w-full px-2 py-1.5 text-xs border rounded-md bg-background"
                                          />
                                        )}
                                        {setting.description && (
                                          <p className="text-[10px] text-muted-foreground">
                                            {setting.description}
                                          </p>
                                        )}
                                      </div>
                                    ),
                                  )
                                : Object.entries(model.settings).map(
                                    ([key, setting]: [string, any]) => (
                                      <div key={key} className="space-y-1">
                                        <label className="text-xs font-medium capitalize">
                                          {key
                                            .replace(/([A-Z])/g, " $1")
                                            .trim()}
                                        </label>
                                        <input
                                          type="text"
                                          value={
                                            modelSettings[model.id]?.[key] || ""
                                          }
                                          onChange={(e) => {
                                            setModelSettings((prev) => ({
                                              ...prev,
                                              [model.id]: {
                                                ...prev[model.id],
                                                [key]: e.target.value,
                                              },
                                            }));
                                          }}
                                          placeholder={`Enter ${key}`}
                                          className="w-full px-2 py-1.5 text-xs border rounded-md bg-background"
                                        />
                                      </div>
                                    ),
                                  )}
                            </div>

                            <div className="flex gap-2 pt-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setModelSettings((prev) => {
                                    const newSettings = { ...prev };
                                    delete newSettings[model.id];
                                    return newSettings;
                                  });
                                  toast.success("Settings reset");
                                }}
                                className="flex-1 h-7 text-xs"
                              >
                                Reset
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => {
                                  setSettingsPopoverOpen(null);
                                  toast.success("Settings saved");
                                }}
                                className="flex-1 h-7 text-xs"
                              >
                                Save
                              </Button>
                            </div>
                          </div>
                        </PopoverContent>
                      </Popover>

                      {index === 0 ? (
                        // First model is locked — ChevronDown opens swap dropdown (uncontrolled)
                        <Popover
                          onOpenChange={(open) => {
                            if (open) setModelToReplace(model);
                            else setModelToReplace(null);
                          }}
                        >
                          <PopoverTrigger asChild>
                            <button
                              className="flex justify-center items-center text-muted-foreground hover:text-foreground transition-colors !p-0 !min-h-0"
                              title="Change model"
                            >
                              <ChevronDown className="w-3 h-3 font-bold" />
                            </button>
                          </PopoverTrigger>
                          <ModelDropdown
                            models={models}
                            selectedModels={selectedModels}
                            base64Image={base64Image}
                            onToggleModel={toggleModel}
                            align="start"
                            freeGenerationsRemaining={freeGenerationsRemaining}
                          />
                        </Popover>
                      ) : (
                        <button
                          onClick={() => toggleModel(model)}
                          className="flex justify-center items-center text-muted-foreground hover:text-foreground transition-colors !p-0 !min-h-0"
                        >
                          <X className="w-3 h-3 font-bold" />
                        </button>
                      )}
                    </div>
                  );
                })}

                {/* Model Dropdown - Only render when less than 4 models */}
                {selectedModels.length < 4 && (
                  <Popover
                    open={openModelSelect}
                    onOpenChange={setOpenModelSelect}
                  >
                    <PopoverTrigger asChild>
                      <button
                        onClick={(e) => {
                          scrollToCenter(
                            e.currentTarget as HTMLElement,
                            heroModelListRef.current,
                          );
                          // FIX: Ensure we are in "Add" mode, not "Replace" mode
                          setModelToReplace(null);
                        }}
                        className="h-9 md:h-8 min-h-0 p-0 px-2 lg:px-4 flex items-center gap-1.5 transition-all rounded-lg border border-dashed border-[hsl(var(--border))] hover:border-[hsl(var(--primary))] hover:bg-[hsl(var(--accent))] text-muted-foreground hover:text-foreground"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span className="text-[11px] font-bold hidden md:block">
                          Add Model
                        </span>
                      </button>
                    </PopoverTrigger>
                    <ModelDropdown
                      models={models}
                      selectedModels={selectedModels}
                      base64Image={base64Image}
                      onToggleModel={toggleModel}
                      align="start"
                      freeGenerationsRemaining={freeGenerationsRemaining}
                    />
                  </Popover>
                )}
              </div>

              {/* Desktop Actions: Cost, New Chat, History */}
              <div className="hidden md:flex items-center gap-2 shrink-0">
                {/* Total Cost Badge */}
                <div className="bg-secondary text-card-foreground px-3 py-1.5 rounded-lg shadow-sm border border-border/50">
                  <span className="flex items-center font-bold text-[12px] whitespace-nowrap">
                    Total Cost:
                    {getTotalCost() === 0 ? (
                      <span className="font-bold text-green-500 ml-1.5">
                        Free
                      </span>
                    ) : (
                      <span className="font-bold text-[12px] text-card-foreground ml-1.5 flex items-center">
                        {getTotalCost().toFixed(1)}
                        <Image
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                          alt="Coin"
                          width={14}
                          height={14}
                          className="inline ml-1"
                        />
                      </span>
                    )}
                  </span>
                </div>

                {/* New Chat Button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNewChat}
                  className="h-8 gap-1.5 border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))] hover:border-[hsl(var(--primary))] transition-all rounded-lg font-bold text-[11px] px-3 shadow-sm"
                  title="New Chat"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>New Chat</span>
                </Button>

                {/* History Button */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleHistoryClick}
                  className="h-8 gap-1.5 border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))] hover:border-[hsl(var(--primary))] transition-all rounded-lg font-bold text-[11px] px-3 shadow-sm"
                  title="History"
                >
                  <History className="h-3.5 w-3.5" />
                  <span>History</span>
                </Button>
              </div>
            </div>

            {/* Centered Content */}
            <div className="flex-1 flex items-center justify-center py-4 relative">
              {/* Blank Loading State - covers logo and input area in hero view */}
              {isLoadingChat && (
                <div className="absolute inset-0 z-50 bg-background" />
              )}

              <div className="w-full max-w-3xl space-y-4">
                {/* Logo Icon */}
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-0 md:mb-6 overflow-hidden">
                    <Icons.logo className="h-16 w-16 fill-white" />
                  </div>
                </div>

                {/* Input Card */}
                <div className="w-full mx-auto px-2">
                  {/* File Preview */}
                  {base64Image && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      <div className="relative group/file">
                        <div className="w-12 h-12 md:w-14 md:h-14 rounded-lg overflow-hidden border border-[hsl(var(--border))] group-hover/file:border-[hsl(var(--primary))] transition-all shadow-sm">
                          <Image
                            src={base64Image}
                            alt="Upload"
                            fill
                            className="object-cover rounded-lg"
                            style={{ borderRadius: "0.5rem" }}
                          />
                        </div>
                        <button
                          onClick={removeImage}
                          className="absolute -top-1.5 -right-1.5 min-h-0 p-0 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-100 lg:opacity-0 lg:group-hover/file:opacity-100 transition-opacity shadow-md hover:bg-red-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Large Rounded Input Card */}
                  <div className="bg-[hsl(var(--card))]/80 backdrop-blur-md border border-white/20 rounded-[2rem] shadow-2xl overflow-visible relative transition-all duration-300 hover:shadow-white/5 hover:border-white/40">
                    <div className="px-6 py-3 relative z-10">
                      <div className="relative">
                        <TextareaAutosize
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          onKeyDown={handleKeyDown}
                          placeholder="Ask me anything..."
                          maxRows={5}
                          className="w-full !bg-transparent rounded-none border-none outline-none focus:ring-0 focus:outline-none focus-visible:outline-none focus-visible:ring-0 text-base resize-none p-0 pr-12 placeholder:text-muted-foreground/50 !min-h-[40px] !h-0 !shadow-none overflow-y-auto no-scrollbar"
                        />

                        {/* Enhance Prompt Button - Top Right */}
                        <div className="absolute top-0 right-0">
                          <button
                            type="button"
                            onClick={handleMagicPrompt}
                            disabled={isEnhancing || !prompt.trim()}
                            className={cn(
                              "p-2 rounded-full transition-all duration-200 min-h-0",
                              isEnhancing
                                ? "bg-violet-500/20 text-violet-600"
                                : "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-muted-foreground hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:text-violet-600",
                            )}
                            title="Enhance prompt"
                          >
                            <Sparkles
                              className={cn(
                                "w-5 h-5",
                                isEnhancing && "animate-spin",
                              )}
                            />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-y-3 gap-x-2 py-3 px-4 md:px-6 bg-[hsl(var(--secondary))]/30 rounded-b-[2rem] border-t border-border/50">
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Add Image Button */}
                        <button
                          onClick={triggerImageUpload}
                          className="flex items-center justify-center min-h-0 p-0 w-9 h-9 rounded-full bg-secondary/80 hover:bg-secondary border border-border/50 transition-all hover:scale-105"
                          title="Add image"
                        >
                          <Plus className="w-5 h-5 text-foreground" />
                        </button>

                        <input
                          type="file"
                          ref={fileInputRef}
                          className="hidden"
                          accept="image/*"
                          onChange={handleImageUpload}
                        />

                        {/* Surprise Me Button */}
                        <button
                          onClick={handleSurpriseMe}
                          className="flex items-center gap-2 min-h-0 p-0 h-9 px-3 md:px-4 rounded-full text-xs font-semibold bg-secondary/60 text-muted-foreground border border-border/50 hover:bg-secondary hover:text-pink-500 transition-all hover:scale-105"
                          title="Surprise me"
                        >
                          <Shuffle className="w-4 h-4 text-pink-500" />
                          <span className="inline">Surprise Me</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Voice Input Button */}
                        <button
                          onClick={handleVoiceInput}
                          className={cn(
                            "flex items-center justify-center min-h-0 p-0 w-9 h-9 rounded-full transition-all duration-200 hover:scale-105",
                            isListening
                              ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/20"
                              : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground",
                          )}
                          title={isListening ? "Stop listening" : "Voice input"}
                        >
                          {isListening ? (
                            <Volume2 className="w-5 h-5" />
                          ) : (
                            <Mic className="w-5 h-5" />
                          )}
                        </button>

                        {/* Send Button */}
                        <button
                          onClick={handleGenerate}
                          disabled={
                            !prompt.trim() || selectedModels.length === 0
                          }
                          className={cn(
                            "flex items-center justify-center min-h-0 p-0 w-10 h-10 rounded-full transition-all duration-200 shrink-0",
                            !prompt.trim() || selectedModels.length === 0
                              ? "bg-secondary/50 text-muted-foreground/50 cursor-not-allowed"
                              : "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-105 active:scale-95",
                          )}
                        >
                          <Send className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Free Generations Badge - Below input in Hero View */}
                {freeGenerationsRemaining > 0 && (
                  <div className="flex justify-center">
                    <div className="inline-flex items-center gap-2 px-2 py-1 rounded-full bg-green-500/10 border border-green-500/20">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-[10px] font-medium text-green-600 dark:text-green-400">
                        Free: {freeGenerationsRemaining}/2 comparison left
                      </span>
                    </div>
                  </div>
                )}

                {/* Verification Banner — below input, only for unverified users */}
                {!isAuthLoading &&
                  checkUser &&
                  checkUser.isVerified === false && (
                    <div className="flex justify-center">
                      <div className="w-max flex items-center justify-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-[11px] font-medium">
                        <Sparkles className="w-3 h-3 shrink-0" />
                        <span>
                          Verify your email to unlock{" "}
                          <span className="font-semibold">
                            free comparisons
                          </span>
                        </span>
                        <a
                          href="/verify-email"
                          className="underline underline-offset-2 font-semibold hover:text-amber-500 whitespace-nowrap"
                        >
                          Verify now →
                        </a>
                      </div>
                    </div>
                  )}
              </div>
            </div>
          </div>
        ) : (
          /* Results View */
          <div className="flex-1 flex flex-col overflow-hidden relative">
            {/* Blur Overlay when sidebar is open - only on medium screens */}
            {/* Blur Overlay when sidebar is open - only on medium screens */}
            {isHistorySidebarOpen && (
              <div className="hidden md:block lg:hidden absolute inset-0 bg-background/30 backdrop-blur-sm z-40" />
            )}
            {/* Selected Models Display - Fixed Header */}
            <div className="md:px-6 pb-0 flex-shrink-0">
              {/* Selected Models Display */}
              <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-4 mt-2 md:mt-4 relative z-30">
                {/* Left/Top Group: Back Button + Mobile Actions */}
                <div className="flex items-center justify-between w-full md:w-auto px-4 md:px-0 -mx-4 md:mx-0 shrink-0">
                  <div className="flex items-center gap-2">
                    <BackButton
                      className="!py-1.5 !px-3 !mb-0 !mt-0 shadow-sm"
                      fallbackUrl="/generate"
                      file="image-arena"
                    />

                    {/* Mobile Actions: New Chat & History */}
                    <div className="flex items-center gap-1 md:hidden ml-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={handleNewChat}
                        className="p-0 border-none hover:bg-[hsl(var(--accent))] transition-all rounded-lg"
                        title="New Chat"
                      >
                        <SquarePen className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={handleHistoryClick}
                        className="p-0 border-none hover:bg-[hsl(var(--accent))] transition-all rounded-lg"
                        title="History"
                      >
                        <History className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Mobile: Total Cost Badge */}
                  <div className="md:hidden">
                    <div className="bg-secondary text-card-foreground px-2 py-1 rounded-md shadow-sm border border-border/50">
                      <span className="flex items-center font-bold text-[11px] whitespace-nowrap">
                        Cost:
                        {getTotalCost() === 0 ? (
                          <span className="font-bold text-green-500 ml-1">
                            Free
                          </span>
                        ) : (
                          <span className="font-bold text-[11px] text-card-foreground ml-1 flex items-center">
                            {getTotalCost().toFixed(1)}
                            <Image
                              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                              alt="Coin"
                              width={14}
                              height={14}
                              className="inline ml-[2px]"
                            />
                          </span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Center Group: Model Badges */}
                <div
                  ref={resultsModelListRef}
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 md:mx-0 md:px-0 md:pb-0 md:flex-wrap pr-12 md:pr-0 relative flex-1"
                >
                  {selectedModels.map((model, index) => {
                    const hasSettings =
                      model.settings && Object.keys(model.settings).length > 0;
                    return (
                      <div
                        key={model.id}
                        className={cn(
                          "group h-8 md:h-7 px-2 lg:px-4 flex justify-center items-center gap-1.5 transition-all rounded-lg border bg-gradient-to-r from-[hsl(var(--accent))] to-[hsl(var(--accent)/0.7)] text-[hsl(var(--foreground))] border-[hsl(var(--border))] hover:shadow-md shrink-0",
                        )}
                      >
                        {selectedModels.length === 4 ? (
                          <Popover
                            open={
                              openModelSelect && modelToReplace?.id === model.id
                            }
                            onOpenChange={(open) => {
                              if (!open) {
                                setOpenModelSelect(false);
                                setModelToReplace(null);
                              }
                            }}
                          >
                            <PopoverTrigger asChild>
                              <button
                                onClick={(e) => {
                                  const scrolled = scrollToCenter(
                                    e.currentTarget.closest(
                                      ".group",
                                    ) as HTMLElement,
                                    resultsModelListRef.current,
                                    true, // Strict visibility for mobile results view
                                  );
                                  if (!scrolled) {
                                    setModelToReplace(model);
                                    setOpenModelSelect(true);
                                  }
                                }}
                                className="text-[11px] font-bold hover:underline cursor-pointer whitespace-nowrap !px-1"
                              >
                                {model.name}
                              </button>
                            </PopoverTrigger>
                            <ModelDropdown
                              models={models}
                              selectedModels={selectedModels}
                              base64Image={base64Image}
                              onToggleModel={toggleModel}
                              align="start"
                              freeGenerationsRemaining={
                                freeGenerationsRemaining
                              }
                            />
                          </Popover>
                        ) : (
                          <button
                            onClick={(e) => {
                              scrollToCenter(
                                e.currentTarget.closest(
                                  ".group",
                                ) as HTMLElement,
                                resultsModelListRef.current,
                              );
                              setModelToReplace(model);
                              setOpenModelSelect(true);
                            }}
                            className="text-[11px] font-bold hover:underline cursor-pointer whitespace-nowrap !px-1"
                          >
                            {model.name}
                          </button>
                        )}

                        <ImageInputBadge
                          model={model}
                          hasImage={!!base64Image}
                        />

                        {/* Settings Icon - Always show, but disabled if no settings */}
                        <Popover
                          open={hasSettings && settingsPopoverOpen === model.id}
                          onOpenChange={(open) =>
                            hasSettings &&
                            setSettingsPopoverOpen(open ? model.id : null)
                          }
                        >
                          <PopoverTrigger asChild>
                            <button
                              className={`flex justify-center items-center transition-colors !p-0 !min-h-0 ${
                                hasSettings
                                  ? "text-muted-foreground hover:text-foreground cursor-pointer"
                                  : "text-muted-foreground/30 cursor-not-allowed"
                              }`}
                              title={
                                hasSettings
                                  ? "Model Settings"
                                  : "Settings not available for this model"
                              }
                              onClick={(e) => {
                                if (!hasSettings) {
                                  e.preventDefault();
                                  toast.info(
                                    "Settings are not available for this model",
                                  );
                                }
                              }}
                              disabled={!hasSettings}
                            >
                              <Settings2 className="w-3 h-3" />
                            </button>
                          </PopoverTrigger>
                          <PopoverContent
                            className="w-[95vw] md:w-80 z-50 p-4"
                            align="center"
                            sideOffset={18}
                          >
                            <div className="space-y-4">
                              <div className="space-y-2">
                                <h4 className="font-semibold text-sm">
                                  {model.name} Settings
                                </h4>
                                <p className="text-xs text-muted-foreground">
                                  Configure generation parameters
                                </p>
                              </div>

                              <div className="space-y-3">
                                {Array.isArray(model.settings)
                                  ? model.settings.map(
                                      (setting: any, index: number) => (
                                        <div key={index} className="space-y-1">
                                          <label className="text-xs font-medium capitalize flex items-center justify-between">
                                            <span>
                                              {setting.name ||
                                                setting.label ||
                                                `Setting ${index + 1}`}
                                            </span>
                                            {(setting.type === "integer" ||
                                              setting.type === "float") &&
                                              (setting.minValue !== undefined ||
                                                setting.maxValue !==
                                                  undefined) && (
                                                <span className="text-[10px] text-muted-foreground font-normal">
                                                  Range:{" "}
                                                  {setting.minValue !==
                                                  undefined
                                                    ? setting.minValue
                                                    : "−∞"}{" "}
                                                  -{" "}
                                                  {setting.maxValue !==
                                                  undefined
                                                    ? setting.maxValue
                                                    : "∞"}
                                                </span>
                                              )}
                                          </label>
                                          {setting.type === "select" &&
                                          setting.options ? (
                                            <select
                                              value={
                                                modelSettings[model.id]?.[
                                                  setting.name
                                                ] || ""
                                              }
                                              onChange={(e) => {
                                                setModelSettings((prev) => ({
                                                  ...prev,
                                                  [model.id]: {
                                                    ...prev[model.id],
                                                    [setting.name]:
                                                      e.target.value,
                                                  },
                                                }));
                                              }}
                                              className="w-full px-2 py-1.5 text-xs border rounded-md bg-background"
                                            >
                                              <option value="">
                                                Select {setting.name}
                                              </option>
                                              {setting.options.map(
                                                (opt: any) => (
                                                  <option key={opt} value={opt}>
                                                    {opt}
                                                  </option>
                                                ),
                                              )}
                                            </select>
                                          ) : (
                                            <input
                                              type={
                                                setting.type === "integer" ||
                                                setting.type === "float"
                                                  ? "number"
                                                  : "text"
                                              }
                                              value={
                                                modelSettings[model.id]?.[
                                                  setting.name
                                                ] || ""
                                              }
                                              onChange={(e) => {
                                                setModelSettings((prev) => ({
                                                  ...prev,
                                                  [model.id]: {
                                                    ...prev[model.id],
                                                    [setting.name]:
                                                      e.target.value,
                                                  },
                                                }));
                                              }}
                                              placeholder={
                                                setting.placeholder ||
                                                (setting.defaultValue !==
                                                undefined
                                                  ? `${setting.defaultValue}`
                                                  : `Enter ${setting.name}`)
                                              }
                                              min={setting.minValue}
                                              max={setting.maxValue}
                                              step={
                                                setting.type === "float"
                                                  ? "0.1"
                                                  : "1"
                                              }
                                              className="w-full px-2 py-1.5 text-xs border rounded-md bg-background"
                                            />
                                          )}
                                          {setting.description && (
                                            <p className="text-[10px] text-muted-foreground">
                                              {setting.description}
                                            </p>
                                          )}
                                          {(setting.type === "integer" ||
                                            setting.type === "float") &&
                                            (setting.minValue !== undefined ||
                                              setting.maxValue !==
                                                undefined) && (
                                              <p className="text-[10px] text-muted-foreground">
                                                Range:{" "}
                                                {setting.minValue !== undefined
                                                  ? setting.minValue
                                                  : "−∞"}{" "}
                                                to{" "}
                                                {setting.maxValue !== undefined
                                                  ? setting.maxValue
                                                  : "∞"}
                                                {setting.defaultValue !==
                                                  undefined &&
                                                  ` (Default: ${setting.defaultValue})`}
                                              </p>
                                            )}
                                        </div>
                                      ),
                                    )
                                  : Object.entries(model.settings).map(
                                      ([key, setting]: [string, any]) => (
                                        <div key={key} className="space-y-1">
                                          <label className="text-xs font-medium capitalize">
                                            {key
                                              .replace(/([A-Z])/g, " $1")
                                              .trim()}
                                          </label>
                                          <input
                                            type="text"
                                            value={
                                              modelSettings[model.id]?.[key] ||
                                              ""
                                            }
                                            onChange={(e) => {
                                              setModelSettings((prev) => ({
                                                ...prev,
                                                [model.id]: {
                                                  ...prev[model.id],
                                                  [key]: e.target.value,
                                                },
                                              }));
                                            }}
                                            placeholder={`Enter ${key}`}
                                            className="w-full px-2 py-1.5 text-xs border rounded-md bg-background"
                                          />
                                        </div>
                                      ),
                                    )}
                              </div>

                              <div className="flex gap-2 pt-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setModelSettings((prev) => {
                                      const newSettings = { ...prev };
                                      delete newSettings[model.id];
                                      return newSettings;
                                    });
                                    toast.success("Settings reset");
                                  }}
                                  className="flex-1 h-7 text-xs"
                                >
                                  Reset
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    setSettingsPopoverOpen(null);
                                    toast.success("Settings saved");
                                  }}
                                  className="flex-1 h-7 text-xs"
                                >
                                  Save
                                </Button>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>

                        {index === 0 ? (
                          // First model is locked — ChevronDown opens swap dropdown (uncontrolled)
                          <Popover
                            onOpenChange={(open) => {
                              if (open) setModelToReplace(model);
                              else setModelToReplace(null);
                            }}
                          >
                            <PopoverTrigger asChild>
                              <button
                                className="flex justify-center items-center text-muted-foreground hover:text-foreground transition-colors !p-0 !min-h-0"
                                title="Change model"
                              >
                                <ChevronDown className="w-3 h-3 font-bold" />
                              </button>
                            </PopoverTrigger>
                            <ModelDropdown
                              models={models}
                              selectedModels={selectedModels}
                              base64Image={base64Image}
                              onToggleModel={toggleModel}
                              align="start"
                              freeGenerationsRemaining={
                                freeGenerationsRemaining
                              }
                            />
                          </Popover>
                        ) : (
                          <button
                            onClick={() => toggleModel(model)}
                            className="flex justify-center items-center text-muted-foreground hover:text-foreground transition-colors !p-0 !min-h-0"
                          >
                            <X className="w-3 h-3 font-bold" />
                          </button>
                        )}
                      </div>
                    );
                  })}

                  {/* Model Dropdown - Only render when less than 4 models */}
                  {selectedModels.length < 4 && (
                    <Popover
                      open={openModelSelect}
                      onOpenChange={setOpenModelSelect}
                    >
                      <PopoverTrigger asChild>
                        <button
                          onClick={(e) => {
                            scrollToCenter(
                              e.currentTarget as HTMLElement,
                              resultsModelListRef.current,
                            );
                            // FIX: Ensure we are in "Add" mode, not "Replace" mode
                            setModelToReplace(null);
                          }}
                          className="h-9 md:h-8 min-h-0 p-0 px-2 lg:px-4 flex items-center gap-1.5 transition-all rounded-lg border border-dashed border-[hsl(var(--border))] hover:border-[hsl(var(--primary))] hover:bg-[hsl(var(--accent))] text-muted-foreground hover:text-foreground"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span className="text-[11px] font-bold hidden md:block">
                            Add Model
                          </span>
                        </button>
                      </PopoverTrigger>
                      <ModelDropdown
                        models={models}
                        selectedModels={selectedModels}
                        base64Image={base64Image}
                        onToggleModel={toggleModel}
                        align="start"
                        freeGenerationsRemaining={freeGenerationsRemaining}
                      />
                    </Popover>
                  )}
                </div>

                {/* Desktop Actions: Cost, New Chat, History */}
                <div className="hidden md:flex items-center gap-2 shrink-0">
                  {/* Total Cost Badge */}
                  <div className="bg-secondary text-card-foreground px-3 py-1.5 rounded-lg shadow-sm border border-border/50">
                    <span className="flex items-center font-bold text-[12px] whitespace-nowrap">
                      Total Cost:
                      {getTotalCost() === 0 ? (
                        <span className="font-bold text-green-500 ml-1.5">
                          Free
                        </span>
                      ) : (
                        <span className="font-bold text-[12px] text-card-foreground ml-1.5 flex items-center">
                          {getTotalCost().toFixed(1)}
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            alt="Coin"
                            width={14}
                            height={14}
                            className="inline ml-1"
                          />
                        </span>
                      )}
                    </span>
                  </div>

                  {/* New Chat Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNewChat}
                    className="h-8 gap-1.5 border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))] hover:border-[hsl(var(--primary))] transition-all rounded-lg font-bold text-[11px] px-3 shadow-sm"
                    title="New Chat"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>New Chat</span>
                  </Button>

                  {/* History Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleHistoryClick}
                    className="h-8 gap-1.5 border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))] hover:border-[hsl(var(--primary))] transition-all rounded-lg font-bold text-[11px] px-3 shadow-sm"
                    title="History"
                  >
                    <History className="h-3.5 w-3.5" />
                    <span>History</span>
                  </Button>
                </div>
              </div>
            </div>

            {/* Scrollable Results Area */}
            <div
              ref={scrollContainerRef}
              className="flex-1 overflow-y-auto md:px-6 pb-4 pt-0 no-scrollbar relative"
            >
              {/* Blank Loading State - only covers scrollable output area */}
              {isLoadingChat && (
                <div className="absolute inset-0 z-50 bg-background" />
              )}

              {chatHistory.map((turn) => (
                <div key={turn.id} className="mb-8">
                  {/* User Prompt Bubble */}
                  <div className="flex justify-end mb-4">
                    <div className="flex flex-col items-end max-w-[82%] md:max-w-[80%]">
                      {/* Show image FIRST (above prompt) */}
                      {turn.base64Image && (
                        <div className="mb-2 mr-10 relative w-32 h-32 rounded-lg overflow-hidden border border-border">
                          <Image
                            src={turn.base64Image}
                            alt="User upload"
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="flex items-start gap-2">
                        {/* View Mode - Always show this now */}
                        <div className="flex flex-col gap-2">
                          <div className="flex items-start gap-2 justify-end">
                            <div className="bg-white/[0.05] border border-white/10 px-4 py-2 rounded-2xl whitespace-pre-wrap text-[0.9375rem] leading-relaxed opacity-90">
                              {turn.prompt}
                            </div>
                            <Avatar className="w-8 h-8 flex-shrink-0">
                              <AvatarImage
                                src={
                                  checkUser?.profileImage ??
                                  "https://th.bing.com/th/id/OIP.XV86Zs9u6Z-B5Z93-ZNB6gD6D6?rs=1&pid=ImgDetMain"
                                }
                                alt="User"
                              />
                              <AvatarFallback>
                                {checkUser?.email
                                  ? checkUser.email.slice(0, 2)
                                  : "NA"}
                              </AvatarFallback>
                            </Avatar>
                          </div>

                          {/* Edit and Copy buttons below prompt */}
                          <div className="flex items-center gap-1 justify-end mr-10">
                            <button
                              onClick={() => handleStartEdit(turn)}
                              className="p-1.5 hover:bg-muted rounded-md transition-colors flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                              title="Edit prompt"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(turn.prompt);
                                toast.success("Prompt copied!");
                              }}
                              className="p-1.5 hover:bg-muted rounded-md transition-colors flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                              title="Copy prompt"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Model Results Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 max-w-[1600px] mx-auto">
                    {Object.entries(turn.results).map(([modelId, result]) => {
                      // Find the model info from the models array
                      const model = models.find((m) => m.id === modelId);
                      const cardKey = `${turn.id}-${modelId}`;
                      const hasMultipleOutputs = (result.urls?.length ?? 0) > 1;
                      const activeIdx = hasMultipleOutputs
                        ? (selectedResultIndex[cardKey] ?? 0)
                        : 0;
                      // The image actions/expand should act on — the selected
                      // thumbnail for multi-output results, else the single url.
                      const activeUrl = hasMultipleOutputs
                        ? (result.urls![activeIdx] ?? result.url)
                        : result.url;

                      // Extract model name from fallback ID if model not found
                      let modelName = model?.name;
                      let organizationImageUrl = null;

                      if (!model) {
                        // Check if this is a fallback ID (format: "model-{modelName}")
                        if (modelId.startsWith("model-")) {
                          modelName = modelId.replace("model-", "");
                          console.warn(
                            "Using fallback model name:",
                            modelName,
                            "for ID:",
                            modelId,
                          );
                        } else {
                          console.warn("Model not found for ID:", modelId);
                          // Still try to render with unknown model
                          modelName = "Unknown Model";
                        }
                      } else {
                        // Get model image URL
                        const imageArray = Array.isArray(
                          model.organizationImage,
                        )
                          ? model.organizationImage
                          : [model.organizationImage];
                        const validImages =
                          imageArray
                            ?.map((img: any) =>
                              typeof img === "string"
                                ? img
                                : img?.image?.url || img?.url || img,
                            )
                            .filter(Boolean) || [];
                        organizationImageUrl =
                          validImages[0] ||
                          `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/placeholder-09.webp`;
                      }

                      return (
                        <div
                          key={`${turn.id}-${modelId}`}
                          className="flex flex-col gap-2"
                        >
                          {/* Image Container */}
                          <div
                            className={`group relative overflow-hidden min-h-[390px] aspect-auto border border-destructive/4 bg-destructive/4 rounded-2xl`}
                          >
                            {result.loading ? (
                              <div className="relative w-full h-full min-h-[381px] bg-gradient-to-br from-muted/20 via-muted/10 to-muted/20 overflow-hidden">
                                {/* Animated shimmer effect */}
                                <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite]">
                                  <div className="h-full w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                                </div>

                                {/* Skeleton content */}
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6">
                                  {/* Generating text with gradient */}
                                  <div className="flex flex-col items-center gap-2">
                                    <div className="flex gap-1">
                                      <div className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce [animation-delay:-0.3s]" />
                                      <div className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce [animation-delay:-0.15s]" />
                                      <div className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce" />
                                    </div>
                                    <div className="text-[10px] font-medium bg-gradient-to-r from-primary via-primary/80 to-primary bg-clip-text text-transparent animate-pulse">
                                      CREATING IMAGE...
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ) : result.error ? (
                              <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground p-6 text-center">
                                {result.error === IMAGE_REQUIRED_ERROR ? (
                                  <>
                                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                                      <ImagePlus className="w-6 h-6 text-primary" />
                                    </div>
                                    <div className="space-y-1">
                                      <div className="font-semibold text-sm text-foreground">
                                        Input image required
                                      </div>
                                      <div className="text-xs text-muted-foreground max-w-[220px]">
                                        {model?.name ?? "This model"} needs an
                                        image to work with. Upload one and
                                        generate again. No coins were deducted
                                        for this model.
                                      </div>
                                    </div>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={triggerImageUpload}
                                      className="h-8 text-xs gap-1.5"
                                    >
                                      <ImagePlus className="w-3.5 h-3.5" />
                                      Upload image
                                    </Button>
                                  </>
                                ) : result.error ===
                                "Generation cancelled by user" ? (
                                  <>
                                    <div className="w-12 h-12 rounded-full bg-muted/20 flex items-center justify-center">
                                      <Square className="w-6 h-6 text-muted-foreground" />
                                    </div>
                                    <div className="space-y-1">
                                      <div className="font-semibold text-sm text-foreground">
                                        Generation Stopped
                                      </div>
                                      <div className="text-xs text-muted-foreground max-w-[200px]">
                                        You stopped the generation for this
                                        model.
                                      </div>
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="w-6 h-6 text-destructive"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                                        />
                                      </svg>
                                    </div>
                                    <div className="space-y-1">
                                      <div className="font-semibold text-sm text-foreground">
                                        Model Unavailable
                                      </div>
                                      <div className="text-xs text-muted-foreground max-w-[200px]">
                                        {result.error !== "Model unavailable" && (
                                          <p className="mb-1 line-clamp-3 break-words">
                                            {result.error}
                                          </p>
                                        )}
                                        This model is currently unavailable. No
                                        coins were deducted for this model.
                                        Please try again later.
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>
                            ) : result.url ? (
                              <>
                                <button
                                  onClick={() => {
                                    setPreviewImage(activeUrl!);
                                    setPreviewGallery(
                                      hasMultipleOutputs
                                        ? { images: result.urls!, index: activeIdx }
                                        : null,
                                    );
                                  }}
                                  title="Expand"
                                  className="
                                    absolute top-2 right-2 z-10
                                    p-2 rounded-md
                                    bg-background/80 backdrop-blur
                                    hover:bg-background
                                    opacity-100 lg:opacity-0 lg:group-hover:opacity-100
                                    transition min-h-0"
                                >
                                  <Expand className="w-4 h-4" />
                                </button>

                                <Image
                                  src={activeUrl!}
                                  alt="Generated Image"
                                  fill
                                  className="object-contain"
                                  priority
                                  unoptimized
                                  onError={(e) => {
                                    console.error("❌ Image failed to load:", {
                                      url: activeUrl,
                                      error: e,
                                    });
                                  }}
                                />

                                {/* Multi-output thumbnail strip — only for models
                                    that returned more than one image */}
                                {hasMultipleOutputs && (
                                  <div className="absolute bottom-2 left-2 right-2 z-10 flex gap-1.5 overflow-x-auto no-scrollbar">
                                    {result.urls!.map((u, i) => (
                                      <button
                                        key={i}
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedResultIndex((prev) => ({
                                            ...prev,
                                            [cardKey]: i,
                                          }));
                                        }}
                                        className={cn(
                                          "relative w-9 h-9 shrink-0 rounded-md overflow-hidden border-2 transition-colors bg-background/80 backdrop-blur",
                                          i === activeIdx
                                            ? "border-primary"
                                            : "border-transparent opacity-80 hover:opacity-100",
                                        )}
                                        title={`Image ${i + 1}`}
                                      >
                                        <Image
                                          src={u}
                                          alt={`Thumbnail ${i + 1}`}
                                          fill
                                          className="object-cover"
                                          unoptimized
                                        />
                                      </button>
                                    ))}
                                  </div>
                                )}
                              </>
                            ) : null}
                          </div>

                          <div className="flex justify-between gap-1">
                            {/* Model Name */}
                            <div className="flex items-center gap-2 px-0 md:px-1">
                              <div className="w-5 h-5 rounded-full overflow-hidden bg-muted relative border border-border flex-shrink-0">
                                {organizationImageUrl ? (
                                  <Image
                                    src={organizationImageUrl}
                                    alt={modelName || "Model"}
                                    fill
                                    className="object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5" />
                                )}
                              </div>
                              <span className="font-medium text-sm text-foreground">
                                {modelName}
                              </span>
                            </div>

                            {/* Action Buttons */}
                            {result.url && (
                              <div className="flex items-center flex-wrap">
                                {/* Like */}
                                <button
                                  onClick={() =>
                                    handleMessageFeedback(
                                      turn.id,
                                      modelId,
                                      result.feedback === "like"
                                        ? null
                                        : "like",
                                    )
                                  }
                                  className={cn(
                                    "p-1.5 rounded-md transition-colors",
                                    result.feedback === "like"
                                      ? "text-blue-600 hover:text-blue-700"
                                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                  )}
                                  title={
                                    result.feedback === "like"
                                      ? "Remove like"
                                      : "Good response"
                                  }
                                >
                                  <ThumbsUp className="w-4 h-4" />
                                </button>

                                {/* Dislike */}
                                <button
                                  onClick={() =>
                                    handleMessageFeedback(
                                      turn.id,
                                      modelId,
                                      result.feedback === "dislike"
                                        ? null
                                        : "dislike",
                                    )
                                  }
                                  className={cn(
                                    "p-1.5 rounded-md transition-colors",
                                    result.feedback === "dislike"
                                      ? "text-red-500 hover:text-red-600"
                                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                                  )}
                                  title={
                                    result.feedback === "dislike"
                                      ? "Remove dislike"
                                      : "Bad response"
                                  }
                                >
                                  <ThumbsDown className="w-4 h-4" />
                                </button>

                                <div className="w-px h-4 bg-border/50 mx-1 hidden md:block" />

                                {/* Copy */}
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(activeUrl!);
                                    toast.success("Image URL copied!");
                                  }}
                                  className="p-1.5 hover:bg-muted rounded-md transition-colors"
                                  title="Copy URL"
                                >
                                  <Copy className="w-4 h-4" />
                                </button>

                                {/* Regenerate */}
                                <button
                                  onClick={() => handleUseAsInput(activeUrl!)}
                                  className="p-1.5 hover:bg-muted rounded-md transition-colors"
                                  title="Add as an input"
                                >
                                  <RefreshCw className="w-4 h-4" />
                                </button>

                                {/* Download */}
                                <button
                                  onClick={() =>
                                    handleDownloadImage(
                                      activeUrl!,
                                      modelName || "image",
                                    )
                                  }
                                  className="p-1.5 hover:bg-muted rounded-md transition-colors"
                                  title="Download"
                                >
                                  <Download className="w-4 h-4" />
                                </button>

                                {/* Save */}
                                <SaveMediaButton
                                  output={activeUrl!}
                                  mediaType="image"
                                  sourceType="model"
                                  modelName={modelName || "Unknown"}
                                  className="!p-1.5 !bg-transparent hover:!bg-muted !rounded-md transition-colors"
                                  buttonProps={{
                                    title: "Save",
                                  }}
                                />

                                {/* Share */}
                                <button
                                  onClick={() => handleShareImage(activeUrl!)}
                                  className="p-1.5 hover:bg-muted rounded-md transition-colors"
                                  title="Share"
                                >
                                  <Share2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Input Bar */}
            <div className="px-4 pb-4 bg-background/80 backdrop-blur-lg border-t border-border/50 flex-shrink-0">
              <div className="max-w-4xl mx-auto relative">
                {/* Verification Banner — results view, above input, only for unverified users */}
                {!isAuthLoading &&
                  checkUser &&
                  checkUser.isVerified === false && (
                    <div className="flex justify-center mb-2">
                      <div className="w-max flex items-center justify-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-[11px] font-medium">
                        <Sparkles className="w-3 h-3 shrink-0" />
                        <span>
                          Verify your email to unlock{" "}
                          <span className="font-semibold">
                            free comparisons
                          </span>
                        </span>
                        <a
                          href="/verify-email"
                          className="underline underline-offset-2 font-semibold hover:text-amber-500 whitespace-nowrap"
                        >
                          Verify now →
                        </a>
                      </div>
                    </div>
                  )}
                {/* Free Generations Badge */}
                {freeGenerationsRemaining > 0 && (
                  <div className="flex justify-center mb-2">
                    <div className="inline-flex items-center gap-2 px-2 py-1 rounded-full bg-green-500/10 border border-green-500/20">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-[10px] font-medium text-green-600 dark:text-green-400">
                        Free: {freeGenerationsRemaining}/2 comparison left
                      </span>
                    </div>
                  </div>
                )}
                <div className="relative bg-card/50 transition-all shadow-lg overflow-hidden">
                  {base64Image && (
                    <div className="pt-3 pb-1 w-fit">
                      <div className="relative w-14 h-14 rounded-md overflow-hidden group border border-border/50 shadow-sm">
                        <Image
                          src={base64Image}
                          alt="Upload"
                          fill
                          className="object-cover"
                        />
                        <button
                          onClick={removeImage}
                          className="absolute top-0.5 right-0.5 min-h-0 p-0 bg-black/60 hover:bg-black/80 text-white rounded-full p-0.5 transition-colors opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Large Rounded Input Card */}
                  <div className="bg-[hsl(var(--card))]/80 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl overflow-visible relative transition-all duration-300 hover:shadow-white/5 hover:border-white/40">
                    <div className="px-4 pt-2 pb-1.5 relative z-10">
                      <div className="relative">
                        <TextareaAutosize
                          value={prompt}
                          onChange={(e) => setPrompt(e.target.value)}
                          onKeyDown={handleKeyDown}
                          placeholder="Ask me anything..."
                          maxRows={5}
                          className="w-full !bg-transparent rounded-none border-none outline-none focus:ring-0 focus:outline-none focus-visible:outline-none focus-visible:ring-0 text-sm resize-none p-0 pr-7 placeholder:text-muted-foreground/50 !min-h-[30px] !h-0 !shadow-none overflow-y-auto no-scrollbar"
                        />

                        {/* Enhance Prompt Button - Top Right */}
                        <div className="absolute top-0 right-0">
                          <button
                            type="button"
                            onClick={handleMagicPrompt}
                            disabled={isEnhancing || !prompt.trim()}
                            className={cn(
                              "p-2 rounded-full transition-all duration-200 min-h-0",
                              isEnhancing
                                ? "bg-violet-500/20 text-violet-600"
                                : "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-muted-foreground hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:text-violet-600",
                            )}
                            title="Enhance prompt"
                          >
                            <Sparkles
                              className={cn(
                                "w-3 h-3",
                                isEnhancing && "animate-spin",
                              )}
                            />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Toolbar */}
                    <div className="flex items-center justify-between gap-2 px-4 py-1.5 bg-[hsl(var(--secondary))]/30 rounded-b-[2rem] border-border/50">
                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Add Image Button */}
                        <button
                          onClick={triggerImageUpload}
                          className="flex items-center justify-center min-h-0 p-0 w-7 h-7 rounded-full bg-secondary/80 hover:bg-secondary border border-border/50 transition-all hover:scale-105"
                          title="Add image"
                        >
                          <Plus className="w-3.5 h-3.5 text-foreground" />
                        </button>

                        <input
                          type="file"
                          ref={fileInputRef}
                          className="hidden"
                          accept="image/*"
                          onChange={handleImageUpload}
                        />

                        {/* Surprise Me Button */}
                        <button
                          onClick={handleSurpriseMe}
                          className="flex items-center gap-1 min-h-0 p-0 h-7 px-2.5 rounded-lg text-[11px] font-medium bg-secondary/60 text-muted-foreground border border-border/50 hover:bg-secondary hover:text-pink-500 transition-all hover:scale-105"
                          title="Surprise me"
                        >
                          <Shuffle className="w-3 h-3 text-pink-500" />
                          <span className="hidden md:inline">Surprise Me</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Voice Input Button */}
                        <button
                          onClick={handleVoiceInput}
                          className={cn(
                            "flex items-center justify-center min-h-0 p-0 w-7 h-7 rounded-full transition-all duration-200 hover:scale-105",
                            isListening
                              ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/20"
                              : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground",
                          )}
                          title={isListening ? "Stop listening" : "Voice input"}
                        >
                          {isListening ? (
                            <Volume2 className="w-3.5 h-3.5" />
                          ) : (
                            <Mic className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {/* Send/Stop Button */}
                        <button
                          onClick={
                            isGenerating ? handleStopGeneration : handleGenerate
                          }
                          disabled={
                            !isGenerating &&
                            (!prompt.trim() || selectedModels.length === 0)
                          }
                          className={cn(
                            "flex items-center justify-center min-h-0 p-0 w-7 h-7 rounded-full transition-[transform,box-shadow,filter] duration-75 active:duration-75 shrink-0",
                            isGenerating
                              ? "flex items-center justify-center w-7 h-7 rounded-lg transition-[transform,filter] duration-75 active:duration-75 shrink-0 bg-red-500 text-white shadow-md shadow-red-500/25 hover:bg-red-600 active:scale-90 active:brightness-[0.82]"
                              : !prompt.trim() || selectedModels.length === 0
                                ? "bg-secondary/50 text-muted-foreground/50 cursor-not-allowed"
                                : "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-105 active:scale-90 active:brightness-[0.82] active:shadow-none",
                          )}
                        >
                          {isGenerating ? (
                            <Square className="w-3.5 h-3.5 fill-current" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Full Screen Image Viewer - Lightweight, no editor ref race condition */}
        {previewImage && (
          <ImageFullScreenViewer
            imageSrc={previewImage}
            images={previewGallery?.images}
            initialIndex={previewGallery?.index ?? 0}
            autoOpen={true}
            onClose={() => {
              setPreviewImage(null);
              setPreviewGallery(null);
            }}
          />
        )}

        {/* History Sidebar */}
        <HistorySidebar
          isOpen={isHistorySidebarOpen}
          onClose={() => setIsHistorySidebarOpen(false)}
          onLoadChat={handleLoadChat}
          onNewChat={handleNewChat}
          onDeleteChat={handleDeleteChat}
          source="image-arena"
          refreshTrigger={historyRefreshTrigger}
          activeChatId={currentChatId}
        />
      </div>
    </div>
  );
};

export default MultiModelInterface;
