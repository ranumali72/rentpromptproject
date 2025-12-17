"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { surprisePromptsData } from './surprisePromptsData';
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

  Globe
} from "lucide-react";
import { cn } from "@/lib/utils";
import { fetchModelBySlug, fetchModelsByType } from "@/services/models/modelServices";
import ModelSettings from "@/components/ModelSettings";
import ImageUploader from "@/components/ui/ImageUploader";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import { MultiGenHistorySidebar } from "./MultiGenHistorySidebar";
import { getMultiGenChats, getMultiGenChatById, createMultiGenChat, updateMultiGenChat, deleteMultiGenChat, MultiGenChat } from "@/services/chats/multiGenChatServices";
import { useSetCoinBalance } from "@/lib/userStore";
import { useStartGeneration, useCompleteGeneration, useFailGeneration, useClearGeneration, useSetCurrentViewingChatId, useUpdateGenerationChatId, useSetIsInFullChatMode } from "@/lib/backgroundGenerationStore";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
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
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { CommunityRemixGallery } from "./CommunityRemixGallery";
import { PromptBattleArena } from "./PromptBattleArena";
import { PublishModal } from "@/components/ui/PublishModal";

import { PromptSuggestions } from "./PromptSuggestions";
import { StyleSelector } from "./StyleSelector";
import { MessageList } from "./MessageList";
import { ChatInputArea } from "./ChatInputArea";
import { WebSearchSources } from "./WebSearchSources";


export type GenerationType = "text" | "image" | "audio" | "video";

export interface Message {
    role: "user" | "assistant";
    content: any; // string for text, url/base64 for media
    type: GenerationType;
    modelName?: string;
    timestamp: number;
    attachments?: string[];
    sources?: Array<{ title: string; url: string; snippet: string }>; // Web search sources
}

const tabs = [
  { id: "text", label: "Text Generation", icon: Type },
  { id: "image", label: "Text to Image", icon: ImageIcon },
  { id: "audio", label: "Text to Audio", icon: Music },
  { id: "video", label: "Text to Video", icon: Video },
];

interface MultiGenChatbotProps {
    isChatActive?: boolean;
    onChatStart?: () => void;
    onBack?: () => void;
    onTabChange?: (setTab: (tab: GenerationType) => void) => void;
    initialChatId?: string | null; // For loading specific chat from URL
}

export const MultiGenChatbot = ({ isChatActive = false, onChatStart, onBack, onTabChange, initialChatId }: MultiGenChatbotProps) => {
  const [activeTab, setActiveTab] = useState<GenerationType>("image");
  const [models, setModels] = useState<any[]>([]);
  const [selectedModel, setSelectedModel] = useState<Model | null>(null);
  const [loadingModels, setLoadingModels] = useState(false);
  const [pinnedContexts, setPinnedContexts] = useState<PinnedContext[]>([]);
  const [showRemixGallery, setShowRemixGallery] = useState(false);
  const [showBattleArena, setShowBattleArena] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishData, setPublishData] = useState<any>(null);




  // Generation State
  const [prompt, setPrompt] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [attachedImages, setAttachedImages] = useState<string[]>([]);
  const [modelSettings, setModelSettings] = useState<Record<string, any>>({});
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false); // Tracks active text streaming
  const [webSearchEnabled, setWebSearchEnabled] = useState(false); // Toggle for web search
  const abortControllerRef = useRef<AbortController | null>(null); // For cancelling fetch requests
  const axiosCancelTokenRef = useRef<any>(null); // For cancelling axios requests
  const isCancelledRef = useRef(false); // Track if user cancelled generation
  const [messages, setMessages] = useState<Message[]>([]);
  const [checkUser, setCheckUser] = useState<any>(null);

  // Chat History State
  const [chats, setChats] = useState<MultiGenChat[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isLoadingChats, setIsLoadingChats] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Background Generation Store Hooks
  const startBackgroundGeneration = useStartGeneration();
  const completeBackgroundGeneration = useCompleteGeneration();
  const failBackgroundGeneration = useFailGeneration();
  const clearBackgroundGeneration = useClearGeneration();
  const setCurrentViewingChatId = useSetCurrentViewingChatId();
  const updateGenerationChatId = useUpdateGenerationChatId();
  const setIsInFullChatMode = useSetIsInFullChatMode();
  const backgroundGenIdRef = useRef<string | null>(null);

  // Sync activeChatId to store for banner visibility logic
  useEffect(() => {
    setCurrentViewingChatId(activeChatId);
  }, [activeChatId, setCurrentViewingChatId]);

  // Sync isChatActive to store - hide banner when in full chat mode
  useEffect(() => {
    setIsInFullChatMode(isChatActive);
  }, [isChatActive, setIsInFullChatMode]);



  // Load chats
  const loadChats = async () => {
      if (!checkUser?.id) return;
      setIsLoadingChats(true);
      try {
          const chatData = await getMultiGenChats(checkUser.id);
          setChats(chatData.docs || []);
      } catch (error) {
          console.error("Failed to load chats", error);
          toast.error("Failed to load history");
      } finally {
          setIsLoadingChats(false);
      }
  };

  useEffect(() => {
      if (checkUser?.id) {
          loadChats();
      }
  }, [checkUser]);

  // Reset to new chat state when entering from landing page (not in chat mode)
  // BUT don't reset if we have an initialChatId from URL
  useEffect(() => {
      if (!isChatActive && !initialChatId) {
          // When on landing page without specific chat, ensure we start fresh
          setActiveChatId(null);
          setMessages([]);
          setPrompt("");
          setAttachedImages([]);
          setPinnedContexts([]);
      }
  }, [isChatActive, initialChatId]);

  // Load specific chat when initialChatId is provided (from URL params like background gen banner click)
  useEffect(() => {
      if (initialChatId && checkUser?.id) {
          const loadInitialChat = async () => {
              try {
                  const chat = await getMultiGenChatById(initialChatId);
                  if (chat) {
                      setActiveChatId(chat.id);
                      setMessages(chat.messages || []);
                  }
              } catch (err) {
                  console.error("Failed to load initial chat:", err);
              }
          };
          loadInitialChat();
      }
  }, [initialChatId, checkUser?.id]);

  const handleSelectChat = async (chat: MultiGenChat) => {
      setActiveChatId(chat.id);
      // Optimistic set from list
      setMessages(chat.messages || []);
      
      // Fetch full details to ensure all content (especially deep nested or large fields) matches
      try {
          const fullChat = await getMultiGenChatById(chat.id);
          if (fullChat?.messages) {
              setMessages(fullChat.messages);
          }
      } catch(err) {
          console.error("Failed to fetch full chat details", err);
      }
      
      // Ensure we are in chat mode logic if triggered somehow
      if (onChatStart) onChatStart();
  };

  const handleNewChat = () => {
      setActiveChatId(null);
      setMessages([]);
      setPrompt("");
      setAttachedImages([]);
      setPinnedContexts([]);
  };

  const handleDeleteChat = async (chatId: string) => {
      try {
          await deleteMultiGenChat(chatId);
          setChats(prev => prev.filter(c => c.id !== chatId));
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
  const handleRemix = async (prompt: string, modelName: string, generationId: string) => {
    setPrompt(prompt);
    
    // Auto-switch to image tab since community gallery is for images
    setActiveTab("image");
    
    // Auto-select the model if we can find it in the models list
    if (modelName && models.length > 0) {
      // Try to find a matching model by name (case-insensitive partial match)
      const matchingModel = models.find((m: any) => 
        m.name?.toLowerCase().includes(modelName.toLowerCase()) ||
        modelName.toLowerCase().includes(m.name?.toLowerCase()) ||
        m.slug?.toLowerCase().includes(modelName.toLowerCase().replace(/\s+/g, '-'))
      );
      
      if (matchingModel) {
        setSelectedModel(matchingModel);
        toast.success(`Model "${matchingModel.name}" selected!`);
      } else {
        // If no exact match, just show an info toast
        toast.info(`Prompt loaded! You may need to select a model manually.`);
      }
    }
    
    // Track the remix to reward creator
    try {
      const { trackRemix } = await import('@/services/community/communityServices');
      await trackRemix(generationId);
    } catch (error) {
      console.error('Failed to track remix:', error);
      // Don't block UI if tracking fails
    }
  };

  const handleImageRemix = (imageUrl: string) => {
      // Placeholder for future image-to-image or image context feature
      toast.info("Image remix coming soon");
  };

  const handlePublishClick = (msg: Message) => {
      if (!msg.content || typeof msg.content !== 'string') return; // Only support string content (url) for now
      setPublishData({
          prompt: msg.role === 'assistant' ? 
             (messages[messages.indexOf(msg)-1]?.content?.prompt || messages[messages.indexOf(msg)-1]?.content) // Try to get prompt from previous user msg
             : "", 
          image: msg.content,
          modelId: selectedModel?.id,
          modelName: msg.modelName
      });
      setShowPublishModal(true);
  };
  
  // New Engagement States
  const [isListening, setIsListening] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const recognitionRef = useRef<any>(null); // Ref for speech recognition instance
  
  // NOTE: stylePresets data is now in StyleSelector.tsx component
  // NOTE: promptSuggestions data is now in PromptSuggestions.tsx component

  // Surprise Me - Random prompt generator (using imported static data)
  const handleSurpriseMe = () => {
    // Basic implementation - pick random from static imported list
    const prompts = surprisePromptsData[activeTab as keyof typeof surprisePromptsData]; 
    if (prompts && prompts.length > 0) {
        const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
        setPrompt(randomPrompt);

    } else {
        toast.error("No surprise prompts available for this category.");
    }
  };
  
  const setCoinBalance = useSetCoinBalance();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const landingTextareaRef = useRef<HTMLTextAreaElement>(null);
    const chatTextareaRef = useRef<HTMLTextAreaElement>(null);

    const adjustTextareaHeight = (element: HTMLTextAreaElement | null) => {
        if (!element) return;
        element.style.height = 'auto';
        element.style.height = `${element.scrollHeight}px`;
    };

    useEffect(() => {
        adjustTextareaHeight(landingTextareaRef.current);
        adjustTextareaHeight(chatTextareaRef.current);
    }, [prompt, activeTab]);


  // Expose setActiveTab to parent
  useEffect(() => {
    if (onTabChange) {
      onTabChange(setActiveTab);
    }
  }, [onTabChange]);

  // Fetch User
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          { credentials: "include" }
        );
        if (res.ok) {
          const data = await res.json();
          setCheckUser(data.data);
        }
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    };
    fetchUser();
  }, []);

  // Fetch Models when Tab Changes
  useEffect(() => {
    const loadModels = async () => {
        setLoadingModels(true);
        // Don't fully reset models immediately to avoid flickering if possible, 
        // but simple reset is safer for now.
        setModels([]);
        setSelectedModel(null);
        // setMessages([]); // PERSIST HISTORY: Don't clear messages on tab change
        setPrompt("");
        setAttachedImages([]);
        setModelSettings({});
        
        try {
          // Fetch with limit 100 to get "all" models as requested
          const res = await fetchModelsByType(activeTab, 1, 100);
          // Handle both 'data' (from user example) and 'docs' (standard Payload)
          const modelList = res?.data || res?.docs || [];
          
          if (modelList.length > 0) {
            setModels(modelList);
            fetchFullModelDetails(modelList[0].slug);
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
  }, [activeTab]);

  const fetchFullModelDetails = async (slug: string) => {
    try {
      const data = await fetchModelBySlug(slug);
      if (data?.data) {
        setSelectedModel(data.data);
        
        // Initialize settings with default values from model.settings array
        if (data.data.settings && Array.isArray(data.data.settings)) {
          const defaults: Record<string, any> = {};
          data.data.settings.forEach((setting: any) => {
            if (setting.name && setting.defaultValue !== undefined) {
              defaults[setting.name] = setting.defaultValue;
            }
          });
          setModelSettings(defaults);
        } else {
          // Reset settings if model has no settings array
          setModelSettings({});
        }
      }
    } catch (error) {
        console.error("Failed to fetch full model details", error);
    }
  };

  const [modelSearch, setModelSearch] = useState("");
  
  // Filter Models
  const filteredModels = useMemo(() => {
    if (!modelSearch) return models;
    return models.filter(m => 
      m.name.toLowerCase().includes(modelSearch.toLowerCase()) || 
      m.provider.toLowerCase().includes(modelSearch.toLowerCase())
    );
  }, [models, modelSearch]);

  const handleModelSelect = (model: any) => {
      fetchFullModelDetails(model.slug);
  };

  const handleSettingsChange = (updatedSettings: Record<string, any>) => {
    setModelSettings(prev => ({ ...prev, ...updatedSettings }));
  };
  
  // Handle direct file upload triggers
  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
          Array.from(files).forEach(file => {
              const reader = new FileReader();
              reader.onloadend = () => {
                  setAttachedImages(prev => [...prev, reader.result as string]);
              };
              reader.readAsDataURL(file);
          });
      }
  };

  // Voice Input Handler
  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window)) {
      toast.error("Voice input is not supported in this browser.");
      return;
    }

    // If already listening, stop it properly
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      setIsListening(false);
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognitionRef.current = recognition; // Store in ref for later stopping
    
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      toast.info("Listening... Click again to stop.");
    };

    recognition.onresult = (event: any) => {
      // Only process final results to avoid duplication from interim updates
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        setPrompt(prev => {
           const trimmed = prev.trim();
           return trimmed ? trimmed + ' ' + finalTranscript : finalTranscript;
        });
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
      recognitionRef.current = null;
      if (event.error === 'no-speech') {
        toast.info("No speech detected. Try again.");
      } else {
        toast.error("Voice input failed: " + event.error);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognition.start();
  };

  // Magic Prompt Handler
  const handleMagicPrompt = async () => {
    if (!prompt.trim()) {
        toast.error("Please enter a prompt to enhance.");
        return;
    }
    
    setIsEnhancing(true);
    try {
        // 1. Find a text model to use (reuse existing if possible or fetch 'gpt-4o-mini' equivalent)
        // We'll try to find a cheap/fast text model from the list or fetch one.
        // For reliability, let's fetch 'gpt-4o-mini' directly or use the first available text model.
        let enhancerModel = models.find(m => m.slug.includes('gpt-4o') || m.type === 'text');
        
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
            { withCredentials: true }
        );

        if (runResponse.success && runResponse.output) {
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
             
             // Clean up quotes if present
             enhancedText = enhancedText.replace(/^"|"$/g, '').trim();
             
             setPrompt(enhancedText);
             toast.success("Prompt enhanced magically! âœ¨");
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
      axiosCancelTokenRef.current.cancel('Generation stopped by user');
      axiosCancelTokenRef.current = null;
    }
    
    // Remove any empty assistant messages (blank box fix)
    setMessages(prev => {
      const lastMsg = prev[prev.length - 1];
      if (lastMsg && lastMsg.role === 'assistant' && (!lastMsg.content || lastMsg.content === '')) {
        return prev.slice(0, -1); // Remove the empty last message
      }
      return prev;
    });
    
    setIsGenerating(false);
    setIsStreaming(false);
    toast.info("Generation stopped");
  };

  // Helper to get audio/video duration from URL for billing
  const getMediaDuration = (url: string, type: 'audio' | 'video'): Promise<number> => {
    return new Promise((resolve) => {
      const element = type === 'audio' ? new Audio() : document.createElement('video');
      element.src = url;
      element.onloadedmetadata = () => {
        const duration = element.duration;
        console.log(`[Billing] ${type} duration: ${duration}s`);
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

  const handleGenerate = async () => {
    if (!checkUser) {
        toast.error("Please login to continue.");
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
    
    // Process Pinned Contexts
    const pinnedText = pinnedContexts
        .filter(c => c.type === 'text' || c.type === 'code')
        .map(c => c.content)
        .join("\n\n");
            
    const pinnedImages = pinnedContexts
        .filter(c => c.type === 'image')
        .map(c => c.content);

    const effectivePrompt = pinnedText ? `[Context]:\n${pinnedText}\n\n[User]:\n${prompt}` : prompt;
    const allImages = [...attachedImages, ...pinnedImages];

    if (!effectivePrompt.trim() && allImages.length === 0) {
        toast.error("Please enter a prompt or upload an image.");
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
    
    // Add User Message
    const userMessage: Message = {
        role: "user",
        content: allImages.length > 0 ? { prompt: effectivePrompt, image: allImages[0], images: allImages } : effectivePrompt,
        type: activeTab,
        timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMessage]);
    
    // Clear Input immediately for better feel
    setPrompt("");
    setAttachedImages([]);
    setPinnedContexts([]);

    if (fileInputRef.current) fileInputRef.current.value = "";

    // Create chat EARLY if not exists - so history is saved even if user navigates away
    let currentChatId = activeChatId;
    if (!currentChatId && checkUser?.id) {
        try {
            let title = effectivePrompt.trim();
            if (!title) {
                title = activeTab === "image" ? "Image Generation" : 
                        activeTab === "audio" ? "Audio Generation" :
                        activeTab === "video" ? "Video Generation" : "New Chat";
            } else {
                title = title.length > 30 ? title.substring(0, 30) + "..." : title;
            }
            
            const newChat = await createMultiGenChat({
                user: checkUser.id,
                title: title,
                messages: [userMessage], // Just user message for now
                model: selectedModel.id, 
                isPinned: false
            });
            
            if (newChat) {
                currentChatId = newChat.id;
                setActiveChatId(newChat.id);
                setChats(prev => [newChat, ...prev]);
                
                // Update background generation chatId so banner navigates to correct chat
                if (backgroundGenIdRef.current) {
                    updateGenerationChatId(backgroundGenIdRef.current, newChat.id);
                }
            }
        } catch (err) {
            console.error("Failed to create early chat:", err);
        }
    }


    const requestPayload = {
        obj: {
            prompt: effectivePrompt,
            ...(activeTab === "text" && systemPrompt.trim() ? { systemPrompt: systemPrompt } : {}),
            image: allImages[0] || null,
            images: allImages,
            webSearchEnabled: webSearchEnabled && activeTab === "text", // Only for text models
        },
        settings: modelSettings,
        url: allImages[0] || null
    };

    // Use streaming for text models (OpenAI/OpenRouter providers)
    const shouldStream = activeTab === "text" && 
        (selectedModel.provider === "openai" || selectedModel.provider === "openrouter");

    try {
        if (shouldStream) {
            // Streaming text generation
            const assistantMessage: Message = {
                role: "assistant",
                content: "",
                type: "text",
                modelName: selectedModel.name,
                timestamp: Date.now()
            };
            
            // Add empty message that will be progressively updated
            setMessages(prev => [...prev, assistantMessage]);
            setIsStreaming(true); // Start streaming indicator
            
            // Create AbortController for cancellation
            abortControllerRef.current = new AbortController();
            
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModelStream/${selectedModel.id}`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(requestPayload),
                    credentials: 'include',
                    signal: abortControllerRef.current.signal, // For cancellation
                }
            );

            if (!response.ok) {
                const errorData = await response.json();
                toast.error(errorData.message || "Generation failed");
                setIsGenerating(false);
                setIsStreaming(false);
                // Remove the empty assistant message
                setMessages(prev => prev.slice(0, -1));
                return;
            }

            const reader = response.body?.getReader();
            const decoder = new TextDecoder();
            let accumulatedContent = "";
            let webSources: Array<{ title: string; url: string; snippet: string }> = [];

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
                                
                                if (data.error) {
                                    toast.error(data.error);
                                    setIsGenerating(false);
                                    setIsStreaming(false);
                                    return;
                                }

                                // Handle web search sources
                                if (data.type === 'sources' && data.sources) {
                                    webSources = data.sources;
                                    // Update message with sources
                                    setMessages(prev => {
                                        const newMessages = [...prev];
                                        const lastIdx = newMessages.length - 1;
                                        if (lastIdx >= 0 && newMessages[lastIdx].role === "assistant") {
                                            newMessages[lastIdx] = {
                                                ...newMessages[lastIdx],
                                                sources: webSources
                                            };
                                        }
                                        return newMessages;
                                    });
                                }
                                
                                if (data.content) {
                                    accumulatedContent += data.content;
                                    
                                    // Update the last message with accumulated content
                                    setMessages(prev => {
                                        const newMessages = [...prev];
                                        const lastIdx = newMessages.length - 1;
                                        if (lastIdx >= 0 && newMessages[lastIdx].role === "assistant") {
                                            newMessages[lastIdx] = {
                                                ...newMessages[lastIdx],
                                                content: accumulatedContent,
                                                sources: webSources.length > 0 ? webSources : newMessages[lastIdx].sources
                                            };
                                        }
                                        return newMessages;
                                    });
                                }
                                
                                if (data.done) {
                                    setIsGenerating(false);
                                    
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
            
            // Complete background generation notification
            if (backgroundGenIdRef.current) {
                const resultMessage: Message = {
                    role: "assistant",
                    content: accumulatedContent,
                    type: "text",
                    modelName: selectedModel.name,
                    timestamp: Date.now()
                };
                completeBackgroundGeneration(backgroundGenIdRef.current, resultMessage);
            }

            // Save chat history with final accumulated content
            const finalAssistantMessage: Message = {
                role: "assistant",
                content: accumulatedContent,
                type: "text",
                modelName: selectedModel.name,
                timestamp: Date.now()
            };

            // Save Chat History
            try {
                // Use currentChatId (which includes early-created chat) instead of activeChatId state
                if (currentChatId) {
                    const currentChat = chats.find(c => c.id === currentChatId);
                    let newTitle = undefined;
                    if (currentChat && (currentChat.title === "New Chat" || currentChat.title === "Untitled" || currentChat.title === "Image Generation") && effectivePrompt.trim()) {
                         newTitle = effectivePrompt.length > 30 ? effectivePrompt.substring(0, 30) + "..." : effectivePrompt;
                    }

                    const updatedMessages = [...messages, userMessage, finalAssistantMessage];
                    const updatePayload: any = { messages: updatedMessages };
                    if (newTitle) updatePayload.title = newTitle;

                    await updateMultiGenChat(currentChatId, updatePayload);
                    
                     setChats(prev => prev.map(c => 
                        c.id === currentChatId 
                            ? { ...c, messages: updatedMessages, ...(newTitle ? { title: newTitle } : {}), updatedAt: new Date().toISOString() }
                            : c
                    ));
                } else {
                    let title = effectivePrompt.trim();
                    if (!title) {
                        title = "New Chat";
                    } else {
                        title = title.length > 30 ? title.substring(0, 30) + "..." : title;
                    }
                    
                    const newChat = await createMultiGenChat({
                        user: checkUser.id,
                        title: title,
                        messages: [userMessage, finalAssistantMessage],
                        model: selectedModel.id, 
                        isPinned: false
                    });
                    
                    if (newChat) {
                        setActiveChatId(newChat.id);
                        setChats(prev => [newChat, ...prev]);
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
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(requestPayload),
                    credentials: 'include',
                    signal: abortControllerRef.current.signal,
                }
            );

            if (!response.ok) {
                const errorData = await response.json();
                const errorMessage = errorData.message || "Generation failed";
                toast.error(errorMessage);
                setIsGenerating(false);
                
                // Fail background generation notification
                if (backgroundGenIdRef.current) {
                    failBackgroundGeneration(backgroundGenIdRef.current, errorMessage);
                }
                return;
            }

            // Check if cancelled
            if (isCancelledRef.current) return;

            const reader = response.body?.getReader();
            if (!reader) {
                toast.error("Failed to read response");
                setIsGenerating(false);
                return;
            }

            const decoder = new TextDecoder();
            let previewUrl = "";
            let permanentUrl = "";
            let usageData: any = {};
            let assistantMessage: Message | null = null;

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                if (isCancelledRef.current) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split('\n');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        try {
                            const data = JSON.parse(line.slice(6));
                            
                            if (data.type === 'preview') {
                                // INSTANT: Show preview immediately
                                previewUrl = data.url;
                                usageData = data.usage || {};
                                
                                assistantMessage = {
                                    role: "assistant",
                                    content: previewUrl,
                                    type: activeTab,
                                    modelName: selectedModel.name,
                                    timestamp: Date.now()
                                };
                                setMessages(prev => [...prev, assistantMessage!]);
                                setIsGenerating(false);
                                console.log("[SSE] Preview shown instantly");
                            }
                            
                            if (data.type === 'permanent' && data.done) {
                                // Update with permanent URL for DB save
                                permanentUrl = data.url;
                                usageData = data.usage || usageData;
                                
                                // Update the message with permanent URL
                                if (assistantMessage) {
                                    assistantMessage = {
                                        ...assistantMessage,
                                        content: permanentUrl
                                    };
                                    
                                    // Update displayed message with permanent URL
                                    setMessages(prev => {
                                        const newMessages = [...prev];
                                        const lastIdx = newMessages.length - 1;
                                        if (lastIdx >= 0 && newMessages[lastIdx].role === "assistant") {
                                            newMessages[lastIdx] = { ...newMessages[lastIdx], content: permanentUrl };
                                        }
                                        return newMessages;
                                    });
                                }
                                console.log("[SSE] Permanent URL received for DB:", permanentUrl);
                            }

                            if (data.type === 'error') {
                                toast.error(data.error || "Generation failed");
                                setIsGenerating(false);
                                
                                // Fail background generation notification
                                if (backgroundGenIdRef.current) {
                                    failBackgroundGeneration(backgroundGenIdRef.current, data.error || "Generation failed");
                                }
                            }
                        } catch (e) {
                            // Ignore parse errors
                        }
                    }
                }
            }

            // Handle purchase after generation - get actual duration for audio/video
            if ((activeTab === 'audio' || activeTab === 'video') && (permanentUrl || previewUrl)) {
                // Get actual media duration for billing
                const mediaUrl = permanentUrl || previewUrl;
                const actualDuration = await getMediaDuration(mediaUrl, activeTab as 'audio' | 'video');
                usageData.duration = actualDuration;
                console.log(`[Billing] Using actual ${activeTab} duration: ${actualDuration}s`);
            }
            handlePurchase(selectedModel, usageData);

            // Save Chat History with PERMANENT URL
            if (assistantMessage && permanentUrl) {
                try {
                    // Use permanent URL for DB save
                    const messageToSave: Message = { ...assistantMessage, content: permanentUrl };
                    
                    // Use currentChatId (which includes early-created chat) instead of activeChatId state
                    if (currentChatId) {
                        const currentChat = chats.find(c => c.id === currentChatId);
                        let newTitle = undefined;
                        if (currentChat && (currentChat.title === "New Chat" || currentChat.title === "Untitled" || currentChat.title === "Image Generation") && effectivePrompt.trim()) {
                             newTitle = effectivePrompt.length > 30 ? effectivePrompt.substring(0, 30) + "..." : effectivePrompt;
                        }

                        // Get latest messages from state
                        const updatedMessages = [...messages, userMessage, messageToSave];
                        const updatePayload: any = { messages: updatedMessages };
                        if (newTitle) updatePayload.title = newTitle;

                        await updateMultiGenChat(currentChatId, updatePayload);
                        
                         setChats(prev => prev.map(c => 
                            c.id === currentChatId 
                                ? { ...c, messages: updatedMessages, ...(newTitle ? { title: newTitle } : {}), updatedAt: new Date().toISOString() }
                                : c
                        ));
                    } else {
                        let title = effectivePrompt.trim();
                        if (!title) {
                            title = activeTab === "image" ? "Image Generation" : 
                                    activeTab === "audio" ? "Audio Generation" :
                                    activeTab === "video" ? "Video Generation" : "New Chat";
                        } else {
                            title = title.length > 30 ? title.substring(0, 30) + "..." : title;
                        }
                        
                        const newChat = await createMultiGenChat({
                            user: checkUser.id,
                            title: title,
                            messages: [userMessage, messageToSave],
                            model: selectedModel.id, 
                            isPinned: false
                        });
                        
                        if (newChat) {
                            setActiveChatId(newChat.id);
                            setChats(prev => [newChat, ...prev]);
                            
                            // Update background generation chatId so banner navigates to correct chat
                            if (backgroundGenIdRef.current) {
                                updateGenerationChatId(backgroundGenIdRef.current, newChat.id);
                            }
                        }
                    }
                } catch (saveError) {
                    console.error("Failed to save chat history", saveError);
                }
            }
            
            // Complete background generation notification for media
            if (backgroundGenIdRef.current && assistantMessage) {
                completeBackgroundGeneration(backgroundGenIdRef.current, assistantMessage);
            }
        }
        
        setIsGenerating(false);

    } catch (error: any) {
        // Don't show error if user cancelled the request
        if (axios.isCancel(error) || isCancelledRef.current) {
            console.log("Generation cancelled by user");
            // Clear background generation on cancel
            if (backgroundGenIdRef.current) {
                clearBackgroundGeneration();
            }
            return;
        }
        // Handle fetch abort (for streaming)
        if (error.name === 'AbortError') {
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
            failBackgroundGeneration(backgroundGenIdRef.current, error.message || "Generation failed");
        }
        
        setIsGenerating(false);
        setIsStreaming(false);
    }
  };
  
  const handlePurchase = async (model: any, usage: any = {}) => {
    try {
      // Detect usage-based pricing by checking if pricing fields exist
      const hasUsageBasedPricing = Boolean(
        (model.type === 'text' && (model.inputTokenRate || model.outputTokenRate)) ||
        (model.type === 'image' && model.baseImageRate) ||
        ((model.type === 'audio' || model.type === 'video') && model.costPerSecond)
      );
      
      // Debug logging
      console.log('ðŸ” Model Data:', {
        type: model.type,
        inputTokenRate: model.inputTokenRate,
        outputTokenRate: model.outputTokenRate,
        baseImageRate: model.baseImageRate,
        costPerSecond: model.costPerSecond,
        hasUsageBasedPricing,
      });
      
      const endpoint = hasUsageBasedPricing 
        ? '/api/purchaseGenerateUsageBased'
        : '/api/purchaseGenerateText';
      
      console.log('ðŸŽ¯ Using endpoint:', endpoint);
      
      const requestBody = hasUsageBasedPricing
        ? { modelId: model.id, usage }
        : { modelId: model.id };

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
               
               // Show detailed cost info for usage-based pricing
               if (hasUsageBasedPricing && purchaseData.details?.costBreakdown) {
                 const { costBreakdown } = purchaseData.details;
                 let costInfo = `Cost: ${costBreakdown.totalCost} joules deducted`;
                 
                 // Add details based on model type
                //  if (costBreakdown.details?.inputTokens !== undefined) {
                //    costInfo += ` (${costBreakdown.details.inputTokens} in + ${costBreakdown.details.outputTokens} out tokens)`;
                //  } else if (costBreakdown.details?.width) {
                //    costInfo += ` (${costBreakdown.details.width}x${costBreakdown.details.height})`;
                //  } else if (costBreakdown.details?.duration) {
                //    costInfo += ` (${costBreakdown.details.duration}s)`;
                //  }
                 
                 toast.success(costInfo);
               }
           }
      } else if (purchaseData.status === "error") {
        // Only show error toast if it's a meaningful error (not just background failure)
        if (purchaseData.message?.includes("Insufficient")) {
          toast.error(purchaseData.message);
        }
      }
    } catch (err) {
        console.error("Purchase error", err);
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
  const handleMessageDownload = async (msg: Message) => {
    if (!msg.content) return;
    try {
        let url = typeof msg.content === 'string' ? msg.content : (msg.content as any)?.url || '';
        if (!url) {
            toast.error("No content to download");
            return;
        }
        
        const ext = msg.type === "image" ? (modelSettings?.output_format || "webp") : msg.type === "audio" ? "wav" : "mp4";
        const filename = `generated-${msg.type}-${Date.now()}.${ext}`;
        
        // For R2 URLs or external URLs, use the download proxy to bypass CORS
        if (url.includes('rentprompts.com') || url.includes('pub-') || url.includes('r2.')) {
            try {
                const proxyUrl = `/api/download-proxy?url=${encodeURIComponent(url)}`;
                const response = await fetch(proxyUrl);
                
                if (response.ok) {
                    const blob = await response.blob();
                    const blobUrl = window.URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = blobUrl;
                    link.download = filename;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    window.URL.revokeObjectURL(blobUrl);
                    toast.success('Download started!');
                    return;
                } else {
                    throw new Error('Proxy download failed');
                }
            } catch (e) {
                console.error('Proxy download error:', e);
                // Fallback: Open in new tab
                window.open(url, '_blank');
                toast.info("Right-click and 'Save As' to download");
                return;
            }
        }
        
        // For blob/data URLs, use direct download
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
  };

  // Use external prop control if provided, otherwise fallback to local message state
  const handleFullLayout = isChatActive; 

  const handleGenerateWrapper = async () => {
       if (onChatStart) onChatStart();
       await handleGenerate();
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
                 onUpdateChat={(chatId, newTitle) => {
                     setChats(prev => prev.map(c => c.id === chatId ? { ...c, title: newTitle } : c));
                 }}
            />
       )}
        
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col relative h-full overflow-hidden min-w-0">
            <div className="flex flex-col h-full w-full max-w-full relative overflow-hidden">
             <BackgroundBeams className="absolute inset-0 z-0 opacity-40" />
    
    {/* Feature Overlays */}
    <CommunityRemixGallery 
        isOpen={showRemixGallery} 
        onClose={() => setShowRemixGallery(false)}
        user={checkUser}
        onRemix={(prompt, model, genId) => {
            handleRemix(prompt, model, genId);
            // In a real app, we'd find the model object by ID/name
            toast.success(`Loaded remix using ${model}`);
            setShowRemixGallery(false);
        }}
    />
    <PromptBattleArena 
        isOpen={showBattleArena}
        onClose={() => setShowBattleArena(false)}
    />
        

    
             <div className="relative z-10 flex flex-col h-full w-full">
       
       {/* Back Button - Only visible in Chat Mode */}
       {handleFullLayout && (
            <div className="absolute top-8 left-4 z-50">
                <button 
                    onClick={onBack}
                    className="flex items-center gap-2 px-4 py-2 bg-secondary/80 hover:bg-secondary text-secondary-foreground rounded-full text-sm font-medium transition-colors shadow-sm backdrop-blur-sm border border-border/50"
                >
                    <ChevronDown className="w-4 h-4 rotate-90" />
                    Back
                </button>
            </div>
       )}

       {/* Open Chat Button - Only visible in Landing Mode */}
       {!handleFullLayout && (
            <div className="absolute top-20 right-0 z-50 animate-in fade-in slide-in-from-top-4 duration-500">
                <button 
                    onClick={() => {
                        if (onChatStart) onChatStart();
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-secondary/80 hover:bg-secondary text-secondary-foreground rounded-full text-sm font-medium transition-colors shadow-sm backdrop-blur-sm border border-border/50 group"
                >
                    <MessageSquare className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    Full Chat
                </button>
            </div>
       )}

       {/* Empty State / Hero Section - Full viewport height with centered content */}
       {!handleFullLayout && (
           <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center text-center p-4">
                <h1 className="text-4xl md:text-6xl font-bold mb-6 pb-2 bg-clip-text text-transparent bg-gradient-to-r from-primary via-purple-500 to-pink-600 animate-in fade-in zoom-in duration-500">
                    Magic Studio
                </h1>
                <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150">
                    Unleash your creativity. Generate stunning text, images, music, and videos with simple prompts.
                </p>
                
                {/* Prompt Box integrated into hero for landing view */}
                <div className="w-full max-w-3xl animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300">
                  <div className="bg-card/80 backdrop-blur-md border border-primary/20 rounded-[2rem] shadow-2xl overflow-visible relative transition-all duration-300 hover:shadow-primary/10 hover:border-primary/30 group">
                    <div className="px-2 py-0.5 relative z-10">
                        <textarea 
                            ref={landingTextareaRef}
                            placeholder={`Describe the ${activeTab} content you want to generate...`}
                            className="w-full min-h-[40px] max-h-[300px] bg-transparent border-none outline-none focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none text-lg resize-none p-1.5 pr-10 placeholder:text-muted-foreground/50 custom-scrollbar shadow-none dark:shadow-none overflow-y-auto"
                            style={{ boxShadow: "none" }}
                            value={prompt}
                            onInput={(e) => adjustTextareaHeight(e.target as HTMLTextAreaElement)}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleGenerateWrapper();
                                }
                            }}
                        />
                        
                        {/* Magic Prompt Button (Inside Textarea) */}
                        <div className="absolute top-2 right-2">
                            <button
                                onClick={handleMagicPrompt}
                                disabled={isEnhancing || !prompt.trim()}
                                className={cn(
                                    "p-1.5 rounded-full transition-all duration-200 group/magic",
                                    isEnhancing
                                        ? "bg-violet-500/20 text-violet-600"
                                        : "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-muted-foreground hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:text-violet-600"
                                )}
                                title="Enhance prompt with AI"
                            >
                                <Sparkles className={cn("w-3.5 h-3.5", isEnhancing && "animate-spin")} />
                            </button>
                        </div>
                        
                        {/* Voice & Magic Buttons (Inside Textarea) */}

                        {/* Pinned Contexts */}
                        {pinnedContexts.length > 0 && (
                             <div className="flex flex-wrap gap-2 mb-2 px-1">
                                {pinnedContexts.map((ctx, idx) => (
                                    <div key={idx} className="flex items-center gap-2 bg-secondary/50 rounded-lg p-1.5 pr-1 border border-border/50 text-xs">
                                        {ctx.type === 'image' ? <ImageIcon className="w-3 h-3 text-purple-500" /> : <Type className="w-3 h-3 text-blue-500" />}
                                        <span className="max-w-[150px] truncate">{ctx.content.substring(0, 20)}...</span>
                                        <button onClick={() => setPinnedContexts(prev => prev.filter(p => p !== ctx))} className="p-0.5 hover:text-destructive transition-colors opacity-60 hover:opacity-100">
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                             </div>
                        )}
                        
                        {/* Attached Images */}
                        {attachedImages.length > 0 && (
                            <div className="flex gap-2 overflow-x-auto p-1 mb-2 custom-scrollbar">
                                {attachedImages.map((img, idx) => (
                                    <div key={idx} className="relative inline-block group/image flex-shrink-0">
                                        <img src={img} alt="Reference" className="h-16 w-16 object-cover rounded-lg border border-border shadow-sm" />
                                        <button 
                                            onClick={() => setAttachedImages(prev => prev.filter((_, i) => i !== idx))}
                                            className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-1 shadow-md opacity-0 group-hover/image:opacity-100 transition-opacity duration-200"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>



                    {/* Style Presets List (Image/Video Only) - Using Extracted Component */}
                    {(activeTab === 'image' || activeTab === 'video') && (
                        <StyleSelector 
                            prompt={prompt}
                            onApplyStyle={(newPrompt, styleLabel) => {
                                setPrompt(newPrompt);
                                toast.success(`Applied ${styleLabel} style`);
                            }}
                        />
                    )}

                    {/* Bottom Toolbar */}
                    <div className="flex items-center justify-between gap-2 py-1.5 px-4 bg-secondary/30 rounded-b-[2rem]">
                        <div className="flex items-center gap-1.5 flex-wrap">
                            {/* Add Button Menu (Uploads etc) */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className="flex items-center justify-center w-8 h-8 rounded-full bg-secondary/80 hover:bg-secondary border border-border/50 transition-all hover:scale-105">
                                        <Plus className="w-4 h-4 text-foreground" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start" className="w-48">
                                    <DropdownMenuItem 
                                        onSelect={() => fileInputRef.current?.click()}
                                        disabled={!selectedModel || !(selectedModel.imageinput || selectedModel.imageinputopt)}
                                        className="cursor-pointer gap-2"
                                    >
                                        <ImageIcon className="w-4 h-4" />
                                        <span>Upload Image</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            {/* Hidden File Input */}
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                accept="image/*"
                                multiple
                                onChange={onFileChange}
                                disabled={!selectedModel || !(selectedModel.imageinput || selectedModel.imageinputopt)}
                            />
                            
                            {/* Surprise Me Button */}
                            <button
                                onClick={handleSurpriseMe}
                                className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium bg-gradient-to-r from-pink-500/10 to-orange-500/10 text-pink-600 border border-pink-500/20 hover:from-pink-500/20 hover:to-orange-500/20 transition-all hover:scale-105"
                                title="Get a random creative prompt"
                            >
                                <Shuffle className="w-3 h-3" />
                                <span className="hidden sm:inline">Surprise</span>
                            </button>
                            
                            {/* Divider Removed */}
                            
                            {/* Image Pill (only visible when image is added) */}
                            {attachedImages.length > 0 && (
                                <div className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                                    <ImageIcon className="w-3 h-3" />
                                    <span>{attachedImages.length} Image{attachedImages.length > 1 ? 's' : ''}</span>
                                    <button 
                                        onClick={() => setAttachedImages([])}
                                        className="ml-0.5 -top-1 -right-1 hover:bg-emerald-500/20 rounded-full p-0.5 transition-colors"
                                    >
                                        <X className="w-2.5 h-2.5" />
                                    </button>
                                </div>
                            )}

                            {/* System Prompt - Only for Text Generation */}
                            {activeTab === "text" && (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button 
                                            className={cn(
                                                "flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium transition-all",
                                                systemPrompt.trim() 
                                                    ? "bg-violet-500/10 text-violet-600 border border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400 dark:border-violet-500/20" 
                                                    : "bg-secondary/60 text-muted-foreground border border-border/50 hover:bg-secondary hover:text-foreground hover:border-border"
                                            )}
                                        >
                                            <MessageSquare className="w-3 h-3" />
                                            <span>System</span>
                                            {systemPrompt.trim() && <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />}
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="w-[340px] p-0" align="start" sideOffset={8}>
                                        <div className="px-4 py-3 border-b border-border/50 bg-gradient-to-r from-violet-500/5 to-transparent">
                                            <div className="flex items-center gap-2">
                                                <div className="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center">
                                                    <MessageSquare className="w-3.5 h-3.5 text-violet-500" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold">System Prompt</p>
                                                    <p className="text-[11px] text-muted-foreground">Define AI behavior and context</p>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-3">
                                            <textarea
                                                value={systemPrompt}
                                                onChange={(e) => setSystemPrompt(e.target.value)}
                                                placeholder="You are a helpful assistant..."
                                                className="w-full h-[100px] p-3 text-sm rounded-lg bg-secondary/30 border border-border/50 focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500/50 resize-none placeholder:text-muted-foreground/50 transition-all"
                                            />
                                            <div className="flex items-center justify-between mt-2 px-1">
                                                <span className="text-[10px] text-muted-foreground/70">
                                                    {systemPrompt.length > 0 ? `${systemPrompt.length} chars` : "Optional"}
                                                </span>
                                                {systemPrompt.trim() && (
                                                    <button
                                                        onClick={() => setSystemPrompt("")}
                                                        className="text-[10px] text-muted-foreground hover:text-destructive transition-colors"
                                                    >
                                                        Clear
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            )}

                            {/* Divider */}
                            {/* <div className="w-px h-5 bg-border/50 mx-1" /> */}

                            {/* Generation Type Selector */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-semibold bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15 transition-all">
                                        {React.createElement(tabs.find(t => t.id === activeTab)?.icon || Type, { className: "w-3 h-3" })}
                                        <span className="hidden sm:inline">{tabs.find(t => t.id === activeTab)?.label}</span>
                                        <ChevronDown className="w-3 h-3 opacity-60" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-48" align="start" sideOffset={8}>
                                    <DropdownMenuLabel className="text-xs text-muted-foreground">Generation Type</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    {tabs.map(tab => {
                                        const Icon = tab.icon;
                                        return (
                                            <DropdownMenuItem 
                                                key={tab.id} 
                                                onClick={() => setActiveTab(tab.id as GenerationType)}
                                                className={cn("cursor-pointer flex items-center gap-2", activeTab === tab.id && "bg-primary/10 text-primary font-medium")}
                                            >
                                                <Icon className="w-4 h-4" />
                                                {tab.label}
                                            </DropdownMenuItem>
                                        )
                                    })}
                                </DropdownMenuContent>
                            </DropdownMenu>

                            {/* Model Selector Pill */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <button className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium bg-secondary/60 text-foreground border border-border/50 hover:bg-secondary hover:border-border transition-all max-w-[140px]">
                                        {selectedModel ? (
                                            <>
                                                <span className="truncate">{selectedModel.name}</span>
                                                {/* {selectedModel.cost === 0 && <span className="shrink-0 text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1 rounded">Free</span>} */}
                                            </>
                                        ) : (
                                            <span className="text-muted-foreground">Select Model</span>
                                        )}
                                        <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-64 p-0" align="start" sideOffset={8}>
                                    <div className="p-2 border-b">
                                        <div className="relative">
                                            <Search className="absolute left-2 top-1.5 h-3.5 w-3.5 text-muted-foreground" />
                                            <input
                                                className="w-full bg-secondary/50 rounded-md py-1 pl-7 pr-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary/20 placeholder:text-muted-foreground/50"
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
                                        <DropdownMenuLabel className="text-xs text-muted-foreground">Available Models</DropdownMenuLabel>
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
                                            filteredModels.map(m => {
                                                // Debug all models
                                                console.log('ðŸ” Debug Model in List:', { 
                                                    name: m.name, 
                                                    type: m.type, 
                                                    baseImageRate: m.baseImageRate,
                                                    inputTokenRate: m.inputTokenRate,
                                                    outputTokenRate: m.outputTokenRate,
                                                    costPerSecond: m.costPerSecond
                                                });
                                                
                                                return (
                                                <DropdownMenuItem 
                                                    key={m.id} 
                                                    onClick={() => handleModelSelect(m)}
                                                    className={cn("cursor-pointer flex items-center justify-between py-2", selectedModel?.id === m.id && "bg-primary/5")}
                                                >
                                                    <div className="flex flex-col min-w-0">
                                                        <span className="font-medium text-sm truncate">{m.name}</span>
                                                        <span className="text-[10px] text-muted-foreground">{m.provider}</span>
                                                    </div>
                                                    
                                                    {/* Dynamic Pricing Display - Prioritize Usage Based */}
                                                    {m.type === 'text' && (m.inputTokenRate || m.outputTokenRate) ? (
                                                        <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                                            <Image
                                                                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                                                alt="Joules"
                                                                width={10} 
                                                                height={10}
                                                                className="object-contain"
                                                            />
                                                            <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                                                {m.outputTokenRate || m.inputTokenRate}/1K
                                                            </span>
                                                        </div>
                                                    ) : m.type === 'image' && m.baseImageRate ? (
                                                        <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                                            <Image
                                                                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                                                alt="Joules" 
                                                                width={10}
                                                                height={10}
                                                                className="object-contain"
                                                            />
                                                            <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                                                {m.baseImageRate}/img
                                                            </span>
                                                        </div>
                                                    ) : (m.type === 'audio' || m.type === 'video') && m.costPerSecond ? (
                                                        <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                                            <Image
                                                                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                                                alt="Joules"
                                                                width={10}
                                                                height={10}
                                                                className="object-contain"
                                                            />
                                                            <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                                                                {m.costPerSecond}/sec
                                                            </span>
                                                        </div>
                                                    ) : m.cost === 0 ? (
                                                        <span className="shrink-0 text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded-full">Free</span>
                                                    ) : (
                                                        <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
                                                            <Image 
                                                                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                                                alt="Joules"
                                                                width={10}
                                                                height={10}
                                                                className="object-contain"
                                                            />
                                                            <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">{m.cost}</span>
                                                        </div>
                                                    )}
                                                </DropdownMenuItem>
                                                )
                                            })
                                        )}
                                    </div>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            {/* Settings Pill */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild disabled={!selectedModel || !selectedModel?.settings || Object.keys(selectedModel?.settings || {}).length === 0}>
                                    <button 
                                        className={cn(
                                            "flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium transition-all",
                                            selectedModel && selectedModel?.settings && Object.keys(selectedModel?.settings || {}).length > 0
                                                ? "bg-secondary/60 text-muted-foreground border border-border/50 hover:bg-secondary hover:text-foreground hover:border-border"
                                                : "bg-secondary/30 text-muted-foreground/50 border border-transparent cursor-not-allowed opacity-50"
                                        )}
                                        disabled={!selectedModel || !selectedModel?.settings || Object.keys(selectedModel?.settings || {}).length === 0}
                                    >
                                        <Settings2 className="w-3 h-3" />
                                        <span className="hidden sm:inline">Settings</span>
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-[300px] p-0" align="start" sideOffset={8}>
                                    <div className="px-4 py-3 border-b border-border/50 bg-gradient-to-r from-secondary/50 to-transparent">
                                        <p className="text-sm font-semibold">Model Settings</p>
                                        <p className="text-[11px] text-muted-foreground mt-0.5">{selectedModel?.name}</p>
                                    </div>
                                    {!selectedModel?.settings ? (
                                        <div className="p-4 text-sm text-muted-foreground text-center">No settings available</div>
                                    ) : (
                                        <div className="p-3 max-h-[350px] overflow-y-auto">
                                            <ModelSettings 
                                                settings={modelSettings}
                                                model={selectedModel}
                                                onSettingsChange={handleSettingsChange}
                                                showAdvancedSettings={true}
                                                compact={true}
                                            />
                                        </div>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>

                        {/* Send Button */}
                        {/* Send Button Group */}
                        <div className="flex items-center gap-1.5 pl-2 ">
                             {/* Voice Button */}
                             <button
                                onClick={handleVoiceInput}
                                className={cn(
                                    "flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 hover:scale-105",
                                    isListening 
                                        ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/20" 
                                        : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
                                )}
                                title="Speak to type"
                            >
                                {isListening ? <Volume2 className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                            </button>



                            {/* Send Button */}
                            <button
                                onClick={handleGenerateWrapper}
                                disabled={isGenerating || (!prompt.trim() && attachedImages.length === 0) || !selectedModel}
                                className={cn(
                                    "flex items-center justify-center w-9 h-9 rounded-full transition-all duration-200 shrink-0 ml-0.5",
                                    isGenerating || (!prompt.trim() && attachedImages.length === 0) || !selectedModel
                                        ? "bg-secondary/50 text-muted-foreground/50 cursor-not-allowed"
                                        : "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-105 active:scale-95"
                                )}
                            >
                                {isGenerating ? <Zap className="w-4 h-4 animate-pulse" /> : <Send className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>
                  </div>
                </div>

                {/* Prompt Suggestions Section - Using Extracted Component */}
                <PromptSuggestions 
                    activeTab={activeTab} 
                    onSelect={(prompt) => setPrompt(prompt)} 
                />
           </div>
       )}

       {/* Chat History Area - Using Extracted MessageList Component */}
       {handleFullLayout && (
        <MessageList 
            messages={messages}
            isGenerating={isGenerating}
            isStreaming={isStreaming}
            setPrompt={setPrompt}
            setAttachedImages={setAttachedImages}
            setPinnedContexts={setPinnedContexts}
            handlePublishClick={handlePublishClick}
            handleMessageDownload={handleMessageDownload}
            modelSettings={modelSettings}
            scrollToBottomRef={scrollToBottomRef}

        />
       )}
       
       {/* Prompt Box Area - Using Extracted ChatInputArea */}
       {handleFullLayout && (
            <ChatInputArea 
                prompt={prompt}
                setPrompt={setPrompt}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                isGenerating={isGenerating}
                handleGenerateWrapper={handleGenerateWrapper}
                handleStopGeneration={handleStopGeneration}
                handleMagicPrompt={handleMagicPrompt}
                isEnhancing={isEnhancing}
                pinnedContexts={pinnedContexts}
                setPinnedContexts={setPinnedContexts}
                attachedImages={attachedImages}
                setAttachedImages={setAttachedImages}
                selectedModel={selectedModel}
                modelSettings={modelSettings}
                handleSettingsChange={(settings) => setModelSettings(settings)}
                loadingModels={loadingModels}
                filteredModels={filteredModels}
                handleModelSelect={handleModelSelect}
                modelSearch={modelSearch}
                setModelSearch={setModelSearch}
                handleSurpriseMe={handleSurpriseMe}
                handleVoiceInput={handleVoiceInput}
                isListening={isListening}
                setShowBattleArena={setShowBattleArena}
                setShowRemixGallery={setShowRemixGallery}
                systemPrompt={systemPrompt}
                setSystemPrompt={setSystemPrompt}
                webSearchEnabled={webSearchEnabled}
                setWebSearchEnabled={setWebSearchEnabled}
                fileInputRef={fileInputRef}
                onFileChange={onFileChange}
                chatTextareaRef={chatTextareaRef}
                adjustTextareaHeight={adjustTextareaHeight}
                tabs={[
                    { id: 'text', label: 'Text', icon: Type },
                    { id: 'image', label: 'Image', icon: ImageIcon },
                    { id: 'audio', label: 'Audio', icon: Music },
                    { id: 'video', label: 'Video', icon: Video }
                ]}
                className={messages.length === 0 
                    ? "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" 
                    : "flex-none mb-4 pt-2"
                }
            />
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
    </div>
    </div>
    </div>
    </div>
  );
};










// "use client";

// import React, { useState, useEffect, useRef, useMemo } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import { surprisePromptsData } from './surprisePromptsData';
// import { 

//   ImageIcon, 
//   Type, 
//   Palette, 
//   Plus,
//   Send,
//   Loader2,
//   Mic,
//   Volume2,
//   Zap,
//   MoreVertical,
//   HelpCircle,
//   Settings,
//   Swords, 
//   LayoutGrid,
//   Music,
//   Video,
//   Sparkles,
//   Copy,
//   Download,
//   MessageSquare,
//   ChevronDown,
//   Shuffle,
//   RefreshCw,
//   Wand2,
//   Play,
//   Pause,
//   ExternalLink,
//   Pin,
//   Pencil,
//   Share2,
//   Upload,
//   Search,
//   X,
//   Settings2,
//   Bookmark,
//   SplitSquareHorizontal as LucideSplitSquareHorizontal,
//   Globe
// } from "lucide-react";
// import { cn } from "@/lib/utils";
// import { fetchModelBySlug, fetchModelsByType } from "@/services/models/modelServices";
// import ModelSettings from "@/components/ModelSettings";
// import ImageUploader from "@/components/ui/ImageUploader";
// import { Textarea } from "@/components/ui/textarea";
// import { toast } from "sonner";
// import axios from "axios";
// import { useRouter, useSearchParams } from "next/navigation";
// import { MultiGenHistorySidebar } from "./MultiGenHistorySidebar";
// import { getMultiGenChats, getMultiGenChatById, createMultiGenChat, updateMultiGenChat, deleteMultiGenChat, MultiGenChat } from "@/services/chats/multiGenChatServices";
// import { useSetCoinBalance } from "@/lib/userStore";
// import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
// import Image from "next/image";
// import ReactMarkdown from "react-markdown";
// import rehypeSanitize from "rehype-sanitize";
// import remarkGfm from "remark-gfm";
// import { TextOutputFormatter } from "@/components/generate/TextOutputFormatter";
// import { SaveMediaButton } from "@/components/SaveMediaButton";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuTrigger,
//   DropdownMenuLabel,
//   DropdownMenuSeparator
// } from "@/components/ui/dropdown-menu";
// import { BackgroundBeams } from "@/components/ui/background-beams";
// import { CommunityRemixGallery } from "./CommunityRemixGallery";
// import { PromptBattleArena } from "./PromptBattleArena";
// import { PublishModal } from "@/components/ui/PublishModal";
// import { ComparisonSlider, ComparisonItem } from "@/components/generate/ComparisonSlider";


// export type GenerationType = "text" | "image" | "audio" | "video";

// export interface Message {
//     role: "user" | "assistant";
//     content: any; // string for text, url/base64 for media
//     type: GenerationType;
//     modelName?: string;
//     timestamp: number;
//     attachments?: string[];
// }

// const tabs = [
//   { id: "text", label: "Text Generation", icon: Type },
//   { id: "image", label: "Text to Image", icon: ImageIcon },
//   { id: "audio", label: "Text to Audio", icon: Music },
//   { id: "video", label: "Text to Video", icon: Video },
// ];

// interface MultiGenChatbotProps {
//     isChatActive?: boolean;
//     onChatStart?: () => void;
//     onBack?: () => void;
//     onTabChange?: (setTab: (tab: GenerationType) => void) => void;
// }

// export const MultiGenChatbot = ({ isChatActive = false, onChatStart, onBack, onTabChange }: MultiGenChatbotProps) => {
//   const [activeTab, setActiveTab] = useState<GenerationType>("image");
//   const [models, setModels] = useState<any[]>([]);
//   const [selectedModel, setSelectedModel] = useState<Model | null>(null);
//   const [loadingModels, setLoadingModels] = useState(false);
//   const [pinnedContexts, setPinnedContexts] = useState<PinnedContext[]>([]);
//   const [showRemixGallery, setShowRemixGallery] = useState(false);
//   const [showBattleArena, setShowBattleArena] = useState(false);
//   const [showPublishModal, setShowPublishModal] = useState(false);
//   const [publishData, setPublishData] = useState<any>(null);

//     // Comparison State
//     const [comparisonItems, setComparisonItems] = useState<ComparisonItem[]>([]);
//     const [showComparison, setShowComparison] = useState(false);

//     const handleAddToComparison = (msg: Message, idx: number) => {
//         // Find prompt from previous user message
//         let prompt = "Prompt unavailable";
//         if (idx > 0 && messages[idx - 1] && messages[idx - 1].role === 'user') {
//              const userContent = messages[idx - 1].content;
//              prompt = typeof userContent === 'object' ? userContent.prompt : userContent;
//         }

//         const item: ComparisonItem = {
//             id: msg.timestamp.toString(),
//             url: msg.content,
//             prompt: prompt,
//             modelName: msg.modelName,
//             createdAt: msg.timestamp
//         };

//         const isAlreadySelected = comparisonItems.find(i => i.id === item.id);

//         if (isAlreadySelected) {
//             setComparisonItems(prev => prev.filter(i => i.id !== item.id));
//             toast.info("Removed from comparison");
//             return;
//         }

//         if (comparisonItems.length === 0) {
//             setComparisonItems([item]);
//             toast.info("Select a second image to compare", {
//                 icon: <LucideSplitSquareHorizontal className="w-4 h-4" />,
//                 duration: 4000
//             });
//             return;
//         }

//         if (comparisonItems.length === 1) {
//             setComparisonItems(prev => [...prev, item]);
//             setShowComparison(true);
//             return;
//         }
        
//         // Edge case: multiple items somehow selected
//         setComparisonItems([item]);
//         toast.info("Starting new comparison set");
//     };


//   // Generation State
//   const [prompt, setPrompt] = useState("");
//   const [systemPrompt, setSystemPrompt] = useState("");
//   const [attachedImages, setAttachedImages] = useState<string[]>([]);
//   const [modelSettings, setModelSettings] = useState<Record<string, any>>({});
//   const [showAdvanced, setShowAdvanced] = useState(false);
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [checkUser, setCheckUser] = useState<any>(null);

//   // Chat History State
//   const [chats, setChats] = useState<MultiGenChat[]>([]);
//   const [activeChatId, setActiveChatId] = useState<string | null>(null);
//   const [isLoadingChats, setIsLoadingChats] = useState(false);
//   const [isSidebarOpen, setIsSidebarOpen] = useState(true);

//   // Load chats
//   const loadChats = async () => {
//       if (!checkUser?.id) return;
//       setIsLoadingChats(true);
//       try {
//           const chatData = await getMultiGenChats(checkUser.id);
//           setChats(chatData.docs || []);
//       } catch (error) {
//           console.error("Failed to load chats", error);
//           toast.error("Failed to load history");
//       } finally {
//           setIsLoadingChats(false);
//       }
//   };

//   useEffect(() => {
//       if (checkUser?.id) {
//           loadChats();
//       }
//   }, [checkUser]);

//   const handleSelectChat = async (chat: MultiGenChat) => {
//       setActiveChatId(chat.id);
//       // Optimistic set from list
//       setMessages(chat.messages || []);
      
//       // Fetch full details to ensure all content (especially deep nested or large fields) matches
//       try {
//           const fullChat = await getMultiGenChatById(chat.id);
//           if (fullChat?.messages) {
//               setMessages(fullChat.messages);
//           }
//       } catch(err) {
//           console.error("Failed to fetch full chat details", err);
//       }
      
//       // Ensure we are in chat mode logic if triggered somehow
//       if (onChatStart) onChatStart();
//   };

//   const handleNewChat = () => {
//       setActiveChatId(null);
//       setMessages([]);
//       setPrompt("");
//       setAttachedImages([]);
//       setPinnedContexts([]);
//   };

//   const handleDeleteChat = async (chatId: string) => {
//       try {
//           await deleteMultiGenChat(chatId);
//           setChats(prev => prev.filter(c => c.id !== chatId));
//           if (activeChatId === chatId) {
//               handleNewChat();
//           }
//           toast.success("Chat deleted");
//       } catch (error) {
//           console.error("Failed to delete chat", error);
//           toast.error("Failed to delete chat");
//       }
//   };

//   // Handle Community Remix
//   const handleRemix = async (prompt: string, modelName: string, generationId: string) => {
//     setPrompt(prompt);
    
//     // Track the remix to reward creator
//     try {
//       const { trackRemix } = await import('@/services/community/communityServices');
//       await trackRemix(generationId);
//     } catch (error) {
//       console.error('Failed to track remix:', error);
//       // Don't block UI if tracking fails
//     }
//   };

//   const handleImageRemix = (imageUrl: string) => {
//       // Placeholder for future image-to-image or image context feature
//       toast.info("Image remix coming soon");
//   };

//   const handlePublishClick = (msg: Message) => {
//       if (!msg.content || typeof msg.content !== 'string') return; // Only support string content (url) for now
//       setPublishData({
//           prompt: msg.role === 'assistant' ? 
//              (messages[messages.indexOf(msg)-1]?.content?.prompt || messages[messages.indexOf(msg)-1]?.content) // Try to get prompt from previous user msg
//              : "", 
//           image: msg.content,
//           modelId: selectedModel?.id,
//           modelName: msg.modelName
//       });
//       setShowPublishModal(true);
//   };
  
//   // New Engagement States
//   const [isListening, setIsListening] = useState(false);
//   const [isEnhancing, setIsEnhancing] = useState(false);
  
//   // Style Presets Definition
//   interface StylePreset {
//     id: string;
//     label: string;
//     value: string;
//     color: string;
//     icon?: any;
//   }
  
//   const stylePresets: StylePreset[] = [
//     { id: 'cinematic', label: 'Cinematic', value: ', cinematic lighting, 8k, realistic, detailed, intense emotion, dramatic atmosphere', color: 'from-amber-500/20 to-orange-600/20' },
//     { id: 'anime', label: 'Anime', value: ', anime style, studio ghibli, vibrant colors, cel shaded, detailed background', color: 'from-pink-500/20 to-rose-600/20' },
//     { id: '3d', label: '3D Render', value: ', 3d render, unreal engine 5, octane render, ray tracing, hyper realistic', color: 'from-blue-500/20 to-cyan-600/20' },
//     { id: 'painting', label: 'Oil Painting', value: ', oil painting style, brush strokes, canvas texture, artistic, masterpiece', color: 'from-emerald-500/20 to-green-600/20' },
//     { id: 'cyberpunk', label: 'Cyberpunk', value: ', cyberpunk, neon lights, futuristic city, high tech, synthwave, dark atmosphere', color: 'from-violet-500/20 to-purple-600/20' },
//     { id: 'photo', label: 'Photography', value: ', photorealistic, 35mm, bokeh, sharp focus, professional photography', color: 'from-slate-500/20 to-gray-600/20' },
//   ];

//   // Prompt Suggestions - Curated prompts for quick start
//   interface PromptSuggestion {
//     id: string;
//     prompt: string;
//     category: GenerationType;
//     emoji: string;
//     gradient: string;
//   }

//   const promptSuggestions: PromptSuggestion[] = [
//     // Image Prompts
//     { id: 'img1', prompt: 'A majestic dragon flying over a misty mountain at sunset, epic fantasy art', category: 'image', emoji: '🐉', gradient: 'from-orange-500/20 to-red-600/20' },
//     { id: 'img2', prompt: 'Futuristic cyberpunk city street at night with neon signs and flying cars', category: 'image', emoji: '🌃', gradient: 'from-purple-500/20 to-pink-600/20' },
//     { id: 'img3', prompt: 'Cute corgi puppy wearing a tiny astronaut suit floating in space', category: 'image', emoji: '🚀', gradient: 'from-blue-500/20 to-cyan-600/20' },
//     // { id: 'img4', prompt: 'Serene Japanese zen garden with cherry blossoms and a koi pond', category: 'image', emoji: '🌸', gradient: 'from-pink-500/20 to-rose-600/20' },
//     // { id: 'img5', prompt: 'Photorealistic portrait of a wise old wizard with glowing magical staff', category: 'image', emoji: '🧙', gradient: 'from-indigo-500/20 to-violet-600/20' },
//     // Video Prompts
//     { id: 'vid1', prompt: 'Cinematic drone shot flying through ancient ruins overgrown with vegetation', category: 'video', emoji: '🎬', gradient: 'from-emerald-500/20 to-green-600/20' },
//     { id: 'vid2', prompt: 'Timelapse of northern lights dancing over a frozen lake', category: 'video', emoji: '🌌', gradient: 'from-teal-500/20 to-cyan-600/20' },
//     { id: 'vid3', prompt: 'Slow motion coffee being poured into a glass cup with cream swirling', category: 'video', emoji: '☕', gradient: 'from-amber-500/20 to-yellow-600/20' },
//     // Text Prompts
//     { id: 'txt1', prompt: 'Write a compelling product description for an innovative smart water bottle', category: 'text', emoji: '✍️', gradient: 'from-slate-500/20 to-gray-600/20' },
//     { id: 'txt2', prompt: 'Create a short bedtime story about a brave little mouse who saves the forest', category: 'text', emoji: '📖', gradient: 'from-amber-500/20 to-orange-600/20' },
//     { id: 'txt3', prompt: 'Generate 5 creative marketing taglines for an eco-friendly fashion brand', category: 'text', emoji: '💡', gradient: 'from-yellow-500/20 to-lime-600/20' },
//     // Music Prompts
//     { id: 'mus1', prompt: 'Lo-fi hip hop beat with vinyl crackle, perfect for studying and relaxation', category: 'audio', emoji: '🎵', gradient: 'from-violet-500/20 to-purple-600/20' },
//     { id: 'mus2', prompt: 'Epic orchestral trailer music with powerful drums and dramatic strings', category: 'audio', emoji: '🎻', gradient: 'from-red-500/20 to-rose-600/20' },
//     { id: 'mus3', prompt: 'Upbeat tropical house track with summer vibes and catchy melody', category: 'audio', emoji: '🏝️', gradient: 'from-cyan-500/20 to-blue-600/20' },
//   ];

//   // Surprise Me - Random prompt generator (using imported static data)
//   const handleSurpriseMe = () => {
//     // Basic implementation - pick random from static imported list
//     const prompts = surprisePromptsData[activeTab as keyof typeof surprisePromptsData]; 
//     if (prompts && prompts.length > 0) {
//         const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
//         setPrompt(randomPrompt);

//     } else {
//         toast.error("No surprise prompts available for this category.");
//     }
//   };
  
//   const setCoinBalance = useSetCoinBalance();
//     const fileInputRef = useRef<HTMLInputElement>(null);
//     const landingTextareaRef = useRef<HTMLTextAreaElement>(null);
//     const chatTextareaRef = useRef<HTMLTextAreaElement>(null);

//     const adjustTextareaHeight = (element: HTMLTextAreaElement | null) => {
//         if (!element) return;
//         element.style.height = 'auto';
//         element.style.height = `${element.scrollHeight}px`;
//     };

//     useEffect(() => {
//         adjustTextareaHeight(landingTextareaRef.current);
//         adjustTextareaHeight(chatTextareaRef.current);
//     }, [prompt, activeTab]);


//   // Expose setActiveTab to parent
//   useEffect(() => {
//     if (onTabChange) {
//       onTabChange(setActiveTab);
//     }
//   }, [onTabChange]);

//   // Fetch User
//   useEffect(() => {
//     const fetchUser = async () => {
//       try {
//         const res = await fetch(
//           `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
//           { credentials: "include" }
//         );
//         if (res.ok) {
//           const data = await res.json();
//           setCheckUser(data.data);
//         }
//       } catch (err) {
//         console.error("Failed to fetch user:", err);
//       }
//     };
//     fetchUser();
//   }, []);

//   // Fetch Models when Tab Changes
//   useEffect(() => {
//     const loadModels = async () => {
//         setLoadingModels(true);
//         // Don't fully reset models immediately to avoid flickering if possible, 
//         // but simple reset is safer for now.
//         setModels([]);
//         setSelectedModel(null);
//         // setMessages([]); // PERSIST HISTORY: Don't clear messages on tab change
//         setPrompt("");
//         setAttachedImages([]);
//         setModelSettings({});
        
//         try {
//           // Fetch with limit 100 to get "all" models as requested
//           const res = await fetchModelsByType(activeTab, 1, 100);
//           // Handle both 'data' (from user example) and 'docs' (standard Payload)
//           const modelList = res?.data || res?.docs || [];
          
//           if (modelList.length > 0) {
//             setModels(modelList);
//             fetchFullModelDetails(modelList[0].slug);
//           } else {
//              // Fallback empty state is handled by UI
//           }
//         } catch (error) {
//           console.error("Failed to load models", error);
//           toast.error("Failed to load models");
//         } finally {
//           setLoadingModels(false);
//         }
//       };
//       loadModels();
//   }, [activeTab]);

//   const fetchFullModelDetails = async (slug: string) => {
//     try {
//       const data = await fetchModelBySlug(slug);
//       if (data?.data) {
//         setSelectedModel(data.data);
//         // Pre-set defaults if needed
//       }
//     } catch (error) {
//         console.error("Failed to fetch full model details", error);
//     }
//   };

//   const [modelSearch, setModelSearch] = useState("");
  
//   // Filter Models
//   const filteredModels = useMemo(() => {
//     if (!modelSearch) return models;
//     return models.filter(m => 
//       m.name.toLowerCase().includes(modelSearch.toLowerCase()) || 
//       m.provider.toLowerCase().includes(modelSearch.toLowerCase())
//     );
//   }, [models, modelSearch]);

//   const handleModelSelect = (model: any) => {
//       fetchFullModelDetails(model.slug);
//   };

//   const handleSettingsChange = (updatedSettings: Record<string, any>) => {
//     setModelSettings(prev => ({ ...prev, ...updatedSettings }));
//   };
  
//   // Handle direct file upload triggers
//   const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//       const files = e.target.files;
//       if (files && files.length > 0) {
//           Array.from(files).forEach(file => {
//               const reader = new FileReader();
//               reader.onloadend = () => {
//                   setAttachedImages(prev => [...prev, reader.result as string]);
//               };
//               reader.readAsDataURL(file);
//           });
//       }
//   };

//   // Voice Input Handler
//   const handleVoiceInput = () => {
//     if (!('webkitSpeechRecognition' in window)) {
//       toast.error("Voice input is not supported in this browser.");
//       return;
//     }

//     if (isListening) {
//       // Manual stop handled by onend usually, but good to have toggle
//       // We'll rely on the recognition instance if we kept it in ref, 
//       // but simple toggle for UI state is okay for now.
//       setIsListening(false);
//       return;
//     }

//     const recognition = new (window as any).webkitSpeechRecognition();
//     recognition.continuous = false;
//     recognition.interimResults = true;
//     recognition.lang = 'en-US';

//     recognition.onstart = () => {
//       setIsListening(true);
//       toast.info("Listening...");
//     };

//     recognition.onresult = (event: any) => {
//       // Only process final results to avoid duplication from interim updates
//       let finalTranscript = '';
//       for (let i = event.resultIndex; i < event.results.length; ++i) {
//         if (event.results[i].isFinal) {
//           finalTranscript += event.results[i][0].transcript;
//         }
//       }

//       if (finalTranscript) {
//         setPrompt(prev => {
//            const trimmed = prev.trim();
//            return trimmed ? trimmed + ' ' + finalTranscript : finalTranscript;
//         });
//       }
//     };

//     recognition.onerror = (event: any) => {
//       console.error("Speech recognition error", event.error);
//       setIsListening(false);
//       toast.error("Voice input failed.");
//     };

//     recognition.onend = () => {
//       setIsListening(false);
//     };

//     recognition.start();
//   };

//   // Magic Prompt Handler
//   const handleMagicPrompt = async () => {
//     if (!prompt.trim()) {
//         toast.error("Please enter a prompt to enhance.");
//         return;
//     }
    
//     setIsEnhancing(true);
//     try {
//         // 1. Find a text model to use (reuse existing if possible or fetch 'gpt-4o-mini' equivalent)
//         // We'll try to find a cheap/fast text model from the list or fetch one.
//         // For reliability, let's fetch 'gpt-4o-mini' directly or use the first available text model.
//         let enhancerModel = models.find(m => m.slug.includes('gpt-4o') || m.type === 'text');
        
//         if (!enhancerModel) {
//             // Fallback fetch
//              const res = await fetchModelsByType("text", 1, 5);
//              const list = res?.data || res?.docs || [];
//              if (list.length > 0) enhancerModel = list[0];
//         }

//         if (!enhancerModel) {
//             toast.error("No model available for enhancement.");
//             setIsEnhancing(false);
//             return;
//         }

//         const magicPrompt = `Rewrite the following user prompt to be more descriptive, detailed, and optimized for an AI generator. Keep the core intent but add artistic style, lighting, and mood details suitable for ${activeTab} generation. Return ONLY the enhanced prompt, no conversational filler.\n\nUser Prompt: "${prompt}"`;

//         const payload = {
//             obj: {
//                 prompt: magicPrompt,
//             },
//             settings: {}, // default
//         };

//         const { data: runResponse } = await axios.post(
//             `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModel/${enhancerModel.id}`,
//             payload,
//             { withCredentials: true }
//         );

//         if (runResponse.success && runResponse.output) {
//              let enhancedText = "";
//              const raw = runResponse.output;
//              if (typeof raw === 'string') {
//                  try {
//                      const parsed = JSON.parse(raw);
//                      enhancedText = parsed.result || parsed.text || raw;
//                  } catch {
//                      enhancedText = raw;
//                  }
//              } else {
//                  enhancedText = raw.result || raw.text || JSON.stringify(raw);
//              }
             
//              // Clean up quotes if present
//              enhancedText = enhancedText.replace(/^"|"$/g, '').trim();
             
//              setPrompt(enhancedText);
//              toast.success("Prompt enhanced magically! ✨");
//         } else {
//              toast.error("Could not enhance prompt.");
//         }

//     } catch (error) {
//         console.error("Magic prompt failed", error);
//         toast.error("Magic prompt failed.");
//     } finally {
//         setIsEnhancing(false);
//     }
//   };

//   const handleGenerate = async () => {
//     if (!checkUser) {
//         toast.error("Please login to continue.");
//         return;
//     }
//     if (!selectedModel) return;
    
//     // Process Pinned Contexts
//     const pinnedText = pinnedContexts
//         .filter(c => c.type === 'text' || c.type === 'code')
//         .map(c => c.content)
//         .join("\n\n");
            
//     const pinnedImages = pinnedContexts
//         .filter(c => c.type === 'image')
//         .map(c => c.content);

//     const effectivePrompt = pinnedText ? `[Context]:\n${pinnedText}\n\n[User]:\n${prompt}` : prompt;
//     const allImages = [...attachedImages, ...pinnedImages];

//     if (!effectivePrompt.trim() && allImages.length === 0) {
//         toast.error("Please enter a prompt or upload an image.");
//         return;
//     }

//     setIsGenerating(true);
    
//     // Add User Message
//     const userMessage: Message = {
//         role: "user",
//         // Store prompt as is, UI will show pinned items separately if we want, or we can stash them
//         // For chat history, maybe show just the user inputs?
//         content: allImages.length > 0 ? { prompt: effectivePrompt, image: allImages[0], images: allImages } : effectivePrompt,
//         type: activeTab,
//         timestamp: Date.now()
//     };
//     setMessages(prev => [...prev, userMessage]);
    
//     // Clear Input immediately for better feel
//     setPrompt("");
//     setAttachedImages([]);
//     // We do NOT clear pinned contexts automatically usually? 
//     // "that will make the context for that upcoming request"
//     // Usually pinned items stay until unpinned? 
//     // "when I pin a output then that will should look like a file... context for that upcoming request"
//     // In Claude, attached files disappear after sent?
//     // "Pin" implies "keep it". 
//     // I'll keep them for now. User can unpin.
    
//     setPinnedContexts([]); // Clear pinned contexts after sending as requested 

//     if (fileInputRef.current) fileInputRef.current.value = "";

//     try {
//         const payload = {
//             obj: {
//                 prompt: effectivePrompt,
//                 ...(activeTab === "text" && systemPrompt.trim() ? { systemPrompt: systemPrompt } : {}),
//                 image: allImages[0] || null, // Primary image
//                 images: allImages // multiple support
//             },
//             settings: modelSettings,
//             url: allImages[0] || null
//         };

//         const { data: runResponse } = await axios.post(
//             `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModel/${selectedModel.id}`,
//             payload,
//             { withCredentials: true }
//         );

//         if (runResponse.success === false) {
//             toast.error(runResponse.message);
//             setIsGenerating(false);
//             return;
//         }

//         const rawOutput = runResponse.output;
//         if (rawOutput.error || rawOutput === null) {
//             toast.error("Model unavailable, please try again later.");
//             setIsGenerating(false);
//             return;
//         }

//         let finalOutput = "";
//         if (activeTab === "text") {
//              if (typeof rawOutput === 'string') {
//                  try {
//                      const parsed = JSON.parse(rawOutput);
//                      finalOutput = parsed.result || parsed.text || rawOutput;
//                  } catch {
//                      finalOutput = rawOutput;
//                  }
//              } else {
//                  finalOutput = rawOutput.result || rawOutput.text || JSON.stringify(rawOutput); // prioritized result for new models
//              }
//         } else if (activeTab === "image") {
//             finalOutput = rawOutput.Url || rawOutput.imageUrl || rawOutput;
//         } else if (activeTab === "audio") {
//              finalOutput = rawOutput.audioUrl || (rawOutput.rawResponse?.data?.audio?.url) || rawOutput;
//         } else if (activeTab === "video") {
//             finalOutput = rawOutput.Url || rawOutput.videoUrl || rawOutput;
//         }
        
        
//         // Add Assistant Message
//         const assistantMessage: Message = {
//             role: "assistant",
//             content: finalOutput,
//             type: activeTab,
//             modelName: selectedModel.name,
//             timestamp: Date.now()
//         };
//         setMessages(prev => [...prev, assistantMessage]);
        
//         // Stop loader immediately after output is shown
//         setIsGenerating(false);

//         // Extract usage from API response
//         const usageData = runResponse.usage || {};

//         // Run purchase in background (fire-and-forget)
//         handlePurchase(selectedModel, usageData);

//         // Save Chat History
//         try {
//             if (activeChatId) {
//                 // Determine if we should rename the chat (if it's generic and we have a prompt now)
//                 const currentChat = chats.find(c => c.id === activeChatId);
//                 let newTitle = undefined;
//                 if (currentChat && (currentChat.title === "New Chat" || currentChat.title === "Untitled" || currentChat.title === "Image Generation") && effectivePrompt.trim()) {
//                      newTitle = effectivePrompt.length > 30 ? effectivePrompt.substring(0, 30) + "..." : effectivePrompt;
//                 }

//                 // Update existing chat
//                 const updatedMessages = [...messages, userMessage, assistantMessage];
//                 const updatePayload: any = { messages: updatedMessages };
//                 if (newTitle) updatePayload.title = newTitle;

//                 await updateMultiGenChat(activeChatId, updatePayload);
                
//                 // Update local chats list
//                  setChats(prev => prev.map(c => 
//                     c.id === activeChatId 
//                         ? { ...c, messages: updatedMessages, ...(newTitle ? { title: newTitle } : {}), updatedAt: new Date().toISOString() }
//                         : c
//                 ));
//             } else {
//                 // Create new chat
//                 let title = effectivePrompt.trim();
//                 if (!title) {
//                     title = activeTab === "image" ? "Image Generation" : 
//                             activeTab === "audio" ? "Audio Generation" :
//                             activeTab === "video" ? "Video Generation" : "New Chat";
//                 } else {
//                     title = title.length > 30 ? title.substring(0, 30) + "..." : title;
//                 }
                
//                 const newChat = await createMultiGenChat({
//                     user: checkUser.id,
//                     title: title,
//                     messages: [userMessage, assistantMessage],
//                     model: selectedModel.id, 
//                     isPinned: false
//                 });
                
//                 if (newChat) {
//                     setActiveChatId(newChat.id);
//                     setChats(prev => [newChat, ...prev]);
//                 }
//             }
//         } catch (saveError) {
//             console.error("Failed to save chat history", saveError);
//         }

//     } catch (error: any) {
//         console.error("Generation failed", error);
//         toast.error("Generation failed. Please try again.");
//         setIsGenerating(false);
//     }
//   };
  
//   const handlePurchase = async (model: any, usage: any = {}) => {
//     try {
//       // Detect usage-based pricing by checking if pricing fields exist
//       const hasUsageBasedPricing = Boolean(
//         (model.type === 'text' && (model.inputTokenRate || model.outputTokenRate)) ||
//         (model.type === 'image' && model.baseImageRate) ||
//         ((model.type === 'audio' || model.type === 'video') && model.costPerSecond)
//       );
      
//       // Debug logging
//       console.log('🔍 Model Data:', {
//         type: model.type,
//         inputTokenRate: model.inputTokenRate,
//         outputTokenRate: model.outputTokenRate,
//         baseImageRate: model.baseImageRate,
//         costPerSecond: model.costPerSecond,
//         hasUsageBasedPricing,
//       });
      
//       const endpoint = hasUsageBasedPricing 
//         ? '/api/purchaseGenerateUsageBased'
//         : '/api/purchaseGenerateText';
      
//       console.log('🎯 Using endpoint:', endpoint);
      
//       const requestBody = hasUsageBasedPricing
//         ? { modelId: model.id, usage }
//         : { modelId: model.id };

//       const purchaseResponse = await fetch(
//           `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}${endpoint}`,
//           {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             credentials: "include",
//             body: JSON.stringify(requestBody),
//           }
//       );
//       const purchaseData = await purchaseResponse.json();
      
//       if (purchaseData.status === "success") {
//            const userRes = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, { credentials: "include" });
//            if (userRes.ok) {
//                const userData = await userRes.json();
//                setCoinBalance(userData.data.coinBalance);
               
//                // Show detailed cost info for usage-based pricing
//                if (hasUsageBasedPricing && purchaseData.details?.costBreakdown) {
//                  const { costBreakdown } = purchaseData.details;
//                  let costInfo = `Cost: ${costBreakdown.totalCost} credits`;
                 
//                  // Add details based on model type
//                  if (costBreakdown.details?.inputTokens !== undefined) {
//                    costInfo += ` (${costBreakdown.details.inputTokens} in + ${costBreakdown.details.outputTokens} out tokens)`;
//                  } else if (costBreakdown.details?.width) {
//                    costInfo += ` (${costBreakdown.details.width}x${costBreakdown.details.height})`;
//                  } else if (costBreakdown.details?.duration) {
//                    costInfo += ` (${costBreakdown.details.duration}s)`;
//                  }
                 
//                  toast.success(costInfo);
//                }
//            }
//       } else if (purchaseData.status === "error") {
//         // Only show error toast if it's a meaningful error (not just background failure)
//         if (purchaseData.message?.includes("Insufficient")) {
//           toast.error(purchaseData.message);
//         }
//       }
//     } catch (err) {
//         console.error("Purchase error", err);
//     }
//   };

  
//   /* handleDownload removed in favor of handleMessageDownload */

//   const scrollToBottomRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (scrollToBottomRef.current) {
//         scrollToBottomRef.current.scrollIntoView({ behavior: "smooth" });
//     }
//   }, [messages, isGenerating]);

//   // Handle Download for a specific message
//   const handleMessageDownload = async (msg: Message) => {
//     if (!msg.content) return;
//     try {
//         let url = msg.content;
//         if (msg.content.startsWith('blob:') || msg.content.startsWith('http')) {
//              const response = await axios.get(url, { responseType: "blob" });
//              const blob = new Blob([response.data], { type: response.headers["content-type"] });
//              url = window.URL.createObjectURL(blob);
//         }
        
//         const link = document.createElement("a");
//         const ext = msg.type === "image" ? (modelSettings?.output_format || "png") : msg.type === "audio" ? "wav" : "mp4";
//         link.href = url;
//         link.download = `generated-${msg.type}-${Date.now()}.${ext}`;
//         document.body.appendChild(link);
//         link.click();
//         document.body.removeChild(link);
//         if (url !== msg.content) window.URL.revokeObjectURL(url);
//     } catch (error) {
//         toast.error("Download failed");
//     }
//   };

//   // Use external prop control if provided, otherwise fallback to local message state
//   const handleFullLayout = isChatActive; 

//   const handleGenerateWrapper = async () => {
//        if (onChatStart) onChatStart();
//        await handleGenerate();
//   }

//   return (
//     <div className="flex h-full w-full overflow-hidden bg-background relative">
//        {/* Hide Global Sidebar Trigger in Full Chat Mode */}
//        {isChatActive && (
//            <style jsx global>{`
//                [data-sidebar="trigger"] {
//                    display: none !important;
//                }
//            `}</style>
//        )}

//        {/* History Sidebar */}
//        {isChatActive && (
//            <MultiGenHistorySidebar 
//                  isOpen={isSidebarOpen}
//                  toggleOpen={() => setIsSidebarOpen(!isSidebarOpen)}
//                  chats={chats}
//                  activeChatId={activeChatId}
//                  onSelectChat={handleSelectChat}
//                  onNewChat={handleNewChat}
//                  onDeleteChat={handleDeleteChat}
//                  isLoading={isLoadingChats}
//                  activeTab={activeTab}
//             />
//        )}
        
//         {/* Main Content Area */}
//         <div className="flex-1 flex flex-col relative h-full overflow-hidden min-w-0">
//             <div className="flex flex-col h-full w-full max-w-full relative overflow-hidden">
//              <BackgroundBeams className="absolute inset-0 z-0 opacity-40" />
    
//     {/* Feature Overlays */}
//     <CommunityRemixGallery 
//         isOpen={showRemixGallery} 
//         onClose={() => setShowRemixGallery(false)}
//         onRemix={(prompt, model, genId) => {
//             handleRemix(prompt, model, genId);
//             // In a real app, we'd find the model object by ID/name
//             toast.success(`Loaded remix using ${model}`);
//             setShowRemixGallery(false);
//         }}
//     />
//     <PromptBattleArena 
//         isOpen={showBattleArena}
//         onClose={() => setShowBattleArena(false)}
//     />
        
//     {/* Comparison Slider */}
//     <ComparisonSlider 
//         isOpen={showComparison}
//         onClose={() => {
//             setShowComparison(false);
//             setComparisonItems([]); 
//         }}
//         itemA={comparisonItems[0] || null}
//         itemB={comparisonItems[1] || null}
//     />
    
//              <div className="relative z-10 flex flex-col h-full w-full">
       
//        {/* Back Button - Only visible in Chat Mode */}
//        {handleFullLayout && (
//             <div className="absolute top-8 left-4 z-50">
//                 <button 
//                     onClick={onBack}
//                     className="flex items-center gap-2 px-4 py-2 bg-secondary/80 hover:bg-secondary text-secondary-foreground rounded-full text-sm font-medium transition-colors shadow-sm backdrop-blur-sm border border-border/50"
//                 >
//                     <ChevronDown className="w-4 h-4 rotate-90" />
//                     Back
//                 </button>
//             </div>
//        )}

//        {/* Open Chat Button - Only visible in Landing Mode */}
//        {!handleFullLayout && (
//             <div className="absolute top-20 right-0 z-50 animate-in fade-in slide-in-from-top-4 duration-500">
//                 <button 
//                     onClick={() => {
//                         if (onChatStart) onChatStart();
//                     }}
//                     className="flex items-center gap-2 px-4 py-2 bg-secondary/80 hover:bg-secondary text-secondary-foreground rounded-full text-sm font-medium transition-colors shadow-sm backdrop-blur-sm border border-border/50 group"
//                 >
//                     <MessageSquare className="w-4 h-4 group-hover:scale-110 transition-transform" />
//                     Full Chat
//                 </button>
//             </div>
//        )}

//        {/* Empty State / Hero Section - Full viewport height with centered content */}
//        {!handleFullLayout && (
//            <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center text-center p-4">
//                 <h1 className="text-4xl md:text-6xl font-bold mb-6 pb-2 bg-clip-text text-transparent bg-gradient-to-r from-primary via-purple-500 to-pink-600 animate-in fade-in zoom-in duration-500">
//                     Magic Studio
//                 </h1>
//                 <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mb-10 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150">
//                     Unleash your creativity. Generate stunning text, images, music, and videos with simple prompts.
//                 </p>
                
//                 {/* Prompt Box integrated into hero for landing view */}
//                 <div className="w-full max-w-3xl animate-in fade-in slide-in-from-bottom-6 duration-700 delay-300">
//                   <div className="bg-card/80 backdrop-blur-md border border-primary/20 rounded-[2rem] shadow-2xl overflow-visible relative transition-all duration-300 hover:shadow-primary/10 hover:border-primary/30 group">
//                     <div className="px-2 py-0.5 relative z-10">
//                         <textarea 
//                             ref={landingTextareaRef}
//                             placeholder={`Describe the ${activeTab} content you want to generate...`}
//                             className="w-full min-h-[40px] max-h-[300px] bg-transparent border-none outline-none focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none text-lg resize-none p-1.5 pr-10 placeholder:text-muted-foreground/50 custom-scrollbar shadow-none dark:shadow-none overflow-y-auto"
//                             style={{ boxShadow: "none" }}
//                             value={prompt}
//                             onInput={(e) => adjustTextareaHeight(e.target as HTMLTextAreaElement)}
//                             onChange={(e) => setPrompt(e.target.value)}
//                             onKeyDown={(e) => {
//                                 if (e.key === 'Enter' && !e.shiftKey) {
//                                     e.preventDefault();
//                                     handleGenerateWrapper();
//                                 }
//                             }}
//                         />
                        
//                         {/* Magic Prompt Button (Inside Textarea) */}
//                         <div className="absolute top-2 right-2">
//                             <button
//                                 onClick={handleMagicPrompt}
//                                 disabled={isEnhancing || !prompt.trim()}
//                                 className={cn(
//                                     "p-1.5 rounded-full transition-all duration-200 group/magic",
//                                     isEnhancing
//                                         ? "bg-violet-500/20 text-violet-600"
//                                         : "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-muted-foreground hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:text-violet-600"
//                                 )}
//                                 title="Enhance prompt with AI"
//                             >
//                                 <Sparkles className={cn("w-3.5 h-3.5", isEnhancing && "animate-spin")} />
//                             </button>
//                         </div>
                        
//                         {/* Voice & Magic Buttons (Inside Textarea) */}

//                         {/* Pinned Contexts */}
//                         {pinnedContexts.length > 0 && (
//                              <div className="flex flex-wrap gap-2 mb-2 px-1">
//                                 {pinnedContexts.map((ctx, idx) => (
//                                     <div key={idx} className="flex items-center gap-2 bg-secondary/50 rounded-lg p-1.5 pr-1 border border-border/50 text-xs">
//                                         {ctx.type === 'image' ? <ImageIcon className="w-3 h-3 text-purple-500" /> : <Type className="w-3 h-3 text-blue-500" />}
//                                         <span className="max-w-[150px] truncate">{ctx.content.substring(0, 20)}...</span>
//                                         <button onClick={() => setPinnedContexts(prev => prev.filter(p => p !== ctx))} className="p-0.5 hover:text-destructive transition-colors opacity-60 hover:opacity-100">
//                                             <X className="w-3 h-3" />
//                                         </button>
//                                     </div>
//                                 ))}
//                              </div>
//                         )}
                        
//                         {/* Attached Images */}
//                         {attachedImages.length > 0 && (
//                             <div className="flex gap-2 overflow-x-auto p-1 mb-2 custom-scrollbar">
//                                 {attachedImages.map((img, idx) => (
//                                     <div key={idx} className="relative inline-block group/image flex-shrink-0">
//                                         <img src={img} alt="Reference" className="h-16 w-16 object-cover rounded-lg border border-border shadow-sm" />
//                                         <button 
//                                             onClick={() => setAttachedImages(prev => prev.filter((_, i) => i !== idx))}
//                                             className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-1 shadow-md opacity-0 group-hover/image:opacity-100 transition-opacity duration-200"
//                                         >
//                                             <X className="w-3 h-3" />
//                                         </button>
//                                     </div>
//                                 ))}
//                             </div>
//                         )}
//                     </div>



//                     {/* Style Presets List (Image/Video Only) */}
//                     {(activeTab === 'image' || activeTab === 'video') && (
//                         <div className="px-2 pb-2">
//                              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 mask-fade-sides">
//                                  {stylePresets.map(style => (
//                                      <button
//                                          key={style.id}
//                                          onClick={() => {
//                                              if (!prompt.includes(style.label)) {
//                                                   // Add comma only if there's existing text
//                                                   const prefix = prompt.trim() ? style.value : style.value.substring(2);
//                                                   setPrompt(prev => prev.trim() + (prev.trim() ? ' ' : '') + prefix);
//                                                   toast.success(`Applied ${style.label} style`);
//                                              }
//                                          }}
//                                          className={cn(
//                                              "flex-shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-medium transition-all duration-200",
//                                              "bg-gradient-to-r border border-white/5 shadow-sm hover:scale-105 hover:shadow-md",
//                                              style.color,
//                                              "text-foreground/80 hover:text-foreground"
//                                          )}
//                                      >
//                                          <Palette className="w-3 h-3 opacity-70" />
//                                          {style.label}
//                                      </button>
//                                  ))}
//                              </div>
//                         </div>
//                     )}

//                     {/* Bottom Toolbar */}
//                     <div className="flex items-center justify-between gap-2 py-1.5 px-4 bg-secondary/30 rounded-b-[2rem]">
//                         <div className="flex items-center gap-1.5 flex-wrap">
//                             {/* Add Button Menu (Uploads etc) */}
//                             <DropdownMenu>
//                                 <DropdownMenuTrigger asChild>
//                                     <button className="flex items-center justify-center w-8 h-8 rounded-full bg-secondary/80 hover:bg-secondary border border-border/50 transition-all hover:scale-105">
//                                         <Plus className="w-4 h-4 text-foreground" />
//                                     </button>
//                                 </DropdownMenuTrigger>
//                                 <DropdownMenuContent align="start" className="w-48">
//                                     <DropdownMenuItem 
//                                         onSelect={() => fileInputRef.current?.click()}
//                                         disabled={!selectedModel || !(selectedModel.imageinput || selectedModel.imageinputopt)}
//                                         className="cursor-pointer gap-2"
//                                     >
//                                         <ImageIcon className="w-4 h-4" />
//                                         <span>Upload Image</span>
//                                     </DropdownMenuItem>
//                                 </DropdownMenuContent>
//                             </DropdownMenu>

//                             {/* Hidden File Input */}
//                             <input 
//                                 type="file" 
//                                 ref={fileInputRef} 
//                                 className="hidden" 
//                                 accept="image/*"
//                                 multiple
//                                 onChange={onFileChange}
//                                 disabled={!selectedModel || !(selectedModel.imageinput || selectedModel.imageinputopt)}
//                             />
                            
//                             {/* Surprise Me Button */}
//                             <button
//                                 onClick={handleSurpriseMe}
//                                 className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium bg-gradient-to-r from-pink-500/10 to-orange-500/10 text-pink-600 border border-pink-500/20 hover:from-pink-500/20 hover:to-orange-500/20 transition-all hover:scale-105"
//                                 title="Get a random creative prompt"
//                             >
//                                 <Shuffle className="w-3 h-3" />
//                                 <span className="hidden sm:inline">Surprise</span>
//                             </button>
                            
//                             {/* Divider Removed */}
                            
//                             {/* Image Pill (only visible when image is added) */}
//                             {attachedImages.length > 0 && (
//                                 <div className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
//                                     <ImageIcon className="w-3 h-3" />
//                                     <span>{attachedImages.length} Image{attachedImages.length > 1 ? 's' : ''}</span>
//                                     <button 
//                                         onClick={() => setAttachedImages([])}
//                                         className="ml-0.5 -top-1 -right-1 hover:bg-emerald-500/20 rounded-full p-0.5 transition-colors"
//                                     >
//                                         <X className="w-2.5 h-2.5" />
//                                     </button>
//                                 </div>
//                             )}

//                             {/* System Prompt - Only for Text Generation */}
//                             {activeTab === "text" && (
//                                 <DropdownMenu>
//                                     <DropdownMenuTrigger asChild>
//                                         <button 
//                                             className={cn(
//                                                 "flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium transition-all",
//                                                 systemPrompt.trim() 
//                                                     ? "bg-violet-500/10 text-violet-600 border border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400 dark:border-violet-500/20" 
//                                                     : "bg-secondary/60 text-muted-foreground border border-border/50 hover:bg-secondary hover:text-foreground hover:border-border"
//                                             )}
//                                         >
//                                             <MessageSquare className="w-3 h-3" />
//                                             <span>System</span>
//                                             {systemPrompt.trim() && <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />}
//                                         </button>
//                                     </DropdownMenuTrigger>
//                                     <DropdownMenuContent className="w-[340px] p-0" align="start" sideOffset={8}>
//                                         <div className="px-4 py-3 border-b border-border/50 bg-gradient-to-r from-violet-500/5 to-transparent">
//                                             <div className="flex items-center gap-2">
//                                                 <div className="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center">
//                                                     <MessageSquare className="w-3.5 h-3.5 text-violet-500" />
//                                                 </div>
//                                                 <div>
//                                                     <p className="text-sm font-semibold">System Prompt</p>
//                                                     <p className="text-[11px] text-muted-foreground">Define AI behavior and context</p>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                         <div className="p-3">
//                                             <textarea
//                                                 value={systemPrompt}
//                                                 onChange={(e) => setSystemPrompt(e.target.value)}
//                                                 placeholder="You are a helpful assistant..."
//                                                 className="w-full h-[100px] p-3 text-sm rounded-lg bg-secondary/30 border border-border/50 focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500/50 resize-none placeholder:text-muted-foreground/50 transition-all"
//                                             />
//                                             <div className="flex items-center justify-between mt-2 px-1">
//                                                 <span className="text-[10px] text-muted-foreground/70">
//                                                     {systemPrompt.length > 0 ? `${systemPrompt.length} chars` : "Optional"}
//                                                 </span>
//                                                 {systemPrompt.trim() && (
//                                                     <button
//                                                         onClick={() => setSystemPrompt("")}
//                                                         className="text-[10px] text-muted-foreground hover:text-destructive transition-colors"
//                                                     >
//                                                         Clear
//                                                     </button>
//                                                 )}
//                                             </div>
//                                         </div>
//                                     </DropdownMenuContent>
//                                 </DropdownMenu>
//                             )}

//                             {/* Divider */}
//                             {/* <div className="w-px h-5 bg-border/50 mx-1" /> */}

//                             {/* Generation Type Selector */}
//                             <DropdownMenu>
//                                 <DropdownMenuTrigger asChild>
//                                     <button className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-semibold bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15 transition-all">
//                                         {React.createElement(tabs.find(t => t.id === activeTab)?.icon || Type, { className: "w-3 h-3" })}
//                                         <span className="hidden sm:inline">{tabs.find(t => t.id === activeTab)?.label}</span>
//                                         <ChevronDown className="w-3 h-3 opacity-60" />
//                                     </button>
//                                 </DropdownMenuTrigger>
//                                 <DropdownMenuContent className="w-48" align="start" sideOffset={8}>
//                                     <DropdownMenuLabel className="text-xs text-muted-foreground">Generation Type</DropdownMenuLabel>
//                                     <DropdownMenuSeparator />
//                                     {tabs.map(tab => {
//                                         const Icon = tab.icon;
//                                         return (
//                                             <DropdownMenuItem 
//                                                 key={tab.id} 
//                                                 onClick={() => setActiveTab(tab.id as GenerationType)}
//                                                 className={cn("cursor-pointer flex items-center gap-2", activeTab === tab.id && "bg-primary/10 text-primary font-medium")}
//                                             >
//                                                 <Icon className="w-4 h-4" />
//                                                 {tab.label}
//                                             </DropdownMenuItem>
//                                         )
//                                     })}
//                                 </DropdownMenuContent>
//                             </DropdownMenu>

//                             {/* Model Selector Pill */}
//                             <DropdownMenu>
//                                 <DropdownMenuTrigger asChild>
//                                     <button className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium bg-secondary/60 text-foreground border border-border/50 hover:bg-secondary hover:border-border transition-all max-w-[140px]">
//                                         {selectedModel ? (
//                                             <>
//                                                 <span className="truncate">{selectedModel.name}</span>
//                                                 {/* {selectedModel.cost === 0 && <span className="shrink-0 text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1 rounded">Free</span>} */}
//                                             </>
//                                         ) : (
//                                             <span className="text-muted-foreground">Select Model</span>
//                                         )}
//                                         <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />
//                                     </button>
//                                 </DropdownMenuTrigger>
//                                 <DropdownMenuContent className="w-64 p-0" align="start" sideOffset={8}>
//                                     <div className="p-2 border-b">
//                                         <div className="relative">
//                                             <Search className="absolute left-2 top-1.5 h-3.5 w-3.5 text-muted-foreground" />
//                                             <input
//                                                 className="w-full bg-secondary/50 rounded-md py-1 pl-7 pr-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary/20 placeholder:text-muted-foreground/50"
//                                                 placeholder="Search models..."
//                                                 value={modelSearch}
//                                                 onChange={(e) => setModelSearch(e.target.value)}
//                                                 onClick={(e) => e.stopPropagation()}
//                                                 onKeyDown={(e) => e.stopPropagation()}
//                                                 autoFocus={false}
//                                             />
//                                         </div>
//                                     </div>
                                    
//                                     <div className="max-h-[280px] overflow-y-auto no-scrollbar p-1">
//                                         <DropdownMenuLabel className="text-xs text-muted-foreground">Available Models</DropdownMenuLabel>
//                                         <DropdownMenuSeparator />
//                                         {loadingModels ? (
//                                             <div className="p-4 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
//                                                 <Sparkles className="w-4 h-4 animate-spin" />
//                                                 Loading...
//                                             </div>
//                                         ) : filteredModels.length === 0 ? (
//                                             <div className="p-4 text-center text-sm text-muted-foreground">
//                                                 No models found
//                                             </div>
//                                         ) : (
//                                             filteredModels.map(m => {
//                                                 // Debug all models
//                                                 console.log('🔍 Debug Model in List:', { 
//                                                     name: m.name, 
//                                                     type: m.type, 
//                                                     baseImageRate: m.baseImageRate,
//                                                     inputTokenRate: m.inputTokenRate,
//                                                     outputTokenRate: m.outputTokenRate,
//                                                     costPerSecond: m.costPerSecond
//                                                 });
                                                
//                                                 return (
//                                                 <DropdownMenuItem 
//                                                     key={m.id} 
//                                                     onClick={() => handleModelSelect(m)}
//                                                     className={cn("cursor-pointer flex items-center justify-between py-2", selectedModel?.id === m.id && "bg-primary/5")}
//                                                 >
//                                                     <div className="flex flex-col min-w-0">
//                                                         <span className="font-medium text-sm truncate">{m.name}</span>
//                                                         <span className="text-[10px] text-muted-foreground">{m.provider}</span>
//                                                     </div>
                                                    
//                                                     {/* Dynamic Pricing Display - Prioritize Usage Based */}
//                                                     {m.type === 'text' && (m.inputTokenRate || m.outputTokenRate) ? (
//                                                         <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
//                                                             <Image
//                                                                 src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
//                                                                 alt="Joules"
//                                                                 width={10} 
//                                                                 height={10}
//                                                                 className="object-contain"
//                                                             />
//                                                             <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
//                                                                 {m.outputTokenRate || m.inputTokenRate}/1K
//                                                             </span>
//                                                         </div>
//                                                     ) : m.type === 'image' && m.baseImageRate ? (
//                                                         <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
//                                                             <Image
//                                                                 src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
//                                                                 alt="Joules" 
//                                                                 width={10}
//                                                                 height={10}
//                                                                 className="object-contain"
//                                                             />
//                                                             <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
//                                                                 {m.baseImageRate}/img
//                                                             </span>
//                                                         </div>
//                                                     ) : (m.type === 'audio' || m.type === 'video') && m.costPerSecond ? (
//                                                         <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
//                                                             <Image
//                                                                 src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
//                                                                 alt="Joules"
//                                                                 width={10}
//                                                                 height={10}
//                                                                 className="object-contain"
//                                                             />
//                                                             <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
//                                                                 {m.costPerSecond}/sec
//                                                             </span>
//                                                         </div>
//                                                     ) : m.cost === 0 ? (
//                                                         <span className="shrink-0 text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded-full">Free</span>
//                                                     ) : (
//                                                         <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
//                                                             <Image 
//                                                                 src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
//                                                                 alt="Joules"
//                                                                 width={10}
//                                                                 height={10}
//                                                                 className="object-contain"
//                                                             />
//                                                             <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">{m.cost}</span>
//                                                         </div>
//                                                     )}
//                                                 </DropdownMenuItem>
//                                                 )
//                                             })
//                                         )}
//                                     </div>
//                                 </DropdownMenuContent>
//                             </DropdownMenu>

//                             {/* Settings Pill */}
//                             <DropdownMenu>
//                                 <DropdownMenuTrigger asChild disabled={!selectedModel || !selectedModel?.settings || Object.keys(selectedModel?.settings || {}).length === 0}>
//                                     <button 
//                                         className={cn(
//                                             "flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium transition-all",
//                                             selectedModel && selectedModel?.settings && Object.keys(selectedModel?.settings || {}).length > 0
//                                                 ? "bg-secondary/60 text-muted-foreground border border-border/50 hover:bg-secondary hover:text-foreground hover:border-border"
//                                                 : "bg-secondary/30 text-muted-foreground/50 border border-transparent cursor-not-allowed opacity-50"
//                                         )}
//                                         disabled={!selectedModel || !selectedModel?.settings || Object.keys(selectedModel?.settings || {}).length === 0}
//                                     >
//                                         <Settings2 className="w-3 h-3" />
//                                         <span className="hidden sm:inline">Settings</span>
//                                     </button>
//                                 </DropdownMenuTrigger>
//                                 <DropdownMenuContent className="w-[300px] p-0" align="start" sideOffset={8}>
//                                     <div className="px-4 py-3 border-b border-border/50 bg-gradient-to-r from-secondary/50 to-transparent">
//                                         <p className="text-sm font-semibold">Model Settings</p>
//                                         <p className="text-[11px] text-muted-foreground mt-0.5">{selectedModel?.name}</p>
//                                     </div>
//                                     {!selectedModel?.settings ? (
//                                         <div className="p-4 text-sm text-muted-foreground text-center">No settings available</div>
//                                     ) : (
//                                         <div className="p-3 max-h-[350px] overflow-y-auto">
//                                             <ModelSettings 
//                                                 settings={modelSettings}
//                                                 model={selectedModel}
//                                                 onSettingsChange={handleSettingsChange}
//                                                 showAdvancedSettings={true}
//                                                 compact={true}
//                                             />
//                                         </div>
//                                     )}
//                                 </DropdownMenuContent>
//                             </DropdownMenu>
//                         </div>

//                         {/* Send Button */}
//                         {/* Send Button Group */}
//                         <div className="flex items-center gap-1.5 pl-2 ">
//                              {/* Voice Button */}
//                              <button
//                                 onClick={handleVoiceInput}
//                                 className={cn(
//                                     "flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 hover:scale-105",
//                                     isListening 
//                                         ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/20" 
//                                         : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
//                                 )}
//                                 title="Speak to type"
//                             >
//                                 {isListening ? <Volume2 className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
//                             </button>



//                             {/* Send Button */}
//                             <button
//                                 onClick={handleGenerateWrapper}
//                                 disabled={isGenerating || (!prompt.trim() && attachedImages.length === 0) || !selectedModel}
//                                 className={cn(
//                                     "flex items-center justify-center w-9 h-9 rounded-full transition-all duration-200 shrink-0 ml-0.5",
//                                     isGenerating || (!prompt.trim() && attachedImages.length === 0) || !selectedModel
//                                         ? "bg-secondary/50 text-muted-foreground/50 cursor-not-allowed"
//                                         : "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-105 active:scale-95"
//                                 )}
//                             >
//                                 {isGenerating ? <Zap className="w-4 h-4 animate-pulse" /> : <Send className="w-4 h-4" />}
//                             </button>
//                         </div>
//                     </div>
//                   </div>
//                 </div>

//                 {/* Prompt Suggestions Section - Compact */}
//                 <div className="mt-6 w-full max-w-3xl animate-in fade-in slide-in-from-bottom-8 duration-700 delay-400">
//                     <p className="text-[11px] text-muted-foreground mb-2 px-1">✨ Quick prompts</p>
//                     <div className="flex flex-wrap gap-2 pb-2 justify-center">
//                         {promptSuggestions
//                             .filter(suggestion => suggestion.category === activeTab)
//                             .slice(0, 4)
//                             .map(suggestion => (
//                                 <button
//                                     key={suggestion.id}
//                                     onClick={() => {
//                                         setPrompt(suggestion.prompt);
//                                         toast.success('Prompt loaded!');
//                                     }}
//                                     className={cn(
//                                         "flex items-center gap-2 px-3 py-2 rounded-xl border border-border/30 transition-all duration-200",
//                                         "bg-gradient-to-r hover:scale-[1.02] hover:border-primary/40",
//                                         suggestion.gradient
//                                     )}
//                                 >
//                                     <span className="text-base">{suggestion.emoji}</span>
//                                     <span className="text-xs text-foreground/70 truncate">{suggestion.prompt.substring(0, 30)}...</span>
//                                 </button>
//                             ))}
//                     </div>
//                 </div>
//            </div>
//        )}

//        {/* Chat History Area - Only visible if there are messages */}
//        {handleFullLayout && (
//         <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-4 space-y-6 w-full max-w-5xl mx-auto z-10">
//              {(messages || []).map((msg, idx) => (
//                  <div key={idx} className={cn("flex flex-col gap-2 animate-in fade-in slide-in-from-bottom-2", msg.role === "user" ? "items-end" : "items-start")}>
                     
//                      {/* Header Row - Role Label + Actions */}
//                      <div className={cn(
//                        "flex items-center gap-3 w-full",
//                        msg.role === "user" ? "justify-end" : "justify-start"
//                      )}>
//                        {/* Role Label */}
//                        {msg.role !== "user" && (
//                            <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
//                              {msg.modelName || "Assistant"}
//                            </span>
//                        )}
                       
//                        {/* Action Buttons - Always Visible */}
//                        <div className="flex items-center gap-1">
//                          {/* Edit Button - Only for User Messages */}
//                          {msg.role === "user" && (
//                            <button
//                              onClick={() => {
//                                const content = typeof msg.content === 'object' ? msg.content.prompt : msg.content;
//                                setPrompt(content);
//                                if (typeof msg.content === 'object' && msg.content.image) {
//                                  setAttachedImages([msg.content.image]);
//                                } else if (typeof msg.content === 'object' && msg.content.images) {
//                                  setAttachedImages(msg.content.images);
//                                }
//                                toast.success('Loaded to input for editing');
//                              }}
//                              className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
//                              title="Edit prompt"
//                            >
//                              <Pencil className="w-3.5 h-3.5" />
//                            </button>
//                          )}
                         
//                          {/* Copy Button - For All Messages */}
//                          <button
//                            onClick={() => {
//                              const content = msg.role === "user" 
//                                ? (typeof msg.content === 'object' ? msg.content.prompt : msg.content)
//                                : (typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content));
//                              navigator.clipboard.writeText(content);
//                              toast.success('Copied to clipboard!');
//                            }}
//                            className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
//                            title="Copy to clipboard"
//                          >
//                            <Copy className="w-3.5 h-3.5" />
//                          </button>

//                          {/* Pin Button - For All Messages */}
//                          <button
//                            onClick={() => {
//                              const content = msg.role === "user" 
//                                ? (typeof msg.content === 'object' ? msg.content.prompt : msg.content)
//                                : (typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content));
                             
//                              let type = 'text';
//                              let finalContent = content;
//                              // Handle Images
//                              if (msg.type === 'image') {
//                                  type = 'image';
//                                  finalContent = typeof msg.content === 'string' ? msg.content : '';
//                              } else if (msg.role === 'user' && typeof msg.content === 'object' && msg.content.image) {
//                                  type = 'image';
//                                  finalContent = msg.content.image;
//                              }
                             
//                              const pinnedItem = {
//                                  id: Date.now().toString(),
//                                  type: type,
//                                  content: finalContent
//                              };
//                              setPinnedContexts(prev => [...prev, pinnedItem]);
//                              toast.success('Pinned to context');
//                            }}
//                            className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
//                            title="Pin to context"
//                          >
//                            <Pin className="w-3.5 h-3.5" />
//                          </button>

//                           {/* Regenerate Button - For Assistant Messages */}
//                           {msg.role === "assistant" && idx > 0 && (
//                             <button
//                               onClick={() => {
//                                 const prevUserMsg = messages[idx - 1];
//                                 if (prevUserMsg && prevUserMsg.role === 'user') {
//                                   const content = typeof prevUserMsg.content === 'object' 
//                                     ? prevUserMsg.content.prompt 
//                                     : prevUserMsg.content;
//                                   setPrompt(content);
//                                   if (typeof prevUserMsg.content === 'object' && prevUserMsg.content.images) {
//                                     setAttachedImages(prevUserMsg.content.images);
//                                   } else if (typeof prevUserMsg.content === 'object' && prevUserMsg.content.image) {
//                                     setAttachedImages([prevUserMsg.content.image]);
//                                   }
//                                   toast.success('Prompt loaded - click Generate for new result!');
//                                 }
//                               }}
//                               className="p-1.5 rounded-lg hover:bg-primary/20 text-muted-foreground hover:text-primary transition-all"
//                               title="Regenerate with same prompt"
//                             >
//                               <RefreshCw className="w-3.5 h-3.5" />
//                             </button>
//                           )}
//                        </div>
//                      </div>
 
//                      {/* Content Bubble */}
//                      <div className={cn(
//                          "rounded-2xl shadow-sm max-w-[95%] md:max-w-[85%]",
//                          msg.role === "user" 
//                            ? "bg-primary text-primary-foreground rounded-tr-none p-2" 
//                            : "bg-muted/40 border border-border/50 rounded-tl-none p-3"
//                      )}>
//                          {/* User Content Check (Image + Text) */}
//                          {msg.role === "user" && typeof msg.content === 'object' && msg.content.image ? (
//                              <div className="flex flex-col gap-2">
//                                  <img src={msg.content.image} alt="User Upload" className="max-w-[200px] rounded-lg border border-primary-foreground/20" />
//                                  <p className="whitespace-pre-wrap">{msg.content.prompt}</p>
//                              </div>
//                          ) : (
//                             msg.role === "user" && <p className="whitespace-pre-wrap">{msg.content}</p> 
//                          )}
 
//                          {/* Assistant Content based on Type */}
//                          {msg.role === "assistant" && (
//                              <div className="w-full">
//                                  {msg.type === "text" && (
//                                    <TextOutputFormatter content={typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content)} />
//                                  )}
                                 
//                                  {/* Enhanced Image Output */}
//                                  {msg.type === "image" && (
//                                      <div className="space-y-3">
//                                        {/* Image Container */}
//                                        <div className="relative rounded-xl overflow-hidden bg-gradient-to-br from-secondary/50 to-secondary/20 p-1">
//                                          <img 
//                                            src={msg.content} 
//                                            alt="Generated" 
//                                            className="rounded-lg max-w-full sm:max-w-lg shadow-lg w-full object-contain"
//                                          />
//                                        </div>
//                                        {/* Action Bar - Always Visible */}
//                                        <div className="flex items-center justify-end px-1">
//                                          <div className="flex items-center gap-0.5">
//                                            {/* Download Button */}
//                                            <button
//                                              onClick={() => handleMessageDownload(msg)}
//                                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all text-xs"
//                                              title="Download"
//                                            >
//                                              <Download className="w-4 h-4" />
//                                              <span className="hidden sm:inline">Download</span>
//                                            </button>
//                                            {/* Share Button */}
//                                            <button
//                                              onClick={async () => {
//                                                if (navigator.share) {
//                                                  try {
//                                                    await navigator.share({
//                                                      title: 'AI Generated Image',
//                                                      text: 'Check out this AI generated image!',
//                                                      url: msg.content
//                                                    });
//                                                  } catch (err) {
//                                                    navigator.clipboard.writeText(msg.content);
//                                                    toast.success('Link copied to clipboard!');
//                                                  }
//                                                } else {
//                                                  navigator.clipboard.writeText(msg.content);
//                                                  toast.success('Link copied to clipboard!');
//                                                }
//                                              }}
//                                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all text-xs"
//                                              title="Share"
//                                            >
//                                              <Share2 className="w-4 h-4" />
//                                              <span className="hidden sm:inline">Share</span>
//                                            </button>
//                                            {/* Save Button */}
//                                            <SaveMediaButton 
//                                              output={msg.content}
//                                              mediaType="image"
//                                              sourceType="model"
//                                              modelName={msg.modelName}
//                                              asDropdownItem={false}
//                                              className="bg-transparent hover:bg-secondary/80 text-muted-foreground hover:text-foreground p-0 px-3 py-1.5 w-auto h-auto rounded-lg flex items-center gap-1.5 text-xs"
//                                              buttonProps={{
//                                                children: (
//                                                  <>
//                                                    <Bookmark className="w-4 h-4" />
//                                                    <span className="hidden sm:inline">Save</span>
//                                                  </>
//                                                )
//                                              }}
//                                            />
//                                            {/* Compare Button */}
//                                            <button
//                                              onClick={() => handleAddToComparison(msg, idx)}
//                                              className={cn(
//                                                 "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all text-xs font-medium",
//                                                 comparisonItems.find(i => i.id === msg.timestamp.toString()) 
//                                                     ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm" 
//                                                     : "hover:bg-secondary/80 text-muted-foreground hover:text-foreground"
//                                              )}
//                                              title="Compare with another image"
//                                            >
//                                              <LucideSplitSquareHorizontal className="w-4 h-4" />
//                                              <span className="hidden sm:inline">
//                                                  {comparisonItems.find(i => i.id === msg.timestamp.toString()) 
//                                                     ? "Selected (1/2)" 
//                                                     : comparisonItems.length === 1 
//                                                         ? "Compare (Select 2nd)" 
//                                                         : "Compare"
//                                                  }
//                                              </span>
//                                            </button>
//                                            {/* More Options */}
//                                            <DropdownMenu>
//                                              <DropdownMenuTrigger asChild>
//                                                <button className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all">
//                                                  <MoreVertical className="w-4 h-4" />
//                                                </button>
//                                              </DropdownMenuTrigger>
//                                              <DropdownMenuContent align="end" className="w-48">
//                                                <DropdownMenuItem onClick={() => window.open(msg.content, '_blank')} className="gap-2 cursor-pointer">
//                                                  <ExternalLink className="w-4 h-4" />
//                                                  Open in New Tab
//                                                </DropdownMenuItem>
//                                                <DropdownMenuItem onClick={() => {
//                                                  navigator.clipboard.writeText(msg.content);
//                                                  toast.success('URL copied!');
//                                                }} className="gap-2 cursor-pointer">
//                                                  <Copy className="w-4 h-4" />
//                                                  Copy Image URL
//                                                </DropdownMenuItem>
//                                                <DropdownMenuSeparator />
//                                                <DropdownMenuItem onClick={() => handlePublishClick(msg)} className="gap-2 cursor-pointer text-purple-500 font-medium">
//                                                  <Globe className="w-4 h-4" />
//                                                  Publish to Community
//                                                </DropdownMenuItem>
//                                              </DropdownMenuContent>
//                                            </DropdownMenu>
//                                          </div>
//                                        </div>
//                                      </div>
//                                  )}
                                 
//                                  {/* Enhanced Video Output */}
//                                  {msg.type === "video" && (
//                                      <div className="space-y-3 w-full max-w-lg">
//                                        {/* Video Container */}
//                                        <div className="relative rounded-xl overflow-hidden bg-black shadow-lg">
//                                          <video 
//                                            controls 
//                                            src={msg.content} 
//                                            className="w-full rounded-xl"
//                                          />
//                                        </div>
//                                        {/* Action Bar - Always Visible */}
//                                        {/* Action Bar - Always Visible */}
//                                        <div className="flex items-center justify-end px-1">
//                                          <div className="flex items-center gap-0.5">
//                                            {/* Download Button */}
//                                            <button
//                                              onClick={() => handleMessageDownload(msg)}
//                                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all text-xs"
//                                              title="Download"
//                                            >
//                                              <Download className="w-4 h-4" />
//                                              <span className="hidden sm:inline">Download</span>
//                                            </button>
//                                            {/* Share Button */}
//                                            <button
//                                              onClick={async () => {
//                                                if (navigator.share) {
//                                                  try {
//                                                    await navigator.share({
//                                                      title: 'AI Generated Video',
//                                                      text: 'Check out this AI generated video!',
//                                                      url: msg.content
//                                                    });
//                                                  } catch (err) {
//                                                    navigator.clipboard.writeText(msg.content);
//                                                    toast.success('Link copied to clipboard!');
//                                                  }
//                                                } else {
//                                                  navigator.clipboard.writeText(msg.content);
//                                                  toast.success('Link copied to clipboard!');
//                                                }
//                                              }}
//                                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all text-xs"
//                                              title="Share"
//                                            >
//                                              <Share2 className="w-4 h-4" />
//                                              <span className="hidden sm:inline">Share</span>
//                                            </button>
//                                            {/* Save Button */}
//                                            <SaveMediaButton 
//                                              output={msg.content}
//                                              mediaType="video"
//                                              sourceType="model"
//                                              modelName={msg.modelName}
//                                              asDropdownItem={false}
//                                              className="bg-transparent hover:bg-secondary/80 text-muted-foreground hover:text-foreground p-0 px-3 py-1.5 w-auto h-auto rounded-lg flex items-center gap-1.5 text-xs"
//                                              buttonProps={{
//                                                children: (
//                                                  <>
//                                                    <Bookmark className="w-4 h-4" />
//                                                    <span className="hidden sm:inline">Save</span>
//                                                  </>
//                                                )
//                                              }}
//                                            />
//                                            {/* More Options */}
//                                            <DropdownMenu>
//                                              <DropdownMenuTrigger asChild>
//                                                <button className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all">
//                                                  <MoreVertical className="w-4 h-4" />
//                                                </button>
//                                              </DropdownMenuTrigger>
//                                              <DropdownMenuContent align="end" className="w-48">
//                                                <DropdownMenuItem onClick={() => window.open(msg.content, '_blank')} className="gap-2 cursor-pointer">
//                                                  <ExternalLink className="w-4 h-4" />
//                                                  Open in New Tab
//                                                </DropdownMenuItem>
//                                                <DropdownMenuItem onClick={() => {
//                                                  navigator.clipboard.writeText(msg.content);
//                                                  toast.success('URL copied!');
//                                                }} className="gap-2 cursor-pointer">
//                                                  <Copy className="w-4 h-4" />
//                                                  Copy Video URL
//                                                </DropdownMenuItem>
//                                              </DropdownMenuContent>
//                                            </DropdownMenu>
//                                          </div>
//                                        </div>
//                                      </div>
//                                  )}
                                 
//                                  {/* Enhanced Audio Output */}
//                                  {/* Enhanced Audio Output */}
//                                  {msg.type === "audio" && (
//                                      <div className="w-full max-w-lg">
//                                        {/* Audio Player Card */}
//                                        <div className="bg-gradient-to-r from-secondary/60 to-secondary/30 rounded-2xl p-4 border border-border/50 shadow-sm">
//                                          {/* Header */}
//                                          <div className="flex items-center justify-between mb-3">
//                                            <div className="flex items-center gap-3">
//                                              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
//                                                <Volume2 className="w-5 h-5 text-primary" />
//                                              </div>
//                                              <div>
//                                                <p className="text-sm font-medium text-foreground">AI Generated Audio</p>
//                                                <p className="text-xs text-muted-foreground">{msg.modelName || 'Audio Model'}</p>
//                                              </div>
//                                            </div>
//                                          </div>
                                         
//                                          {/* Audio Waveform Visual */}
//                                          <div className="flex items-center gap-1 h-12 px-2 mb-3">
//                                            {Array.from({ length: 40 }).map((_, barIdx) => (
//                                              <div 
//                                                key={barIdx}
//                                                className="flex-1 bg-primary/40 rounded-full transition-all"
//                                                style={{ 
//                                                    // Deterministic height to prevent jitter during re-renders
//                                                    height: `${30 + ((barIdx * 13 + idx * 7) % 60)}%`,
//                                                    animationDelay: `${barIdx * 50}ms`
//                                                }}
//                                              />
//                                            ))}
//                                          </div>
                                         
//                                          {/* Native Audio Player */}
//                                          <audio 
//                                            controls 
//                                            src={msg.content} 
//                                            className="w-full h-10 rounded-lg"
//                                          />
                                         
//                                          {/* Action Buttons - Always Visible */}
//                                          <div className="flex items-center justify-center gap-2 mt-4">
//                                            {/* Download Button */}
//                                            <button
//                                              onClick={() => handleMessageDownload(msg)}
//                                              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 text-primary text-sm font-medium transition-all"
//                                              title="Download"
//                                            >
//                                              <Download className="w-4 h-4" />
//                                              Download
//                                            </button>
//                                            {/* Share Button */}
//                                            <button
//                                              onClick={async () => {
//                                                if (navigator.share) {
//                                                  try {
//                                                    await navigator.share({
//                                                      title: 'AI Generated Audio',
//                                                      text: 'Check out this AI generated audio!',
//                                                      url: msg.content
//                                                    });
//                                                  } catch (err) {
//                                                    navigator.clipboard.writeText(msg.content);
//                                                    toast.success('Link copied to clipboard!');
//                                                  }
//                                                } else {
//                                                  navigator.clipboard.writeText(msg.content);
//                                                  toast.success('Link copied to clipboard!');
//                                                }
//                                              }}
//                                              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-secondary/50 hover:bg-secondary/80 border border-border/50 text-foreground text-sm font-medium transition-all"
//                                              title="Share"
//                                            >
//                                              <Share2 className="w-4 h-4" />
//                                              Share
//                                            </button>
//                                            {/* Save Button */}
//                                            <div className="flex-1">
//                                              <SaveMediaButton 
//                                                output={msg.content}
//                                                mediaType="audio"
//                                                sourceType="model"
//                                                modelName={msg.modelName}
//                                                asDropdownItem={false}
//                                                className="w-full justify-center py-2.5 px-4 rounded-xl bg-secondary/50 hover:bg-secondary/80 border border-border/50 text-foreground text-sm font-medium transition-all"
//                                                buttonProps={{
//                                                  className: "w-full flex items-center justify-center gap-2",
//                                                  children: (
//                                                    <>
//                                                      <Bookmark className="w-4 h-4" />
//                                                      <span>Save</span>
//                                                    </>
//                                                  )
//                                                }}
//                                              />
//                                            </div>
//                                          </div>
//                                        </div>
//                                      </div>
//                                  )}
//                              </div>
//                          )}
//                      </div>
//                  </div>
//              ))}
 
//              {isGenerating && (
//                   <div className="flex flex-col items-start gap-2 animate-pulse">
//                      <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider">
//                          Assistant
//                      </div>
//                      <div className="bg-muted/40 border border-border/50 rounded-2xl rounded-tl-none p-4 flex items-center gap-3">
//                           <div className="flex gap-1">
//                              <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '0ms' }}></span>
//                              <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '150ms' }}></span>
//                              <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '300ms' }}></span>
//                           </div>
//                           <span className="text-sm text-muted-foreground">Generating magic...</span>
//                      </div>
//                   </div>
//              )}
//              <div ref={scrollToBottomRef} />
//         </div>
//        )}

//        {/* Prompt Box Area - Only visible in chat mode, at bottom */}
//        {handleFullLayout && (
//         <div className={cn(
//              "w-full max-w-3xl mx-auto px-4 z-20",
//              messages.length === 0 
//                 ? "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" 
//                 : "flex-none mb-4 pt-2"
//          )}>
//           <div className="bg-card/80 backdrop-blur-md border border-primary/20 rounded-[2rem] shadow-2xl overflow-visible relative transition-all duration-300 hover:shadow-primary/10 hover:border-primary/30 group">
//             <div className="px-2 py-0.5 relative z-10">
//                 <textarea 
//                     ref={chatTextareaRef}
//                     placeholder={`Describe the ${activeTab} content you want to generate...`}
//                     className="w-full min-h-[40px] max-h-[300px] bg-transparent border-none outline-none focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none text-lg resize-none p-1.5 pr-10 placeholder:text-muted-foreground/50 custom-scrollbar shadow-none dark:shadow-none overflow-y-auto"
//                     style={{ boxShadow: "none" }}
//                     value={prompt}
//                     onInput={(e) => adjustTextareaHeight(e.target as HTMLTextAreaElement)}
//                     onChange={(e) => setPrompt(e.target.value)}
//                     onKeyDown={(e) => {
//                         if (e.key === 'Enter' && !e.shiftKey) {
//                             e.preventDefault();
//                             handleGenerateWrapper();
//                         }
//                     }}
//                 />

//                 {/* Magic Prompt Button (Inside Textarea - Chat Mode) */}
//                 <div className="absolute top-2 right-2 z-20">
//                      <button
//                         onClick={handleMagicPrompt}
//                         disabled={isEnhancing || !prompt.trim()}
//                         className={cn(
//                             "p-1.5 rounded-full transition-all duration-200",
//                             isEnhancing
//                                 ? "bg-violet-500/20 text-violet-600"
//                                 : "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-muted-foreground hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:text-violet-600"
//                         )}
//                         title="Enhance prompt"
//                     >
//                         <Sparkles className={cn("w-3.5 h-3.5", isEnhancing && "animate-spin")} />
//                     </button>
//                 </div>
                

//                 {/* Chat Mode Pinned Contexts */}
//                 {pinnedContexts.length > 0 && (
//                      <div className="flex flex-wrap gap-2 mb-2 px-1">
//                         {pinnedContexts.map((ctx, idx) => (
//                             <div key={idx} className="flex items-center gap-2 bg-secondary/50 rounded-lg p-1.5 pr-1 border border-border/50 text-xs">
//                                 {ctx.type === 'image' ? <ImageIcon className="w-3 h-3 text-purple-500" /> : <Type className="w-3 h-3 text-blue-500" />}
//                                 <span className="max-w-[150px] truncate">{ctx.content.substring(0, 20)}...</span>
//                                 <button onClick={() => setPinnedContexts(prev => prev.filter(p => p !== ctx))} className="p-0.5 hover:text-destructive transition-colors opacity-60 hover:opacity-100">
//                                     <X className="w-3 h-3" />
//                                 </button>
//                             </div>
//                         ))}
//                      </div>
//                 )}
                
//                 {attachedImages.length > 0 && (
//                     <div className="flex gap-2 overflow-x-auto p-1 mb-2 custom-scrollbar">
//                         {attachedImages.map((img, idx) => (
//                              <div key={idx} className="relative inline-block group/image flex-shrink-0">
//                                  <img src={img} alt="Reference" className="h-16 w-16 object-cover rounded-lg border border-border shadow-sm" />
//                                  <button 
//                                      onClick={() => setAttachedImages(prev => prev.filter((_, i) => i !== idx))}
//                                      className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground rounded-full p-1 shadow-md opacity-0 group-hover/image:opacity-100 transition-opacity duration-200"
//                                  >
//                                      <X className="w-3 h-3" />
//                                  </button>
//                              </div>
//                         ))}
//                     </div>
//                 )}
//             </div>

//             {/* Bottom Toolbar */}
//             <div className="flex items-center justify-between gap-2 py-1.5 px-4 bg-secondary/30 rounded-b-[2rem]">
//                 <div className="flex items-center gap-1.5 flex-wrap">
//                     {/* Add Button Menu (Uploads etc) */}
//                     <DropdownMenu>
//                         <DropdownMenuTrigger asChild>
//                             <button className="flex items-center justify-center w-8 h-8 rounded-full bg-secondary/80 hover:bg-secondary border border-border/50 transition-all hover:scale-105">
//                                 <Plus className="w-4 h-4 text-foreground" />
//                             </button>
//                         </DropdownMenuTrigger>
//                         <DropdownMenuContent align="start" className="w-48">
//                             <DropdownMenuItem 
//                                 onSelect={() => fileInputRef.current?.click()}
//                                 disabled={!selectedModel || !(selectedModel.imageinput || selectedModel.imageinputopt)}
//                                 className="cursor-pointer gap-2"
//                             >
//                                 <ImageIcon className="w-4 h-4" />
//                                 <span>Upload Image</span>
//                             </DropdownMenuItem>
//                         </DropdownMenuContent>
//                     </DropdownMenu>

//                     {/* Hidden File Input */}
//                     <input 
//                         type="file" 
//                         ref={fileInputRef} 
//                         className="hidden" 
//                         accept="image/*"
//                         multiple
//                         onChange={onFileChange}
//                         disabled={!selectedModel || !(selectedModel.imageinput || selectedModel.imageinputopt)}
//                     />
                    
//                     {/* Surprise Me Button */}
//                     <button
//                         onClick={handleSurpriseMe}
//                         className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium bg-gradient-to-r from-pink-500/10 to-orange-500/10 text-pink-600 border border-pink-500/20 hover:from-pink-500/20 hover:to-orange-500/20 transition-all hover:scale-105"
//                         title="Get a random creative prompt"
//                     >
//                         <Shuffle className="w-3 h-3" />
//                         <span className="hidden sm:inline">Surprise</span>
//                     </button>
                    
//                     {/* Divider */}
//                     {/* <div className="w-px h-5 bg-border/50 mx-1" /> */}
                    
//                     {/* Image Pill (only visible when image is added) */}
//                     {attachedImages.length > 0 && (
//                         <div className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
//                             <ImageIcon className="w-3 h-3" />
//                             <span>{attachedImages.length} Image{attachedImages.length > 1 ? 's' : ''}</span>
//                             <button 
//                                 onClick={() => setAttachedImages([])}
//                                 className="ml-0.5 hover:bg-emerald-500/20 rounded-full p-0.5 transition-colors"
//                             >
//                                 <X className="w-2.5 h-2.5" />
//                             </button>
//                         </div>
//                     )}

//                     {/* System Prompt - Only for Text Generation */}
//                     {activeTab === "text" && (
//                         <DropdownMenu>
//                             <DropdownMenuTrigger asChild>
//                                 <button 
//                                     className={cn(
//                                         "flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium transition-all",
//                                         systemPrompt.trim() 
//                                             ? "bg-violet-500/10 text-violet-600 border border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-400 dark:border-violet-500/20" 
//                                             : "bg-secondary/60 text-muted-foreground border border-border/50 hover:bg-secondary hover:text-foreground hover:border-border"
//                                     )}
//                                 >
//                                     <MessageSquare className="w-3 h-3" />
//                                     <span>System</span>
//                                     {systemPrompt.trim() && <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />}
//                                 </button>
//                             </DropdownMenuTrigger>
//                             <DropdownMenuContent className="w-[340px] p-0" align="start" sideOffset={8}>
//                                 <div className="px-4 py-3 border-b border-border/50 bg-gradient-to-r from-violet-500/5 to-transparent">
//                                     <div className="flex items-center gap-2">
//                                         <div className="w-7 h-7 rounded-lg bg-violet-500/10 flex items-center justify-center">
//                                             <MessageSquare className="w-3.5 h-3.5 text-violet-500" />
//                                         </div>
//                                         <div>
//                                             <p className="text-sm font-semibold">System Prompt</p>
//                                             <p className="text-[11px] text-muted-foreground">Define AI behavior and context</p>
//                                         </div>
//                                     </div>
//                                 </div>
//                                 <div className="p-3">
//                                     <textarea
//                                         value={systemPrompt}
//                                         onChange={(e) => setSystemPrompt(e.target.value)}
//                                         placeholder="You are a helpful assistant..."
//                                         className="w-full h-[100px] p-3 text-sm rounded-lg bg-secondary/30 border border-border/50 focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500/50 resize-none placeholder:text-muted-foreground/50 transition-all"
//                                     />
//                                     <div className="flex items-center justify-between mt-2 px-1">
//                                         <span className="text-[10px] text-muted-foreground/70">
//                                             {systemPrompt.length > 0 ? `${systemPrompt.length} chars` : "Optional"}
//                                         </span>
//                                         {systemPrompt.trim() && (
//                                             <button
//                                                 onClick={() => setSystemPrompt("")}
//                                                 className="text-[10px] text-muted-foreground hover:text-destructive transition-colors"
//                                             >
//                                                 Clear
//                                             </button>
//                                         )}
//                                     </div>
//                                 </div>
//                             </DropdownMenuContent>
//                         </DropdownMenu>
//                     )}

//                     {/* Divider */}
//                     {/* <div className="w-px h-5 bg-border/50 mx-1" /> */}

//                     {/* Generation Type Selector */}
//                     <DropdownMenu>
//                         <DropdownMenuTrigger asChild>
//                             <button className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-semibold bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15 transition-all">
//                                 {React.createElement(tabs.find(t => t.id === activeTab)?.icon || Type, { className: "w-3 h-3" })}
//                                 <span className="hidden sm:inline">{tabs.find(t => t.id === activeTab)?.label}</span>
//                                 <ChevronDown className="w-3 h-3 opacity-60" />
//                             </button>
//                         </DropdownMenuTrigger>
//                         <DropdownMenuContent className="w-48" align="start" sideOffset={8}>
//                             <DropdownMenuLabel className="text-xs text-muted-foreground">Generation Type</DropdownMenuLabel>
//                             <DropdownMenuSeparator />
//                             {tabs.map(tab => {
//                                 const Icon = tab.icon;
//                                 return (
//                                     <DropdownMenuItem 
//                                         key={tab.id} 
//                                         onClick={() => setActiveTab(tab.id as GenerationType)}
//                                         className={cn("cursor-pointer flex items-center gap-2", activeTab === tab.id && "bg-primary/10 text-primary font-medium")}
//                                     >
//                                         <Icon className="w-4 h-4" />
//                                         {tab.label}
//                                     </DropdownMenuItem>
//                                 )
//                             })}
//                         </DropdownMenuContent>
//                     </DropdownMenu>

//                     {/* Model Selector Pill */}
//                     <DropdownMenu>
//                         <DropdownMenuTrigger asChild>
//                             <button className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium bg-secondary/60 text-foreground border border-border/50 hover:bg-secondary hover:border-border transition-all max-w-[140px]">
//                                 {selectedModel ? (
//                                     <>
//                                         <span className="truncate">{selectedModel.name}</span>
//                                         {/* {selectedModel.cost === 0 && <span className="shrink-0 text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1 rounded">Free</span>} */}
//                                     </>
//                                 ) : (
//                                     <span className="text-muted-foreground">Select Model</span>
//                                 )}
//                                 <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />
//                             </button>
//                         </DropdownMenuTrigger>
//                         <DropdownMenuContent className="w-64 p-0" align="start" sideOffset={8}>
//                             <div className="p-2 border-b">
//                                 <div className="relative">
//                                     <Search className="absolute left-2 top-1.5 h-3.5 w-3.5 text-muted-foreground" />
//                                     <input
//                                         className="w-full bg-secondary/50 rounded-md py-1 pl-7 pr-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary/20 placeholder:text-muted-foreground/50"
//                                         placeholder="Search models..."
//                                         value={modelSearch}
//                                         onChange={(e) => setModelSearch(e.target.value)}
//                                         onClick={(e) => e.stopPropagation()}
//                                         onKeyDown={(e) => e.stopPropagation()}
//                                         autoFocus={false}
//                                     />
//                                 </div>
//                             </div>

//                             <div className="max-h-[280px] overflow-y-auto no-scrollbar p-1">
//                                 <DropdownMenuLabel className="text-xs text-muted-foreground">Available Models</DropdownMenuLabel>
//                                 <DropdownMenuSeparator />
//                                 {loadingModels ? (
//                                     <div className="p-4 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
//                                         <Sparkles className="w-4 h-4 animate-spin" />
//                                         Loading...
//                                     </div>
//                                 ) : filteredModels.length === 0 ? (
//                                     <div className="p-4 text-center text-sm text-muted-foreground">
//                                         No models found
//                                     </div>
//                                 ) : (
//                                     filteredModels.map(m => (
//                                         <DropdownMenuItem 
//                                             key={m.id} 
//                                             onClick={() => handleModelSelect(m)}
//                                             className={cn("cursor-pointer flex items-center justify-between py-2", selectedModel?.id === m.id && "bg-primary/5")}
//                                         >
//                                             <div className="flex flex-col min-w-0">
//                                                 <span className="font-medium text-sm truncate">{m.name}</span>
//                                                 <span className="text-[10px] text-muted-foreground">{m.provider}</span>
//                                             </div>
//                                             {m.cost === 0 ? (
//                                                 <span className="shrink-0 text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded-full">Free</span>
//                                             ) : (
//                                                 <div className="shrink-0 flex items-center gap-1 bg-amber-500/10 px-1.5 py-0.5 rounded-full">
//                                                     <Image 
//                                                         src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
//                                                         alt="Joules"
//                                                         width={10}
//                                                         height={10}
//                                                         className="object-contain"
//                                                     />
//                                                     <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">{m.cost}</span>
//                                                 </div>
//                                             )}
//                                         </DropdownMenuItem>
//                                     ))
//                                 )}
//                             </div>
//                         </DropdownMenuContent>
//                     </DropdownMenu>

//                     {/* Settings Pill */}
//                     <DropdownMenu>
//                         <DropdownMenuTrigger asChild disabled={!selectedModel?.settings || selectedModel.settings.length === 0}>
//                             <button 
//                                 className={cn(
//                                     "flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium transition-all",
//                                     selectedModel?.settings && selectedModel.settings.length > 0
//                                         ? "bg-secondary/60 text-muted-foreground border border-border/50 hover:bg-secondary hover:text-foreground hover:border-border"
//                                         : "bg-secondary/30 text-muted-foreground/50 border border-transparent cursor-not-allowed opacity-50"
//                                 )}
//                             >
//                                 <Settings2 className="w-3 h-3" />
//                                 <span className="hidden sm:inline">Settings</span>
//                             </button>
//                         </DropdownMenuTrigger>
//                         <DropdownMenuContent className="w-[300px] p-0" align="start" sideOffset={8}>
//                             <div className="px-4 py-3 border-b border-border/50 bg-gradient-to-r from-secondary/50 to-transparent">
//                                 <p className="text-sm font-semibold">Model Settings</p>
//                                 <p className="text-[11px] text-muted-foreground mt-0.5">{selectedModel?.name}</p>
//                             </div>
//                             {!selectedModel?.settings ? (
//                                 <div className="p-4 text-sm text-muted-foreground text-center">No settings available</div>
//                             ) : (
//                                 <div className="p-3 max-h-[350px] overflow-y-auto">
//                                     <ModelSettings 
//                                         settings={modelSettings}
//                                         model={selectedModel}
//                                         onSettingsChange={handleSettingsChange}
//                                         showAdvancedSettings={true}
//                                         compact={true}
//                                     />
//                                 </div>
//                             )}
//                         </DropdownMenuContent>
//                     </DropdownMenu>
//                 </div>

//                 {/* Send Button */}
//                 {/* Send Button Group */}
//                 <div className="flex items-center gap-1.5 pl-2">
//                     {/* Voice Button */}
//                     <button
//                         onClick={handleVoiceInput}
//                         className={cn(
//                             "flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 hover:scale-105",
//                             isListening 
//                                 ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/20" 
//                                 : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
//                         )}
//                         title="Speak to type"
//                     >
//                         {isListening ? <Volume2 className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
//                     </button>

//                     {/* Magic Prompt Button */}


//                     {/* Magic Prompt Button */}


//                     {/* Battle Arena Trigger */}
//                     <button
//                         onClick={() => setShowBattleArena(true)}
//                         className="flex items-center justify-center w-8 h-8 rounded-full bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-yellow-500 transition-all duration-200 hover:scale-105"
//                         title="Prompt Battles"
//                     >
//                         <Swords className="w-4 h-4" />
//                     </button>



//                     {/* Remix Gallery Trigger */}
//                     <button
//                         onClick={() => setShowRemixGallery(true)}
//                         className="flex items-center justify-center w-8 h-8 rounded-full bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-purple-500 transition-all duration-200 hover:scale-105"
//                         title="Community Remix"
//                     >
//                         <LayoutGrid className="w-4 h-4" />
//                     </button>

//                     {/* Send Button */}
//                     <button
//                         onClick={handleGenerateWrapper}
//                         disabled={isGenerating || (!prompt.trim() && attachedImages.length === 0) || !selectedModel}
//                         className={cn(
//                             "flex items-center justify-center w-9 h-9 rounded-full transition-all duration-200 shrink-0 ml-0.5",
//                             isGenerating || (!prompt.trim() && attachedImages.length === 0) || !selectedModel
//                                 ? "bg-secondary/50 text-muted-foreground/50 cursor-not-allowed"
//                                 : "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-105 active:scale-95"
//                         )}
//                     >
//                         {isGenerating ? <Zap className="w-4 h-4 animate-pulse" /> : <Send className="w-4 h-4" />}
//                     </button>
//                 </div>
//             </div>
//           </div>
//         </div>
//        )}
//             </div>
//           </div>
//         </div>
//       <CommunityRemixGallery 
//         isOpen={showRemixGallery} 
//         onClose={() => setShowRemixGallery(false)} 
//         onRemix={handleRemix}
//       />
      
//       <PromptBattleArena 
//         isOpen={showBattleArena} 
//         onClose={() => setShowBattleArena(false)} 
//       />
      
//       <PublishModal
//           isOpen={showPublishModal}
//           onClose={() => setShowPublishModal(false)}
//           data={publishData}
//       />
      

//     </div>
//   );
// };
