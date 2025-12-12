"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Type, 
  Image as ImageIcon, 
  Music, 
  Video, 
  Sparkles, 
  Zap, 
  Copy, 
  Download, 
  Share2,
  ChevronDown,
  X,
  Settings2,
  Upload,
  Send,
  Plus,
  Pin,
  MessageSquare,
  Pencil,
  MoreVertical,
  Volume2,
  Play,
  Pause,
  Bookmark,
  ExternalLink,
  Mic,
  Wand2,
  Palette,
  Shuffle,
  RefreshCw
} from "lucide-react";
import { cn } from "@/lib/utils";
import { fetchModelBySlug, fetchModelsByType } from "@/services/models/modelServices";
import ModelSettings from "@/components/ModelSettings";
import ImageUploader from "@/components/ui/ImageUploader";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import axios from "axios";
import { useSetCoinBalance } from "@/lib/userStore";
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

type GenerationType = "text" | "image" | "audio" | "video";

interface Message {
    role: "user" | "assistant";
    content: any; // string for text, url/base64 for media
    type: GenerationType;
    modelName?: string;
    timestamp: number;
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
}

export const MultiGenChatbot = ({ isChatActive = false, onChatStart, onBack, onTabChange }: MultiGenChatbotProps) => {
  const [activeTab, setActiveTab] = useState<GenerationType>("image");
  const [models, setModels] = useState<any[]>([]);
  const [selectedModel, setSelectedModel] = useState<any | null>(null);
  const [loadingModels, setLoadingModels] = useState(false);
  
  // Generation State
  const [prompt, setPrompt] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [attachedImages, setAttachedImages] = useState<string[]>([]);
  const [pinnedContexts, setPinnedContexts] = useState<any[]>([]); // { id, type, content, preview }
  const [modelSettings, setModelSettings] = useState<Record<string, any>>({});
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [checkUser, setCheckUser] = useState<any>(null);
  
  // New Engagement States
  const [isListening, setIsListening] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  
  // Style Presets Definition
  interface StylePreset {
    id: string;
    label: string;
    value: string;
    color: string;
    icon?: any;
  }
  
  const stylePresets: StylePreset[] = [
    { id: 'cinematic', label: 'Cinematic', value: ', cinematic lighting, 8k, realistic, detailed, intense emotion, dramatic atmosphere', color: 'from-amber-500/20 to-orange-600/20' },
    { id: 'anime', label: 'Anime', value: ', anime style, studio ghibli, vibrant colors, cel shaded, detailed background', color: 'from-pink-500/20 to-rose-600/20' },
    { id: '3d', label: '3D Render', value: ', 3d render, unreal engine 5, octane render, ray tracing, hyper realistic', color: 'from-blue-500/20 to-cyan-600/20' },
    { id: 'painting', label: 'Oil Painting', value: ', oil painting style, brush strokes, canvas texture, artistic, masterpiece', color: 'from-emerald-500/20 to-green-600/20' },
    { id: 'cyberpunk', label: 'Cyberpunk', value: ', cyberpunk, neon lights, futuristic city, high tech, synthwave, dark atmosphere', color: 'from-violet-500/20 to-purple-600/20' },
    { id: 'photo', label: 'Photography', value: ', photorealistic, 35mm, bokeh, sharp focus, professional photography', color: 'from-slate-500/20 to-gray-600/20' },
  ];

  // Prompt Suggestions - Curated prompts for quick start
  interface PromptSuggestion {
    id: string;
    prompt: string;
    category: GenerationType;
    emoji: string;
    gradient: string;
  }

  const promptSuggestions: PromptSuggestion[] = [
    // Image Prompts
    { id: 'img1', prompt: 'A majestic dragon flying over a misty mountain at sunset, epic fantasy art', category: 'image', emoji: '🐉', gradient: 'from-orange-500/20 to-red-600/20' },
    { id: 'img2', prompt: 'Futuristic cyberpunk city street at night with neon signs and flying cars', category: 'image', emoji: '🌃', gradient: 'from-purple-500/20 to-pink-600/20' },
    { id: 'img3', prompt: 'Cute corgi puppy wearing a tiny astronaut suit floating in space', category: 'image', emoji: '🚀', gradient: 'from-blue-500/20 to-cyan-600/20' },
    { id: 'img4', prompt: 'Serene Japanese zen garden with cherry blossoms and a koi pond', category: 'image', emoji: '🌸', gradient: 'from-pink-500/20 to-rose-600/20' },
    { id: 'img5', prompt: 'Photorealistic portrait of a wise old wizard with glowing magical staff', category: 'image', emoji: '🧙', gradient: 'from-indigo-500/20 to-violet-600/20' },
    // Video Prompts
    { id: 'vid1', prompt: 'Cinematic drone shot flying through ancient ruins overgrown with vegetation', category: 'video', emoji: '🎬', gradient: 'from-emerald-500/20 to-green-600/20' },
    { id: 'vid2', prompt: 'Timelapse of northern lights dancing over a frozen lake', category: 'video', emoji: '🌌', gradient: 'from-teal-500/20 to-cyan-600/20' },
    { id: 'vid3', prompt: 'Slow motion coffee being poured into a glass cup with cream swirling', category: 'video', emoji: '☕', gradient: 'from-amber-500/20 to-yellow-600/20' },
    // Text Prompts
    { id: 'txt1', prompt: 'Write a compelling product description for an innovative smart water bottle', category: 'text', emoji: '✍️', gradient: 'from-slate-500/20 to-gray-600/20' },
    { id: 'txt2', prompt: 'Create a short bedtime story about a brave little mouse who saves the forest', category: 'text', emoji: '📖', gradient: 'from-amber-500/20 to-orange-600/20' },
    { id: 'txt3', prompt: 'Generate 5 creative marketing taglines for an eco-friendly fashion brand', category: 'text', emoji: '💡', gradient: 'from-yellow-500/20 to-lime-600/20' },
    // Music Prompts
    { id: 'mus1', prompt: 'Lo-fi hip hop beat with vinyl crackle, perfect for studying and relaxation', category: 'audio', emoji: '🎵', gradient: 'from-violet-500/20 to-purple-600/20' },
    { id: 'mus2', prompt: 'Epic orchestral trailer music with powerful drums and dramatic strings', category: 'audio', emoji: '🎻', gradient: 'from-red-500/20 to-rose-600/20' },
    { id: 'mus3', prompt: 'Upbeat tropical house track with summer vibes and catchy melody', category: 'audio', emoji: '🏝️', gradient: 'from-cyan-500/20 to-blue-600/20' },
  ];

  // Surprise Me - Random prompt generator (category-aware)
  const surprisePrompts: Record<GenerationType, string[]> = {
    image: [
      "A steampunk owl wearing a monocle reading a tiny newspaper",
      "An underwater tea party with mermaids and seahorses",
      "A cozy coffee shop on the moon with Earth visible through the window",
      "A samurai cat standing on a cherry blossom bridge at sunset",
      "A neon-lit ramen shop in a rainy cyberpunk alley",
      "A tiny dragon sleeping inside a teacup",
      "An astronaut discovering a garden of glowing flowers on Mars",
      "A vintage robot learning to paint watercolors",
    ],
    video: [
      "A butterfly emerging from a crystal cocoon in slow motion",
      "Drone flythrough of an ancient temple covered in vines",
      "Timelapse of a city transforming from day to night",
      "Ocean waves crashing against rocks in cinematic slow motion",
      "A cat chasing a laser pointer across a living room",
    ],
    text: [
      "Write a motivational speech for someone starting a new business",
      "Create a short horror story in 100 words",
      "Explain quantum physics like I'm 5 years old",
      "Write a formal email requesting a raise",
      "Generate 10 creative names for a pet cafe",
      "Write a romantic poem about rainy days",
    ],
    audio: [
      "Relaxing lo-fi beats for studying, soft piano with rain sounds",
      "Epic cinematic trailer music with powerful drums",
      "Upbeat pop song about summer adventures",
      "Calm meditation music with nature sounds",
      "Jazz cafe background music, smooth saxophone",
    ],
  };

  const handleSurpriseMe = () => {
    const prompts = surprisePrompts[activeTab] || surprisePrompts.image;
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
    setPrompt(randomPrompt);
    toast.success('✨ Surprise prompt loaded!');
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
        // Pre-set defaults if needed
      }
    } catch (error) {
        console.error("Failed to fetch full model details", error);
    }
  };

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

    if (isListening) {
      // Manual stop handled by onend usually, but good to have toggle
      // We'll rely on the recognition instance if we kept it in ref, 
      // but simple toggle for UI state is okay for now.
      setIsListening(false);
      return;
    }

    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      toast.info("Listening...");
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
      toast.error("Voice input failed.");
    };

    recognition.onend = () => {
      setIsListening(false);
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

  const handleGenerate = async () => {
    if (!checkUser) {
        toast.error("Please login to continue.");
        return;
    }
    if (!selectedModel) return;
    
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
    
    // Add User Message
    const userMessage: Message = {
        role: "user",
        // Store prompt as is, UI will show pinned items separately if we want, or we can stash them
        // For chat history, maybe show just the user inputs?
        content: allImages.length > 0 ? { prompt: effectivePrompt, image: allImages[0], images: allImages } : effectivePrompt,
        type: activeTab,
        timestamp: Date.now()
    };
    setMessages(prev => [...prev, userMessage]);
    
    // Clear Input immediately for better feel
    setPrompt("");
    setAttachedImages([]);
    // We do NOT clear pinned contexts automatically usually? 
    // "that will make the context for that upcoming request"
    // Usually pinned items stay until unpinned? 
    // "when I pin a output then that will should look like a file... context for that upcoming request"
    // In Claude, attached files disappear after sent?
    // "Pinned" usually implies persistent? BUT "Project Knowledge" is persistent. 
    // "Pinned" output might be temporary attachment.
    // If it acts "like a file", files usually are consumed per message.
    // But "Pin" implies "keep it". 
    // I'll keep them for now. User can unpin.
    
    setPinnedContexts([]); // Clear pinned contexts after sending as requested 

    if (fileInputRef.current) fileInputRef.current.value = "";

    try {
        const payload = {
            obj: {
                prompt: effectivePrompt,
                ...(activeTab === "text" && systemPrompt.trim() ? { systemPrompt: systemPrompt } : {}),
                image: allImages[0] || null, // Primary image
                images: allImages // multiple support
            },
            settings: modelSettings,
            url: allImages[0] || null
        };

        const { data: runResponse } = await axios.post(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModel/${selectedModel.id}`,
            payload,
            { withCredentials: true }
        );

        if (runResponse.success === false) {
            toast.error(runResponse.message);
            setIsGenerating(false);
            return;
        }

        const rawOutput = runResponse.output;
        if (rawOutput.error || rawOutput === null) {
            toast.error("Model unavailable, please try again later.");
            setIsGenerating(false);
            return;
        }

        let finalOutput = "";
        if (activeTab === "text") {
             if (typeof rawOutput === 'string') {
                 try {
                     const parsed = JSON.parse(rawOutput);
                     finalOutput = parsed.result || parsed.text || rawOutput;
                 } catch {
                     finalOutput = rawOutput;
                 }
             } else {
                 finalOutput = rawOutput.result || rawOutput.text || JSON.stringify(rawOutput); // prioritized result for new models
             }
        } else if (activeTab === "image") {
            finalOutput = rawOutput.Url || rawOutput.imageUrl || rawOutput;
        } else if (activeTab === "audio") {
             finalOutput = rawOutput.audioUrl || (rawOutput.rawResponse?.data?.audio?.url) || rawOutput;
        } else if (activeTab === "video") {
            finalOutput = rawOutput.Url || rawOutput.videoUrl || rawOutput;
        }
        
        
        // Add Assistant Message
        const assistantMessage: Message = {
            role: "assistant",
            content: finalOutput,
            type: activeTab,
            modelName: selectedModel.name,
            timestamp: Date.now()
        };
        setMessages(prev => [...prev, assistantMessage]);
        
        // Stop loader immediately after output is shown
        setIsGenerating(false);

        // Run purchase in background (fire-and-forget)
        handlePurchase(selectedModel);

    } catch (error: any) {
        console.error("Generation failed", error);
        toast.error("Generation failed. Please try again.");
        setIsGenerating(false);
    }
  };
  
  const handlePurchase = async (model: any) => {
    try {
      const purchaseResponse = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchaseGenerateText`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ modelId: model.id }),
          }
      );
      const purchaseData = await purchaseResponse.json();
      
      if (purchaseData.status === "success") {
           const userRes = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, { credentials: "include" });
           if (userRes.ok) {
               const userData = await userRes.json();
               setCoinBalance(userData.data.coinBalance);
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
        let url = msg.content;
        if (msg.content.startsWith('blob:') || msg.content.startsWith('http')) {
             const response = await axios.get(url, { responseType: "blob" });
             const blob = new Blob([response.data], { type: response.headers["content-type"] });
             url = window.URL.createObjectURL(blob);
        }
        
        const link = document.createElement("a");
        const ext = msg.type === "image" ? (modelSettings?.output_format || "png") : msg.type === "audio" ? "wav" : "mp4";
        link.href = url;
        link.download = `generated-${msg.type}-${Date.now()}.${ext}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        if (url !== msg.content) window.URL.revokeObjectURL(url);
    } catch (error) {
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
    <div className="flex flex-col h-full w-full max-w-full relative bg-background overflow-hidden">
       
       {/* Back Button - Only visible in Chat Mode */}
       {handleFullLayout && (
            <div className="absolute top-4 left-4 z-50">
                <button 
                    onClick={onBack}
                    className="flex items-center gap-2 px-4 py-2 bg-secondary/80 hover:bg-secondary text-secondary-foreground rounded-full text-sm font-medium transition-colors shadow-sm backdrop-blur-sm border border-border/50"
                >
                    <ChevronDown className="w-4 h-4 rotate-90" />
                    Back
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



                    {/* Style Presets List (Image/Video Only) */}
                    {(activeTab === 'image' || activeTab === 'video') && (
                        <div className="px-2 pb-2">
                             <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 mask-fade-sides">
                                 {stylePresets.map(style => (
                                     <button
                                         key={style.id}
                                         onClick={() => {
                                             if (!prompt.includes(style.label)) {
                                                  // Add comma only if there's existing text
                                                  const prefix = prompt.trim() ? style.value : style.value.substring(2);
                                                  setPrompt(prev => prev.trim() + (prev.trim() ? ' ' : '') + prefix);
                                                  toast.success(`Applied ${style.label} style`);
                                             }
                                         }}
                                         className={cn(
                                             "flex-shrink-0 flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-medium transition-all duration-200",
                                             "bg-gradient-to-r border border-white/5 shadow-sm hover:scale-105 hover:shadow-md",
                                             style.color,
                                             "text-foreground/80 hover:text-foreground"
                                         )}
                                     >
                                         <Palette className="w-3 h-3 opacity-70" />
                                         {style.label}
                                     </button>
                                 ))}
                             </div>
                        </div>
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
                                                {selectedModel.cost === 0 && <span className="shrink-0 text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1 rounded">Free</span>}
                                            </>
                                        ) : (
                                            <span className="text-muted-foreground">Select Model</span>
                                        )}
                                        <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent className="w-64 max-h-[280px] overflow-y-auto no-scrollbar" align="start" sideOffset={8}>
                                    <DropdownMenuLabel className="text-xs text-muted-foreground">Available Models</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    {loadingModels ? (
                                        <div className="p-4 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
                                            <Sparkles className="w-4 h-4 animate-spin" />
                                            Loading...
                                        </div>
                                    ) : models.length === 0 ? (
                                        <div className="p-4 text-center text-sm text-muted-foreground">
                                            No models available
                                        </div>
                                    ) : (
                                        models.map(m => (
                                            <DropdownMenuItem 
                                                key={m.id} 
                                                onClick={() => handleModelSelect(m)}
                                                className={cn("cursor-pointer flex items-center justify-between py-2", selectedModel?.id === m.id && "bg-primary/5")}
                                            >
                                                <div className="flex flex-col min-w-0">
                                                    <span className="font-medium text-sm truncate">{m.name}</span>
                                                    <span className="text-[10px] text-muted-foreground">{m.provider}</span>
                                                </div>
                                                {m.cost === 0 ? (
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
                                        ))
                                    )}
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

                {/* Prompt Suggestions Section - Compact */}
                <div className="mt-6 w-full max-w-3xl animate-in fade-in slide-in-from-bottom-8 duration-700 delay-400">
                    <p className="text-[11px] text-muted-foreground mb-2 px-1">✨ Quick prompts</p>
                    <div className="flex flex-wrap gap-2 pb-2 justify-center">
                        {promptSuggestions
                            .filter(suggestion => suggestion.category === activeTab)
                            .slice(0, 4)
                            .map(suggestion => (
                                <button
                                    key={suggestion.id}
                                    onClick={() => {
                                        setPrompt(suggestion.prompt);
                                        toast.success('Prompt loaded!');
                                    }}
                                    className={cn(
                                        "flex items-center gap-2 px-3 py-2 rounded-xl border border-border/30 transition-all duration-200",
                                        "bg-gradient-to-r hover:scale-[1.02] hover:border-primary/40",
                                        suggestion.gradient
                                    )}
                                >
                                    <span className="text-base">{suggestion.emoji}</span>
                                    <span className="text-xs text-foreground/70 truncate">{suggestion.prompt.substring(0, 30)}...</span>
                                </button>
                            ))}
                    </div>
                </div>
           </div>
       )}

       {/* Chat History Area - Only visible if there are messages */}
       {handleFullLayout && (
        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar p-4 space-y-6 w-full max-w-5xl mx-auto">
             {messages.map((msg, idx) => (
                 <div key={idx} className={cn("flex flex-col gap-2 animate-in fade-in slide-in-from-bottom-2", msg.role === "user" ? "items-end" : "items-start")}>
                     
                     {/* Header Row - Role Label + Actions */}
                     <div className={cn(
                       "flex items-center gap-3 w-full",
                       msg.role === "user" ? "justify-end" : "justify-start"
                     )}>
                       {/* Role Label */}
                       {msg.role !== "user" && (
                           <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
                             {msg.modelName || "Assistant"}
                           </span>
                       )}
                       
                       {/* Action Buttons - Always Visible */}
                       <div className="flex items-center gap-1">
                         {/* Edit Button - Only for User Messages */}
                         {msg.role === "user" && (
                           <button
                             onClick={() => {
                               const content = typeof msg.content === 'object' ? msg.content.prompt : msg.content;
                               setPrompt(content);
                               if (typeof msg.content === 'object' && msg.content.image) {
                                 setAttachedImages([msg.content.image]);
                               } else if (typeof msg.content === 'object' && msg.content.images) {
                                 setAttachedImages(msg.content.images);
                               }
                               toast.success('Loaded to input for editing');
                             }}
                             className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                             title="Edit prompt"
                           >
                             <Pencil className="w-3.5 h-3.5" />
                           </button>
                         )}
                         
                         {/* Copy Button - For All Messages */}
                         <button
                           onClick={() => {
                             const content = msg.role === "user" 
                               ? (typeof msg.content === 'object' ? msg.content.prompt : msg.content)
                               : (typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content));
                             navigator.clipboard.writeText(content);
                             toast.success('Copied to clipboard!');
                           }}
                           className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                           title="Copy to clipboard"
                         >
                           <Copy className="w-3.5 h-3.5" />
                         </button>

                         {/* Pin Button - For All Messages */}
                         <button
                           onClick={() => {
                             const content = msg.role === "user" 
                               ? (typeof msg.content === 'object' ? msg.content.prompt : msg.content)
                               : (typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content));
                             
                             let type = 'text';
                             let finalContent = content;
                             // Handle Images
                             if (msg.type === 'image') {
                                 type = 'image';
                                 finalContent = typeof msg.content === 'string' ? msg.content : '';
                             } else if (msg.role === 'user' && typeof msg.content === 'object' && msg.content.image) {
                                 type = 'image';
                                 finalContent = msg.content.image;
                             }
                             
                             const pinnedItem = {
                                 id: Date.now().toString(),
                                 type: type,
                                 content: finalContent
                             };
                             setPinnedContexts(prev => [...prev, pinnedItem]);
                             toast.success('Pinned to context');
                           }}
                           className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all"
                           title="Pin to context"
                         >
                           <Pin className="w-3.5 h-3.5" />
                         </button>

                          {/* Regenerate Button - For Assistant Messages */}
                          {msg.role === "assistant" && idx > 0 && (
                            <button
                              onClick={() => {
                                const prevUserMsg = messages[idx - 1];
                                if (prevUserMsg && prevUserMsg.role === 'user') {
                                  const content = typeof prevUserMsg.content === 'object' 
                                    ? prevUserMsg.content.prompt 
                                    : prevUserMsg.content;
                                  setPrompt(content);
                                  if (typeof prevUserMsg.content === 'object' && prevUserMsg.content.images) {
                                    setAttachedImages(prevUserMsg.content.images);
                                  } else if (typeof prevUserMsg.content === 'object' && prevUserMsg.content.image) {
                                    setAttachedImages([prevUserMsg.content.image]);
                                  }
                                  toast.success('Prompt loaded - click Generate for new result!');
                                }
                              }}
                              className="p-1.5 rounded-lg hover:bg-primary/20 text-muted-foreground hover:text-primary transition-all"
                              title="Regenerate with same prompt"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                          )}
                       </div>
                     </div>
 
                     {/* Content Bubble */}
                     <div className={cn(
                         "rounded-2xl shadow-sm max-w-[95%] md:max-w-[85%]",
                         msg.role === "user" 
                           ? "bg-primary text-primary-foreground rounded-tr-none p-2" 
                           : "bg-muted/40 border border-border/50 rounded-tl-none p-3"
                     )}>
                         {/* User Content Check (Image + Text) */}
                         {msg.role === "user" && typeof msg.content === 'object' && msg.content.image ? (
                             <div className="flex flex-col gap-2">
                                 <img src={msg.content.image} alt="User Upload" className="max-w-[200px] rounded-lg border border-primary-foreground/20" />
                                 <p className="whitespace-pre-wrap">{msg.content.prompt}</p>
                             </div>
                         ) : (
                            msg.role === "user" && <p className="whitespace-pre-wrap">{msg.content}</p> 
                         )}
 
                         {/* Assistant Content based on Type */}
                         {msg.role === "assistant" && (
                             <div className="w-full">
                                 {msg.type === "text" && (
                                   <TextOutputFormatter content={typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content)} />
                                 )}
                                 
                                 {/* Enhanced Image Output */}
                                 {msg.type === "image" && (
                                     <div className="space-y-3">
                                       {/* Image Container */}
                                       <div className="relative rounded-xl overflow-hidden bg-gradient-to-br from-secondary/50 to-secondary/20 p-1">
                                         <img 
                                           src={msg.content} 
                                           alt="Generated" 
                                           className="rounded-lg max-w-full sm:max-w-lg shadow-lg w-full object-contain"
                                         />
                                       </div>
                                       {/* Action Bar - Always Visible */}
                                       <div className="flex items-center justify-end px-1">
                                         <div className="flex items-center gap-0.5">
                                           {/* Download Button */}
                                           <button
                                             onClick={() => handleMessageDownload(msg)}
                                             className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all text-xs"
                                             title="Download"
                                           >
                                             <Download className="w-4 h-4" />
                                             <span className="hidden sm:inline">Download</span>
                                           </button>
                                           {/* Share Button */}
                                           <button
                                             onClick={async () => {
                                               if (navigator.share) {
                                                 try {
                                                   await navigator.share({
                                                     title: 'AI Generated Image',
                                                     text: 'Check out this AI generated image!',
                                                     url: msg.content
                                                   });
                                                 } catch (err) {
                                                   navigator.clipboard.writeText(msg.content);
                                                   toast.success('Link copied to clipboard!');
                                                 }
                                               } else {
                                                 navigator.clipboard.writeText(msg.content);
                                                 toast.success('Link copied to clipboard!');
                                               }
                                             }}
                                             className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all text-xs"
                                             title="Share"
                                           >
                                             <Share2 className="w-4 h-4" />
                                             <span className="hidden sm:inline">Share</span>
                                           </button>
                                           {/* Save Button */}
                                           <SaveMediaButton 
                                             output={msg.content}
                                             mediaType="image"
                                             sourceType="model"
                                             modelName={msg.modelName}
                                             asDropdownItem={false}
                                             className="bg-transparent hover:bg-secondary/80 text-muted-foreground hover:text-foreground p-0 px-3 py-1.5 w-auto h-auto rounded-lg flex items-center gap-1.5 text-xs"
                                             buttonProps={{
                                               children: (
                                                 <>
                                                   <Bookmark className="w-4 h-4" />
                                                   <span className="hidden sm:inline">Save</span>
                                                 </>
                                               )
                                             }}
                                           />
                                           {/* More Options */}
                                           <DropdownMenu>
                                             <DropdownMenuTrigger asChild>
                                               <button className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all">
                                                 <MoreVertical className="w-4 h-4" />
                                               </button>
                                             </DropdownMenuTrigger>
                                             <DropdownMenuContent align="end" className="w-48">
                                               <DropdownMenuItem onClick={() => window.open(msg.content, '_blank')} className="gap-2 cursor-pointer">
                                                 <ExternalLink className="w-4 h-4" />
                                                 Open in New Tab
                                               </DropdownMenuItem>
                                               <DropdownMenuItem onClick={() => {
                                                 navigator.clipboard.writeText(msg.content);
                                                 toast.success('URL copied!');
                                               }} className="gap-2 cursor-pointer">
                                                 <Copy className="w-4 h-4" />
                                                 Copy Image URL
                                               </DropdownMenuItem>
                                             </DropdownMenuContent>
                                           </DropdownMenu>
                                         </div>
                                       </div>
                                     </div>
                                 )}
                                 
                                 {/* Enhanced Video Output */}
                                 {msg.type === "video" && (
                                     <div className="space-y-3 w-full max-w-lg">
                                       {/* Video Container */}
                                       <div className="relative rounded-xl overflow-hidden bg-black shadow-lg">
                                         <video 
                                           controls 
                                           src={msg.content} 
                                           className="w-full rounded-xl"
                                         />
                                       </div>
                                       {/* Action Bar - Always Visible */}
                                       {/* Action Bar - Always Visible */}
                                       <div className="flex items-center justify-end px-1">
                                         <div className="flex items-center gap-0.5">
                                           {/* Download Button */}
                                           <button
                                             onClick={() => handleMessageDownload(msg)}
                                             className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all text-xs"
                                             title="Download"
                                           >
                                             <Download className="w-4 h-4" />
                                             <span className="hidden sm:inline">Download</span>
                                           </button>
                                           {/* Share Button */}
                                           <button
                                             onClick={async () => {
                                               if (navigator.share) {
                                                 try {
                                                   await navigator.share({
                                                     title: 'AI Generated Video',
                                                     text: 'Check out this AI generated video!',
                                                     url: msg.content
                                                   });
                                                 } catch (err) {
                                                   navigator.clipboard.writeText(msg.content);
                                                   toast.success('Link copied to clipboard!');
                                                 }
                                               } else {
                                                 navigator.clipboard.writeText(msg.content);
                                                 toast.success('Link copied to clipboard!');
                                               }
                                             }}
                                             className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all text-xs"
                                             title="Share"
                                           >
                                             <Share2 className="w-4 h-4" />
                                             <span className="hidden sm:inline">Share</span>
                                           </button>
                                           {/* Save Button */}
                                           <SaveMediaButton 
                                             output={msg.content}
                                             mediaType="video"
                                             sourceType="model"
                                             modelName={msg.modelName}
                                             asDropdownItem={false}
                                             className="bg-transparent hover:bg-secondary/80 text-muted-foreground hover:text-foreground p-0 px-3 py-1.5 w-auto h-auto rounded-lg flex items-center gap-1.5 text-xs"
                                             buttonProps={{
                                               children: (
                                                 <>
                                                   <Bookmark className="w-4 h-4" />
                                                   <span className="hidden sm:inline">Save</span>
                                                 </>
                                               )
                                             }}
                                           />
                                           {/* More Options */}
                                           <DropdownMenu>
                                             <DropdownMenuTrigger asChild>
                                               <button className="p-1.5 rounded-lg hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all">
                                                 <MoreVertical className="w-4 h-4" />
                                               </button>
                                             </DropdownMenuTrigger>
                                             <DropdownMenuContent align="end" className="w-48">
                                               <DropdownMenuItem onClick={() => window.open(msg.content, '_blank')} className="gap-2 cursor-pointer">
                                                 <ExternalLink className="w-4 h-4" />
                                                 Open in New Tab
                                               </DropdownMenuItem>
                                               <DropdownMenuItem onClick={() => {
                                                 navigator.clipboard.writeText(msg.content);
                                                 toast.success('URL copied!');
                                               }} className="gap-2 cursor-pointer">
                                                 <Copy className="w-4 h-4" />
                                                 Copy Video URL
                                               </DropdownMenuItem>
                                             </DropdownMenuContent>
                                           </DropdownMenu>
                                         </div>
                                       </div>
                                     </div>
                                 )}
                                 
                                 {/* Enhanced Audio Output */}
                                 {/* Enhanced Audio Output */}
                                 {msg.type === "audio" && (
                                     <div className="w-full max-w-lg">
                                       {/* Audio Player Card */}
                                       <div className="bg-gradient-to-r from-secondary/60 to-secondary/30 rounded-2xl p-4 border border-border/50 shadow-sm">
                                         {/* Header */}
                                         <div className="flex items-center justify-between mb-3">
                                           <div className="flex items-center gap-3">
                                             <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                                               <Volume2 className="w-5 h-5 text-primary" />
                                             </div>
                                             <div>
                                               <p className="text-sm font-medium text-foreground">AI Generated Audio</p>
                                               <p className="text-xs text-muted-foreground">{msg.modelName || 'Audio Model'}</p>
                                             </div>
                                           </div>
                                         </div>
                                         
                                         {/* Audio Waveform Visual */}
                                         <div className="flex items-center gap-1 h-12 px-2 mb-3">
                                           {Array.from({ length: 40 }).map((_, barIdx) => (
                                             <div 
                                               key={barIdx}
                                               className="flex-1 bg-primary/40 rounded-full transition-all"
                                               style={{ 
                                                   // Deterministic height to prevent jitter during re-renders
                                                   height: `${30 + ((barIdx * 13 + idx * 7) % 60)}%`,
                                                   animationDelay: `${barIdx * 50}ms`
                                               }}
                                             />
                                           ))}
                                         </div>
                                         
                                         {/* Native Audio Player */}
                                         <audio 
                                           controls 
                                           src={msg.content} 
                                           className="w-full h-10 rounded-lg"
                                         />
                                         
                                         {/* Action Buttons - Always Visible */}
                                         <div className="flex items-center justify-center gap-2 mt-4">
                                           {/* Download Button */}
                                           <button
                                             onClick={() => handleMessageDownload(msg)}
                                             className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/20 text-primary text-sm font-medium transition-all"
                                             title="Download"
                                           >
                                             <Download className="w-4 h-4" />
                                             Download
                                           </button>
                                           {/* Share Button */}
                                           <button
                                             onClick={async () => {
                                               if (navigator.share) {
                                                 try {
                                                   await navigator.share({
                                                     title: 'AI Generated Audio',
                                                     text: 'Check out this AI generated audio!',
                                                     url: msg.content
                                                   });
                                                 } catch (err) {
                                                   navigator.clipboard.writeText(msg.content);
                                                   toast.success('Link copied to clipboard!');
                                                 }
                                               } else {
                                                 navigator.clipboard.writeText(msg.content);
                                                 toast.success('Link copied to clipboard!');
                                               }
                                             }}
                                             className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-secondary/50 hover:bg-secondary/80 border border-border/50 text-foreground text-sm font-medium transition-all"
                                             title="Share"
                                           >
                                             <Share2 className="w-4 h-4" />
                                             Share
                                           </button>
                                           {/* Save Button */}
                                           <div className="flex-1">
                                             <SaveMediaButton 
                                               output={msg.content}
                                               mediaType="audio"
                                               sourceType="model"
                                               modelName={msg.modelName}
                                               asDropdownItem={false}
                                               className="w-full justify-center py-2.5 px-4 rounded-xl bg-secondary/50 hover:bg-secondary/80 border border-border/50 text-foreground text-sm font-medium transition-all"
                                               buttonProps={{
                                                 className: "w-full flex items-center justify-center gap-2",
                                                 children: (
                                                   <>
                                                     <Bookmark className="w-4 h-4" />
                                                     <span>Save</span>
                                                   </>
                                                 )
                                               }}
                                             />
                                           </div>
                                         </div>
                                       </div>
                                     </div>
                                 )}
                             </div>
                         )}
                     </div>
                 </div>
             ))}
 
             {isGenerating && (
                  <div className="flex flex-col items-start gap-2 animate-pulse">
                     <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider">
                         Assistant
                     </div>
                     <div className="bg-muted/40 border border-border/50 rounded-2xl rounded-tl-none p-4 flex items-center gap-3">
                          <div className="flex gap-1">
                             <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                             <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                             <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: '300ms' }}></span>
                          </div>
                          <span className="text-sm text-muted-foreground">Generating magic...</span>
                     </div>
                  </div>
             )}
             <div ref={scrollToBottomRef} />
        </div>
       )}

       {/* Prompt Box Area - Only visible in chat mode, at bottom */}
       {handleFullLayout && (
       <div className={cn(
            "w-full max-w-3xl mx-auto px-4 transition-all duration-500 ease-in-out flex-none z-20",
            "mb-4 pt-2"
        )}>
          <div className="bg-card/80 backdrop-blur-md border border-primary/20 rounded-[2rem] shadow-2xl overflow-visible relative transition-all duration-300 hover:shadow-primary/10 hover:border-primary/30 group">
            <div className="px-2 py-0.5 relative z-10">
                <textarea 
                    ref={chatTextareaRef}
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

                {/* Magic Prompt Button (Inside Textarea - Chat Mode) */}
                <div className="absolute top-2 right-2 z-20">
                     <button
                        onClick={handleMagicPrompt}
                        disabled={isEnhancing || !prompt.trim()}
                        className={cn(
                            "p-1.5 rounded-full transition-all duration-200",
                            isEnhancing
                                ? "bg-violet-500/20 text-violet-600"
                                : "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-muted-foreground hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:text-violet-600"
                        )}
                        title="Enhance prompt"
                    >
                        <Sparkles className={cn("w-3.5 h-3.5", isEnhancing && "animate-spin")} />
                    </button>
                </div>
                

                {/* Chat Mode Pinned Contexts */}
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
                    
                    {/* Divider */}
                    {/* <div className="w-px h-5 bg-border/50 mx-1" /> */}
                    
                    {/* Image Pill (only visible when image is added) */}
                    {attachedImages.length > 0 && (
                        <div className="flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20">
                            <ImageIcon className="w-3 h-3" />
                            <span>{attachedImages.length} Image{attachedImages.length > 1 ? 's' : ''}</span>
                            <button 
                                onClick={() => setAttachedImages([])}
                                className="ml-0.5 hover:bg-emerald-500/20 rounded-full p-0.5 transition-colors"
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
                                        {selectedModel.cost === 0 && <span className="shrink-0 text-[9px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1 rounded">Free</span>}
                                    </>
                                ) : (
                                    <span className="text-muted-foreground">Select Model</span>
                                )}
                                <ChevronDown className="w-3 h-3 opacity-60 shrink-0" />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-64 max-h-[280px] overflow-y-auto no-scrollbar" align="start" sideOffset={8}>
                            <DropdownMenuLabel className="text-xs text-muted-foreground">Available Models</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {loadingModels ? (
                                <div className="p-4 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
                                    <Sparkles className="w-4 h-4 animate-spin" />
                                    Loading...
                                </div>
                            ) : models.length === 0 ? (
                                <div className="p-4 text-center text-sm text-muted-foreground">
                                    No models available
                                </div>
                            ) : (
                                models.map(m => (
                                    <DropdownMenuItem 
                                        key={m.id} 
                                        onClick={() => handleModelSelect(m)}
                                        className={cn("cursor-pointer flex items-center justify-between py-2", selectedModel?.id === m.id && "bg-primary/5")}
                                    >
                                        <div className="flex flex-col min-w-0">
                                            <span className="font-medium text-sm truncate">{m.name}</span>
                                            <span className="text-[10px] text-muted-foreground">{m.provider}</span>
                                        </div>
                                        {m.cost === 0 ? (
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
                                ))
                            )}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {/* Settings Pill */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild disabled={!selectedModel?.settings || selectedModel.settings.length === 0}>
                            <button 
                                className={cn(
                                    "flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium transition-all",
                                    selectedModel?.settings && selectedModel.settings.length > 0
                                        ? "bg-secondary/60 text-muted-foreground border border-border/50 hover:bg-secondary hover:text-foreground hover:border-border"
                                        : "bg-secondary/30 text-muted-foreground/50 border border-transparent cursor-not-allowed opacity-50"
                                )}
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
                <div className="flex items-center gap-1.5 pl-2">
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

                    {/* Magic Prompt Button */}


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
       )}

    </div>
  );
};

