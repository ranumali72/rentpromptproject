"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { fetchModelsByType } from "@/services/models/modelServices";
import { Loader2, Send, Plus, X, Sparkles, Settings, Paperclip, MoreHorizontal, Copy, ThumbsUp, ThumbsDown, Search, Download, Share2, Image as ImageIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import axios from "axios";
import { toast } from "sonner";
import { useSetCoinBalance } from "@/lib/userStore";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ImageUploader from "@/components/ui/ImageUploader";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
import { useRouter } from "next/navigation";

export interface Model {
  id: string;
  name: string;
  description: string;
  modelType: string;
  type: "text" | "audio" | "image" | "video";
  organization: string;
  cost: number;
  commission: number;
  enablePrompt: boolean;
  imageinput: boolean;
  imageinputopt: boolean;
  provider: string;
  examples: { example: string; id: string }[];
  settings: any;
  modelImage?: { url: string }[];
}

export interface ChatTurn {
  id: string;
  prompt: string;
  base64Image?: string | null;
  results: Record<string, { url?: string; loading: boolean; error?: string; prompt?: string }>;
  timestamp: number;
}

const MultiModelInterface = () => {
  const [models, setModels] = useState<Model[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [selectedModels, setSelectedModels] = useState<Model[]>([]);
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<Record<string, { url?: string; loading: boolean; error?: string; prompt?: string }>>({});
  const [chatHistory, setChatHistory] = useState<ChatTurn[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [viewState, setViewState] = useState<"hero" | "results">("hero");
  const setCoinBalance = useSetCoinBalance();
  const [openModelSelect, setOpenModelSelect] = useState(false);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [checkUser, setCheckUser] = useState<any>(null);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBase64Image(reader.result as string);
        
        // Check if any selected models don't support image input
        const incompatibleModels = selectedModels.filter(
          model => !model.imageinput && !model.imageinputopt
        );
        
        if (incompatibleModels.length > 0) {
          const modelNames = incompatibleModels.map(m => m.name).join(", ");
          const count = incompatibleModels.length;
          toast.warning(
            `${count} model${count > 1 ? 's' : ''} don't accept images: ${modelNames}. Please add ${count} more model${count > 1 ? 's' : ''}.`,
            { duration: 5000 }
          );
          
          // Remove incompatible models from selected list
          setSelectedModels(prev => 
            prev.filter(model => model.imageinput || model.imageinputopt)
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

  useEffect(() => {
    fetchModels();
    fetchUser();
    loadLatestConversation();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
        { credentials: "include" }
      );

      if (!res.ok) throw new Error("Failed to fetch user data");

      const data = await res.json();
      setCheckUser(data.data);
    } catch (err) {
      console.error("Failed to fetch user:", err);
    }
  };

  const loadLatestConversation = async () => {
    console.log("🔍 Attempting to load latest conversation...");
    try {
      // Step 1: Get list of conversations
      const { data: listData } = await axios.get(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/conversations/list?page=1&limit=1`,
        { withCredentials: true }
      );

      console.log("📦 Conversations list response:", listData);

      if (listData.success && listData.conversations && listData.conversations.length > 0) {
        const latestConv = listData.conversations[0];
        console.log("📥 Found latest conversation:", latestConv.id);
        
        // Step 2: Load full conversation with turns
        const { data: convData } = await axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/conversations/${latestConv.id}`,
          { withCredentials: true }
        );

        console.log("📊 Full conversation data:", convData);

        if (convData.success && convData.turns) {
          setConversationId(latestConv.id);

          // Convert backend turns to ChatTurn format
          const loadedHistory: ChatTurn[] = convData.turns.map((turn: any) => ({
            id: turn.id,
            prompt: turn.prompt,
            base64Image: turn.image,
            results: turn.modelOutputs.reduce((acc: any, output: any) => {
              acc[output.modelId] = {
                url: output.output?.Url,
                loading: false,
                error: output.error,
                prompt: turn.prompt
              };
              return acc;
            }, {}),
            timestamp: new Date(turn.createdAt).getTime()
          }));

          console.log("🔄 Converted history:", loadedHistory);
          setChatHistory(loadedHistory);
          
          // Switch to results view if there's history
          if (loadedHistory.length > 0) {
            setViewState("results");
            console.log("✅ Switched to results view");
          }
          
          console.log("✅ Loaded", loadedHistory.length, "turns from conversation");
        }
      } else {
        console.log("⚠️ No conversations found");
      }
    } catch (error) {
      console.error("❌ Error loading conversation:", error);
      // It's okay if there's no conversation - user might be new
    }
  };

  const fetchModels = async () => {
    setLoadingModels(true);
    try {
      let allModels: Model[] = [];
      let currentPage = 1;
      let hasMorePages = true;

      // Fetch all pages
      while (hasMorePages) {
        const data = await fetchModelsByType("image", currentPage);
        
        if (data?.data && data.data.length > 0) {
          allModels = [...allModels, ...data.data];
          
          // Check if there are more pages
          // Assuming the API returns totalPages or similar metadata
          // If not available, we check if we got a full page of results
          if (data.totalPages) {
            hasMorePages = currentPage < data.totalPages;
          } else {
            // Fallback: if we got less than a full page, assume it's the last page
            // You may need to adjust this based on your API's page size
            hasMorePages = data.data.length >= 10; // Assuming page size is 10
          }
          
          currentPage++;
        } else {
          hasMorePages = false;
        }
      }

      setModels(allModels);
      
      // Pre-select first model if none selected
      if (selectedModels.length === 0 && allModels.length > 0) {
        setSelectedModels([allModels[0]]);
      }
    } catch (error) {
      console.error("Failed to fetch models", error);
    } finally {
      setLoadingModels(false);
    }
  };

  const toggleModel = (model: Model) => {
    if (selectedModels.find(m => m.id === model.id)) {
      setSelectedModels(prev => prev.filter(m => m.id !== model.id));
    } else {
      if (selectedModels.length < 4) {
        setSelectedModels(prev => [...prev, model]);
        // Keep dropdown open for multiple selections
      } else {
        toast.error("You can select up to 4 models");
      }
    }
  };

  // Calculate total cost
  const getTotalCost = () => {
    return selectedModels.reduce((sum, model) => sum + model.cost, 0);
  };

  // Check if any selected model accepts image input
  const hasImageInputModels = () => {
    return selectedModels.some(model => model.imageinput || model.imageinputopt);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt");
      return;
    }
    if (selectedModels.length === 0) {
      toast.error("Please select at least one model");
      return;
    }

    // Check authentication
    if (!checkUser) {
      toast.error("Please login to continue.");
      const currentPath = window.location.pathname;
      router.push(`/sign-in?from=${encodeURIComponent(currentPath)}`);
      return;
    }

    setViewState("results");
    setIsGenerating(true);

    // Create new turn
    const turnId = Date.now().toString();
    const initialResults: Record<string, { url?: string; loading: boolean; error?: string; prompt?: string }> = {};
    
    selectedModels.forEach(model => {
      initialResults[model.id] = { loading: true, prompt: prompt };
    });

    const newTurn: ChatTurn = {
      id: turnId,
      prompt: prompt,
      base64Image: base64Image,
      results: initialResults,
      timestamp: Date.now()
    };

    setChatHistory(prev => [...prev, newTurn]);
    
    // Clear input immediately for better UX
    const currentPrompt = prompt;
    const currentBase64 = base64Image;
    setPrompt("");
    setBase64Image(null);
    if (fileInputRef.current) fileInputRef.current.value = "";

    // Create conversation on first message
    let currentConversationId = conversationId;
    if (!conversationId) {
      try {
        const { data: convData } = await axios.post(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/conversations/create`,
          { initialPrompt: currentPrompt },
          { withCredentials: true }
        );
        
        if (convData.success) {
          currentConversationId = convData.conversation.id;
          setConversationId(currentConversationId);
          console.log("✅ Conversation created:", currentConversationId);
        }
      } catch (error) {
        console.error("Failed to create conversation:", error);
        // Continue anyway - conversation history is optional
      }
    }

    try {
      // Prepare the batch request payload
      const modelIds = selectedModels.map(model => model.id);
      
      const formObject = {
        image: currentBase64 || "",
        prompt: currentPrompt || "",
      };

      // Call batch endpoint
      const { data: runResponse } = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runMultipleModels`,
        {
          conversationId: currentConversationId,
          modelIds: modelIds,
          obj: formObject,
          url: currentBase64,
        },
        { withCredentials: true }
      );

      if (runResponse.success === false) {
        toast.error(runResponse.message);
        // Mark all as failed in history
        setChatHistory(prev => prev.map(turn => {
          if (turn.id === turnId) {
            const failedResults = { ...turn.results };
            selectedModels.forEach(model => {
              failedResults[model.id] = { 
                ...failedResults[model.id], 
                loading: false, 
                error: runResponse.message || "Failed" 
              };
            });
            return { ...turn, results: failedResults };
          }
          return turn;
        }));
        setIsGenerating(false);
        return;
      }

      // Process outputs for each model
      const outputs = runResponse.results || [];
      
      for (const model of selectedModels) {
        const output = outputs.find((o: any) => o.modelId === model.id);
        
        if (!output || output.error || output === null) {
            setChatHistory(prev => prev.map(turn => {
                if (turn.id === turnId) {
                    return {
                        ...turn,
                        results: {
                            ...turn.results,
                            [model.id]: {
                                ...turn.results[model.id],
                                loading: false,
                                error: output?.error || "Model unavailable"
                            }
                        }
                    };
                }
                return turn;
            }));
          continue;
        }

        // Fetch and convert image to base64
        const imageUrl = output?.output?.Url;
        
        if (imageUrl) {
          try {
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            const reader = new FileReader();
            
            reader.onloadend = () => {
              const base64Result = reader.result as string;
              setChatHistory(prev => prev.map(turn => {
                if (turn.id === turnId) {
                    return {
                        ...turn,
                        results: {
                            ...turn.results,
                            [model.id]: {
                                ...turn.results[model.id],
                                loading: false,
                                url: base64Result
                            }
                        }
                    };
                }
                return turn;
              }));
            };
            
            reader.readAsDataURL(blob);
          } catch (err) {
            console.error(`Failed to convert image for model ${model.id}`, err);
            setChatHistory(prev => prev.map(turn => {
                if (turn.id === turnId) {
                    return {
                        ...turn,
                        results: {
                            ...turn.results,
                            [model.id]: {
                                ...turn.results[model.id],
                                loading: false,
                                error: "Failed to load image"
                            }
                        }
                    };
                }
                return turn;
            }));
          }
        }
      }

      // Handle purchase for all models at once
      const successfulModels = outputs
        .filter((o: any) => o.success)
        .map((o: any) => ({
            modelId: o.modelId,
            cost: o.cost || 0,
            commission: o.commission || 0,
        }));

      if (successfulModels.length === 0) {
        console.warn("No successful models to charge for");
      }
  
      const purchaseResponse = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchaseMultipleModels`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ successfulModels }),
        }
      );
      const purchaseData = await purchaseResponse.json();

      if (purchaseData.status === "success") {
        const totalCost = getTotalCost();
        if (totalCost > 0) {
          toast.success("Credits have been deducted for this run");
        } else {
          toast.success("Models run successfully");
        }

        // Update coin balance
        try {
          const userRes = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
            { credentials: "include" }
          );
          if (userRes.ok) {
            const data = await userRes.json();
            setCoinBalance(data.data.coinBalance);
          }
        } catch (fetchError) {
          console.error("❌ Error fetching coin balance:", fetchError);
        }
      }

    } catch (error) {
      console.error("Error in batch generation:", error);
      toast.error("An error occurred. Please try again.");
      
      // Mark all as failed
      setChatHistory(prev => prev.map(turn => {
        if (turn.id === turnId) {
            const failedResults = { ...turn.results };
            selectedModels.forEach(model => {
                failedResults[model.id] = {
                    ...failedResults[model.id],
                    loading: false,
                    error: "Generation failed"
                };
            });
            return { ...turn, results: failedResults };
        }
        return turn;
      }));
    } finally {
      setIsGenerating(false);
    }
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
        } catch (shareError) {
          console.log("Web Share failed, trying other methods");
        }
      }

      // Check for Clipboard API (modern browsers)
      if (navigator.clipboard && navigator.clipboard.write) {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({
              [blob.type]: blob,
            }),
          ]);
          toast.success("Image copied to clipboard! You can paste it in chats or emails.");
          return;
        } catch (clipboardError) {
          console.log("Clipboard copy failed");
        }
      }

      setTimeout(() => URL.revokeObjectURL(url), 100);
    } catch (error) {
      console.error("Sharing failed:", error);
      toast.error("Sharing failed");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  return (
    <div className="h-[38rem] flex flex-col w-full bg-background text-foreground relative mt-[5rem]">

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative flex flex-col">
        
        {viewState === "hero" ? (
            /* Hero View */
            <div className="flex-1 flex flex-col items-center justify-center p-4 pt-0">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                    <Sparkles className="w-8 h-8 text-primary" />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2">Ready to Compare</h1>
                <p className="text-muted-foreground mb-6 text-center">
                    Enter your prompt below to compare responses from selected models
                </p>
                
                <div className="w-full max-w-2xl relative">
                     {/* Selected Models Display with Total Cost */}
                     {selectedModels.length > 0 && (
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-2 py-2 rounded-xl border border-border bg-card/30">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs text-muted-foreground font-medium">Selected Models:</span>
                                {selectedModels.map(model => (
                                    <div key={model.id} className="flex items-center gap-1 bg-primary/10 border border-primary/20 rounded-full px-2 py-1 text-sm font-medium animate-in fade-in zoom-in duration-200">
                                        <span className="text-sm">{model.name}</span>
                                        <button onClick={() => toggleModel(model)} className="text-muted-foreground hover:text-foreground transition-colors">
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <div className="bg-secondary text-card-foreground px-2 py-1 rounded-md shadow-md">
                                <span className="flex items-center text-sm font-semibold">
                                    Total Cost:
                                    {getTotalCost() === 0 ? (
                                        <span className="font-bold text-card-foreground ml-1">Free</span>
                                    ) : (
                                        <>
                                            <span className="font-bold text-card-foreground ml-1 flex items-center">
                                                {getTotalCost()}
                                                <Image
                                                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                                    alt="Coin"
                                                    width={17}
                                                    height={20}
                                                    className="inline ml-[1px]"
                                                />
                                            </span>
                                            <span className="text-sm ml-1">credits</span>
                                        </>
                                    )}
                                </span>
                            </div>
                        </div>
                     )}
                     
                     <div className="relative rounded-2xl border border-border bg-card/50 focus-within:ring-1 focus-within:ring-primary/50 transition-all shadow-lg overflow-hidden">
                        <div className="max-h-[400px] overflow-y-auto relative">
                           {base64Image && (
                                <div className="p-4 pb-0">
                                    <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-border group">
                                        <Image src={base64Image} alt="Upload" fill className="object-cover" />
                                        <button 
                                            onClick={removeImage}
                                            className="absolute top-0.5 right-0.5 bg-black/50 hover:bg-black/70 text-white rounded-full p-0.5 transition-colors"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                </div>
                            )}
                            <Textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Ask me anything..."
                                className={cn(
                                    "w-full !min-h-[90px] !h-[90px] p-4 bg-transparent border-none resize-none focus-visible:ring-0 text-base placeholder:text-muted-foreground/50 shadow-none dark:shadow-none",
                                    base64Image && "pt-2"
                                )}
                            />
                        </div>

                        <div className="flex items-center justify-between p-2 bg-card/50 border-t border-border">
                        <div className="flex gap-2">
                           <Popover open={openModelSelect} onOpenChange={setOpenModelSelect}>
                                <PopoverTrigger asChild>
                                    <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-2">
                                        <Plus className="w-4 h-4" /> Add Model
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="p-0 w-[300px]" align="start">
                                    <div className="flex flex-col max-h-[300px]">
                                        <div className="flex items-center border-b px-3 py-2">
                                            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                                            <input
                                                type="text"
                                                placeholder="Search models..."
                                                className="flex h-8 w-full rounded-md bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                                                onChange={(e) => {
                                                    // Optional: Add search filtering here
                                                }}
                                            />
                                        </div>
                                        <div className="overflow-y-auto p-2">
                                            <div className="text-xs font-medium text-muted-foreground px-2 py-1.5 mb-1">Available Models</div>
                                            {models.length === 0 ? (
                                                <div className="py-6 text-center text-sm">No models found.</div>
                                            ) : (
                                                (() => {
                                                    // Filter models based on image upload
                                                    const filteredModels = base64Image 
                                                        ? models.filter(model => model.imageinput || model.imageinputopt)
                                                        : models;
                                                    
                                                    if (filteredModels.length === 0) {
                                                        return (
                                                            <div className="py-6 text-center text-sm text-muted-foreground">
                                                                No models accept images. Remove the uploaded image to see all models.
                                                            </div>
                                                        );
                                                    }
                                                    
                                                    return filteredModels.map(model => (
                                                        <div
                                                            key={model.id}
                                                            onClick={() => toggleModel(model)}
                                                            className="flex items-center justify-between cursor-pointer hover:bg-accent hover:text-accent-foreground rounded-sm px-2 py-1.5 text-sm transition-colors"
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-6 h-6 rounded overflow-hidden bg-muted relative">
                                                                    {model.modelImage?.[0]?.url && (
                                                                        <Image src={model.modelImage[0].url} alt={model.name} fill className="object-cover" />
                                                                    )}
                                                                </div>
                                                                <span>{model.name}</span>
                                                            </div>
                                                            {selectedModels.find(m => m.id === model.id) && <Sparkles className="w-4 h-4 text-primary" />}
                                                        </div>
                                                    ));
                                                })()
                                            )}
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>
                             
                             <Button 
                                variant="ghost" 
                                size="sm" 
                                onClick={triggerImageUpload}
                                className="text-muted-foreground hover:text-foreground gap-2"
                             >
                                <ImageIcon className="w-4 h-4" /> Add Image
                             </Button>
                             <input 
                                type="file" 
                                ref={fileInputRef} 
                                className="hidden" 
                                accept="image/*" 
                                onChange={handleImageUpload} 
                             />
                        </div>
                             <Button 
                                onClick={handleGenerate} 
                                disabled={!prompt.trim() || selectedModels.length === 0}
                                className="rounded-full !px-4 !py-1 !h-9"
                             >
                                Send <Send className="w-4 h-4 ml-2" />
                             </Button>
                        </div>
                     </div>
                </div>
            </div>
        ) : (
            /* Results View */
            <div className="flex-1 flex flex-col overflow-hidden">
                 {/* Selected Models Display - Fixed Header */}
                 <div className="px-4 md:px-6 pt-4 md:pt-6 pb-0 flex-shrink-0">
                 {/* Selected Models Display */}
                 <div className="mb-6 flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl border border-border bg-card/30 max-w-[1600px] mx-auto">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-muted-foreground font-medium">Selected Models:</span>
                        {selectedModels.map(model => (
                            <div key={model.id} className="flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-3 py-1.5 text-sm font-medium">
                                <span className="truncate max-w-[120px]">{model.name}</span>
                                <button onClick={() => toggleModel(model)} className="text-muted-foreground hover:text-foreground transition-colors">
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="flex gap-2">
                    {/* Add Model Dropdown in Results View */}
                    <Popover open={openModelSelect} onOpenChange={setOpenModelSelect}>
                        <PopoverTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground gap-2">
                                <Plus className="w-4 h-4" /> Add
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="p-0 w-[300px]" align="end">
                            <div className="flex flex-col max-h-[300px]">
                                <div className="flex items-center border-b px-3 py-2">
                                    <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                                    <input
                                        type="text"
                                        placeholder="Search models..."
                                        className="flex h-8 w-full rounded-md bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                                        onChange={(e) => {
                                            // Optional: Add search filtering here
                                        }}
                                    />
                                </div>
                                <div className="overflow-y-auto p-2">
                                    <div className="text-xs font-medium text-muted-foreground px-2 py-1.5 mb-1">Available Models</div>
                                    {models.length === 0 ? (
                                        <div className="py-6 text-center text-sm">No models found.</div>
                                    ) : (
                                        (() => {
                                            // Filter models based on image upload
                                            const filteredModels = base64Image 
                                                ? models.filter(model => model.imageinput || model.imageinputopt)
                                                : models;
                                            
                                            if (filteredModels.length === 0) {
                                                return (
                                                    <div className="py-6 text-center text-sm text-muted-foreground">
                                                        No models accept images. Remove the uploaded image to see all models.
                                                    </div>
                                                );
                                            }
                                            
                                            return filteredModels.map(model => (
                                                <div
                                                    key={model.id}
                                                    onClick={() => toggleModel(model)}
                                                    className="flex items-center justify-between cursor-pointer hover:bg-accent hover:text-accent-foreground rounded-sm px-2 py-1.5 text-sm transition-colors"
                                                >
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded overflow-hidden bg-muted relative">
                                                            {model.modelImage?.[0]?.url && (
                                                                <Image src={model.modelImage[0].url} alt={model.name} fill className="object-cover" />
                                                            )}
                                                        </div>
                                                        <span>{model.name}</span>
                                                    </div>
                                                    {selectedModels.find(m => m.id === model.id) && <Sparkles className="w-4 h-4 text-primary" />}
                                                </div>
                                            ));
                                        })()
                                    )}
                                </div>
                            </div>
                        </PopoverContent>
                    </Popover>
                    
                    {/* Total Cost Display */}
                    <div className="bg-secondary text-card-foreground px-3 py-1.5 rounded-md shadow-md">
                        <span className="flex items-center text-sm font-semibold">
                            Total Cost:
                            {getTotalCost() === 0 ? (
                                <span className="font-bold text-card-foreground ml-1">Free</span>
                            ) : (
                                <>
                                    <span className="font-bold text-card-foreground ml-1 flex items-center">
                                        {getTotalCost()}
                                        <Image
                                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                            alt="Coin"
                                            width={17}
                                            height={20}
                                            className="inline ml-[1px]"
                                        />
                                    </span>
                                    {/* <span className="text-sm ml-1">credits</span> */}
                                </>
                            )}
                        </span>
                    </div>
                    </div>
                 </div>
                 </div>
                 
                 {/* Scrollable Results Area */}
                 <div className="flex-1 overflow-y-auto px-4 md:px-6 pb-4 pt-0">
                 
                 {chatHistory.map((turn) => (
                    <div key={turn.id} className="mb-8">
                        {/* User Prompt Bubble */}
                        <div className="flex justify-end mb-4">
                            <div className="flex flex-col items-end max-w-[80%]">
                                <div className="flex items-end gap-2">
                                    <div className="bg-primary text-primary-foreground px-4 py-2 rounded-[6px] rounded-tr-none text-sm">
                                        {turn.prompt}
                                    </div>
                                    <Avatar className="w-8 h-8 flex-shrink-0">
                                        <AvatarImage 
                                            src={checkUser?.profileImage ?? "https://th.bing.com/th/id/OIP.XV86Zs9u6Z-B5Z93-ZNB6gD6D6?rs=1&pid=ImgDetMain"} 
                                            alt="User" 
                                        />
                                        <AvatarFallback>
                                            {checkUser?.email ? checkUser.email.slice(0, 2) : "NA"}
                                        </AvatarFallback>
                                    </Avatar>
                                </div>
                                {turn.base64Image && (
                                    <div className="mt-2 mr-10 relative w-32 h-32 rounded-lg overflow-hidden border border-border">
                                        <Image src={turn.base64Image} alt="User upload" fill className="object-cover" />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Model Results Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 max-w-[1600px] mx-auto">
                            {Object.entries(turn.results).map(([modelId, result]) => {
                                // Find the model info from the models array
                                const model = models.find(m => m.id === modelId);
                                if (!model) {
                                    console.warn("Model not found for ID:", modelId);
                                    return null;
                                }

                                return (
                                    <div key={`${turn.id}-${modelId}`} className="flex flex-col border border-border rounded-xl bg-card/30 overflow-hidden h-[350px]">
                                        {/* Header */}
                                        <div className="flex items-center justify-between p-3 border-b border-border/50 bg-card/50">
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full overflow-hidden bg-muted relative border border-border">
                                                    {(() => {
                                                        const imageArray = Array.isArray(model.modelImage) ? model.modelImage : [model.modelImage];
                                                        const validImages = imageArray
                                                            ?.map((img: any) =>
                                                                typeof img === "string" ? img : img?.image?.url || img?.url || img
                                                            )
                                                            .filter(Boolean) || [];
                                                        const modelImageUrl = validImages[0] || `${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/placeholder-09.webp`;
                                                        
                                                        return (
                                                            <Image src={modelImageUrl} alt={model.name} fill className="object-cover" />
                                                        );
                                                    })()}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-sm">{model.name}</span>
                                                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                        {model.cost === 0 ? (
                                                            "Free"
                                                        ) : (
                                                            <>
                                                                {model.cost}
                                                                <Image
                                                                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                                                    alt="Coin"
                                                                    width={12}
                                                                    height={12}
                                                                    className="inline"
                                                                />
                                                                credits
                                                            </>
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                            {result.url && (
                                                <MediaActionsDropdown
                                                    output={result.url}
                                                    mediaType="image"
                                                    sourceType="model"
                                                    modelName={model.name}
                                                    onDownload={() => handleDownloadImage(result.url!, model.name)}
                                                    onShare={() => handleShareImage(result.url!)}
                                                />
                                            )}
                                        </div>
                                        
                                        {/* Content Area */}
                                        <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-4">
                                            {/* Model Response Bubble */}
                                            <div className="flex justify-start w-full h-full">
                                                <div className="flex-1 h-full">
                                                    {result.loading ? (
                                                        <div className="flex items-center justify-center h-full gap-2 text-muted-foreground text-sm">
                                                            <Loader2 className="w-4 h-4 animate-spin" /> Generating...
                                                        </div>
                                                    ) : result.error ? (
                                                        <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground p-6 text-center">
                                                            <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
                                                                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-destructive" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                                                </svg>
                                                            </div>
                                                            <div className="space-y-1">
                                                                <div className="font-semibold text-sm text-foreground">Model Unavailable</div>
                                                                <div className="text-xs text-muted-foreground max-w-[200px]">
                                                                    This model is currently not working. Please try again later.
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ) : result.url ? (
                                                        <div className="relative rounded-lg overflow-hidden border border-border bg-muted/20 w-full h-full">
                                                            <Image 
                                                                src={result.url} 
                                                                alt="Generated Image" 
                                                                fill 
                                                                className="object-contain"
                                                            />
                                                        </div>
                                                    ) : null}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                 ))}
                 </div>

                 {/* Bottom Input Bar */}
                 <div className="p-4 bg-background/80 backdrop-blur-lg border-t border-border/50 mb-[10px] flex-shrink-0">
                     <div className="max-w-4xl mx-auto relative">
                         <div className="relative rounded-xl border border-border bg-card/50 focus-within:ring-1 focus-within:ring-primary/50 transition-all shadow-lg overflow-hidden">
                             {/* Image Preview Inside Input Area */}
                             {base64Image && (
                                 <div className="px-4 pt-3 pb-1 w-fit">
                                     <div className="relative w-14 h-14 rounded-md overflow-hidden group border border-border/50 shadow-sm">
                                         <Image src={base64Image} alt="Upload" fill className="object-cover" />
                                         <button 
                                             onClick={removeImage}
                                             className="absolute top-0.5 right-0.5 bg-black/60 hover:bg-black/80 text-white rounded-full p-0.5 transition-colors opacity-0 group-hover:opacity-100"
                                         >
                                             <X className="w-3 h-3" />
                                         </button>
                                     </div>
                                 </div>
                             )}
                             
                             <div className="flex items-center w-full">
                                 <input
                                     value={prompt}
                                     onChange={(e) => setPrompt(e.target.value)}
                                     onKeyDown={handleKeyDown}
                                     placeholder="Type your message..."
                                     className="flex-1 h-12 px-4 bg-transparent border-none focus:outline-none text-sm placeholder:text-muted-foreground/50"
                                 />
                                 <div className="flex items-center pr-2 gap-2">
                                      <Button 
                                         variant="ghost" 
                                         size="icon" 
                                         onClick={triggerImageUpload}
                                         className={cn("rounded-lg w-8 h-8 text-muted-foreground hover:text-foreground", base64Image && "text-primary")}
                                      >
                                         <ImageIcon className="w-4 h-4" />
                                      </Button>
                                      <input 
                                         type="file" 
                                         ref={fileInputRef} 
                                         className="hidden" 
                                         accept="image/*" 
                                         onChange={handleImageUpload} 
                                      />
                                      <Button 
                                         onClick={handleGenerate} 
                                         disabled={!prompt.trim() || isGenerating}
                                         size="icon"
                                         className="rounded-lg w-8 h-8"
                                      >
                                         {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                      </Button>
                                 </div>
                             </div>
                         </div>
                         
                         <div className="text-xs text-center mt-2 text-muted-foreground flex items-center justify-center gap-2">
                             <div className="w-2 h-2 rounded-full bg-green-500" /> 
                             {selectedModels.length > 0 ? (
                                 <span>Active: {selectedModels.map(m => m.name).join(", ")}</span>
                             ) : (
                                 <span>No models active</span>
                             )}
                             <span className="hidden sm:inline text-muted-foreground/50">| Press Enter to send</span>
                         </div>
                     </div>
                 </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default MultiModelInterface;
