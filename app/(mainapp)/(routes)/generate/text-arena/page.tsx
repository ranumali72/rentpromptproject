"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import Loader from "@/components/Loader";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import Container from "@/components/ui/container";
import { useSetCoinBalance } from "@/lib/userStore";

import { BackButton } from "@/components/ui/helper/backbutton";
import { useUser } from "@/app/context/UserContext";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { ArrowLeft, SendHorizonal, StopCircleIcon, Paperclip, Image as ImageIcon, FileText, Plus, Mic, History, Zap, Sparkles, Shuffle, Volume2, Square, Send, Wand2, Globe, Wrench, Search, X, Settings2, MessageSquare, ChevronDown, SquarePen } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Icons } from "@/components/Icons";
import { fetchModelsByType } from "@/services/models/modelServices";
import MultiModelSelector from "@/components/chat/multi-model-selector";
import { ModelSettings } from "@/components/chat/model-settings";
import ComparisonOutput from "@/components/chat/comparison-output";
import HistorySidebar from "@/components/chat/history-sidebar";
import TextareaAutosize from "react-textarea-autosize";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { surprisePromptsData } from "@/components/generate/surprisePromptsData";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { PromptSuggestions } from "@/components/generate/PromptSuggestions";

type ModelBehaviorOverrides = Record<string, any>;

const FREE_TEXT_TOKEN_LIMIT = 100000;

interface ComparisonOutputState {
  modelId: string;
  modelName: string;
  output: string;
  loading: boolean;
  error?: string;
  cost: number;
  overrides?: ModelBehaviorOverrides;
  sources?: any[];
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
  };
  feedback?: 'like' | 'dislike' | null;
}

interface ConversationTurn {
  id: string;
  prompt: string;
  images?: string[];
  files?: { name: string; type: string; data: string; size: number }[];
  outputs: ComparisonOutputState[];
  timestamp: string;
  meta?: {
    zoomedModelId?: string | null;
  };
}

const Chatgpt = () => {
  const router = useRouter();
  const setCoinBalance = useSetCoinBalance();
  const { user, setUser, isLoadingUser } = useUser();
  const { openModal } = useAuthModal();

  // Free tier tracking - 2 inputs for text arena
  const [freeInputsRemaining, setFreeInputsRemaining] = useState<number>(2);
  const checkAuth = () => {
    // If user data is still loading (meapi in-flight), don't open the modal yet.
    // The user might already be logged in — we just don't know yet.
    if (isLoadingUser) return false;
    if (!user) {
      openModal("signin");
      return false;
    }
    return true;
  };

  const [mode, setMode] = useState<'compare' | 'single'>('compare');
  const [input, setInput] = useState("");
  const [currentPrompt, setCurrentPrompt] = useState("");
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [allModels, setAllModels] = useState<any[]>([]);
  const [comparisonOutputs, setComparisonOutputs] = useState<ComparisonOutputState[]>([]);
  const [conversationMessages, setConversationMessages] = useState<ConversationTurn[]>([]);

  // Store chat histories per model combination
  const [chatHistories, setChatHistories] = useState<Record<string, ConversationTurn[]>>({});
  const [modelOverrides, setModelOverrides] = useState<Record<string, ModelBehaviorOverrides>>({});
  const [hasStartedChat, setHasStartedChat] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [chatBaselineModels, setChatBaselineModels] = useState<string[]>([]);
  const [isHistorySidebarOpen, setIsHistorySidebarOpen] = useState(false);
  const [historyRefreshTrigger, setHistoryRefreshTrigger] = useState(0);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [settings, setSettings] = useState<ModelSettings>({
    systemPrompt: "",
    temperature: 0.7,
    maxTokens: 2000,
    topP: 0.9,
  });
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const [zoomedModelId, setZoomedModelId] = useState<string | null>(null);
  const [lastZoomToastModelId, setLastZoomToastModelId] = useState<string | null>(null);
  const [showMobileModelSelector, setShowMobileModelSelector] = useState(false);
  const [modelSearch, setModelSearch] = useState("");
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());
  // Ref to track zoomed model ID for event handlers to avoid stale closures
  const zoomedModelIdRef = useRef<string | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  /* Removed duplicate fileInputRef */
  const recognitionRef = useRef<any>(null);
  const currentChatIdRef = useRef<string | null>(null);
  const chatBaselineModelsRef = useRef<string[]>([]);
  const conversationMessagesRef = useRef<ConversationTurn[]>([]);
  const chatCreationPromiseRef = useRef<Promise<string> | null>(null);

  // Sync refs with state
  useEffect(() => {
    currentChatIdRef.current = currentChatId;
  }, [currentChatId]);

  useEffect(() => {
    chatBaselineModelsRef.current = chatBaselineModels;
  }, [chatBaselineModels]);

  useEffect(() => {
    conversationMessagesRef.current = conversationMessages;
  }, [conversationMessages]);

  // Attachment state
  const [attachedFiles, setAttachedFiles] = useState<{ name: string; type: string; data: string; size: number }[]>([]);

  // Check if any selected model is incompatible with current attachments (e.g. images)
  const isImageIncompatible = React.useMemo(() => {
    const hasImages = attachedFiles.some(f => f.type.startsWith('image/'));
    return hasImages && selectedModels.some(id => {
      const model = allModels.find(m => m.id === id);
      return model && !(model?.mediaCapabilities?.image?.acceptsInput || model?.mediaCapabilities?.image?.optional);
    });
  }, [attachedFiles, selectedModels, allModels]);

  // Helper function to get auth token from cookies
  const getAuthToken = () => {
    const cookies = document.cookie.split('; ');
    const tokenCookie = cookies.find(cookie => cookie.startsWith('payload-token='));
    return tokenCookie ? tokenCookie.split('=')[1] : null;
  };

  // Generate unique key for model combination
  const getModelKey = (models: string[]) => {
    return [...models].sort().join('|');
  };


  // Ref to track submission state
  const isSubmittingRef = useRef(false);

  // Sync zoomedModelId state to ref
  useEffect(() => {
    zoomedModelIdRef.current = zoomedModelId;
  }, [zoomedModelId]);

  // Fetch all models
  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await fetchModelsByType('text', 1, 100);
        if (response.data) {
          setAllModels(response.data);

          // Set default selected models (GPT-4o and Claude 3.5 Sonnet if available)
          if (!hasStartedChat && response.data.length > 0 && selectedModels.length === 0) {
            const gpt4o = response.data.find((m: any) => m.name.toLowerCase().includes('gpt-4o') || m.id === 'gpt-4o');
            const sonnet = response.data.find((m: any) => m.name.toLowerCase().includes('claude-3-5') || m.id === 'claude-3-5-sonnet-20240620');

            const firstModel = gpt4o ? gpt4o.id : response.data[0].id;
            let secondModelId = sonnet ? sonnet.id : response.data.length > 1 ? response.data[1].id : null;

            if (secondModelId === firstModel && response.data.length > 1) {
              // If sonnet happened to be first (or duplicate), pick next one
              const next = response.data.find((m: any) => m.id !== firstModel);
              if (next) secondModelId = next.id;
            }

            const initialModels = [firstModel];
            if (secondModelId) initialModels.push(secondModelId);

            setSelectedModels(initialModels);

            // Initialize outputs for these models
            const initialOutputs = initialModels.map(id => {
              const model = response.data.find((m: any) => m.id === id);
              return {
                modelId: id,
                modelName: model?.name || id,
                output: '',
                loading: false,
                cost: model?.cost || 0,
                error: undefined
              };
            });
            setComparisonOutputs(initialOutputs);
          }
        }
      } catch (error) {
        console.error('Failed to fetch models:', error);
      }
    };
    fetchModels();
  }, []);

  // Helper function to generate a proper title from user message
  // Generate intelligent chat title using AI
  const generateChatTitle = async (userMessage: string): Promise<string> => {
    try {
      // Use a fast model (GPT-4o-mini or similar) to generate title
      const titleModel = allModels.find(m => m.id === 'gpt-4o-mini') || allModels[0];
      if (!titleModel) {
        return userMessage.slice(0, 50) + (userMessage.length > 50 ? '...' : '');
      }

      const titlePrompt = `Generate a concise, descriptive title (15-20 words maximum) for a conversation that starts with this user message. The title should capture the main topic or question. Return ONLY the title, nothing else.\n\nUser message: "${userMessage}"`;

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModel/${titleModel.id}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            prompt: titlePrompt,
            temperature: 0.3,
            maxTokens: 50,
          }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        let title = data.result || data.text || '';
        // Clean up the title
        title = title.replace(/^["']|["']$/g, '').trim();
        // Limit to reasonable length
        if (title.length > 100) {
          title = title.slice(0, 100) + '...';
        }
        return title || userMessage.slice(0, 50) + (userMessage.length > 50 ? '...' : '');
      }
    } catch (error) {
      console.error('Failed to generate title:', error);
    }

    // Fallback to simple truncation
    return userMessage.slice(0, 50) + (userMessage.length > 50 ? '...' : '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkAuth()) return;

    if (!input.trim() || selectedModels.length < 2) {
      if (selectedModels.length < 2) {
        toast.info("Please select at least 2 models.");
      }
      return;
    }

    // Block sending if already generating (as requested)
    if (comparisonOutputs.some(o => o.loading)) {
      return;
    }

    if (isSubmittingRef.current) return;

    if (isImageIncompatible) {
      toast.error("This model does not support image input. Please change the model or remove the image.");
      return;
    }

    isSubmittingRef.current = true;

    try {
      const prompt = input.trim();
      setCurrentPrompt(prompt);
      setInput("");
      const filesToSubmit = [...attachedFiles];
      setAttachedFiles([]);
      setHasStartedChat(true);

      // Capture zoom state immediately to avoid any race conditions or UI resets
      const effectiveZoomId = zoomedModelId;
      // DEBUG: Inform user of zoom state
      if (effectiveZoomId && effectiveZoomId !== lastZoomToastModelId) {
        toast.info(`You’re in full-screen mode. Only : ${allModels.find(m => m.id === effectiveZoomId)?.name || effectiveZoomId} will run`);
        setLastZoomToastModelId(effectiveZoomId);
      } else if (!effectiveZoomId) {
        setLastZoomToastModelId(null);
      }

      await handleComparisonSubmit(prompt, selectedModels, settings, filesToSubmit, effectiveZoomId);
    } finally {
      // Small delay to prevent accidental double-clicks
      setTimeout(() => {
        isSubmittingRef.current = false;
      }, 500);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as any);
    }
  };

  // Voice input handlers
  const startVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error('Voice input is not supported in your browser');
      return;
    }

    try {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();

      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US'; // English language support

      recognition.onstart = () => {
        setIsListening(true);
        toast.success('Listening... Speak now');
      };

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + ' ';
          } else {
            interimTranscript += transcript;
          }
        }

        if (finalTranscript) {
          setInput(prev => prev + finalTranscript);
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);

        if (event.error === 'no-speech') {
          toast.error('No speech detected. Please try again.');
        } else if (event.error === 'not-allowed') {
          toast.error('Microphone access denied. Please allow microphone access.');
        } else {
          toast.error('Voice input error. Please try again.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (error) {
      console.error('Failed to start voice input:', error);
      toast.error('Failed to start voice input');
      setIsListening(false);
    }
  };

  const stopVoiceInput = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
      setIsListening(false);
      toast.info('Voice input stopped');
    }
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      stopVoiceInput();
    } else {
      startVoiceInput();
    }
  };

  // File Upload Handlers
  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      Array.from(files).forEach((file) => {
        // Limit total attachments
        if (attachedFiles.length >= 5) {
          toast.warning("Maximum 5 files allowed");
          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          setAttachedFiles((prev) => [
            ...prev,
            {
              name: file.name,
              type: file.type,
              data: reader.result as string,
              size: file.size,
            },
          ]);
        };
        reader.readAsDataURL(file);
      });
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  // Surprise Me Handler
  const handleSurpriseMe = () => {
    if (!checkAuth()) return;
    const prompts = surprisePromptsData.text;
    if (prompts && prompts.length > 0) {
      const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
      setInput(randomPrompt);
    } else {
      toast.error("No surprise prompts available.");
    }
  };

  // Magic Prompt Handler
  const handleMagicPrompt = async () => {
    if (!checkAuth()) return;
    if (!input.trim()) {
      toast.error("Please enter a prompt to enhance.");
      return;
    }

    const userBalance = (user as any)?.coinBalance || 0;
    const freeTextTokensUsed = (user as any)?.freeTextTokensUsed || 0;
    const isVerified = (user as any)?.isVerified || false;
    const isWithinFreeTier = isVerified && freeTextTokensUsed < FREE_TEXT_TOKEN_LIMIT;

    if (!isWithinFreeTier && userBalance < 0.1) {
      toast.error("You have insufficient balance, please recharge");
      setTimeout(() => router.push("/pricing"), 1500);
      return;
    }

    setIsEnhancing(true);
    try {
      // Use the first selected model or a default text model
      let enhancerModelId = selectedModels[0];

      if (!enhancerModelId) {
        // Fallback to searching for a GPT-4o model if available
        const gptModel = allModels.find(m => m.name.toLowerCase().includes('gpt-4o'));
        enhancerModelId = gptModel?.id;
      }

      if (!enhancerModelId) {
        toast.error("No model available for enhancement.");
        setIsEnhancing(false);
        return;
      }

      const magicPrompt = `Rewrite the following user prompt to be more descriptive, detailed, and optimized for an AI assistant. Keep the core intent but add clarity and richness. Return ONLY the enhanced prompt, no conversational filler.\n\nUser Prompt: "${input}"`;

      const token = getAuthToken();
      const headers: any = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const { data: runResponse } = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModel/${enhancerModelId}`,
        {
          obj: { prompt: magicPrompt, key: 'prod', source: 'text-arena' },
          settings: { temperature: 0.7, max_tokens: 500 },
        },
        { headers, withCredentials: true }
      );

      if (runResponse.success && runResponse.output) {
        // Handle usage tracking
        const usageData = runResponse.usage || {};
        const enhancerModel = allModels.find(m => m.id === enhancerModelId);
        if (enhancerModel) {
          await handlePurchase(enhancerModel, usageData);
        }

        let enhancedText = "";
        const raw = runResponse.output;
        if (typeof raw === 'string') {
          try {
            const parsed = JSON.parse(raw);
            enhancedText = parsed.result || parsed.text || raw;
          } catch {
            enhancedText = raw;
          }
        } else {
          enhancedText = raw.result || raw.text || JSON.stringify(raw);
        }

        enhancedText = enhancedText.replace(/^"|"$/g, '').trim();
        setInput(enhancedText);
        toast.success("Prompt enhanced magically! ✨");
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

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Comparison mode submit handler
  const handleComparisonSubmit = async (
    prompt: string,
    selectedModels: string[],
    settings: ModelSettings,
    files: { name: string; type: string; data: string; size: number }[] = [],
    explicitZoomId?: string | null
  ) => {
    // Determine which models should run (only the zoomed one if it exists)
    // Prioritize explicitly passed ID (captured at click), then Ref, then state.
    const currentZoomedId = explicitZoomId ?? zoomedModelIdRef.current;
    const isAnyZoomed = !!currentZoomedId;

    // Initialize outputs: 
    // Selected models get a loading state and cleared output.
    // Unselected models (that were previously there) stay as they were.
    const initialOutputs = comparisonOutputs.map((out) => {
      const isSelected = selectedModels.includes(out.modelId);
      // If zoomed, ONLY the zoomed model should run. Others are effectively paused/ignored for this turn.
      const isRunning = isSelected && (!isAnyZoomed || currentZoomedId === out.modelId);

      if (isRunning) {
        return {
          ...out,
          output: '',
          sources: [],
          loading: true,
          error: undefined
        };
      }
      return {
        ...out,
        loading: false
      };
    });

    // Add any completely new models that weren't in comparisonOutputs yet
    const existingIds = comparisonOutputs.map(o => o.modelId);
    const trulyNewModels = selectedModels.filter(id => !existingIds.includes(id));

    trulyNewModels.forEach(modelId => {
      const model = allModels.find((m) => m.id === modelId);
      const overrides = modelOverrides[modelId] || {};
      const shouldLoad = !isAnyZoomed || currentZoomedId === modelId;
      initialOutputs.push({
        modelId,
        modelName: model?.name || 'Unknown Model',
        output: '',
        sources: [],
        loading: shouldLoad,
        cost: model?.cost || 0,
        overrides,
        error: undefined
      });
    });

    // Create new conversation turn
    const conversationId = uuidv4();

    // STRICT ISOLATION: Explicitly define which models are part of this turn
    // If zoomed, ONLY the zoomed model is included.
    const targetModelIds = isAnyZoomed && currentZoomedId ? [currentZoomedId] : selectedModels;

    // Construct outputs only for the target models
    const turnOutputs = targetModelIds.map(modelId => {
      const model = allModels.find(m => m.id === modelId);
      const overrides = modelOverrides[modelId] || {};
      return {
        modelId,
        modelName: model?.name || 'Unknown Model',
        output: '',
        sources: [],
        loading: true,
        cost: model?.cost || 0,
        overrides,
        error: undefined
      };
    });

    const newConversationTurn = {
      id: conversationId,
      prompt,
      images: files.filter(f => f.type.startsWith('image/')).map(f => f.data),
      files: files.filter(f => !f.type.startsWith('image/')).map(f => ({
        name: f.name,
        type: f.type,
        data: f.data,
        size: f.size
      })),
      outputs: turnOutputs,
      timestamp: new Date().toISOString(),
      meta: {
        zoomedModelId: currentZoomedId
      }
    };

    // Add to conversation messages
    setConversationMessages((prev) => [...prev, newConversationTurn]);
    setComparisonOutputs(initialOutputs);

    // Save to chat histories for current model combination
    const modelKey = getModelKey(selectedModels);
    setChatHistories((prev) => ({
      ...prev,
      [modelKey]: [...(prev[modelKey] || []), newConversationTurn],
    }));

    // Trigger initial chat creation (empty messages) immediately before models start
    saveChatHistory(newConversationTurn);

    // PRE-FLIGHT BALANCE CHECK - with free tier support
    const userBalance = (user as any)?.coinBalance || 0;
    const freeTextTokensUsed = (user as any)?.freeTextTokensUsed || 0;
    const isVerified = (user as any)?.isVerified || false;
    const isWithinFreeTier = isVerified && freeTextTokensUsed < FREE_TEXT_TOKEN_LIMIT;

    // Only block if NOT in free tier and balance is critically low
    if (!isWithinFreeTier && userBalance < 0.1) {
      toast.error("You have insufficient balance, please recharge");
      setTimeout(() => router.push("/pricing"), 1500);
      return;
    }

    // Run all models in parallel (or just the zoomed one)
    const promises = selectedModels.map(async (modelId, index) => {
      // Skip if another model is zoomed in.
      // Important: this relies on the filter(!!result) later to remove these empty returns.
      if (currentZoomedId && currentZoomedId !== modelId) return;

      const model = allModels.find((m) => m.id === modelId);
      const isVisionCapable = model?.mediaCapabilities?.image?.acceptsInput || model?.mediaCapabilities?.image?.optional;
      const hasImages = files.some(f => f.type.startsWith('image/'));

      if (hasImages && !isVisionCapable) {
        setComparisonOutputs((prev) =>
          prev.map((output) =>
            output.modelId === modelId
              ? { ...output, loading: false, error: 'This model does not support image input.' }
              : output
          )
        );

        // Update conversation message
        setConversationMessages((prev) => {
          const updated = [...prev];
          const lastTurn = updated[updated.length - 1];
          if (lastTurn) {
            lastTurn.outputs = lastTurn.outputs.map((output) =>
              output.modelId === modelId
                ? { ...output, loading: false, error: 'This model does not support image input.' }
                : output
            );
          }
          return updated;
        });

        return {
          modelId,
          modelName: model?.name || 'Unknown Model',
          content: 'This model does not support image input.',
          cost: 0,
        };
      }

      const controller = new AbortController();
      abortControllersRef.current.set(modelId, controller);
      let timeoutChecker: NodeJS.Timeout | null = null;
      let accumulatedContent = "";
      let usageData: any = {};
      let currentSources: any[] = [];

      try {
        const model = allModels.find((m) => m.id === modelId);

        const token = getAuthToken();
        const headers: any = {
          'Content-Type': 'application/json',
        };

        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }

        // TOKEN CAPPING based on balance if not in free tier
        const requestedMaxTokens = modelOverrides[modelId]?.maxTokens ?? settings.maxTokens;
        let modelMaxTokens = requestedMaxTokens;

        if (!isWithinFreeTier && model) {
          const outputRate = model.outputTokenRate || 0;
          if (outputRate > 0) {
            const inputRate = model.inputTokenRate || 0;
            const inputCost = (inputRate * (prompt.length / 4));
            const remainingBalance = Math.max(0, userBalance - inputCost);
            const maxAllowedTokens = Math.floor(remainingBalance / outputRate);

            if (maxAllowedTokens < modelMaxTokens) {
              modelMaxTokens = Math.max(10, maxAllowedTokens); // minimum 10 tokens
            }
          }
        }

        const requestPayload = {
          obj: {
            prompt: settings.systemPrompt
              ? `${settings.systemPrompt}\n\n${prompt}`
              : prompt,
            key: 'prod',
            source: 'text-arena',
            webSearchEnabled: webSearchEnabled, // Pass web search state to backend (Must match handler destructuring)
            image: files.filter(f => f.type.startsWith('image/')).length > 0 ? files.filter(f => f.type.startsWith('image/'))[0].data : null,
            images: files.filter(f => f.type.startsWith('image/')).map(f => f.data),
            files: files.filter(f => !f.type.startsWith('image/')).map(f => ({
              name: f.name,
              type: f.type,
              data: f.data,
              size: f.size
            })),
          },
          url: files.length > 0 ? files[0].data : null,
          settings: {
            ...settings,
            ...modelOverrides[modelId],
            // Robust naming for backend compatibility
            max_tokens: modelMaxTokens,
            maxtokens: modelMaxTokens,
            max_completion_tokens: modelMaxTokens,
            temperature: modelOverrides[modelId]?.temperature ?? settings.temperature,
            top_p: modelOverrides[modelId]?.topP ?? settings.topP,
            topP: modelOverrides[modelId]?.topP ?? settings.topP,
          },
        };

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModelStream/${modelId}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestPayload),
            credentials: 'include',
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Generation failed');
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        // accumulatedContent/usageData now defined in outer scope
        let lastChunkTime = Date.now();
        const TIMEOUT_MS = 30000; // 30 seconds timeout to allow slower models to start

        // Set up a timeout checker to detect stuck streams
        timeoutChecker = setInterval(() => {
          const timeSinceLastChunk = Date.now() - lastChunkTime;
          if (timeSinceLastChunk > TIMEOUT_MS) {
            if (timeoutChecker) clearInterval(timeoutChecker);
            controller.abort();

            const timeoutError = 'This model is taking too long to respond. It may be overloaded or offline.';

            setComparisonOutputs((prev) =>
              prev.map((output) =>
                output.modelId === modelId
                  ? { ...output, loading: false, error: timeoutError }
                  : output
              )
            );

            setConversationMessages((prev) => {
              const lastTurnIndex = prev.length - 1;
              if (lastTurnIndex < 0) return prev;
              const lastTurn = prev[lastTurnIndex];
              const updatedTurn = {
                ...lastTurn,
                outputs: lastTurn.outputs.map((output) =>
                  output.modelId === modelId
                    ? { ...output, loading: false, error: timeoutError }
                    : output
                )
              };
              const newMessages = [...prev];
              newMessages[lastTurnIndex] = updatedTurn;
              return newMessages;
            });
          }
        }, 2000); // Check every 2 seconds for faster feedback

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) {
              if (timeoutChecker) clearInterval(timeoutChecker);
              break;
            }

            lastChunkTime = Date.now(); // Update last chunk time
            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const data = JSON.parse(line.slice(6));

                  if (data.error) {
                    throw new Error(data.error);
                  }

                  if (data.type === 'sources' && data.sources) {
                    currentSources = data.sources;
                    // Update sources in comparison outputs
                    setComparisonOutputs((prev) =>
                      prev.map((output) =>
                        output.modelId === modelId
                          ? { ...output, sources: currentSources }
                          : output
                      )
                    );

                    // Also update in conversation messages
                    setConversationMessages((prev) => {
                      const lastTurnIndex = prev.length - 1;
                      if (lastTurnIndex < 0) return prev;
                      const lastTurn = prev[lastTurnIndex];
                      const updatedTurn = {
                        ...lastTurn,
                        outputs: lastTurn.outputs.map((output) =>
                          output.modelId === modelId
                            ? { ...output, sources: currentSources }
                            : output
                        )
                      };
                      const newMessages = [...prev];
                      newMessages[lastTurnIndex] = updatedTurn;
                      return newMessages;
                    });
                  }

                  if (data.content) {
                    accumulatedContent += data.content;

                    // Update output progressively
                    setComparisonOutputs((prev) =>
                      prev.map((output) =>
                        output.modelId === modelId
                          ? { ...output, output: accumulatedContent }
                          : output
                      )
                    );

                    // Also update in conversation messages
                    setConversationMessages((prev) => {
                      const lastTurnIndex = prev.length - 1;
                      if (lastTurnIndex < 0) return prev;
                      const lastTurn = prev[lastTurnIndex];
                      const updatedTurn = {
                        ...lastTurn,
                        outputs: lastTurn.outputs.map((output) =>
                          output.modelId === modelId
                            ? { ...output, output: accumulatedContent }
                            : output
                        )
                      };
                      const newMessages = [...prev];
                      newMessages[lastTurnIndex] = updatedTurn;
                      return newMessages;
                    });
                  }

                  if (data.usage) {
                    usageData = data.usage;
                  }

                  if (data.done) {
                    // Final update with loading false
                    setComparisonOutputs((prev) =>
                      prev.map((output) =>
                        output.modelId === modelId
                          ? { ...output, loading: false }
                          : output
                      )
                    );

                    setConversationMessages((prev) => {
                      const lastTurnIndex = prev.length - 1;
                      if (lastTurnIndex < 0) return prev;
                      const lastTurn = prev[lastTurnIndex];
                      const updatedTurn = {
                        ...lastTurn,
                        outputs: lastTurn.outputs.map((output) =>
                          output.modelId === modelId
                            ? { ...output, loading: false }
                            : output
                        )
                      };
                      const newMessages = [...prev];
                      newMessages[lastTurnIndex] = updatedTurn;
                      return newMessages;
                    });
                  }
                } catch (parseError) {
                  console.error('Error parsing SSE data:', parseError);
                }
              }
            }
          }
        }

        // IMPORTANT: Ensure loading is set to false after stream completes
        // This handles cases where the backend doesn't send a "done" event
        setComparisonOutputs((prev) =>
          prev.map((output) =>
            output.modelId === modelId
              ? { ...output, output: accumulatedContent, loading: false, sources: currentSources }
              : output
          )
        );

        setConversationMessages((prev) => {
          const lastTurnIndex = prev.length - 1;
          if (lastTurnIndex < 0) return prev;

          // Create completely new objects to ensure React detects the change
          const updatedMessages = prev.map((turn, idx) => {
            if (idx !== lastTurnIndex) return turn;

            return {
              ...turn,
              outputs: turn.outputs.map((output) => ({
                ...output,
                ...(output.modelId === modelId
                  ? { output: accumulatedContent, loading: false, sources: currentSources }
                  : {})
              }))
            };
          });

          return updatedMessages;
        });

        const finalOutputContent = accumulatedContent || 'No valid response from model.';

        // Check if we got an empty response (model failed to generate)
        if (!accumulatedContent || accumulatedContent.trim() === '') {
          setComparisonOutputs((prev) =>
            prev.map((output) =>
              output.modelId === modelId
                ? { ...output, loading: false, error: 'This model failed to respond. Please try a different model.' }
                : output
            )
          );

          setConversationMessages((prev) => {
            const lastTurnIndex = prev.length - 1;
            if (lastTurnIndex < 0) return prev;
            const lastTurn = prev[lastTurnIndex];
            const updatedTurn = {
              ...lastTurn,
              outputs: lastTurn.outputs.map((output) =>
                output.modelId === modelId
                  ? { ...output, loading: false, error: 'This model failed to respond. Please try a different model.' }
                  : output
              )
            };
            const newMessages = [...prev];
            newMessages[lastTurnIndex] = updatedTurn;
            return newMessages;
          });

          return null;
        }

        // Deduct credits and collect cost
        let cost = 0;
        if (model) {
          const purchaseResult = await handlePurchase(model, usageData || {});
          cost = purchaseResult?.cost || 0;
        }

        // Return the output for chat history
        return {
          modelId,
          modelName: model?.name || 'Unknown Model',
          content: finalOutputContent,
          sources: currentSources,
          cost,
        };
      } catch (error: any) {
        console.error('Model API Error:', error.response?.data || error.message);

        const isAbort = axios.isCancel(error) ||
          error.name === 'AbortError' ||
          error.message?.includes('aborted') ||
          error.message?.includes('cancelled') ||
          error.code === 20 || // ABORT_ERR
          controller.signal.aborted; // Definitive check for user stop

        if (isAbort) {
          // Calculate partial cost for generated content
          let partialCost = 0;
          if (accumulatedContent.length > 0) {
            try {
              const estimatedInputTokens = Math.ceil(currentPrompt.length / 4);
              const estimatedOutputTokens = Math.ceil(accumulatedContent.length / 4);

              if (usageData && Object.keys(usageData).length > 0) {
                // specific usage data from stream if available
              } else {
                usageData = { inputTokens: estimatedInputTokens, outputTokens: estimatedOutputTokens };
              }

              if (model) {
                const purchaseResult = await handlePurchase(model, usageData);
                partialCost = purchaseResult?.cost || 0;
              }
            } catch (err) {
              console.error("Failed to deduct partial cost", err);
            }
          }

          setComparisonOutputs((prev) =>
            prev.map((output) =>
              output.modelId === modelId
                ? { ...output, loading: false, error: 'Request canceled', cost: partialCost }
                : output
            )
          );

          // Return partial cost so it gets summed up
          return {
            modelId,
            modelName: model?.name || 'Unknown Model',
            content: accumulatedContent,
            sources: currentSources,
            cost: partialCost,
            isError: true, // Keep isError true to show "Paused" state
            error: 'Request canceled'
          };
        } else {
          let errorMessage = 'Failed to generate response';

          if (error.response?.status === 403) {
            errorMessage = error.response.data?.message || 'Insufficient credits or access denied';
          } else if (error.response?.status === 400) {
            errorMessage = error.response.data?.message || 'Invalid request format';
          } else if (error.response?.data?.message) {
            errorMessage = error.response.data.message;
          } else if (error.message) {
            errorMessage = error.message;
          }

          setComparisonOutputs((prev) =>
            prev.map((output) =>
              output.modelId === modelId
                ? {
                  ...output,
                  loading: false,
                  error: errorMessage,
                }
                : output
            )
          );

          // Return error object so it can be saved in history
          return {
            modelId,
            modelName: model.name,
            content: errorMessage, // Save error message as content
            sources: currentSources,
            cost: 0,
            isError: true
          };
        }
        return null; // Should not happen given catch block ensures return
      } finally {
        if (timeoutChecker) {
          clearInterval(timeoutChecker);
        }
        abortControllersRef.current.delete(modelId);
      }
    });

    const results = await Promise.all(promises);

    // Filter out potential nulls (though we try to return objects now)
    const assistantMessages = results.filter((result) => !!result) as { modelId: string; modelName: string; content: string; sources: any[]; cost: number; isError?: boolean }[];

    // Always save if we attempted generation, even if it failed
    if (assistantMessages.length > 0) {
      const totalCost = assistantMessages.reduce((sum, r) => sum + (r.cost || 0), 0);
      if (totalCost > 0) {
        toast.success(`${totalCost.toFixed(2)} coins deducted`);
      }

      // Construct the final complete history for saving
      const finalOutputs = initialOutputs.map(out => {
        const res = assistantMessages.find(r => r.modelId === out.modelId);
        if (res) {
          return {
            ...out,
            output: res.content,
            sources: res.sources,
            loading: false,
            cost: res.cost,
            error: res.isError ? res.content : undefined
          };
        }
        return { ...out, loading: false, error: 'Failed to generate' };
      });

      const finalTurn: ConversationTurn = {
        ...newConversationTurn,
        outputs: finalOutputs
      };

      // Combine strict previous history
      const messagesToSave = [...conversationMessages, finalTurn];

      // SAVE TO HISTORY - Send the final turn to be appended
      await saveChatHistory(finalTurn);

      // Update local state
      setConversationMessages(messagesToSave);
    }

    // Update coin balance after all requests
    try {
      const storedToken = typeof window !== "undefined" ? localStorage.getItem("token") : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (storedToken) {
        headers["Authorization"] = `Bearer ${storedToken}`;
      }
      const userRes = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
        { credentials: 'include', headers }
      );
      if (userRes.ok) {
        const data = await userRes.json();
        const userData = data.data || data.user || data;
        if (userData && typeof userData.coinBalance !== "undefined") {
          setCoinBalance(userData.coinBalance);
        }
      }
    } catch (error) {
      console.error('Failed to update balance:', error);
    }
  };

  const handleComparisonStop = () => {
    abortControllersRef.current.forEach((controller) => controller.abort());
    abortControllersRef.current.clear();
    setComparisonOutputs((prev) =>
      prev.map((output) =>
        output.loading ? { ...output, loading: false, error: 'Stopped by user' } : output
      )
    );
  };

  const handleModelOverridesChange = (modelId: string, overrides: ModelBehaviorOverrides | null) => {
    setModelOverrides((prev) => {
      if (!overrides) {
        const { [modelId]: _removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [modelId]: overrides };
    });

    setComparisonOutputs((prev) =>
      prev.map((output) =>
        output.modelId === modelId ? { ...output, overrides: overrides || undefined } : output
      )
    );
  };

  const handleModelChange = async (currentModelId: string, newModelId: string) => {
    let timeoutChecker: NodeJS.Timeout | undefined;
    if (currentModelId === newModelId) return;

    const newModel = allModels.find((model) => model.id === newModelId);
    if (!newModel) {
      toast.error('Selected model is unavailable');
      return;
    }

    const existingController = abortControllersRef.current.get(currentModelId);
    if (existingController) {
      existingController.abort();
      abortControllersRef.current.delete(currentModelId);
    }

    const prompt = currentPrompt;
    const shouldFetch = Boolean(prompt);

    setSelectedModels((prev) =>
      prev.map((id) => (id === currentModelId ? newModelId : id))
    );

    setModelOverrides((prev) => {
      const { [currentModelId]: _removed, ...rest } = prev;
      return rest;
    });

    setComparisonOutputs((prev) =>
      prev.map((output) =>
        output.modelId === currentModelId
          ? {
            ...output,
            modelId: newModelId,
            modelName: newModel.name || 'Unknown Model',
            cost: newModel.cost || 0,
            output: shouldFetch ? '' : output.output,
            sources: shouldFetch ? [] : (output.sources || []),
            loading: shouldFetch,
            error: undefined,
            overrides: modelOverrides[newModelId] || undefined,
          }
          : output
      )
    );

    if (!shouldFetch) {
      return;
    }

    const userBalance = (user as any)?.coinBalance || 0;
    const freeTextTokensUsed = (user as any)?.freeTextTokensUsed || 0;
    const isVerified = (user as any)?.isVerified || false;
    const isWithinFreeTier = isVerified && freeTextTokensUsed < FREE_TEXT_TOKEN_LIMIT;

    if (!isWithinFreeTier && userBalance < 0.1) {
      toast.error("You have insufficient balance, please recharge");
      setTimeout(() => router.push("/pricing"), 1500);
      return;
    }

    const controller = new AbortController();
    abortControllersRef.current.set(newModelId, controller);

    try {
      const token = getAuthToken();
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // TOKEN CAPPING based on balance if not in free tier
      const requestedMaxTokens = modelOverrides[newModelId]?.maxTokens ?? settings.maxTokens;
      let modelMaxTokens = requestedMaxTokens;

      if (!isWithinFreeTier && newModel) {
        const outputRate = newModel.outputTokenRate || 0;
        if (outputRate > 0) {
          const inputRate = newModel.inputTokenRate || 0;
          const inputCost = (inputRate * (prompt.length / 4));
          const remainingBalance = Math.max(0, userBalance - inputCost);
          const maxAllowedTokens = Math.floor(remainingBalance / outputRate);

          if (maxAllowedTokens < modelMaxTokens) {
            modelMaxTokens = Math.max(10, maxAllowedTokens); // minimum 10 tokens
          }
        }
      }

      const requestPayload = {
        obj: {
          prompt: settings.systemPrompt
            ? `${settings.systemPrompt}\n\n${prompt}`
            : prompt,
          key: 'prod',
          source: 'text-arena',
          webSearchEnabled: webSearchEnabled,
        },
        url: null,
        settings: {
          max_tokens: modelMaxTokens,
          maxtokens: modelMaxTokens,
          max_completion_tokens: modelMaxTokens,
          temperature: modelOverrides[newModelId]?.temperature ?? settings.temperature,
          top_p: modelOverrides[newModelId]?.topP ?? settings.topP,
          topP: modelOverrides[newModelId]?.topP ?? settings.topP,
        },
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModelStream/${newModelId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestPayload),
          credentials: 'include',
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Generation failed');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedContent = "";
      let usageData: any = {};
      let currentSources: any[] = [];

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));

                if (data.type === 'sources' && data.sources) {
                  currentSources = data.sources;
                  // Update sources in comparison outputs
                  setComparisonOutputs((prev) =>
                    prev.map((output) =>
                      output.modelId === newModelId
                        ? { ...output, sources: currentSources }
                        : output
                    )
                  );

                  // Also update in conversation messages
                  setConversationMessages((prev) => {
                    const lastTurnIndex = prev.length - 1;
                    if (lastTurnIndex < 0) return prev;
                    const lastTurn = prev[lastTurnIndex];
                    const updatedTurn = {
                      ...lastTurn,
                      outputs: lastTurn.outputs.map((output) =>
                        output.modelId === newModelId
                          ? { ...output, sources: currentSources }
                          : output
                      )
                    };
                    const newMessages = [...prev];
                    newMessages[lastTurnIndex] = updatedTurn;
                    return newMessages;
                  });
                }

                if (data.error) {
                  throw new Error(data.error);
                }

                if (data.content) {
                  accumulatedContent += data.content;

                  setComparisonOutputs((prev) =>
                    prev.map((output) =>
                      output.modelId === newModelId
                        ? { ...output, output: accumulatedContent }
                        : output
                    )
                  );

                  setConversationMessages((prev) => {
                    const lastTurnIndex = prev.length - 1;
                    if (lastTurnIndex < 0) return prev;
                    const lastTurn = prev[lastTurnIndex];
                    const updatedTurn = {
                      ...lastTurn,
                      outputs: lastTurn.outputs.map((output) =>
                        output.modelId === newModelId
                          ? { ...output, output: accumulatedContent }
                          : output
                      )
                    };
                    const newMessages = [...prev];
                    newMessages[lastTurnIndex] = updatedTurn;
                    return newMessages;
                  });
                }

                if (data.usage) {
                  usageData = data.usage;
                }

                if (data.done) {
                  setComparisonOutputs((prev) =>
                    prev.map((output) =>
                      output.modelId === newModelId
                        ? { ...output, loading: false }
                        : output
                    )
                  );

                  setConversationMessages((prev) => {
                    const lastTurnIndex = prev.length - 1;
                    if (lastTurnIndex < 0) return prev;
                    const lastTurn = prev[lastTurnIndex];
                    const updatedTurn = {
                      ...lastTurn,
                      outputs: lastTurn.outputs.map((output) =>
                        output.modelId === newModelId
                          ? { ...output, loading: false, sources: currentSources }
                          : output
                      )
                    };
                    const newMessages = [...prev];
                    newMessages[lastTurnIndex] = updatedTurn;
                    return newMessages;
                  });
                }
              } catch (parseError) {
                console.error('Error parsing SSE data:', parseError);
              }
            }
          }
        }
      }

      // Deduct credits and show toast
      const purchaseResult = await handlePurchase(newModel, usageData || {});
      const cost = purchaseResult?.cost || 0;
      if (cost > 0) {
        toast.success(
          <div className="flex items-center gap-1.5 font-medium">
            <span>Deducted</span>
            <span className="text-yellow-500 font-bold">{cost.toFixed(6)}</span>
            <Image
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
              alt="Joules"
              width={16}
              height={16}
              className="inline"
            />
          </div>
        );
      }
    } catch (error: any) {
      if (axios.isCancel(error)) {
        setComparisonOutputs((prev) =>
          prev.map((output) =>
            output.modelId === newModelId
              ? { ...output, loading: false, error: 'Request canceled' }
              : output
          )
        );
      } else {
        let errorMessage = 'Failed to generate response';

        if (error.response?.status === 403) {
          errorMessage =
            error.response.data?.message || 'Insufficient credits or access denied';
        } else if (error.response?.status === 400) {
          errorMessage =
            error.response.data?.message || 'Invalid request format';
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.message) {
          errorMessage = error.message;
        }

        setComparisonOutputs((prev) =>
          prev.map((output) =>
            output.modelId === newModelId
              ? { ...output, loading: false, error: errorMessage }
              : output
          )
        );

        setConversationMessages((prev) => {
          const updated = [...prev];
          const lastTurn = updated[updated.length - 1];
          if (lastTurn) {
            lastTurn.outputs = lastTurn.outputs.map((output) =>
              output.modelId === newModelId
                ? { ...output, loading: false, error: errorMessage }
                : output
            );
          }
          return updated;
        });
        toast.error(errorMessage);
      }
    } finally {
      if (timeoutChecker) clearInterval(timeoutChecker);
      abortControllersRef.current.delete(newModelId);
    }
  };

  const handleRetry = async (modelId: string) => {
    if (!currentPrompt) {
      toast.error('No prompt to retry');
      return;
    }

    // Set loading state for this model
    setComparisonOutputs((prev) =>
      prev.map((output) =>
        output.modelId === modelId
          ? { ...output, loading: true, error: undefined, output: '' }
          : output
      )
    );

    const model = allModels.find((m) => m.id === modelId);
    const isVisionCapable = model?.mediaCapabilities?.image?.acceptsInput || model?.mediaCapabilities?.image?.optional;
    const hasImages = attachedFiles.some(f => f.type.startsWith('image/'));

    if (hasImages && !isVisionCapable) {
      setComparisonOutputs((prev) =>
        prev.map((output) =>
          output.modelId === modelId
            ? { ...output, loading: false, error: 'This model does not support image input.' }
            : output
        )
      );
      toast.error('This model does not support image input.');
      return;
    }

    const userBalance = (user as any)?.coinBalance || 0;
    const freeTextTokensUsed = (user as any)?.freeTextTokensUsed || 0;
    const isVerified = (user as any)?.isVerified || false;
    const isWithinFreeTier = isVerified && freeTextTokensUsed < FREE_TEXT_TOKEN_LIMIT;

    if (!isWithinFreeTier && userBalance < 0.1) {
      toast.error("You have insufficient balance, please recharge");
      setTimeout(() => router.push("/pricing"), 1500);
      return;
    }

    const controller = new AbortController();
    abortControllersRef.current.set(modelId, controller);

    let accumulatedContent = "";
    let usageData: any = {};
    let currentSources: any[] = [];

    try {
      const token = getAuthToken();
      const headers: any = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // TOKEN CAPPING based on balance if not in free tier
      const requestedMaxTokens = modelOverrides[modelId]?.maxTokens ?? settings.maxTokens;
      let modelMaxTokens = requestedMaxTokens;

      if (!isWithinFreeTier && model) {
        const outputRate = model.outputTokenRate || 0;
        if (outputRate > 0) {
          const inputRate = model.inputTokenRate || 0;
          const inputCost = (inputRate * (currentPrompt.length / 4));
          const remainingBalance = Math.max(0, userBalance - inputCost);
          const maxAllowedTokens = Math.floor(remainingBalance / outputRate);

          if (maxAllowedTokens < modelMaxTokens) {
            modelMaxTokens = Math.max(10, maxAllowedTokens); // minimum 10 tokens
          }
        }
      }

      const requestPayload = {
        obj: {
          prompt: settings.systemPrompt
            ? `${settings.systemPrompt}\n\n${currentPrompt}`
            : currentPrompt,
          key: 'prod',
          source: 'text-arena',
          webSearchEnabled: webSearchEnabled,
        },
        url: null,
        settings: {
          ...settings,
          ...modelOverrides[modelId],
          // Robust naming for backend compatibility
          max_tokens: modelMaxTokens,
          maxtokens: modelMaxTokens,
          max_completion_tokens: modelMaxTokens,
          temperature: modelOverrides[modelId]?.temperature ?? settings.temperature,
          top_p: modelOverrides[modelId]?.topP ?? settings.topP,
          topP: modelOverrides[modelId]?.topP ?? settings.topP,
        },
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModelStream/${modelId}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestPayload),
          credentials: 'include',
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Generation failed');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      // accumulatedContent and usageData are now defined in outer scope

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));

                if (data.type === 'sources' && data.sources) {
                  currentSources = data.sources;
                  setComparisonOutputs((prev) =>
                    prev.map((output) =>
                      output.modelId === modelId
                        ? { ...output, sources: currentSources }
                        : output
                    )
                  );
                }

                if (data.error) {
                  throw new Error(data.error);
                }

                if (data.content) {
                  accumulatedContent += data.content;

                  setComparisonOutputs((prev) =>
                    prev.map((output) =>
                      output.modelId === modelId
                        ? { ...output, output: accumulatedContent }
                        : output
                    )
                  );

                  setConversationMessages((prev) => {
                    const lastTurnIndex = prev.length - 1;
                    if (lastTurnIndex < 0) return prev;
                    const lastTurn = prev[lastTurnIndex];
                    const updatedTurn = {
                      ...lastTurn,
                      outputs: lastTurn.outputs.map((output) =>
                        output.modelId === modelId
                          ? { ...output, output: accumulatedContent }
                          : output
                      )
                    };
                    const newMessages = [...prev];
                    newMessages[lastTurnIndex] = updatedTurn;
                    return newMessages;
                  });
                }

                if (data.usage) {
                  usageData = data.usage;
                }

                if (data.done) {
                  setComparisonOutputs((prev) =>
                    prev.map((output) =>
                      output.modelId === modelId
                        ? { ...output, loading: false }
                        : output
                    )
                  );

                  setConversationMessages((prev) => {
                    const lastTurnIndex = prev.length - 1;
                    if (lastTurnIndex < 0) return prev;
                    const lastTurn = prev[lastTurnIndex];
                    const updatedTurn = {
                      ...lastTurn,
                      outputs: lastTurn.outputs.map((output) =>
                        output.modelId === modelId
                          ? { ...output, loading: false, sources: currentSources }
                          : output
                      )
                    };
                    const newMessages = [...prev];
                    newMessages[lastTurnIndex] = updatedTurn;
                    return newMessages;
                  });
                }
              } catch (parseError) {
                console.error('Error parsing SSE data:', parseError);
              }
            }
          }
        }
      }

      if (model) {
        const purchaseResult = await handlePurchase(model, usageData || {});
        const cost = purchaseResult?.cost || 0;
        if (cost > 0) {
          toast.success(
            <div className="flex items-center gap-1.5 font-medium">
              <span>Deducted</span>
              <span className="text-yellow-500 font-bold">{cost.toFixed(6)}</span>
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                alt="Joules"
                width={16}
                height={16}
                className="inline"
              />
            </div>
          );
        }
      }

      // Save success state to history
      const messagesToSave = [...conversationMessages];
      const lastTurnIndex = messagesToSave.length - 1;
      if (lastTurnIndex >= 0) {
        const lastTurn = { ...messagesToSave[lastTurnIndex] };
        lastTurn.outputs = lastTurn.outputs.map(o =>
          o.modelId === modelId
            ? { ...o, loading: false, output: accumulatedContent || o.output }
            : o
        );
        // Pass the latest turn data to saveChatHistory so it can merge it with the Ref
        await saveChatHistory(lastTurn);
      }
    } catch (error: any) {
      if (axios.isCancel(error)) {
        setComparisonOutputs((prev) =>
          prev.map((output) =>
            output.modelId === modelId
              ? { ...output, loading: false, error: 'Request canceled' }
              : output
          )
        );
      } else {
        let errorMessage = 'Failed to generate response';

        if (error.response?.status === 403) {
          errorMessage =
            error.response.data?.message || 'Insufficient credits or access denied';
        } else if (error.response?.status === 400) {
          errorMessage =
            error.response.data?.message || 'Invalid request format';
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.message) {
          errorMessage = error.message;
        }

        setComparisonOutputs((prev) =>
          prev.map((output) =>
            output.modelId === modelId
              ? { ...output, loading: false, error: errorMessage }
              : output
          )
        );

        setConversationMessages((prev) => {
          const updated = [...prev];
          const lastTurn = updated[updated.length - 1];
          if (lastTurn) {
            lastTurn.outputs = lastTurn.outputs.map((output) =>
              output.modelId === modelId
                ? { ...output, loading: false, error: errorMessage }
                : output
            );
          }
          return updated;
        });
        toast.error(errorMessage);

        // Save error state to history
        const messagesToSaveErrors = [...conversationMessages];
        const lastTurnIndexErr = messagesToSaveErrors.length - 1;
        if (lastTurnIndexErr >= 0) {
          const lastTurn = { ...messagesToSaveErrors[lastTurnIndexErr] };
          lastTurn.outputs = lastTurn.outputs.map(o =>
            o.modelId === modelId
              ? { ...o, loading: false, error: errorMessage }
              : o
          );
          // Pass the latest turn data with error to saveChatHistory
          saveChatHistory(lastTurn);
        }
      }
    } finally {
      abortControllersRef.current.delete(modelId);
    }
  };

  const handlePurchase = async (model: any, usage: any = {}) => {
    try {
      // Free tier logic for text/vision models
      const isTextFreeTier = ((user as any)?.freeTextTokensUsed || 0) < FREE_TEXT_TOKEN_LIMIT;

      if (isTextFreeTier && (usage.inputTokens || usage.outputTokens)) {
        try {
          await axios.post(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/track-text-usage`, {
            inputTokens: usage.inputTokens || 0,
            outputTokens: usage.outputTokens || 0,
          }, { withCredentials: true });

          const userRes = await axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, { withCredentials: true });
          if (userRes.data) {
            setUser(userRes.data.data || userRes.data.user || userRes.data);
            if (userRes.data.data?.coinBalance !== undefined) {
              setCoinBalance(userRes.data.data.coinBalance);
            }
          }

          const freeTokensUsed = (user as any)?.freeTextTokensUsed || 0;
          const remaining = Math.max(0, FREE_TEXT_TOKEN_LIMIT - freeTokensUsed);

          if (remaining <= 0) {
            toast.info('Free token limit reached! Coins will be deducted for next generation.');
          }
          return { success: true, cost: 0 };
        } catch (err) {
          console.error('Track text usage error:', err);
        }
      }

      const hasUsageBasedPricing = Boolean(
        ((model.type === 'text' || model.type === 'vision') && (model.inputTokenRate || model.outputTokenRate)) ||
        (model.type === 'image' && model.baseImageRate) ||
        ((model.type === 'audio' || model.type === 'video') && model.costPerSecond)
      );

      const endpoint = hasUsageBasedPricing
        ? '/api/purchaseGenerateUsageBased'
        : '/api/purchaseGenerateText';

      const requestBody = hasUsageBasedPricing
        ? { modelId: model.id, usage, source: 'text-arena' }
        : { modelId: model.id, source: 'text-arena' };

      const purchaseResponse = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}${endpoint}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(requestBody),
        }
      );
      const purchaseData = await purchaseResponse.json();

      if (purchaseData.status === "success") {
        const userRes = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, { credentials: "include" });
        if (userRes.ok) {
          const userData = await userRes.json();
          setCoinBalance(userData.data.coinBalance);
          const cost = purchaseData.details?.costBreakdown?.totalCost || model.cost || 0;
          // Toast handled in handleComparisonSubmit for batch aggregation
          return { success: true, cost };
        }
      } else if (purchaseData.status === "error") {
        if (purchaseData.message?.includes("Insufficient")) {
          toast.error(purchaseData.message);
        }
      }
      return { success: false, cost: 0 };
    } catch (err) {
      console.error("Purchase error", err);
      return { success: false, cost: 0 };
    }
  };



  // Save chat history
  const saveChatHistory = async (latestTurnData: ConversationTurn | null = null) => {
    try {
      let activeChatId = currentChatIdRef.current;
      const baselineModels = chatBaselineModelsRef.current;
      const modelNames = selectedModels.map((m) => allModels.find(am => am.id === m)?.name || m).join(', ');

      // MUTEX LOCK / PROMISE HANDLING FOR CREATION
      if (!activeChatId && !chatCreationPromiseRef.current) {
        chatCreationPromiseRef.current = (async () => {
          // Create new chat - BEGIN WITH EMPTY MESSAGES (like Image Arena)
          const chatData = {
            title: latestTurnData?.prompt.slice(0, 50) || 'New Chat',
            source: 'text-arena',
            model: modelNames,
            messages: [], // We create empty and append later to prevent duplicates
          };

          const response = await axios.post(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/create`,
            chatData,
            { withCredentials: true }
          );

          if (response.data.success) {
            const newChatId = response.data.id;
            currentChatIdRef.current = newChatId;
            chatBaselineModelsRef.current = [...selectedModels];
            setCurrentChatId(newChatId);
            setChatBaselineModels([...selectedModels]);
            setHistoryRefreshTrigger(prev => prev + 1);
            return newChatId;
          } else {
            throw new Error('Failed to create chat');
          }
        })();
      }

      // If there is a creation happening, wait for it
      if (!activeChatId && chatCreationPromiseRef.current) {
        try {
          activeChatId = await chatCreationPromiseRef.current;
        } catch (e) {
          console.error("Chat creation failed:", e);
          chatCreationPromiseRef.current = null;
          return;
        }
      }

      // If we have turn data AND an active chat ID, append the turn
      if (activeChatId && latestTurnData) {
        // Flatten ONLY this turn (like Image Arena)
        const flattenTurn = (turn: ConversationTurn, turnIndex: number) => {
          const msgs: any[] = [];
          // User Message
          msgs.push({
            role: 'user',
            content: turn.prompt,
            type: 'text',
            timestamp: new Date(turn.timestamp).getTime(),
            attachments: [
              ...(turn.images || []).map(url => ({ url, type: 'image', name: 'image' })),
              ...(turn.files || []).map((f: any) => ({ url: f.data, type: f.type, name: f.name }))
            ]
          });

          // Assistant Messages
          turn.outputs.forEach(out => {
            msgs.push({
              role: 'assistant',
              content: out.error || out.output,
              type: 'text',
              modelName: out.modelName,
              isError: !!out.error,
              sources: out.sources || [],
              timestamp: Date.now(),
            });
          });
          return msgs;
        };

        const newFlatMessages = flattenTurn(latestTurnData, 0);

        await axios.patch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/${activeChatId}`,
          {
            messages: newFlatMessages,
            model: modelNames,
            source: 'text-arena',
          },
          { withCredentials: true }
        );

        // Success
        setHistoryRefreshTrigger(prev => prev + 1);
      }
    } catch (error) {
      console.error('❌ Failed to save chat history:', error);
    }
  };

  const handleMessageFeedback = async (turnIndex: number, modelId: string, feedback: 'like' | 'dislike' | null) => {
    if (!user) return;

    // 1. Optimistic update locally - find the turn in history
    setConversationMessages(prev => {
      const next = [...prev];
      const turn = next[turnIndex];
      if (turn) {
        const outputIndex = turn.outputs.findIndex(o => o.modelId === modelId);
        if (outputIndex !== -1) {
          turn.outputs[outputIndex] = {
            ...turn.outputs[outputIndex],
            feedback
          };
        }
      }
      return next;
    });

    // 2. Map turn index + modelId to flat message index in MultiGenChats
    // We use a robust retry mechanism here because the user might provide optimistic feedback 
    // before the backend has finished deducting coins and fully saving the latest turn to the DB.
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

        const latestMessages = conversationMessagesRef.current;
        let flatIndex = 0;
        for (let i = 0; i < turnIndex; i++) {
          flatIndex += 1; // User message
          flatIndex += latestMessages[i].outputs.length; // Assistant messages
        }

        const turn = latestMessages[turnIndex];
        if (!turn) {
          if (retryCount < 5) {
            setTimeout(() => trySendFeedback(retryCount + 1), 2000);
            return;
          }
          console.error("Turn not found at index", turnIndex);
          toast.error("Failed to save feedback");
          return;
        }

        const assistantInnerIndex = turn.outputs.findIndex(o => o.modelId === modelId);
        if (assistantInnerIndex !== -1) {
          const finalFlatIndex = flatIndex + 1 + assistantInnerIndex;

          await axios.post(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/feedback`,
            {
              chatId: activeChatId,
              messageIndex: finalFlatIndex,
              feedback
            },
            { withCredentials: true }
          );

          if (retryCount === 0) {
            toast.success("Your feedback received");
          }
        } else {
          if (retryCount < 5) {
            setTimeout(() => trySendFeedback(retryCount + 1), 2000);
            return;
          }
          console.error("Model output not found for modelId", modelId, "in turn", turnIndex);
          toast.error("Failed to save feedback");
        }
      } catch (error: any) {
        if (retryCount < 5) {
          // If server returns error, it might be because the chat messages aren't saved yet
          setTimeout(() => trySendFeedback(retryCount + 1), 2000);
        } else {
          console.error("Failed to submit feedback:", error);
          toast.error("Failed to save feedback");
        }
      }
    };

    trySendFeedback(0);
  };

  // Load chat from history
  const handleLoadChat = async (chat: any) => {
    setIsLoadingChat(true);
    try {
      // Fetch full chat data from MultiGenChats endpoint
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/${chat.id}`,
        { withCredentials: true }
      );

      if (response.data) {
        const chatData = response.data;

        // Extract models
        let newSelectedModels: string[] = [];
        if (chatData.model && typeof chatData.model === 'string') {
          // If model names are saved as string "Model A, Model B"
          const modelNames = chatData.model.split(',').map((s: string) => s.trim());
          newSelectedModels = modelNames.map((name: string) => {
            const m = allModels.find(am => am.name === name);
            return m ? m.id : name; // Fallback to name if ID not found (unlikely if synced)
          }).filter(Boolean);
        } else if (chatData.messages) {
          // Fallback: extract from messages
          const usedModels = new Set<string>();
          chatData.messages.forEach((msg: any) => {
            if (msg.role === 'assistant' && msg.modelName) {
              const m = allModels.find(am => am.name === msg.modelName);
              if (m) usedModels.add(m.id);
            }
          });
          newSelectedModels = Array.from(usedModels);
        }

        // If no models found (rare), keep existing or default (handled by state)
        if (newSelectedModels.length > 0) {
          setSelectedModels(newSelectedModels);
          setChatBaselineModels(newSelectedModels);
        }

        setCurrentChatId(chatData.id);

        // Reconstruct conversationTurns from flat messages
        const flatMessages = chatData.messages || [];
        const reconstructedTurns: any[] = [];
        let currentTurn: any = null;

        flatMessages.forEach((msg: any) => {
          if (msg.role === 'user') {
            // Push previous turn if exists
            if (currentTurn) {
              reconstructedTurns.push(currentTurn);
            }
            // Start new turn
            currentTurn = {
              id: uuidv4(),
              prompt: msg.content,
              images: msg.attachments?.filter((a: any) => a.type === 'image' || a.type.startsWith('image/')).map((a: any) => a.url) || [],
              files: (msg as any).files?.map((f: any) => ({ name: f.name, type: f.type, data: f.data, size: f.size })) || [],
              outputs: [],
              timestamp: new Date(msg.timestamp).toISOString(),
            };
          } else if (msg.role === 'assistant') {
            // Add output to current turn (or create loose turn if missing user prompt - edge case)
            if (!currentTurn) {
              // Create a dummy turn if we have assistant msg without user msg (shouldn't happen in valid chat)
              currentTurn = {
                id: uuidv4(),
                prompt: '',
                images: [],
                files: [],
                outputs: [],
                timestamp: new Date(msg.timestamp).toISOString(),
              };
            }
            const model = allModels.find(m => m.name === msg.modelName) || allModels.find(m => m.id === msg.modelName); // Try both
            const isLegacyError = !msg.isError && (
              msg.content.startsWith('401') ||
              msg.content.startsWith('403') ||
              msg.content.includes('Failed to generate') ||
              msg.content.includes('Insufficient credits') ||
              msg.content.includes('taking too long') ||
              msg.content.includes('Request canceled')
            );

            const isError = msg.isError || isLegacyError;

            currentTurn.outputs.push({
              modelId: model?.id || msg.modelName, // Best effort ID
              modelName: msg.modelName || model?.name || 'Unknown Model',
              output: isError ? '' : msg.content,
              error: isError ? msg.content : undefined,
              sources: msg.sources || [],
              loading: false,
              cost: model?.cost || 0,
              feedback: msg.feedback || null,
            });
          }
        });

        // Push final turn
        if (currentTurn) {
          reconstructedTurns.push(currentTurn);
        }

        setConversationMessages(reconstructedTurns);
        if (reconstructedTurns.length > 0) {
          const lastTurn = reconstructedTurns[reconstructedTurns.length - 1];
          setComparisonOutputs(lastTurn.outputs);
          setCurrentPrompt(lastTurn.prompt);
          setHasStartedChat(true);
        } else {
          setComparisonOutputs([]);
          setCurrentPrompt('');
          setHasStartedChat(false);
        }
      }
    } catch (error) {
      console.error("Failed to load chat", error);
      toast.error("Failed to load chat history");
    } finally {
      setIsLoadingChat(false);
      setIsHistorySidebarOpen(false);
    }
  };

  // Start new chat
  const handleNewChat = () => {
    setCurrentChatId(null);
    setInput('');
    setCurrentPrompt('');
    setComparisonOutputs([]);
    setConversationMessages([]);
    setChatBaselineModels([]);
    setHasStartedChat(false);

    // Immediately clear refs to prevent race conditions on next send
    currentChatIdRef.current = null;
    chatCreationPromiseRef.current = null;
    chatBaselineModelsRef.current = [];
  };

  const handleOverrideChange = (modelId: string, overrides: ModelBehaviorOverrides) => {
    setModelOverrides((prev) => ({
      ...prev,
      [modelId]: overrides,
    }));

    // Also update comparisonOutputs to reflect changes immediately in UI if needed
    setComparisonOutputs((prev) =>
      prev.map((output) =>
        output.modelId === modelId
          ? { ...output, overrides }
          : output
      )
    );
  };


  const handleModelsSelectionChange = (newModels: string[]) => {
    setSelectedModels(newModels);

    // Sync comparison outputs: 
    setComparisonOutputs((prev) => {
      // 1. Filter to only keep outputs for currently selected models
      const filtered = prev.filter(output => newModels.includes(output.modelId));

      // 2. Add outputs for newly selected models
      const addedIds = newModels.filter(id => !prev.some(o => o.modelId === id));
      const newOutputs = addedIds.map(id => {
        const model = allModels.find(m => m.id === id);
        return {
          modelId: id,
          modelName: model?.name || id,
          output: '',
          loading: false,
          cost: model?.cost || 0,
          error: undefined,
          overrides: modelOverrides[id]
        };
      });

      return [...filtered, ...newOutputs];
    });
  };

  // Automatically switch mode based on model selection count
  useEffect(() => {
    if (selectedModels.length === 1) {
      setMode('single');
    } else if (selectedModels.length > 1) {
      setMode('compare');
    }
  }, [selectedModels.length]);

  return (
    <div className="fixed inset-0 z-40 bg-background overflow-hidden font-sans no-scrollbar">
      <Loader />
      <Container className="h-full">
        <div className={cn(
          "pt-[4.5rem] md:pt-20 px-0 md:px-4 relative h-full flex flex-col overflow-hidden transition-all duration-300",
          isHistorySidebarOpen && "md:ml-[225px] md:w-[calc(100%-225px)]"
        )}>
          <BackgroundBeams className="absolute inset-0 z-0 opacity-40" />
          {/* Top Bar with Add Model & System Prompt */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-1 md:mb-4 px-0.5 md:px-2 relative">
            {/* Row 1 for Mobile: Action Buttons */}
            <div className="flex items-center justify-between w-full md:w-auto gap-2 order-first md:order-last relative z-[70]">
              <div className="flex items-center gap-2">
                <BackButton
                  className="mb-0 md:hidden shrink-0 relative -top-0.5"
                  fallbackUrl="/generate"
                  file="image-arena"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNewChat}
                  className="h-8 gap-1.5 border-none md:border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))] md:hover:border-[hsl(var(--primary))] transition-all rounded-lg font-bold text-[11px] px-3"
                  title="New Chat"
                >
                  <SquarePen className="h-[22px] w-[22px] md:h-3.5 md:w-3.5 md:hidden" />
                  <Plus className="h-3.5 w-3.5 hidden md:block" />
                  <span className="hidden md:inline">New Chat</span>
                </Button>

                {/* History Button - Moved here for Mobile swap */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsHistorySidebarOpen(!isHistorySidebarOpen)}
                  className="h-8 gap-1.5 border-none md:border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))] md:hover:border-[hsl(var(--primary))] transition-all rounded-lg font-bold text-[11px] px-3"
                  title="History"
                >
                  <History className="h-[22px] w-[22px] md:h-3.5 md:w-3.5" />
                  <span className="hidden md:inline">History</span>
                </Button>
              </div>

              {/* System Prompt - Moved to the right for Mobile swap */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 gap-1.5 border-none md:border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))] md:hover:border-[hsl(var(--primary))] transition-all rounded-lg font-bold text-[14px] md:text-[11px] px-3"
                    title="System Prompt"
                  >
                    <MessageSquare className="h-[22px] w-[22px] md:h-3.5 md:w-3.5" />
                    System Prompt
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[calc(100vw-20px)] md:w-[420px] bg-[hsl(var(--popover))] border border-[hsl(var(--border))] rounded-2xl shadow-xl z-[9999]" align="end" sideOffset={8}>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[hsl(var(--border))] pb-2">
                      <div>
                        <h4 className="font-bold text-base text-[hsl(var(--foreground))] mb-0.5">
                          System Prompt
                        </h4>
                        <p className="text-xs text-[hsl(var(--muted-foreground))]">
                          Define how the AI models should behave
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <TextareaAutosize
                        value={settings.systemPrompt}
                        onChange={(e) => setSettings((prev) => ({ ...prev, systemPrompt: e.target.value }))}
                        minRows={4}
                        maxRows={10}
                        placeholder="e.g., You are a helpful assistant who always answers in rhymes..."
                        className="w-full px-4 py-3 text-sm placeholder:text-muted-foreground bg-[hsl(var(--background))] border-2 border-[hsl(var(--border))] text-[hsl(var(--foreground))] rounded-xl focus:border-[hsl(var(--primary))] transition-colors scrollbar-hide"
                      />
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            <div className="w-full md:w-auto order-last md:order-first mt-2 md:mt-0 flex items-center gap-2">
              <div className="hidden md:block">
                <BackButton
                  className="mb-0 shrink-0"
                  fallbackUrl="/generate"
                  file="image-arena"
                />
              </div>
              <MultiModelSelector
                models={allModels}
                selectedModels={selectedModels}
                onModelsChange={handleModelsSelectionChange}
                modelOverrides={modelOverrides}
                onOverrideChange={handleOverrideChange}
                maxModels={4}
                hasImageAttached={attachedFiles.some(f => f.type.startsWith('image/'))}
                isZoomed={!!zoomedModelId}
              />
            </div>
          </div>

          <main className="flex-1 flex flex-col relative overflow-hidden text-[hsl(var(--foreground))]">
            {/* Unified Interface */}
            <div className="flex flex-col h-full">

              {/* Dynamic Content Area */}
              <div className={cn(
                "flex-1 flex flex-col scrollbar-hide",
                (!hasStartedChat || selectedModels.length === 0) ? "overflow-y-auto" : "overflow-hidden"
              )}>
                {/* Global Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  multiple
                  onChange={onFileChange}
                  accept="image/*,.pdf,.doc,.docx,.txt"
                />
                {!hasStartedChat || selectedModels.length === 0 ? (
                  /* Center Input - Initial State */
                  <div className="flex-1 flex items-center justify-center py-4 px-2 relative">
                    <div className="w-full max-w-3xl space-y-4 mt-12 md:mt-24">
                      <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl mb-0 md:mb-6 overflow-hidden">
                          <Icons.logo className="h-16 w-16 fill-white" />
                        </div>
                      </div>


                      {/* Center Input Form */}
                      <div className="w-full mx-auto px-2 z-20">
                        {/* File Attachment Previews moved inside input box */}

                        {/* DESKTOP VIEW - Initial Input */}
                        <div className="hidden md:block">
                          <div className="bg-[hsl(var(--card))]/80 backdrop-blur-md border border-white/20 rounded-[2rem] shadow-2xl overflow-visible relative transition-all duration-300 hover:shadow-white/5 hover:border-white/40 group">
                            <div className="px-6 py-3 relative z-10">
                              {/* File Attachment Previews - Now Inside */}
                              {attachedFiles.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-3 mt-1">
                                  {attachedFiles.map((file, idx) => (
                                    <div key={idx} className="relative group/file">
                                      {file.type.startsWith('image/') ? (
                                        <div className="w-14 h-14 md:w-16 md:h-16 rounded-xl overflow-hidden border border-[hsl(var(--border))] transition-all shadow-sm">
                                          <img src={file.data} alt={file.name} className="w-full h-full object-cover" />
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-2 px-3 py-2 bg-[hsl(var(--secondary))]/50 rounded-xl border border-[hsl(var(--border))] transition-all shadow-sm">
                                          <FileText className="w-4 h-4 text-blue-500" />
                                          <span className="text-xs font-medium truncate max-w-[100px]">{file.name}</span>
                                        </div>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => removeFile(idx)}
                                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-black text-white rounded-full flex items-center justify-center opacity-0 group-hover/file:opacity-100 transition-opacity shadow-md hover:bg-black/80 z-30"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                              <form onSubmit={handleSubmit}>
                                <div className="relative">
                                  <TextareaAutosize
                                    ref={inputRef}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyPress}
                                    placeholder="Ask me anything..."
                                    minRows={1}
                                    maxRows={5}
                                    className="w-full !bg-transparent rounded-none border-none outline-none focus:ring-0 focus:outline-none focus-visible:outline-none focus-visible:ring-0 text-base resize-none p-0 py-2 pr-12 placeholder:text-[hsl(var(--muted-foreground))]/50 !min-h-[40px] !h-0 !shadow-none overflow-y-auto scrollbar-hide"
                                  />

                                  {/* Magic Prompt Button */}
                                  <div className="absolute top-0 right-0 z-20">
                                    <button
                                      type="button"
                                      onClick={handleMagicPrompt}
                                      disabled={isEnhancing || !input.trim()}
                                      className={cn(
                                        "p-2 rounded-full transition-all duration-200 min-h-0",
                                        isEnhancing
                                          ? "bg-violet-500/20 text-violet-600"
                                          : "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-[hsl(var(--muted-foreground))] hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:text-violet-600"
                                      )}
                                      title="Enhance prompt"
                                    >
                                      <Sparkles className={cn("w-5 h-5", isEnhancing && "animate-spin")} />
                                    </button>
                                  </div>
                                </div>
                              </form>
                            </div>

                            {/* Bottom Toolbar */}
                            <div className="flex items-center justify-between gap-2 py-3 px-6 bg-[hsl(var(--secondary))]/30 rounded-b-[2rem] border-t border-[hsl(var(--border))]/50">
                              <div className="flex items-center gap-2 flex-wrap">
                                {/* Plus Icon - Attachment Popover */}
                                {attachedFiles.length === 0 && (
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <button className="flex items-center justify-center w-9 h-9 rounded-full bg-[hsl(var(--secondary))]/50 hover:bg-[hsl(var(--secondary))] border border-[hsl(var(--border))]/50 transition-all hover:scale-105">
                                        <Plus className="w-5 h-5 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]" />
                                      </button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-32 p-1 bg-[hsl(var(--popover))] border border-[hsl(var(--border))] rounded-lg shadow-xl z-[9999]" align="start" sideOffset={8}>
                                      <div className="space-y-0.5">
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => {
                                            if (fileInputRef.current) {
                                              fileInputRef.current.accept = "image/*";
                                              fileInputRef.current.click();
                                            }
                                          }}
                                          className="w-full justify-start gap-2 text-xs font-medium h-8 hover:bg-[hsl(var(--accent))]"
                                        >
                                          <ImageIcon className="w-4 h-4 text-emerald-500" />
                                          <span>Upload Image</span>
                                        </Button>
                                      </div>
                                    </PopoverContent>
                                  </Popover>
                                )}

                                {/* Surprise Me Button */}
                                <button
                                  onClick={handleSurpriseMe}
                                  className="flex items-center gap-2 h-9 px-4 rounded-full text-xs font-semibold bg-[hsl(var(--secondary))]/60 text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))]/50 hover:bg-[hsl(var(--secondary))] hover:text-pink-500 transition-all hover:scale-105"
                                  title="Surprise me"
                                >
                                  <Shuffle className="w-4 h-4 text-pink-500" />
                                  <span>Surprise Me</span>
                                </button>

                                {/* Web Search Toggle */}
                                <button
                                  onClick={() => setWebSearchEnabled(!webSearchEnabled)}
                                  className={cn(
                                    "flex items-center gap-2 h-9 px-4 rounded-full text-xs font-semibold transition-all hover:scale-105",
                                    webSearchEnabled
                                      ? "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] border border-[hsl(var(--primary))]/30"
                                      : "bg-[hsl(var(--secondary))]/60 text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))]/50 hover:bg-[hsl(var(--secondary))] hover:text-cyan-500"
                                  )}
                                  title="Web search"
                                >
                                  <Globe className={cn("w-4 h-4", webSearchEnabled ? "text-cyan-500" : "text-[hsl(var(--muted-foreground))]")} />
                                  <span>Web Search</span>
                                  {webSearchEnabled && <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />}
                                </button>
                              </div>

                              <div className="flex items-center gap-2">
                                {/* Voice Button */}
                                <button
                                  onClick={toggleVoiceInput}
                                  className={cn(
                                    "flex items-center justify-center w-9 h-9 rounded-full transition-all duration-200 hover:scale-105",
                                    isListening
                                      ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/20"
                                      : "bg-[hsl(var(--secondary))]/50 text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))]"
                                  )}
                                >
                                  {isListening ? <Volume2 className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                                </button>

                                <button
                                  onClick={(e) => handleSubmit(e as any)}
                                  disabled={!input.trim() || selectedModels.length === 0}
                                  className={cn(
                                    "flex items-center justify-center w-10 h-10 rounded-full transition-all duration-200 shrink-0",
                                    !input.trim() || selectedModels.length === 0 || isImageIncompatible
                                      ? "bg-[hsl(var(--secondary))]/50 text-[hsl(var(--muted-foreground))]/50 cursor-not-allowed"
                                      : "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-lg shadow-[hsl(var(--primary))]/25 hover:shadow-[hsl(var(--primary))]/40 hover:scale-105 active:scale-95 max-md:bg-transparent max-md:shadow-none max-md:text-[hsl(var(--primary))]"
                                  )}
                                >
                                  <SendHorizonal className="w-5 h-5" />
                                </button>
                              </div>
                            </div>
                          </div>

                        </div>

                        {/* MOBILE VIEW - Initial Input (Ai-fista style) */}
                        <div className="md:hidden space-y-4">
                          <div className="bg-[hsl(var(--background))]/80 backdrop-blur-md border border-white rounded-3xl shadow-xl overflow-hidden group">
                            <div className="px-4 pt-3 pb-1 relative z-10">
                              {/* File Previews Inside Mobile Initial Input */}
                              {attachedFiles.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-2">
                                  {attachedFiles.map((file, idx) => (
                                    <div key={idx} className="relative group/file">
                                      {file.type.startsWith('image/') ? (
                                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-[hsl(var(--border))] transition-all shadow-sm">
                                          <img src={file.data} alt={file.name} className="w-full h-full object-cover" />
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-1.5 px-2 py-1 bg-[hsl(var(--secondary))]/50 rounded-lg border border-[hsl(var(--border))] transition-all shadow-sm text-[10px]">
                                          <FileText className="w-3 h-3 text-blue-500" />
                                          <span className="font-medium truncate max-w-[70px]">{file.name}</span>
                                        </div>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => removeFile(idx)}
                                        className="absolute -top-1 -right-1 w-4 h-4 bg-black text-white rounded-full flex items-center justify-center opacity-0 group-hover/file:opacity-100 transition-opacity shadow-md hover:bg-black/80 z-30"
                                      >
                                        <X className="w-2.5 h-2.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                              <form onSubmit={handleSubmit}>
                                <div className="relative">
                                  <TextareaAutosize
                                    ref={inputRef}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Ask me anything..."
                                    minRows={1}
                                    maxRows={5}
                                    className="w-full bg-transparent border-none outline-none focus:ring-0 focus:outline-none text-base resize-none py-2 pr-12 placeholder:text-[hsl(var(--muted-foreground))]/50 scrollbar-hide"
                                  />
                                  <div className="absolute top-0 right-0">
                                    <button
                                      type="button"
                                      onClick={handleMagicPrompt}
                                      disabled={isEnhancing || !input.trim()}
                                      className={cn(
                                        "p-1.5 rounded-full transition-all duration-200 min-h-0",
                                        isEnhancing
                                          ? "bg-violet-500/20 text-violet-600"
                                          : "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-muted-foreground hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:text-violet-600"
                                      )}
                                    >
                                      <Sparkles className={cn("w-4 h-4", isEnhancing && "animate-spin")} />
                                    </button>
                                  </div>
                                </div>
                              </form>
                            </div>

                            <div className="flex items-center justify-between gap-2 py-0 px-4 bg-[hsl(var(--card))]/90 border-t border-white/20 relative z-20">
                              <div className="flex items-center gap-0">
                                {/* Upload Media Button */}
                                {attachedFiles.length === 0 && (
                                  <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="flex items-center justify-center w-14 h-14 -mx-1 rounded-full bg-transparent border-none hover:bg-[hsl(var(--accent))]/20 transition-all"
                                    title="Upload Media"
                                  >
                                    <Plus className="w-10 h-10" />
                                  </button>
                                )}

                                {/* Surprise Me Button */}
                                <button
                                  onClick={handleSurpriseMe}
                                  className="flex items-center justify-center w-14 h-14 -mx-1 rounded-full bg-transparent border-none hover:bg-[hsl(var(--accent))]/20 hover:text-pink-500 transition-all"
                                  title="Surprise Me"
                                >
                                  <Shuffle className="w-10 h-10 text-pink-500" />
                                </button>

                                {/* Web Search Toggle */}
                                <button
                                  onClick={() => setWebSearchEnabled(!webSearchEnabled)}
                                  className={cn(
                                    "flex items-center justify-center w-14 h-14 -mx-1 rounded-full border-none transition-all relative",
                                    webSearchEnabled
                                      ? "bg-[hsl(var(--primary))]/10"
                                      : "bg-transparent hover:bg-[hsl(var(--accent))]/20"
                                  )}
                                  title="Web Search"
                                >
                                  <Globe className={cn("w-10 h-10", webSearchEnabled ? "text-cyan-500" : "text-[hsl(var(--foreground))]")} />
                                  {webSearchEnabled && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse border-2 border-[hsl(var(--card))]" />}
                                </button>
                              </div>

                              <div className="flex items-center gap-0">
                                {/* Voice Button */}
                                <button
                                  onClick={toggleVoiceInput}
                                  className={cn(
                                    "flex items-center justify-center w-14 h-14 -mx-1 rounded-full border-none transition-all",
                                    isListening
                                      ? "bg-red-500 text-white animate-pulse"
                                      : "bg-transparent hover:bg-[hsl(var(--accent))]/20"
                                  )}
                                  title="Voice Input"
                                >
                                  {isListening ? <Volume2 className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
                                </button>

                                {/* Send Button */}
                                <button
                                  onClick={(e) => handleSubmit(e as any)}
                                  disabled={!input.trim() || selectedModels.length === 0}
                                  className={cn(
                                    "flex items-center justify-center w-12 h-12 rounded-full shadow-md transition-all border-none focus:outline-none focus:ring-0",
                                    !input.trim() || selectedModels.length === 0 || isImageIncompatible
                                      ? "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] cursor-not-allowed"
                                      : "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:scale-105 active:scale-95"
                                  )}
                                  title="Send"
                                >
                                  <SendHorizonal className="w-6 h-6" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* FREE TIER USAGE INDICATOR */}
                      <div className="flex justify-center mt-4 min-h-[28px]">
                        {user && (user as any)?.isVerified && (user as any)?.freeTextTokensUsed < FREE_TEXT_TOKEN_LIMIT && (
                          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] md:text-xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                              Free:{" "}
                              {(
                                (FREE_TEXT_TOKEN_LIMIT - ((user as any)?.freeTextTokensUsed || 0)) /
                                1000
                              ).toFixed(0)}
                              K/{FREE_TEXT_TOKEN_LIMIT / 1000}K tokens left
                            </span>
                          </div>
                        )}
                      </div>

                      {/* VERIFICATION PROMPT FOR UNVERIFIED USERS */}
                      {user && !(user as any)?.isVerified && (
                        <div className="flex justify-center mt-4">
                          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-500">
                            <div className="flex items-center gap-2">
                              <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                              <p className="text-amber-700 dark:text-amber-400 text-xs font-">
                                Please verify your email to unlock free tier limit.
                              </p>
                            </div>
                            <Link
                              href="/verify-email"
                              className="text-amber-600 dark:text-amber-500 text-xs font-semibold hover:underline transition-all active:scale-95 ml-1"
                            >
                              Verify Now
                            </Link>
                          </div>
                        </div>
                      )}

                      <div className="flex justify-center w-full mt-2">
                        <PromptSuggestions
                          activeTab="text"
                          onSelect={(prompt) => {
                            if (checkAuth()) {
                              setInput(prompt);
                            }
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Bottom Input with Outputs - Models Selected */
                  <>
                    {/* Outputs Area */}
                    {/* Outputs Area - Wrapped to take available space */}
                    <div className="flex-1 overflow-y-auto min-h-0 relative scrollbar-hide">
                      <ComparisonOutput
                        outputs={comparisonOutputs}
                        userPrompt={currentPrompt}
                        models={allModels}
                        onModelChange={(currentId, newId) => {
                          const newModels = selectedModels.map((id) => (id === currentId ? newId : id));

                          // Save current conversation to chat histories before switching
                          const currentKey = getModelKey(selectedModels);
                          setChatHistories((prev) => ({
                            ...prev,
                            [currentKey]: conversationMessages,
                          }));

                          // Check if history exists for new model combination
                          const newKey = getModelKey(newModels);
                          const existingHistory = chatHistories[newKey];

                          // Update selected models
                          setSelectedModels(newModels);

                          // Update comparison outputs to match new models
                          setComparisonOutputs((prev) => {
                            // Remove the old model's output and add the new model's output
                            const filtered = prev.filter(output => output.modelId !== currentId);
                            const newModel = allModels.find(m => m.id === newId);
                            const newOutput = {
                              modelId: newId,
                              modelName: newModel?.name || newId,
                              output: '',
                              loading: false,
                              cost: newModel?.cost || 0,
                              error: undefined,
                              overrides: modelOverrides[newId],
                              feedback: null,
                            };
                            return [...filtered, newOutput];
                          });

                          if (existingHistory && existingHistory.length > 0) {
                            // Load existing history
                            setConversationMessages(existingHistory);

                            // Update outputs to match the last turn in history
                            const lastTurn = existingHistory[existingHistory.length - 1];
                            setComparisonOutputs(lastTurn.outputs);
                            setCurrentPrompt(lastTurn.prompt);
                            setChatBaselineModels(newModels);
                          } else {
                            // Start fresh for this combination
                            setCurrentChatId(null);
                            setChatBaselineModels(newModels);
                          }
                        }}
                        onModelSettingsChange={(modelId, newSettings) => {
                          // Update modelOverrides map
                          setModelOverrides((prev) => {
                            if (newSettings === null) {
                              const updated = { ...prev };
                              delete updated[modelId];
                              return updated;
                            }
                            return {
                              ...prev,
                              [modelId]: { ...prev[modelId], ...newSettings },
                            };
                          });

                          // Sync with comparisonOutputs to update UI in real-time
                          setComparisonOutputs((prev) =>
                            prev.map((output) =>
                              output.modelId === modelId
                                ? { ...output, overrides: newSettings === null ? undefined : { ...output.overrides, ...newSettings } }
                                : output
                            )
                          );
                        }}
                        onRetry={handleRetry}
                        onEditMessage={(messageText) => {
                          setInput(messageText);
                          // Focus the input field
                          setTimeout(() => {
                            inputRef.current?.focus();
                          }, 100);
                        }}
                        globalSettings={settings}
                        forceEnableSettings={false}
                        messages={conversationMessages}
                        hasImageAttached={attachedFiles.some(f => f.type.startsWith('image/'))}
                        fullscreenModelId={zoomedModelId}
                        onFullscreenModelChange={setZoomedModelId}
                        onFeedback={handleMessageFeedback}
                      />
                    </div>

                    {/* Bottom Input - After Chat Started */}
                    <div className="py-1 bg-transparent">
                      <div className="max-w-4xl mx-auto px-2 z-[60] relative">
                        {/* FREE TIER USAGE INDICATOR */}
                        <div className="flex justify-center mb-2 min-h-[26px]">
                          {user && (user as any)?.isVerified && (user as any)?.freeTextTokensUsed < FREE_TEXT_TOKEN_LIMIT && (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px]">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                Free:{" "}
                                {(
                                  (FREE_TEXT_TOKEN_LIMIT - ((user as any)?.freeTextTokensUsed || 0)) /
                                  1000
                                ).toFixed(0)}
                                K/{FREE_TEXT_TOKEN_LIMIT / 1000}K tokens left
                              </span>
                            </div>
                          )}
                        </div>

                        {/* VERIFICATION PROMPT FOR UNVERIFIED USERS */}
                        {user && !(user as any)?.isVerified && (
                          <div className="flex justify-center mb-3">
                            <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 shadow-sm">
                              <div className="flex items-center gap-2">
                                <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
                                <p className="text-amber-700 dark:text-amber-400 text-[10px] font-semibold">
                                  Please verify your email to use free tier limit
                                </p>
                              </div>
                              <Link
                                href="/verify-email"
                                className="text-amber-600 dark:text-amber-500 text-[10px] font-bold hover:underline transition-all active:scale-95 ml-1"
                              >
                                Verify Now
                              </Link>
                            </div>
                          </div>
                        )}
                        {/* File Attachment Previews moved inside input box */}

                        {/* DESKTOP VIEW - Bottom Input */}
                        <div className="hidden md:block">
                          <div className="bg-[hsl(var(--card))]/80 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl overflow-visible relative transition-all duration-300 hover:shadow-white/5 hover:border-white/40 group">
                            <div className="px-4 pt-2 pb-1.5 relative z-10">
                              {/* File Previews Inside Bottom Input */}
                              {attachedFiles.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-2 mt-1">
                                  {attachedFiles.map((file, idx) => (
                                    <div key={idx} className="relative group/file">
                                      {file.type.startsWith('image/') ? (
                                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-lg overflow-hidden border border-[hsl(var(--border))] transition-all shadow-sm">
                                          <img src={file.data} alt={file.name} className="w-full h-full object-cover" />
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-1.5 px-2 py-1 bg-[hsl(var(--secondary))]/50 rounded-lg border border-[hsl(var(--border))] transition-all shadow-sm text-[9px]">
                                          <FileText className="w-3 h-3 text-blue-500" />
                                          <span className="font-medium truncate max-w-[70px]">{file.name}</span>
                                        </div>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => removeFile(idx)}
                                        className="absolute -top-1 -right-1 w-4 h-4 bg-black text-white rounded-full flex items-center justify-center opacity-0 group-hover/file:opacity-100 transition-opacity shadow-md hover:bg-black/80 z-30"
                                      >
                                        <X className="w-2.5 h-2.5" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                              <form onSubmit={handleSubmit}>
                                <div className="relative">
                                  <TextareaAutosize
                                    ref={inputRef}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyPress}
                                    placeholder="Ask me anything..."
                                    minRows={1}
                                    maxRows={5}
                                    className="w-full !bg-transparent rounded-none border-none outline-none focus:ring-0 focus:outline-none focus-visible:outline-none focus-visible:ring-0 text-sm resize-none p-0 pr-7 placeholder:text-[hsl(var(--muted-foreground))]/50 !min-h-[30px] !h-0 !shadow-none overflow-y-auto scrollbar-hide"
                                  />

                                  {/* Magic Prompt Button */}
                                  <div className="absolute top-0 right-0 z-20">
                                    <button
                                      type="button"
                                      onClick={handleMagicPrompt}
                                      disabled={isEnhancing || !input.trim()}
                                      className={cn(
                                        "p-1.5 rounded-full transition-all duration-200 shadow-sm min-h-0",
                                        isEnhancing
                                          ? "bg-violet-500/30 text-violet-600"
                                          : "bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 text-violet-600 hover:from-violet-500/30 hover:to-fuchsia-500/30 hover:scale-110"
                                      )}
                                      title="Enhance prompt"
                                    >
                                      <Sparkles className={cn("w-3 h-3", isEnhancing && "animate-spin")} />
                                    </button>
                                  </div>
                                </div>
                              </form>
                            </div>

                            {/* Bottom Toolbar */}
                            <div className="flex items-center justify-between gap-2 px-4 py-1.5 bg-[hsl(var(--secondary))]/30 rounded-b-2xl border-t border-border/50">
                              <div className="flex items-center gap-2 flex-wrap">
                                {/* Plus Icon - Attachment Popover */}
                                {attachedFiles.length === 0 && (
                                  <Popover>
                                    <PopoverTrigger asChild>
                                      <button className="flex items-center justify-center w-7 h-7 rounded-full bg-[hsl(var(--secondary))]/80 hover:bg-[hsl(var(--secondary))] border border-[hsl(var(--border))]/50 transition-all hover:scale-105">
                                        <Plus className="w-3.5 h-3.5 text-[hsl(var(--foreground))]" />
                                      </button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-32 p-1 bg-[hsl(var(--popover))] border border-[hsl(var(--border))] rounded-lg z-[9999]" align="start">
                                      <div className="space-y-0.5">
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => {
                                            if (fileInputRef.current) {
                                              fileInputRef.current.accept = "image/*";
                                              fileInputRef.current.click();
                                            }
                                          }}
                                          className="w-full justify-start gap-2 text-xs font-medium h-8 hover:bg-[hsl(var(--accent))]"
                                        >
                                          <ImageIcon className="w-4 h-4 text-emerald-500" />
                                          <span>Upload Image</span>
                                        </Button>
                                      </div>
                                    </PopoverContent>
                                  </Popover>
                                )}

                                {/* Surprise Me Button */}
                                <button
                                  onClick={handleSurpriseMe}
                                  className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[10px] font-semibold bg-[hsl(var(--secondary))]/60 text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))]/50 hover:bg-[hsl(var(--secondary))] hover:text-pink-500 transition-all hover:scale-105"
                                  title="Surprise me"
                                >
                                  <Shuffle className="w-3 h-3 text-pink-500" />
                                  <span>Surprise Me</span>
                                </button>

                                {/* Web Search Toggle */}
                                <button
                                  onClick={() => setWebSearchEnabled(!webSearchEnabled)}
                                  className={cn(
                                    "flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[10px] font-semibold transition-all hover:scale-105",
                                    webSearchEnabled
                                      ? "bg-[hsl(var(--primary))]/10 text-[hsl(var(--primary))] border border-[hsl(var(--primary))]/30"
                                      : "bg-[hsl(var(--secondary))]/60 text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))]/50 hover:bg-[hsl(var(--secondary))] hover:text-cyan-500"
                                  )}
                                  title="Web search"
                                >
                                  <Globe className={cn("w-3 h-3", webSearchEnabled ? "text-cyan-500" : "text-[hsl(var(--muted-foreground))]")} />
                                  <span>Web Search</span>
                                  {webSearchEnabled && <span className="w-1 h-1 rounded-full bg-cyan-500 animate-pulse" />}
                                </button>
                              </div>

                              <div className="flex items-center gap-2">

                                {/* Voice Button */}
                                <button
                                  onClick={toggleVoiceInput}
                                  className={cn(
                                    "flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 hover:scale-105",
                                    isListening
                                      ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/20"
                                      : "bg-[hsl(var(--secondary))]/50 text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))]"
                                  )}
                                >
                                  {isListening ? <Volume2 className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                                </button>

                                <div className="flex items-center gap-1 shrink-0">
                                  {!comparisonOutputs.some((o) => o.loading) ? (
                                    <button
                                      onClick={(e) => handleSubmit(e as any)}
                                      disabled={!input.trim() || selectedModels.length === 0}
                                      className={cn(
                                        "flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full transition-all duration-200 shrink-0",
                                        !input.trim() || selectedModels.length === 0 || isImageIncompatible
                                          ? "bg-[hsl(var(--secondary))]/50 text-[hsl(var(--muted-foreground))]/50 cursor-not-allowed"
                                          : "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] shadow-md shadow-[hsl(var(--primary))]/20 hover:shadow-lg hover:shadow-[hsl(var(--primary))]/30 hover:scale-105 active:scale-95"
                                      )}
                                    >
                                      <SendHorizonal className="w-3.5 h-3.5 md:w-4 md:h-4" />
                                    </button>
                                  ) : (
                                    <button
                                      onClick={handleComparisonStop}
                                      className="flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded-full bg-red-500 text-white shadow-lg shadow-red-500/25 hover:bg-red-600 hover:scale-105"
                                    >
                                      <Square className="w-3.5 h-3.5 md:w-4 md:h-4 fill-current" />
                                    </button>
                                  )}
                                </div>

                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="md:hidden mb-2 mx-2">
                          <div className="bg-[hsl(var(--background))]/80 backdrop-blur-md border border-white rounded-3xl shadow-lg group overflow-hidden">
                            <div className="px-3 pt-2.5 pb-0.5 relative z-10">
                              <form onSubmit={handleSubmit}>
                                <div className="relative">
                                  {/* File Previews Inside Mobile Bottom Input */}
                                  {attachedFiles.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-2">
                                      {attachedFiles.map((file, idx) => (
                                        <div key={idx} className="relative group/file">
                                          {file.type.startsWith('image/') ? (
                                            <div className="w-10 h-10 rounded-lg overflow-hidden border border-[hsl(var(--border))] transition-all shadow-sm">
                                              <img src={file.data} alt={file.name} className="w-full h-full object-cover" />
                                            </div>
                                          ) : (
                                            <div className="flex items-center gap-1.5 px-2 py-1 bg-[hsl(var(--secondary))]/50 rounded-lg border border-[hsl(var(--border))] transition-all shadow-sm text-[10px]">
                                              <FileText className="w-3 h-3 text-blue-500" />
                                              <span className="font-medium truncate max-w-[70px]">{file.name}</span>
                                            </div>
                                          )}
                                          <button
                                            type="button"
                                            onClick={() => removeFile(idx)}
                                            className="absolute -top-1 -right-1 w-4 h-4 bg-black text-white rounded-full flex items-center justify-center opacity-0 group-hover/file:opacity-100 transition-opacity shadow-md hover:bg-black/80 z-30"
                                          >
                                            <X className="w-2.5 h-2.5" />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                  <TextareaAutosize
                                    ref={inputRef}
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Ask me anything..."
                                    minRows={1}
                                    maxRows={5}
                                    className="w-full bg-transparent border-none outline-none focus:ring-0 focus:outline-none text-sm resize-none py-2 pr-10 placeholder:text-[hsl(var(--muted-foreground))]/50 scrollbar-hide"
                                  />
                                  <button
                                    type="button"
                                    onClick={handleMagicPrompt}
                                    disabled={isEnhancing || !input.trim()}
                                    className="absolute top-0 right-0 p-1.5 rounded-full"
                                  >
                                    <Sparkles className={cn("w-4 h-4 text-violet-500", isEnhancing && "animate-spin")} />
                                  </button>
                                </div>
                              </form>
                            </div>

                            <div className="flex items-center justify-between gap-2 py-0 px-4 bg-[hsl(var(--card))]/90 border-t border-white/20 relative z-20">
                              <div className="flex items-center gap-0">
                                {/* Upload Media Button */}
                                {attachedFiles.length === 0 && (
                                  <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="flex items-center justify-center w-14 h-14 -mx-1 rounded-full bg-transparent border-none hover:bg-[hsl(var(--accent))]/20 transition-all"
                                    title="Upload Media"
                                  >
                                    <Plus className="w-10 h-10" />
                                  </button>
                                )}

                                {/* Surprise Me Button */}
                                <button
                                  onClick={handleSurpriseMe}
                                  className="flex items-center justify-center w-14 h-14 -mx-1 rounded-full bg-transparent border-none hover:bg-[hsl(var(--accent))]/20 hover:text-pink-500 transition-all"
                                  title="Surprise Me"
                                >
                                  <Shuffle className="w-10 h-10 text-pink-500" />
                                </button>

                                {/* Web Search Toggle */}
                                <button
                                  onClick={() => setWebSearchEnabled(!webSearchEnabled)}
                                  className={cn(
                                    "flex items-center justify-center w-14 h-14 -mx-1 rounded-full border-none transition-all relative",
                                    webSearchEnabled
                                      ? "bg-[hsl(var(--primary))]/10"
                                      : "bg-transparent hover:bg-[hsl(var(--accent))]/20"
                                  )}
                                  title="Web Search"
                                >
                                  <Globe className={cn("w-10 h-10", webSearchEnabled ? "text-cyan-500" : "text-[hsl(var(--foreground))]")} />
                                  {webSearchEnabled && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-500 animate-pulse border-2 border-[hsl(var(--card))]" />}
                                </button>
                              </div>

                              <div className="flex items-center gap-0">
                                {/* Voice Button */}
                                <button
                                  onClick={toggleVoiceInput}
                                  className={cn(
                                    "flex items-center justify-center w-14 h-14 -mx-1 rounded-full border-none transition-all",
                                    isListening
                                      ? "bg-red-500 text-white animate-pulse"
                                      : "bg-transparent hover:bg-[hsl(var(--accent))]/20"
                                  )}
                                  title="Voice Input"
                                >
                                  {isListening ? <Volume2 className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
                                </button>

                                <div className="flex items-center gap-1">
                                  {!comparisonOutputs.some((o) => o.loading) ? (
                                    <button
                                      onClick={(e) => handleSubmit(e as any)}
                                      disabled={!input.trim() || selectedModels.length === 0}
                                      className={cn(
                                        "flex items-center justify-center w-12 h-12 rounded-full transition-all",
                                        !input.trim() || selectedModels.length === 0 || isImageIncompatible
                                          ? "text-[hsl(var(--muted-foreground))]/50"
                                          : "bg-transparent text-[hsl(var(--primary))] hover:bg-[hsl(var(--accent))]/20"
                                      )}
                                    >
                                      <SendHorizonal className="w-7 h-7" />
                                    </button>
                                  ) : (
                                    <button
                                      onClick={handleComparisonStop}
                                      className="flex items-center justify-center w-12 h-12 rounded-full bg-transparent text-red-500 hover:bg-red-500/10 transition-all"
                                    >
                                      <Square className="w-6 h-6 fill-current" />
                                    </button>
                                  )}
                                </div>

                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </main >
        </div >
      </Container >

      <HistorySidebar
        isOpen={isHistorySidebarOpen}
        onClose={() => setIsHistorySidebarOpen(false)}
        onLoadChat={handleLoadChat}
        onNewChat={handleNewChat}
        refreshTrigger={historyRefreshTrigger}
        source="text-arena"
      />

      {/* Mobile Model Selector Drawer */}
      <Sheet open={showMobileModelSelector} onOpenChange={setShowMobileModelSelector}>
        <SheetContent side="bottom" className="h-[80vh] bg-[hsl(var(--card))] border-t border-white/10 rounded-t-[2.5rem] p-0 overflow-hidden flex flex-col">
          <SheetHeader className="px-6 pt-6 pb-2 text-left">
            <SheetTitle className="text-xl font-bold">Select Models</SheetTitle>
            <SheetDescription>Choose models to compare (max 10)</SheetDescription>
            <div className="relative mt-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search models..."
                value={modelSearch}
                onChange={(e) => setModelSearch(e.target.value)}
                className="pl-10 h-11 bg-secondary/50 border-white/5 rounded-xl focus:ring-primary/20"
              />
            </div>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {allModels
              .filter(m => m.name.toLowerCase().includes(modelSearch.toLowerCase()))
              .map((model) => {
                const isSelected = selectedModels.includes(model.id);
                return (
                  <button
                    key={model.id}
                    onClick={() => {
                      if (isSelected) {
                        handleModelsSelectionChange(selectedModels.filter(id => id !== model.id));
                      } else if (selectedModels.length < 10) {
                        handleModelsSelectionChange([...selectedModels, model.id]);
                      }
                    }}
                    className={cn(
                      "w-full flex items-center justify-between p-4 rounded-2xl transition-all border-2",
                      isSelected
                        ? "bg-primary/10 border-primary shadow-sm"
                        : "bg-secondary/30 border-transparent hover:bg-secondary/50"
                    )}
                  >
                    <div className="flex items-center gap-4 text-left">
                      <div className="w-12 h-12 rounded-xl bg-background overflow-hidden flex items-center justify-center p-2 border border-white/5">
                        <img src={model.logo} alt={model.name} className="w-full h-full object-contain" />
                      </div>
                      <div>
                        <div className="font-bold text-base">{model.name}</div>
                        <div className="text-xs text-muted-foreground line-clamp-1">{model.description || "Powerful AI model"}</div>
                      </div>
                    </div>
                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <Zap className="w-3.5 h-3.5 text-primary-foreground fill-current" />
                      </div>
                    )}
                  </button>
                );
              })}
          </div>

          <div className="p-6 bg-secondary/20 border-t border-white/5">
            <Button
              className="w-full h-12 rounded-2xl font-bold text-base"
              onClick={() => setShowMobileModelSelector(false)}
            >
              Done ({selectedModels.length})
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div >
  );
};

export default Chatgpt;