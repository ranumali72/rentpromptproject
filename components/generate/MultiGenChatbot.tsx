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

    Globe,
    SquarePen,
    ArrowRight,
    Menu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { fetchModelBySlug, fetchModelsByType } from "@/services/models/modelServices";
import ModelSettings from "@/components/ModelSettings";
import ImageUploader from "@/components/ui/ImageUploader";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { MultiGenHistorySidebar } from "./MultiGenHistorySidebar";
import { getMultiGenChats, getMultiGenChatById, createMultiGenChat, updateMultiGenChat, deleteMultiGenChat, MultiGenChat } from "@/services/chats/multiGenChatServices";
import { uploadChatImages } from "@/services/chats/chatImageService";
import { useSetCoinBalance } from "@/lib/userStore";
import { useStartGeneration, useCompleteGeneration, useFailGeneration, useClearGeneration, useSetCurrentViewingChatId, useUpdateGenerationChatId, useSetIsInFullChatMode } from "@/lib/backgroundGenerationStore";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
import { type MultiGenChat as MultiGenChatType, type Message as ServiceMessage } from "@/services/chats/multiGenChatServices";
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
    DropdownMenuSubContent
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

interface Model {
    id: string;
    name: string;
    description: string;
    type: string;
    cost: number;
    commission: number;
    provider: string;
    examples: { example: string; id: string }[];
    settings: any;
    slug: string;
    imageinput?: boolean;
    imageinputopt?: boolean;
}

interface PinnedContext {
    id: string;
    type: string;
    content: string;
}

export interface Message {
    role: "user" | "assistant" | "system";
    content: any; // string for text, url/base64 for media
    type: GenerationType;
    modelName?: string;
    timestamp: number;
    attachments?: any[]; // Allow for both string[] and object[] for now to avoid breaking existing logic
    sources?: Array<{ title: string; url: string; snippet: string }>; // Web search sources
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
    return messages.map(msg => {
        if (msg.role === "user" && msg.content && typeof msg.content === "object") {
            // User message with images - convert to string content
            const content = msg.content as any;
            if (content.images || content.image) {
                const imageCount = content.images?.length || (content.image ? 1 : 0);
                const promptText = content.prompt || "";
                return {
                    ...msg,
                    content: `${promptText} [${imageCount} image(s) attached]`,
                    attachments: [{ type: 'image', url: '', name: `${imageCount} images` }]
                };
            }
        }
        return msg;
    });
};

interface MultiGenChatbotProps {
    isChatActive?: boolean;
    onChatStart?: () => void;
    onBack?: () => void;
    onTabChange?: (setTab: (tab: GenerationType) => void) => void;
    initialChatId?: string | null; // For loading specific chat from URL
}

export const MultiGenChatbot = ({ isChatActive = false, onChatStart, onBack, onTabChange, initialChatId }: MultiGenChatbotProps) => {
    const searchParams = useSearchParams();
    const urlType = searchParams.get('type') as GenerationType | null;
    const urlPrompt = searchParams.get('prompt');
    const urlModelId = searchParams.get('modelId');

    const [activeTab, setActiveTab] = useState<GenerationType>(urlType || "image");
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
    const [isLoadingMessages, setIsLoadingMessages] = useState(false);
    const [checkUser, setCheckUser] = useState<any>(null);

    // Chat History State
    const [chats, setChats] = useState<MultiGenChat[]>([]);
    const [activeChatId, setActiveChatId] = useState<string | null>(null);
    const [isLoadingChats, setIsLoadingChats] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    // Close sidebar on mobile by default
    useEffect(() => {
        if (typeof window !== 'undefined' && window.innerWidth < 768) {
            setIsSidebarOpen(false);
        }
    }, []);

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
            const chatData = await getMultiGenChats(checkUser.id);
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
        if (isChatActive && searchParams && !isGenerating && messages.length === 0 && !autoGenStartedRef.current && checkUser) {
            const urlPrompt = searchParams.get('prompt');
            const urlType = searchParams.get('type') as GenerationType;
            const urlModelId = searchParams.get('modelId');
            const urlWebSearch = searchParams.get('webSearch');

            // 0. Sync Web Search setting
            if (urlWebSearch === 'true') {
                setWebSearchEnabled(true);
            }

            // 1. Sync Tab
            if (urlType && urlType !== activeTab) {
                setActiveTab(urlType);
            }

            // 2. Sync Model
            if (urlModelId && urlModelId !== selectedModel?.id) {
                const model = models.find(m => m.id === urlModelId);
                if (model) {
                    setSelectedModel(model);
                    return; // Wait for model state to settle in next render
                }
            }

            // 3. Check for pending images
            const pendingImages = sessionStorage.getItem('pendingChatImages');
            const hasPendingImages = pendingImages && JSON.parse(pendingImages).length > 0;

            // 4. Trigger Generation ONLY if no images
            if (urlPrompt && selectedModel && !hasPendingImages) {
                autoGenStartedRef.current = true;
                setPrompt(urlPrompt);

                // Clear the URL params so it doesn't re-trigger on refresh/back
                router.replace('/generate/ai-chat', { scroll: false });

                // Trigger generation with the explicit prompt and webSearch setting to bypass state closure lag
                handleGenerate(urlPrompt, urlWebSearch === 'true');
            } else if (hasPendingImages) {
                // Images present - pre-fill and let user generate manually
                console.log('[AI-Chat] Found pending images, pre-filling prompt and images');
                autoGenStartedRef.current = true;
                if (urlPrompt) setPrompt(urlPrompt);

                // Load images into state
                try {
                    const images = JSON.parse(pendingImages!);
                    console.log('[AI-Chat] Setting attached images:', images.length, images);
                    setAttachedImages(images);
                    sessionStorage.removeItem('pendingChatImages');
                } catch (e) {
                    console.error('Failed to parse pending images:', e);
                }

                router.replace('/generate/ai-chat', { scroll: false });
            }
        }
    }, [isChatActive, searchParams, selectedModel, isGenerating, messages.length, activeTab, models, checkUser]);

    // Restore pending generate data after sign-in redirect
    useEffect(() => {
        if (isChatActive && checkUser && !autoGenStartedRef.current) {
            const pendingData = sessionStorage.getItem('pendingGenerateData');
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
                    
                    // Restore images
                    if (data.images && data.images.length > 0) {
                        setAttachedImages(data.images);
                    }
                    
                    // Clear the pending data
                    sessionStorage.removeItem('pendingGenerateData');
                    
                } catch (e) {
                    console.error('Failed to parse pending generate data:', e);
                    sessionStorage.removeItem('pendingGenerateData');
                }
            }
        }
    }, [isChatActive, checkUser]);

    const handleSelectChat = async (chat: MultiGenChat) => {
        setActiveChatId(chat.id);
        // Optimistic set from list if available, otherwise sets to empty while loading
        setMessages(chat.messages || []);
        setIsLoadingMessages(true);

        // Fetch full details to ensure all content (especially deep nested or large fields) matches
        try {
            const fullChat = await getMultiGenChatById(chat.id);
            if (fullChat?.messages) {
                setMessages(fullChat.messages);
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
        setActiveChatId(null);
        setMessages([]);
        setPrompt("");
        setAttachedImages([]);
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
            axiosCancelTokenRef.current.cancel?.('New chat started');
            axiosCancelTokenRef.current = null;
        }

        // Clear background generation state to hide any ongoing generation from previous chat
        clearBackgroundGeneration();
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
                // toast.success(`Model "${matchingModel.name}" selected!`);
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
                (messages[messages.indexOf(msg) - 1]?.content?.prompt || messages[messages.indexOf(msg) - 1]?.content) // Try to get prompt from previous user msg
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

    const filteredSearchChats = useMemo(() => {
        if (!searchQuery) return chats.slice(0, 5);
        return chats.filter(c => (c.title || "Untitled").toLowerCase().includes(searchQuery.toLowerCase()));
    }, [chats, searchQuery]);

    const handleModelSelect = (model: any) => {
        fetchFullModelDetails(model.slug);
    };

    const handleSettingsChange = (updatedSettings: Record<string, any>) => {
        setModelSettings(prev => ({ ...prev, ...updatedSettings }));
    };

    // Handle direct file upload triggers - ONLY 1 IMAGE ALLOWED
    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            // Only take the first file - single image allowed
            const file = files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                // Replace any existing images with just this one
                setAttachedImages([reader.result as string]);
            };
            reader.readAsDataURL(file);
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

    const handleGenerate = async (overridePrompt?: string, overrideWebSearch?: boolean) => {
        if (!checkUser) {
            // Show toast then redirect to sign-in with return URL
            toast.error("Please login to continue");
            setTimeout(() => {
                router.push(`/sign-in?from=${encodeURIComponent('/generate/ai-chat')}`);
            }, 1500);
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

        const currentPrompt = overridePrompt ?? prompt;
        const effectivePrompt = pinnedText ? `[Context]:\n${pinnedText}\n\n[User]:\n${currentPrompt}` : currentPrompt;
        const allImages = [...attachedImages, ...pinnedImages];

        if (!effectivePrompt.trim() && allImages.length === 0) {
            toast.error("Please enter a prompt or upload an image.");
            return;
        }

        // Check if model REQUIRES an image but none is provided
        // imageinput = true means image is required; imageinputopt = true means image is optional
        if (selectedModel.imageinput && !selectedModel.imageinputopt && allImages.length === 0) {
            toast.error("This model requires an image. Please upload an image to continue.");
            return;
        }

        // Check if user has images but model doesn't support images
        const modelSupportsImages = selectedModel.imageinput || selectedModel.imageinputopt;
        if (allImages.length > 0 && !modelSupportsImages) {
            toast.error("This model does not support image input. Please remove images or select a different model.");
            return;
        }

        // PRE-FLIGHT BALANCE CHECK with FREE TIER SUPPORT
        const userBalance = checkUser?.coinBalance || 0;
        const freeTextTokensUsed = checkUser?.freeTextTokensUsed || 0;
        const freeImageGenerationsUsed = checkUser?.freeImageGenerationsUsed || 0;

        const FREE_TEXT_TOKEN_LIMIT = 250000; // 250K tokens free
        const FREE_IMAGE_LIMIT = 2; // 2 free image generations

        let estimatedCost = 0;
        let useFreeTier = false;

        if (activeTab === 'text') {
            // TEXT: Check if within free tier (10M tokens)
            if (freeTextTokensUsed < FREE_TEXT_TOKEN_LIMIT) {
                // User still has free tokens - no charge
                useFreeTier = true;
                estimatedCost = 0;
            } else {
                // Free tier exhausted - check balance
                const inputTokenRate = selectedModel.inputTokenRate || 0;
                estimatedCost = (inputTokenRate * 0.35); // ~350 tokens estimate
                if (estimatedCost < 0.5) estimatedCost = 0.5;
            }
        } else if (activeTab === 'image') {
            // IMAGE: First 2 are free, then pay per image
            if (freeImageGenerationsUsed < FREE_IMAGE_LIMIT) {
                // User still has free images - no charge
                useFreeTier = true;
                estimatedCost = 0;
            } else {
                // Free tier exhausted - check balance
                estimatedCost = selectedModel.baseImageRate || selectedModel.cost || 5;
            }
        } else if (activeTab === 'video') {
            // VIDEO: Check for 8 seconds cost
            const costPerSecond = selectedModel.costPerSecond || 1;
            estimatedCost = costPerSecond * 8; // 8 seconds minimum check
        } else if (activeTab === 'audio') {
            // AUDIO: Check for 10 seconds cost
            const costPerSecond = selectedModel.costPerSecond || 1;
            estimatedCost = costPerSecond * 10; // 10 seconds minimum check
        }

        // Check if model is truly free (no cost and no rates)
        const isTrulyFree = selectedModel.cost === 0 &&
            !selectedModel.inputTokenRate &&
            !selectedModel.outputTokenRate &&
            !selectedModel.baseImageRate &&
            !selectedModel.costPerSecond;

        if (isTrulyFree) {
            estimatedCost = 0;
        }

        // Only check balance if not using free tier and model has cost
        if (!useFreeTier && estimatedCost > 0 && userBalance < estimatedCost) {
            toast.error("You have insufficient balance, please recharge");
            setTimeout(() => {
                router.push('/pricing');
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

        // Start image upload in BACKGROUND (non-blocking) - we'll use URLs later when saving to DB
        // Separate images: R2 URLs (already permanent) vs base64 (need upload)
        const uploadedImageUrlsRef = { current: [] as string[] };
        if (allImages.length > 0 && checkUser) {
            // Separate already-permanent URLs from base64 images that need uploading
            const permanentUrls: string[] = [];
            const base64Images: string[] = [];
            
            allImages.forEach(img => {
                // R2 URLs start with http, base64 starts with "data:" or is raw base64
                if (img.startsWith('http://') || img.startsWith('https://')) {
                    permanentUrls.push(img);
                } else {
                    base64Images.push(img);
                }
            });

            // If we have base64 images, upload them in background
            if (base64Images.length > 0) {
                uploadChatImages(base64Images).then(urls => {
                    // Combine permanent URLs with newly uploaded URLs
                    uploadedImageUrlsRef.current = [...permanentUrls, ...urls];
                }).catch(err => {
                    console.error('[Generate] Background upload failed:', err);
                    // Still keep permanent URLs even if upload fails
                    uploadedImageUrlsRef.current = permanentUrls;
                });
            } else {
                // All images are already permanent URLs - no upload needed
                uploadedImageUrlsRef.current = permanentUrls;
            }
        }

        // Add User Message IMMEDIATELY with base64 images for instant display
        // NO attachments here - they're only for DB storage to avoid duplicate display
        const userMessage: Message = {
            role: "user",
            content: allImages.length > 0 ? { prompt: effectivePrompt, image: allImages[0], images: allImages } : effectivePrompt,
            type: activeTab,
            timestamp: Date.now()
            // Don't add attachments here - will be added to DB message only
        };
        setMessages(prev => [...prev, userMessage]);

        // Create a DB-friendly version of user message (without base64, will add URLs later)
        // Backend content field is a textarea (expects string), so we store only the prompt text
        // The uploadedImageUrlsRef will be populated by the time we save to DB
        const userMessageForDB: Message = {
            role: "user",
            content: effectivePrompt || (allImages.length > 0 ? `[${allImages.length} image(s)]` : ''),
            type: activeTab,
            timestamp: Date.now(),
            // Note: attachments will be added later when we have the uploaded URLs
        };

        // Clear Input immediately for better feel
        setPrompt("");
        setAttachedImages([]);
        setPinnedContexts([]);

        if (fileInputRef.current) fileInputRef.current.value = "";

        
        // Create chat EARLY if not exists - RUNS IN BACKGROUND (non-blocking)
        // Using a ref to capture the chat ID for the DB save that happens later
        const chatIdRef = { current: activeChatId };
        
        if (!activeChatId && checkUser?.id) {
            let title = effectivePrompt.trim();
            if (!title) {
                title = activeTab === "image" ? "Image Generation" :
                    activeTab === "audio" ? "Audio Generation" :
                        activeTab === "video" ? "Video Generation" : "New Chat";
            } else {
                title = title.length > 30 ? title.substring(0, 30) + "..." : title;
            }



            // Fire and forget - don't await, creation happens in parallel with generation
            createMultiGenChat({
                title: title,
                messages: [userMessageForDB],
                model: selectedModel.id,
                isPinned: false
            }).then(newChat => {
                if (newChat && newChat.id) {
                    chatIdRef.current = newChat.id;
                    setActiveChatId(newChat.id);
                    // Create a proper chat object for the list
                    const chatForList = {
                        id: newChat.id,
                        title: title,
                        messages: [userMessageForDB],
                        model: selectedModel.id,
                        isPinned: false,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                        user: checkUser.id
                    };
                    setChats(prev => [chatForList, ...prev]);

                    // Update background generation chatId so banner navigates to correct chat
                    if (backgroundGenIdRef.current) {
                        updateGenerationChatId(backgroundGenIdRef.current, newChat.id);
                    }
                }
            }).catch(err => {
                console.error("[DEBUG] Background chat creation failed:", err);
            });
        }

        // Use chatIdRef instead of currentChatId for later operations
        let currentChatId = chatIdRef.current;


        const requestPayload = {
            obj: {
                prompt: effectivePrompt,
                source: 'chatbot', // Identifies this as chatbot generation for free tier logic
                ...(activeTab === "text" && systemPrompt.trim() ? { systemPrompt: systemPrompt } : {}),
                image: allImages[0] || null,
                images: allImages,
                webSearchEnabled: (overrideWebSearch ?? webSearchEnabled) && activeTab === "text", // Only for text models
            },
            settings: modelSettings,
            url: allImages[0] || null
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
                    // Fail the background generation notification
                    if (backgroundGenIdRef.current) {
                        failBackgroundGeneration(backgroundGenIdRef.current, errorData.message || "Generation failed");
                    }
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
                                        // Fail the background generation notification
                                        if (backgroundGenIdRef.current) {
                                            failBackgroundGeneration(backgroundGenIdRef.current, data.error);
                                        }
                                        // Remove the empty assistant message
                                        setMessages(prev => prev.slice(0, -1));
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
                    // Use chatIdRef.current which captures the background-created chat ID
                    const saveChatId = chatIdRef.current;
                    
                    if (saveChatId) {
                        const currentChat = chats.find(c => c.id === saveChatId);
                        let newTitle = undefined;
                        if (currentChat && (currentChat.title === "New Chat" || currentChat.title === "Untitled" || currentChat.title === "Image Generation") && effectivePrompt.trim()) {
                            newTitle = effectivePrompt.length > 30 ? effectivePrompt.substring(0, 30) + "..." : effectivePrompt;
                        }

                        // Add uploaded image URLs to the DB message if available
                        if (uploadedImageUrlsRef.current.length > 0) {
                            userMessageForDB.attachments = uploadedImageUrlsRef.current
                                .filter(url => url)
                                .map(url => ({ type: 'image', url, name: 'Attached image' }));
                        }

                        const updatedMessages = sanitizeMessagesForDB([...messages, userMessageForDB, finalAssistantMessage]);
                        const updatePayload: any = { messages: updatedMessages };
                        if (newTitle) updatePayload.title = newTitle;

                        await updateMultiGenChat(saveChatId, updatePayload);

                        setChats(prev => prev.map(c =>
                            c.id === saveChatId
                                ? { ...c, messages: updatedMessages, ...(newTitle ? { title: newTitle } : {}), updatedAt: new Date().toISOString() }
                                : c
                        ));
                    } else {
                        // Background chat creation didn't complete yet - create new chat with full messages
                        let title = effectivePrompt.trim();
                        if (!title) {
                            title = "New Chat";
                        } else {
                            title = title.length > 30 ? title.substring(0, 30) + "..." : title;
                        }

                        const newChat = await createMultiGenChat({
                            title: title,
                            messages: [userMessageForDB, finalAssistantMessage],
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

                        // Use chatIdRef.current which captures the background-created chat ID
                        const saveChatId = chatIdRef.current;
                        
                        if (saveChatId) {
                            const currentChat = chats.find(c => c.id === saveChatId);
                            let newTitle = undefined;
                            if (currentChat && (currentChat.title === "New Chat" || currentChat.title === "Untitled" || currentChat.title === "Image Generation") && effectivePrompt.trim()) {
                                newTitle = effectivePrompt.length > 30 ? effectivePrompt.substring(0, 30) + "..." : effectivePrompt;
                            }

                            // Add uploaded image URLs to the DB message if available
                            if (uploadedImageUrlsRef.current.length > 0) {
                                userMessageForDB.attachments = uploadedImageUrlsRef.current
                                    .filter(url => url)
                                    .map(url => ({ type: 'image', url, name: 'Attached image' }));
                            }

                            // Get latest messages from state
                            const updatedMessages = sanitizeMessagesForDB([...messages, userMessageForDB, messageToSave]);
                            const updatePayload: any = { messages: updatedMessages };
                            if (newTitle) updatePayload.title = newTitle;

                            await updateMultiGenChat(saveChatId, updatePayload);

                            setChats(prev => prev.map(c =>
                                c.id === saveChatId
                                    ? { ...c, messages: updatedMessages, ...(newTitle ? { title: newTitle } : {}), updatedAt: new Date().toISOString() }
                                    : c
                            ));
                        } else {
                            // Background chat creation didn't complete yet - create new chat with full messages
                            let title = effectivePrompt.trim();
                            if (!title) {
                                title = activeTab === "image" ? "Image Generation" :
                                    activeTab === "audio" ? "Audio Generation" :
                                        activeTab === "video" ? "Video Generation" : "New Chat";
                            } else {
                                title = title.length > 30 ? title.substring(0, 30) + "..." : title;
                            }

                            const newChat = await createMultiGenChat({
                                title: title,
                                messages: [userMessageForDB, messageToSave],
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

            // Remove any empty assistant message (blank box fix)
            setMessages(prev => {
                const lastMsg = prev[prev.length - 1];
                if (lastMsg && lastMsg.role === 'assistant' && (!lastMsg.content || lastMsg.content === '')) {
                    return prev.slice(0, -1);
                }
                return prev;
            });

            setIsGenerating(false);
            setIsStreaming(false);
        }
    };

    const handlePurchase = async (model: any, usage: any = {}) => {
        try {
            // FREE TIER TRACKING
            const freeTextTokensUsed = checkUser?.freeTextTokensUsed || 0;
            const freeImageGenerationsUsed = checkUser?.freeImageGenerationsUsed || 0;
            const FREE_TEXT_TOKEN_LIMIT = 10000000;
            const FREE_IMAGE_LIMIT = 2;

            const isTextFreeTier = model.type === 'text' && freeTextTokensUsed < FREE_TEXT_TOKEN_LIMIT;
            const isImageFreeTier = model.type === 'image' && freeImageGenerationsUsed < FREE_IMAGE_LIMIT;

            // Track and return for free tier generations
            if (isTextFreeTier && (usage.inputTokens || usage.outputTokens)) {
                try {
                    await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/track-text-usage`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({ inputTokens: usage.inputTokens || 0, outputTokens: usage.outputTokens || 0 }),
                    });
                    const userRes = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, { credentials: "include" });
                    if (userRes.ok) { setCheckUser((await userRes.json()).data); }
                    toast.success('Free tier: No charge for this generation');
                } catch (err) { console.error('Track text usage error:', err); }
                return;
            }

            if (isImageFreeTier) {
                try {
                    await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/track-image-usage`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        credentials: 'include',
                        body: JSON.stringify({ count: 1 }),
                    });
                    const userRes = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, { credentials: "include" });
                    if (userRes.ok) { setCheckUser((await userRes.json()).data); }
                    const remaining = FREE_IMAGE_LIMIT - freeImageGenerationsUsed - 1;
                    toast.success(`Free tier: ${remaining} free image${remaining !== 1 ? 's' : ''} left`);
                } catch (err) { console.error('Track image usage error:', err); }
                return;
            }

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
                // Show error toast and redirect if insufficient balance
                if (purchaseData.message?.includes("Insufficient")) {
                    toast.error("You have insufficient balance, please recharge");
                    setTimeout(() => {
                        router.push('/pricing');
                    }, 1500);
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
        toast.info('Downloading...');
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
                        toast.dismiss();
                        toast.success('Downloaded!');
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
        if (!isChatActive) {
            // Check if user is authenticated before redirecting
            if (!checkUser) {
                // Store prompt and context in sessionStorage for retrieval after sign-in
                const pendingData = {
                    prompt: prompt,
                    type: activeTab,
                    modelId: selectedModel?.id,
                    images: attachedImages
                };
                sessionStorage.setItem('pendingGenerateData', JSON.stringify(pendingData));
                
                toast.info("Please login to continue");
                router.push(`/sign-in?from=${encodeURIComponent('/generate/ai-chat')}`);
                return;
            }

            // Direct redirection to dedicated AI-chat page with context
            const params = new URLSearchParams();
            if (prompt) params.set('prompt', prompt);
            params.set('type', activeTab);
            if (selectedModel?.id) params.set('modelId', selectedModel.id);

            // Store attached images in sessionStorage (can't pass via URL)
            if (attachedImages.length > 0) {
                console.log('[Generate] Storing images in sessionStorage:', attachedImages.length);
                sessionStorage.setItem('pendingChatImages', JSON.stringify(attachedImages));
                params.set('hasImages', 'true');
            }

            router.push(`/generate/ai-chat?${params.toString()}`);
            return;
        }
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
                    onSearchClick={() => setIsSearchOpen(true)}
                    onUpdateChat={(chatId, newTitle) => {
                        setChats(prev => prev.map(c => c.id === chatId ? { ...c, title: newTitle } : c));
                    }}
                    onShowBattleArena={() => setShowBattleArena(true)}
                    onShowRemixGallery={() => setShowRemixGallery(true)}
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
                            toast.success(`Remix Loaded`);
                            setShowRemixGallery(false);
                        }}
                    />
                    <PromptBattleArena
                        isOpen={showBattleArena}
                        onClose={() => setShowBattleArena(false)}
                    />

                    {/* Mobile Settings Bottom Sheet */}
                    {showMobileSettings && (
                        <div className="md:hidden fixed inset-0 z-[100] flex items-end">
                            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowMobileSettings(false)} />
                            <div className="relative w-full bg-background rounded-t-3xl border-t border-border/50 max-h-[80vh] overflow-hidden animate-in slide-in-from-bottom duration-300">
                                <div className="flex items-center justify-between p-4 border-b border-border/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-slate-500/10 flex items-center justify-center">
                                            <Settings2 className="w-5 h-5 text-slate-500" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold">Model Settings</h3>
                                            <p className="text-xs text-muted-foreground">{selectedModel?.name}</p>
                                        </div>
                                    </div>
                                    <button onClick={() => setShowMobileSettings(false)} className="p-2 rounded-full hover:bg-secondary">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                                <div className="p-4 overflow-y-auto max-h-[60vh] no-scrollbar">
                                    {selectedModel?.settings && Object.keys(selectedModel.settings).length > 0 ? (
                                        <ModelSettings
                                            settings={modelSettings}
                                            model={selectedModel}
                                            onSettingsChange={handleSettingsChange}
                                            showAdvancedSettings={true}
                                            compact={false}
                                        />
                                    ) : (
                                        <p className="text-center text-muted-foreground py-8">No settings available for this model</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Mobile Chat Search Bottom Sheet */}
                    {showChatSearch && (
                        <div className="md:hidden fixed inset-0 z-[100] flex items-end">
                            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => { setShowChatSearch(false); setChatSearchQuery(""); }} />
                            <div className="relative w-full bg-background rounded-t-3xl border-t border-border/50 max-h-[80vh] overflow-hidden animate-in slide-in-from-bottom duration-300">
                                <div className="flex items-center justify-between p-4 border-b border-border/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                                            <Search className="w-5 h-5 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="font-semibold">Search Chats</h3>
                                            <p className="text-xs text-muted-foreground">{chats.length} conversations</p>
                                        </div>
                                    </div>
                                    <button onClick={() => { setShowChatSearch(false); setChatSearchQuery(""); }} className="p-2 rounded-full hover:bg-secondary">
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
                                        .filter(c => !chatSearchQuery || (c.title || "Untitled").toLowerCase().includes(chatSearchQuery.toLowerCase()))
                                        .map(chat => (
                                            <button
                                                key={chat.id}
                                                onClick={() => {
                                                    handleSelectChat(chat);
                                                    setShowChatSearch(false);
                                                    setChatSearchQuery("");
                                                }}
                                                className={cn(
                                                    "w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left",
                                                    activeChatId === chat.id ? "bg-primary/10 border border-primary/30" : "hover:bg-secondary/50"
                                                )}
                                            >
                                                <div className="w-10 h-10 rounded-lg bg-secondary/50 flex items-center justify-center shrink-0">
                                                    <MessageSquare className="w-4 h-4 text-muted-foreground" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium truncate">{chat.title || "Untitled"}</p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {new Date(chat.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </button>
                                        ))
                                    }
                                    {chats.filter(c => !chatSearchQuery || (c.title || "Untitled").toLowerCase().includes(chatSearchQuery.toLowerCase())).length === 0 && (
                                        <p className="text-center text-muted-foreground py-8">No chats found</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                    <div className="relative z-10 flex flex-col h-full w-full">

                        {/* Back Button & Mobile Sidebar Toggle */}
                        {handleFullLayout && (
                            <div className="absolute top-4 sm:top-8 left-3 sm:left-4 z-50 flex items-center gap-2">



                                {/* Back Button - Icon only on mobile, with text on desktop */}
                                <motion.button
                                    whileHover={{ x: -4, scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={onBack}
                                    className="flex items-center justify-center gap-2 w-12 h-12 sm:w-auto sm:h-auto sm:px-4 sm:py-2 bg-secondary/95 hover:bg-secondary text-secondary-foreground rounded-2xl sm:rounded-full text-sm font-medium transition-colors shadow-xl backdrop-blur-md border border-border/50"
                                >
                                    <ChevronDown className="w-6 h-6 sm:w-4 sm:h-4 rotate-90" />
                                    <span className="hidden sm:inline">Back</span>
                                </motion.button>

                                <button
                                    onClick={() => setIsSidebarOpen(true)}
                                    className="md:hidden flex items-center justify-center w-12 h-12 bg-secondary/95 hover:bg-secondary text-secondary-foreground rounded-2xl transition-colors shadow-xl backdrop-blur-md border border-border/50"
                                >
                                    <Menu className="w-6 h-6" />
                                </button>

                                {/* Mobile New Chat Button */}
                                <button
                                    onClick={handleNewChat}
                                    className="md:hidden flex items-center justify-center w-12 h-12 bg-primary/90 hover:bg-primary text-primary-foreground rounded-2xl transition-colors shadow-xl backdrop-blur-md border border-primary/50"
                                    title="New Chat"
                                >
                                    <SquarePen className="w-5 h-5" />
                                </button>
                            </div>
                        )}




                        {/* Empty State / Hero Section - Balanced viewport spacing with clear header headroom */}
                        {!handleFullLayout && (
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
                                                y: [0, -5, 0]
                                            }}
                                            transition={{
                                                opacity: { duration: 0.6, delay: 0.2 },
                                                x: { duration: 0.6, delay: 0.2 },
                                                rotateY: { duration: 0.6, delay: 0.2 },
                                                y: { duration: 2, repeat: Infinity, ease: "easeInOut", delay: 1 }
                                            }}
                                            className="bg-clip-text text-transparent bg-gradient-to-r from-white via-indigo-400 to-violet-500 inline-block"
                                        >
                                            RE-IMAGINE
                                        </motion.span>

                                        {/* "Studio" word with animation */}
                                        {/* <motion.span
                                            initial={{ opacity: 0, x: 30, rotateY: 90 }}
                                            animate={{
                                                opacity: 1,
                                                x: 0,
                                                rotateY: 0,
                                                y: [0, -5, 0]
                                            }}
                                            transition={{
                                                opacity: { duration: 0.6, delay: 0.4 },
                                                x: { duration: 0.6, delay: 0.4 },
                                                rotateY: { duration: 0.6, delay: 0.4 },
                                                y: { duration: 2, repeat: Infinity, ease: "easeInOut", delay: 1.5 }
                                            }}
                                            className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-primary to-indigo-600 inline-block"
                                        >
                                           
                                        </motion.span> */}

                                        {/* Shimmer overlay */}
                                        {/* <motion.span
                                            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                                            animate={{ x: ["-100%", "200%"] }}
                                            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", repeatDelay: 2 }}
                                        /> */}
                                    </h1>
                                    {/* Animated glow underline */}
                                    <motion.div
                                        className="absolute -inset-x-0 -bottom-2 h-1 bg-gradient-to-r from-transparent via-indigo-500/70 to-transparent blur-md rounded-full mx-auto w-2/3"
                                        animate={{ opacity: [0.5, 1, 0.5] }}
                                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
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
                                    <div className="bg-background/40 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-2xl overflow-visible relative transition-all duration-500 hover:border-white/25 group/box">

                                        <div className="px-5 py-3 relative z-10">
                                            <textarea
                                                ref={landingTextareaRef}
                                                placeholder={`Describe the ${activeTab} content you want to generate...`}
                                                className="w-full min-h-[32px] max-h-[100px] bg-transparent border-none outline-none focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-none text-base resize-none p-0.5 pr-10 placeholder:text-muted-foreground/40 scrollbar-hide shadow-none dark:shadow-none overflow-y-auto"
                                                style={{ boxShadow: "none", scrollbarWidth: 'none', msOverflowStyle: 'none' }}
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
                                            <div className="absolute top-2.5 right-3">
                                                <button
                                                    onClick={handleMagicPrompt}
                                                    disabled={isEnhancing || !prompt.trim()}
                                                    className={cn(
                                                        "p-1.5 rounded-lg transition-all duration-200 group/magic",
                                                        isEnhancing
                                                            ? "bg-violet-500/20 text-violet-600"
                                                            : "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-muted-foreground hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:text-violet-600 hover:scale-110"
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



                                        {/* Style Presets List (Image/Video Only) - Hidden on Mobile */}
                                        {(activeTab === 'image' || activeTab === 'video') && (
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
                                                            <DropdownMenuItem onSelect={() => fileInputRef.current?.click()} className="gap-3 py-2.5">
                                                                <ImageIcon className="w-4 h-4 text-emerald-500" />
                                                                <span>Upload Image</span>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem onSelect={handleSurpriseMe} className="gap-3 py-2.5">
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
                                                            {activeTab === 'text' && (
                                                                <>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem onSelect={() => setWebSearchEnabled(!webSearchEnabled)} className="gap-3 py-2.5">
                                                                        <Globe className={cn("w-4 h-4", webSearchEnabled ? "text-cyan-500" : "text-cyan-500")} />
                                                                        <span>Web Search</span>
                                                                        {webSearchEnabled && <span className="ml-auto text-xs bg-cyan-500/20 text-cyan-500 px-1.5 py-0.5 rounded-full animate-pulse">ON</span>}
                                                                    </DropdownMenuItem>
                                                                </>
                                                            )}
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem onSelect={() => setShowMobileSettings(true)} className="gap-3 py-2.5">
                                                                <Settings2 className="w-4 h-4 text-slate-500" />
                                                                <span>Model Settings</span>
                                                            </DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>

                                                    {/* Mode Selector */}
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <button className="flex items-center justify-center w-12 h-12 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 transition-all shrink-0">
                                                                {React.createElement(tabs.find(t => t.id === activeTab)?.icon || Type, { className: "w-6 h-6" })}
                                                            </button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="start">
                                                            {tabs.map(tab => {
                                                                const Icon = tab.icon;
                                                                return (
                                                                    <DropdownMenuItem key={tab.id} onClick={() => setActiveTab(tab.id as GenerationType)} className="gap-2 py-2">
                                                                        <Icon className="w-4 h-4" />
                                                                        <span>{tab.label}</span>
                                                                    </DropdownMenuItem>
                                                                )
                                                            })}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>

                                                    {/* Model Selector */}
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <button className="flex items-center gap-2 h-12 px-3 rounded-xl bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary transition-all min-w-0 flex-1 max-w-[120px]">
                                                                <span className="truncate text-sm font-medium">{selectedModel?.name || "Model"}</span>
                                                                <ChevronDown className="w-4 h-4 opacity-50 shrink-0" />
                                                            </button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent className="w-64 p-0" align="start">
                                                            <div className="p-2 border-b">
                                                                <div className="relative">
                                                                    <Search className="absolute left-2 top-2 h-3.5 w-3.5 text-muted-foreground" />
                                                                    <input className="w-full bg-secondary/50 rounded-md py-1.5 pl-7 pr-2 text-sm" placeholder="Search..." value={modelSearch} onChange={(e) => setModelSearch(e.target.value)} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} />
                                                                </div>
                                                            </div>
                                                            <div className="max-h-[250px] overflow-y-auto no-scrollbar p-1">
                                                                {loadingModels ? (
                                                                    <div className="p-4 text-center text-sm text-muted-foreground"><Sparkles className="w-4 h-4 animate-spin mx-auto" /></div>
                                                                ) : filteredModels.length === 0 ? (
                                                                    <div className="p-4 text-center text-sm text-muted-foreground">No models</div>
                                                                ) : (
                                                                    filteredModels.map(m => (
                                                                        <DropdownMenuItem key={m.id} onClick={() => handleModelSelect(m)} className={cn("cursor-pointer flex items-center justify-between py-2", selectedModel?.id === m.id && "bg-primary/5")}>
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
                                                                                    <span className="font-medium text-sm truncate">{m.name}</span>
                                                                                    {/* <span className="text-[10px] text-muted-foreground">{m.provider}</span> */}
                                                                                </div>
                                                                            </div>
                                                                            {m.cost === 0 ? (
                                                                                <span className="text-[10px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded-full whitespace-nowrap">Free</span>
                                                                            ) : m.type === 'image' && m.baseImageRate ? (
                                                                                <span className="text-[10px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded-full whitespace-nowrap">{m.baseImageRate}/img</span>
                                                                            ) : (m.type === 'audio' || m.type === 'video') && m.costPerSecond ? (
                                                                                <span className="text-[10px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded-full whitespace-nowrap">{m.costPerSecond}/sec</span>
                                                                            ) : m.type === 'text' && m.outputTokenRate ? (
                                                                                <span className="text-[10px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded-full whitespace-nowrap">{m.outputTokenRate}/1K</span>
                                                                            ) : (
                                                                                <span className="text-[10px] bg-amber-500/10 text-amber-500 px-1.5 py-0.5 rounded-full whitespace-nowrap">{m.cost}</span>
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
                                                                : "bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-muted-foreground"
                                                        )}
                                                        title="Voice input"
                                                    >
                                                        {isListening ? <Volume2 className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                                                    </button>

                                                    {/* Send Button */}
                                                    <button
                                                        onClick={handleGenerateWrapper}
                                                        disabled={isGenerating || (!prompt.trim() && attachedImages.length === 0) || !selectedModel}
                                                        className={cn(
                                                            "flex items-center justify-center w-12 h-12 rounded-xl transition-all shrink-0",
                                                            isGenerating || (!prompt.trim() && attachedImages.length === 0) || !selectedModel
                                                                ? "bg-zinc-800 text-zinc-500"
                                                                : "bg-primary text-primary-foreground shadow-lg shadow-primary/30"
                                                        )}
                                                    >
                                                        {isGenerating ? <Zap className="w-6 h-6 animate-pulse" /> : <Send className="w-6 h-6" />}
                                                    </button>
                                                </div>
                                            </div>

                                            {/* DESKTOP VIEW */}
                                            <div className="hidden md:flex items-center gap-1 overflow-x-auto scrollbar-hide">
                                                {/* Add Button Menu (Uploads etc) - Extended on Mobile */}
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <button
                                                            className="flex items-center justify-center w-9 h-9 md:w-7 md:h-7 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 transition-all shrink-0"
                                                        >
                                                            <Plus className="w-4 h-4 md:w-3.5 md:h-3.5" />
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
                                                        {/* Mobile-only: Extra actions */}
                                                        <DropdownMenuSeparator className="md:hidden" />
                                                        <DropdownMenuItem
                                                            onSelect={handleSurpriseMe}
                                                            className="cursor-pointer gap-2 md:hidden"
                                                        >
                                                            <Shuffle className="w-4 h-4" />
                                                            <span>Surprise Me</span>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onSelect={() => setShowRemixGallery(true)}
                                                            className="cursor-pointer gap-2 md:hidden"
                                                        >
                                                            <Sparkles className="w-4 h-4" />
                                                            <span>Community Remix</span>
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem
                                                            onSelect={() => setShowBattleArena(true)}
                                                            className="cursor-pointer gap-2 md:hidden"
                                                        >
                                                            <Swords className="w-4 h-4" />
                                                            <span>Prompt Battle</span>
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>

                                                {/* Hidden File Input */}
                                                <input
                                                    type="file"
                                                    ref={fileInputRef}
                                                    className="hidden"
                                                    accept="image/*"
                                                    onChange={onFileChange}
                                                    disabled={!selectedModel || !(selectedModel.imageinput || selectedModel.imageinputopt)}
                                                />

                                                {/* Surprise Me Button - Hidden on mobile, visible on desktop */}
                                                <button
                                                    onClick={handleSurpriseMe}
                                                    className="hidden md:flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 transition-all text-muted-foreground hover:text-foreground shrink-0"
                                                    title="Get a random creative prompt"
                                                >
                                                    <Shuffle className="w-3 h-3" />
                                                    <span>Surprise Me</span>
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

                                                {/* Web Search Toggle - Only for Text Generation - Hidden on mobile */}
                                                {activeTab === "text" && (
                                                    <button
                                                        onClick={() => setWebSearchEnabled(!webSearchEnabled)}
                                                        className={cn(
                                                            "hidden md:flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium transition-all shrink-0",
                                                            webSearchEnabled
                                                                ? "bg-cyan-500/10 text-cyan-600 border border-cyan-500/20 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20"
                                                                : "bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground hover:text-foreground"
                                                        )}
                                                    >
                                                        <Globe className="w-3 h-3" />
                                                        <span>Web Search</span>
                                                        {webSearchEnabled && <span className="w-1 h-1 rounded-full bg-cyan-500 animate-pulse" />}
                                                    </button>
                                                )}

                                                {/* Divider */}
                                                {/* <div className="w-px h-5 bg-border/50 mx-1" /> */}

                                                {/* Generation Type Selector - Hidden on mobile */}
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <button
                                                            className="hidden md:flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 transition-all text-muted-foreground hover:text-foreground shrink-0"
                                                        >
                                                            {React.createElement(tabs.find(t => t.id === activeTab)?.icon || Type, { className: "w-3 h-3" })}
                                                            <span>{tabs.find(t => t.id === activeTab)?.label}</span>
                                                            <ChevronDown className="w-2.5 h-2.5 opacity-40" />
                                                        </button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent className="w-48" align="start" sideOffset={8}>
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

                                                {/* Model Selector Pill - Hidden on mobile */}
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <button
                                                            className="hidden md:flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium bg-primary/20 hover:bg-primary/30 border border-primary/30 text-primary transition-all max-w-[140px] shrink-0"
                                                        >
                                                            {selectedModel ? (
                                                                <>
                                                                    <span className="truncate">{selectedModel.name}</span>
                                                                </>
                                                            ) : (
                                                                <span className="text-muted-foreground">Select Model</span>
                                                            )}
                                                            <ChevronDown className="w-2.5 h-2.5 opacity-60 shrink-0" />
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
                                                                                    <span className="font-medium text-sm truncate">{m.name}</span>
                                                                                    {/* <span className="text-[10px] text-muted-foreground">{m.provider}</span> */}
                                                                                </div>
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

                                                {/* Settings Pill - Hidden on mobile */}
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild disabled={!selectedModel || !selectedModel?.settings || Object.keys(selectedModel?.settings || {}).length === 0}>
                                                        <button
                                                            className={cn(
                                                                "hidden md:flex items-center gap-1 h-7 px-2.5 rounded-lg text-[11px] font-medium transition-all shrink-0",
                                                                selectedModel && selectedModel?.settings && Object.keys(selectedModel?.settings || {}).length > 0
                                                                    ? "bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground hover:text-foreground"
                                                                    : "bg-white/[0.01] text-muted-foreground/30 border border-white/5 cursor-not-allowed opacity-50"
                                                            )}
                                                            disabled={!selectedModel || !selectedModel?.settings || Object.keys(selectedModel?.settings || {}).length === 0}
                                                        >
                                                            <Settings2 className="w-3 h-3" />
                                                            <span>Settings</span>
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

                                            {/* Send Button Group - Desktop Only */}
                                            <div className="hidden md:flex items-center gap-1 shrink-0">
                                                {/* Voice Button */}
                                                <button
                                                    onClick={handleVoiceInput}
                                                    className={cn(
                                                        "flex items-center justify-center w-7 h-7 rounded-lg transition-all duration-200",
                                                        isListening
                                                            ? "bg-red-500 text-white animate-pulse shadow-md shadow-red-500/20"
                                                            : "bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 text-muted-foreground hover:text-foreground"
                                                    )}
                                                    title="Speak to type"
                                                >
                                                    {isListening ? <Volume2 className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                                                </button>



                                                {/* Send Button - Compact Style */}
                                                <button
                                                    onClick={handleGenerateWrapper}
                                                    disabled={isGenerating || (!prompt.trim() && attachedImages.length === 0) || !selectedModel}
                                                    className={cn(
                                                        "relative inline-flex items-center justify-center gap-1.5 px-4 h-7 rounded-lg transition-all duration-300 overflow-hidden font-medium text-[11px] border shrink-0 group",
                                                        isGenerating || (!prompt.trim() && attachedImages.length === 0) || !selectedModel
                                                            ? "bg-white/[0.02] text-white/10 border-white/5 cursor-not-allowed"
                                                            : "bg-primary text-primary-foreground shadow-md shadow-primary/25 hover:shadow-primary/40 active:scale-95 border-white/10"
                                                    )}
                                                >
                                                    <span className="relative z-10 flex items-center gap-1.5">
                                                        {isGenerating ? <Zap className="w-3 h-3 animate-pulse" /> : "Generate"}
                                                        {!isGenerating && <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-300" />}
                                                    </span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* FREE TIER USAGE INDICATOR */}
                                {checkUser && (
                                    <div className="flex justify-center mt-2">
                                        {activeTab === 'text' && (
                                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                                    Free: {((250000 - (checkUser?.freeTextTokensUsed || 0)) / 1000).toFixed(0)}K/250K left
                                                </span>
                                            </div>
                                        )}
                                        {activeTab === 'image' && (checkUser?.freeImageGenerationsUsed || 0) < 2 && (
                                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs">
                                                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse"></span>
                                                <span className="text-violet-600 dark:text-violet-400 font-medium">
                                                    Free: {2 - (checkUser?.freeImageGenerationsUsed || 0)}/2 images left
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Prompt Suggestions Section - Using Extracted Component */}
                                <PromptSuggestions
                                    activeTab={activeTab}
                                    onSelect={(prompt) => setPrompt(prompt)}
                                />

                                {/* Full Chat Toggle Button - Floating on the right side of the screen */}
                                <div className="fixed bottom-10 right-10 z-50">
                                    <Link href="/generate/ai-chat">
                                        <motion.button
                                            initial={{ opacity: 0, x: 100 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            whileHover={{
                                                y: -5,
                                                scale: 1.05,
                                                boxShadow: "0 10px 25px -5px rgba(99, 102, 241, 0.4), 0 10px 10px -5px rgba(99, 102, 241, 0.2)"
                                            }}
                                            whileTap={{ scale: 0.98 }}
                                            className="group relative flex items-center gap-3 px-6 py-4 bg-gradient-to-br from-primary/90 to-indigo-600/90 backdrop-blur-md border border-primary/40 text-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden"
                                        >
                                            {/* Main content */}
                                            <div className="relative z-10 flex items-center gap-3">
                                                <MessageSquare className="w-5 h-5 text-white" />
                                                <span className="font-bold text-base tracking-tight">AI Chat</span>
                                            </div>

                                            {/* Animated gradient background */}
                                            <div className="absolute inset-0 bg-gradient-to-r from-primary/80 via-indigo-500/80 to-purple-600/80 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                                            {/* Shine effect */}
                                            <div className="absolute top-0 -inset-full h-full w-1/2 transform -skew-x-12 bg-gradient-to-r from-transparent to-white/20 group-hover:animate-shine" />

                                            {/* Glow effect */}
                                            <div className="absolute -inset-1 bg-primary/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                        </motion.button>
                                    </Link>
                                </div>
                            </div>
                        )}

                        {/* Chat History Area - Skeleton or MessageList */}
                        {handleFullLayout && (
                            isLoadingMessages ? (
                                <div className="flex-1 overflow-y-auto no-scrollbar px-3 md:px-4 pt-20 md:pt-4 pb-4 space-y-6 w-full max-w-5xl mx-auto z-10 animate-pulse">
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className={cn("flex flex-col gap-2", i % 2 === 0 ? "items-start" : "items-end")}>
                                            <div className={cn("h-4 bg-white/5 rounded-full", i % 2 === 0 ? "w-48" : "w-32")} />
                                            <div className={cn("h-24 bg-white/[0.03] border border-white/5 rounded-2xl w-full max-w-[80%]", i % 2 === 0 ? "rounded-tl-none" : "rounded-tr-none")} />
                                        </div>
                                    ))}
                                </div>
                            ) : (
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
                                    activeTab={activeTab}
                                    selectedModel={selectedModel}
                                />
                            )
                        )}

                        {/* Prompt Box Area - Using Extracted ChatInputArea */}
                        {handleFullLayout && (
                            <>
                                {/* FREE TIER INDICATOR - Show ABOVE when there are messages */}
                                {checkUser && messages.length > 0 && (
                                    <div className="flex justify-center mb-0 px-4 max-w-3xl mx-auto">
                                        {activeTab === 'text' && (
                                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                                    Free: {((250000 - (checkUser?.freeTextTokensUsed || 0)) / 1000).toFixed(0)}K/250K left
                                                </span>
                                            </div>
                                        )}
                                        {activeTab === 'image' && (checkUser?.freeImageGenerationsUsed || 0) < 2 && (
                                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                                    Free: {2 - (checkUser?.freeImageGenerationsUsed || 0)}/2 images left
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}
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
                                    className={(messages.length === 0 && !isLoadingMessages && !activeChatId)
                                        ? "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                                        : "flex-none mb-4 pt-2"
                                    }
                                    checkUser={checkUser}
                                />
                                {/* FREE TIER INDICATOR - Show ABOVE when new chat (centered) */}
                                {checkUser && messages.length === 0 && !isLoadingMessages && !activeChatId && (
                                    <div className="flex justify-center mt-6 md:mt-8 px-4 max-w-3xl mx-auto absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[120px]">
                                        {activeTab === 'text' && (
                                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                                    Free: {((250000 - (checkUser?.freeTextTokensUsed || 0)) / 1000).toFixed(0)}K/250K left
                                                </span>
                                            </div>
                                        )}
                                        {activeTab === 'image' && (checkUser?.freeImageGenerationsUsed || 0) < 2 && (
                                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                                    Free: {2 - (checkUser?.freeImageGenerationsUsed || 0)}/2 images left
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                )}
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
                                                    if (e.key === 'Escape') setIsSearchOpen(false);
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
                                                <SquarePen size={18} className="text-muted-foreground group-hover:text-foreground" />
                                                <span className="font-medium text-sm">New chat</span>
                                            </Button>

                                            <div className="mt-4 px-4 pb-2">
                                                <span className="text-[10px] font-bold text-muted-foreground/60 tracking-widest uppercase">Recent</span>
                                            </div>

                                            <div className="space-y-1 max-h-[300px] overflow-y-auto no-scrollbar pb-2">
                                                {filteredSearchChats.map(chat => (
                                                    <div
                                                        key={chat.id}
                                                        onClick={() => {
                                                            handleSelectChat(chat);
                                                            setIsSearchOpen(false);
                                                        }}
                                                        className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-accent/50 group rounded-xl transition-colors mx-1"
                                                    >
                                                        <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30 group-hover:bg-primary transition-colors" />
                                                        <span className="text-sm text-foreground/80 group-hover:text-foreground line-clamp-1">{chat.title || "Untitled"}</span>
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