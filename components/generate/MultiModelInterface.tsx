"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { fetchModelsByType } from "@/services/models/modelServices";
import {
  Loader2,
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
  Check,
  RefreshCw,
  Mic,
  Volume2,
  Shuffle,
  SquarePen,
  History,
} from "lucide-react";
import { surprisePromptsData } from "./surprisePromptsData";
import { ModelDropdown } from "./ModelDropdown";
import FullScreenImageEditor from "@/components/ImageWithAspectRatio";
import Image from "next/image";
import axios from "axios";
import { toast } from "sonner";
import { useSetCoinBalance } from "@/lib/userStore";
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
  results: Record<
    string,
    { url?: string; loading: boolean; error?: string; prompt?: string }
  >;
  timestamp: number;
}

const MultiModelInterface = () => {
  const [models, setModels] = useState<Model[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [selectedModels, setSelectedModels] = useState<Model[]>([]);
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<
    Record<
      string,
      { url?: string; loading: boolean; error?: string; prompt?: string }
    >
  >({});
  const [chatHistory, setChatHistory] = useState<ChatTurn[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null); // Track current conversation for appending messages
  const currentChatIdRef = useRef<string | null>(null); // Ref for synchronous access
  const isSavingRef = useRef<boolean>(false); // Prevent concurrent saves
  const [viewState, setViewState] = useState<"hero" | "results">("hero");
  const setCoinBalance = useSetCoinBalance();
  const [openModelSelect, setOpenModelSelect] = useState(false);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [checkUser, setCheckUser] = useState<any>(null);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [editingTurnId, setEditingTurnId] = useState<string | null>(null);
  const [editedPrompt, setEditedPrompt] = useState<string>("");

  // New engagement states for enhanced features
  const [isListening, setIsListening] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const recognitionRef = useRef<any>(null);

  // History sidebar state
  const [isHistorySidebarOpen, setIsHistorySidebarOpen] = useState(false);
  const [historyRefreshTrigger, setHistoryRefreshTrigger] = useState(0);

  // Model settings state
  const [modelSettings, setModelSettings] = useState<Record<string, any>>({});
  const [settingsPopoverOpen, setSettingsPopoverOpen] = useState<string | null>(
    null
  );

  // Free generations state
  const [freeGenerationsRemaining, setFreeGenerationsRemaining] =
    useState<number>(0);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBase64Image(reader.result as string);

        // Check if any selected models don't support image input
        const incompatibleModels = selectedModels.filter(
          (model) => !model.imageinput && !model.imageinputopt
        );

        if (incompatibleModels.length > 0) {
          const modelNames = incompatibleModels.map((m) => m.name).join(", ");
          const count = incompatibleModels.length;
          toast.warning(
            `${count} model${
              count > 1 ? "s" : ""
            } don't accept images: ${modelNames}. Please add ${count} more model${
              count > 1 ? "s" : ""
            }.`,
            { duration: 5000 }
          );

          // Remove incompatible models from selected list
          setSelectedModels((prev) =>
            prev.filter((model) => model.imageinput || model.imageinputopt)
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
  }, []);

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
  }, [chatHistory]);

  const fetchUser = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
        { credentials: "include" }
      );

      if (!res.ok) throw new Error("Failed to fetch user data");

      const data = await res.json();
      setCheckUser(data.data);

      // Set initial free generations count
      if (data.data?.freeGenerationsRemaining !== undefined) {
        setFreeGenerationsRemaining(data.data.freeGenerationsRemaining);
      }
    } catch (err) {
      console.error("Failed to fetch user:", err);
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
          `Reached maximum page limit (${MAX_PAGES}). There may be more models available.`
        );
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
    if (selectedModels.find((m) => m.id === model.id)) {
      setSelectedModels((prev) => prev.filter((m) => m.id !== model.id));
    } else {
      if (selectedModels.length < 4) {
        setSelectedModels((prev) => [...prev, model]);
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

  // Edit prompt handlers
  const handleStartEdit = (turn: ChatTurn) => {
    setEditingTurnId(turn.id);
    setEditedPrompt(turn.prompt);
  };

  const handleCancelEdit = () => {
    setEditingTurnId(null);
    setEditedPrompt("");
  };

  const handleSaveAndRegenerate = async (turn: ChatTurn) => {
    if (!editedPrompt.trim()) {
      toast.error("Prompt cannot be empty");
      return;
    }

    // Use currently selected models instead of original turn models
    let modelsToRegenerate = selectedModels;

    // If turn has an image, filter out models that don't support images
    if (turn.base64Image) {
      const imageCompatibleModels = modelsToRegenerate.filter(
        (m) => m.imageinput || m.imageinputopt
      );
      const skippedModels = modelsToRegenerate.filter(
        (m) => !m.imageinput && !m.imageinputopt
      );

      if (skippedModels.length > 0) {
        const skippedNames = skippedModels.map((m) => m.name).join(", ");
        toast.warning(
          `Skipped ${skippedModels.length} model(s) that don't accept image input: ${skippedNames}`,
          { duration: 5000 }
        );
      }

      modelsToRegenerate = imageCompatibleModels;
    }

    if (modelsToRegenerate.length === 0) {
      toast.error("No compatible models selected for regeneration");
      return;
    }

    // Clear editing state
    setEditingTurnId(null);
    setEditedPrompt("");

    // Create a NEW turn for the regenerated content
    const newTurnId = Date.now().toString();
    const initialResults: Record<
      string,
      { url?: string; loading: boolean; error?: string; prompt?: string }
    > = {};

    modelsToRegenerate.forEach((model) => {
      initialResults[model.id] = { loading: true, prompt: editedPrompt };
    });

    const newTurn: ChatTurn = {
      id: newTurnId,
      prompt: editedPrompt,
      base64Image: turn.base64Image, // Preserve the image if it exists
      results: initialResults,
      timestamp: Date.now(),
    };

    // Add the new turn to chat history
    setChatHistory((prev) => [...prev, newTurn]);

    // Scroll to bottom to show new turn
    setTimeout(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop =
          scrollContainerRef.current.scrollHeight;
      }
    }, 100);

    // Regenerate with edited prompt using SSE streaming
    try {
      const modelIds = modelsToRegenerate.map((model) => model.id);

      const formObject = {
        image: turn.base64Image || "",
        prompt: editedPrompt,
      };

      // Use fetch with SSE streaming instead of axios
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runMultipleModels`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            conversationId: conversationId,
            modelIds: modelIds,
            obj: formObject,
            url: turn.base64Image,
          }),
        }
      );

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);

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
                const model = modelsToRegenerate.find(
                  (m) => m.id === result.modelId
                );
                if (!model) continue;

                if (!result.success || result.error) {
                  setChatHistory((prev) =>
                    prev.map((t) => {
                      if (t.id === newTurnId) {
                        return {
                          ...t,
                          results: {
                            ...t.results,
                            [model.id]: {
                              ...t.results[model.id],
                              loading: false,
                              error: result.error || "Model unavailable",
                            },
                          },
                        };
                      }
                      return t;
                    })
                  );
                  continue;
                }

                const imageUrl = result.output?.Url;
                if (imageUrl) {
                  try {
                    const imgResponse = await fetch(imageUrl);
                    const blob = await imgResponse.blob();
                    const fileReader = new FileReader();
                    fileReader.onloadend = () => {
                      const base64Result = fileReader.result as string;
                      setChatHistory((prev) =>
                        prev.map((t) => {
                          if (t.id === newTurnId) {
                            return {
                              ...t,
                              results: {
                                ...t.results,
                                [model.id]: {
                                  ...t.results[model.id],
                                  loading: false,
                                  url: base64Result,
                                },
                              },
                            };
                          }
                          return t;
                        })
                      );
                    };
                    fileReader.readAsDataURL(blob);
                  } catch (error) {
                    console.error(
                      `Error fetching image for ${model.name}:`,
                      error
                    );
                    setChatHistory((prev) =>
                      prev.map((t) => {
                        if (t.id === newTurnId) {
                          return {
                            ...t,
                            results: {
                              ...t.results,
                              [model.id]: {
                                ...t.results[model.id],
                                loading: false,
                                error: "Failed to load image",
                              },
                            },
                          };
                        }
                        return t;
                      })
                    );
                  }
                }
              } else if (data.type === "complete") {
                toast.success("Regenerated successfully!");
              } else if (data.type === "error") {
                toast.error(data.data.message || "Failed to regenerate");
              }
            } catch (error) {
              console.error("Error parsing SSE message:", error);
            }
          }
        }
      }
    } catch (error: any) {
      console.error("Regeneration error:", error);
      toast.error(error.message || "Failed to regenerate");

      setChatHistory((prev) =>
        prev.map((t) => {
          if (t.id === newTurnId) {
            const failedResults = { ...t.results };
            modelsToRegenerate.forEach((model) => {
              failedResults[model.id] = {
                ...failedResults[model.id],
                loading: false,
                error: "Failed to regenerate",
              };
            });
            return { ...t, results: failedResults };
          }
          return t;
        })
      );
    }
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
    const initialResults: Record<
      string,
      { url?: string; loading: boolean; error?: string; prompt?: string }
    > = {};

    selectedModels.forEach((model) => {
      initialResults[model.id] = { loading: true, prompt: prompt };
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
        }
      } catch (error) {
        console.error("Failed to create conversation:", error);
        // Continue anyway - conversation history is optional
      }
    }

    // Create chat in history BEFORE generation starts (for new chats only)
    if (!currentChatIdRef.current) {
      try {
        const title =
          currentPrompt.slice(0, 50) + (currentPrompt.length > 50 ? "..." : "");

        const response = await axios.post(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/create`,
          {
            title,
            source: "image-arena",
            messages: [
              {
                role: "user",
                content: currentPrompt,
                type: "text",
                timestamp: Date.now(),
                inputImageUrl: currentBase64 || undefined,
              },
            ],
            model: selectedModels.map((m) => m.name).join(", "),
          },
          { withCredentials: true }
        );

        if (response.data.success) {
          const chatId = response.data.id;
          // Set both state and ref immediately
          currentChatIdRef.current = chatId;
          setCurrentChatId(chatId);
          // Trigger history sidebar refresh so chat appears immediately
          setHistoryRefreshTrigger((prev) => prev + 1);
        }
      } catch (error: any) {
        console.error("❌ Failed to create chat before generation:", error);
        // Continue with generation even if chat creation fails
      }
    }

    try {
      const modelIds = selectedModels.map((model) => model.id);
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
          body: JSON.stringify({
            conversationId: currentConversationId,
            modelIds,
            obj: formObject,
            url: currentBase64,
            settingsMap: modelSettings,
          }),
        }
      );

      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);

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
                  (m) => m.id === result.modelId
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
                    })
                  );
                  continue;
                }

                const imageUrl = result.output?.Url;
                if (imageUrl) {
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
                            },
                          },
                        };
                      }
                      return turn;
                    })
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
                    })
                  );
                }
              } else if (data.type === "complete") {
                const summary = data.data?.summary;
                const usedFreeGeneration = summary?.usedFreeGeneration || false;
                const freeGensRemaining =
                  summary?.freeGenerationsRemaining ?? 0;

                // Update free generations count
                setFreeGenerationsRemaining(freeGensRemaining);

                // Show appropriate toast message
                if (usedFreeGeneration) {
                  if (freeGensRemaining === 0) {
                    toast.success(
                      "You have used all 3 free generations. Future generations will use coins."
                    );
                  } else {
                    toast.success(
                      `Free generation used! ${freeGensRemaining} free generation${
                        freeGensRemaining === 1 ? "" : "s"
                      } remaining.`
                    );
                  }
                } else {
                  const totalCost = getTotalCost();
                  if (totalCost > 0) {
                    toast.success("Credits have been deducted for this run");
                  } else {
                    toast.success("Models run successfully");
                  }
                }

                // Save chat to history after successful generation
                // Use setChatHistory callback to get the latest state
                setChatHistory((currentHistory) => {
                  const latestTurn = currentHistory[currentHistory.length - 1];
                  if (latestTurn) {
                    saveChatToHistory(latestTurn);
                  } else {
                    console.warn("⚠️ No chat turn found to save");
                  }
                  return currentHistory; // Don't modify state, just use callback to access latest
                });

                // Update user balance after successful generation
                try {
                  const { data: userData } = await axios.get(
                    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/me`,
                    { withCredentials: true }
                  );
                  if (userData.user) {
                    setCheckUser(userData.user);
                    // Update global coin balance state
                    if (userData.user.coinBalance !== undefined) {
                      setCoinBalance(userData.user.coinBalance);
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
      console.error("Generation error:", error);
      toast.error(error.message || "Failed to generate");
      setIsGenerating(false);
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
                "Invalid base64 image format - no comma separator found"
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
              }
            );

            if (uploadResponse.data?.doc?.url) {
              inputImageUrl = uploadResponse.data.doc.url;
            } else {
              console.error(
                "❌ Upload response missing URL:",
                uploadResponse.data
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
      // Store input image URL instead of base64 to avoid database bloat
      const newMessages: any[] = [
        {
          role: "user",
          content: chatTurn.prompt,
          type: "text",
          timestamp: chatTurn.timestamp,
          inputImageUrl: inputImageUrl, // Store URL instead of base64
        },
      ];

      // Add assistant messages for each model result
      Object.entries(chatTurn.results).forEach(([modelId, result]) => {
        const model = selectedModels.find((m) => m.id === modelId);

        if (result.url) {
          newMessages.push({
            role: "assistant",
            content: result.url,
            type: "image",
            modelName: model?.name || "Unknown Model",
            timestamp: Date.now(),
          });
        } else if (result.error) {
          newMessages.push({
            role: "assistant",
            content: result.error,
            type: "text",
            modelName: model?.name || "Unknown Model",
            timestamp: Date.now(),
          });
        }
      });

      // Use ref for synchronous access to chat ID
      if (currentChatIdRef.current) {
        // Append to existing chat
        const response = await axios.patch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/${currentChatIdRef.current}`,
          { messages: newMessages }, // Backend will append these
          { withCredentials: true }
        );
      } else {
        console.warn(
          "⚠️ No chat ID found - chat should have been created before generation"
        );
      }
    } catch (error: any) {
      console.error("❌ Failed to save chat to history:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);
      console.error("Error message:", error.message);
      toast.error("Failed to save chat to history");
    } finally {
      isSavingRef.current = false;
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
            "Image copied to clipboard! You can paste it in chats or emails."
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
    setConversationId(null);
    setCurrentChatId(null); // Reset chat ID for new conversation
    currentChatIdRef.current = null; // Also reset ref
    setPrompt("");
    setBase64Image(null);
    setViewState("hero");
    setIsHistorySidebarOpen(false);
    toast.success("Started new chat");
  };

  // Load Chat Handler - for loading chat from history
  const handleLoadChat = async (chat: any) => {
    try {
      // Fetch full chat data
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/multigen-chats/secure/${chat.id}`,
        { withCredentials: true }
      );

      if (response.data) {
        const chatData = response.data;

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
              id: `turn-${Date.now()}-${Math.random()}`,
              prompt: msg.content,
              base64Image: msg.inputImageUrl || null, // Use URL instead of base64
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
                };
              } else {
                currentTurn.results![modelId] = {
                  loading: false,
                  error: msg.content,
                  prompt: currentTurn.prompt,
                };
              }
            } else {
              console.warn(
                "⚠️ Could not find model in models array for:",
                msg.modelName
              );
              // Still try to display it with a fallback ID
              const fallbackId = `model-${msg.modelName}`;
              if (msg.type === "image") {
                currentTurn.results![fallbackId] = {
                  url: msg.content,
                  loading: false,
                  prompt: currentTurn.prompt,
                };
              } else {
                currentTurn.results![fallbackId] = {
                  loading: false,
                  error: msg.content,
                  prompt: currentTurn.prompt,
                };
              }
            }
          }
        });

        // Add the last turn
        if (currentTurn) {
          reconstructedHistory.push(currentTurn as ChatTurn);
        }

        // Update state
        setChatHistory(reconstructedHistory);
        setViewState("results");
        // Set the current chat ID so future generations append to this chat
        setCurrentChatId(chat.id);
        currentChatIdRef.current = chat.id;
        // Auto-close sidebar after loading chat (only on mobile and medium screens)
        if (typeof window !== "undefined" && window.innerWidth < 1024) {
          setIsHistorySidebarOpen(false);
        }
        toast.success(`Loaded chat: ${chat.title}`);
      }
    } catch (error) {
      console.error("Error loading chat:", error);
      toast.error("Failed to load chat");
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

  // Voice Input Handler
  const handleVoiceInput = () => {
    if (!("webkitSpeechRecognition" in window)) {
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
    recognitionRef.current = recognition;

    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onstart = () => {
      setIsListening(true);
      toast.info("Listening... Click again to stop.");
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        }
      }

      if (finalTranscript) {
        setPrompt((prev) => {
          const trimmed = prev.trim();
          return trimmed ? trimmed + " " + finalTranscript : finalTranscript;
        });
      }
    };

    recognition.onerror = (event: any) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
      recognitionRef.current = null;
      if (event.error === "no-speech") {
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

  // Magic Prompt Handler - Enhance prompt with AI
  const handleMagicPrompt = async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt to enhance.");
      return;
    }

    setIsEnhancing(true);
    try {
      // Find a text model to use for enhancement
      let enhancerModel = models.find(
        (m) => m.name?.toLowerCase().includes("gpt-4o") || m.type === "text"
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
        { withCredentials: true }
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
    <div className="h-screen max-h-screen flex flex-col w-full bg-background text-foreground relative">
      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative flex flex-col mt-[5rem]">
        {viewState === "hero" ? (
          /* Hero View - Redesigned to match text page */
          <div className="flex-1 flex flex-col p-4 pt-0 relative">
            {/* Blur Overlay when sidebar is open - only on medium screens */}
            {isHistorySidebarOpen && (
              <div className="hidden md:block lg:hidden absolute inset-0 bg-background/30 backdrop-blur-sm z-[5] pointer-events-none" />
            )}
            {/* Top Bar with Selected Models, New Chat, and History */}
            {selectedModels.length > 0 && (
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-1 md:mb-4 px-0.5 md:px-2 mt-0 relative z-30">
                <div className="flex flex-wrap items-center gap-2">
                  {selectedModels.map((model) => {
                    const hasSettings =
                      model.settings && Object.keys(model.settings).length > 0;
                    return (
                      <div
                        key={model.id}
                        className={cn(
                          "group h-9 md:h-8 px-2 lg:px-4 flex items-center gap-1.5 transition-all rounded-lg border bg-gradient-to-r from-[hsl(var(--accent))] to-[hsl(var(--accent)/0.7)] text-[hsl(var(--foreground))] border-[hsl(var(--border))] hover:shadow-md"
                        )}
                      >
                        <span className="text-[11px] font-bold">
                          {model.name}
                        </span>

                        {/* Settings Icon */}
                        {hasSettings && (
                          <Popover
                            open={settingsPopoverOpen === model.id}
                            onOpenChange={(open) =>
                              setSettingsPopoverOpen(open ? model.id : null)
                            }
                          >
                            <PopoverTrigger asChild>
                              <button
                                className="text-muted-foreground hover:text-foreground transition-colors !p-0 !min-h-0"
                                title="Model Settings"
                              >
                                <Settings2 className="w-3 h-3" />
                              </button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-80 z-50"
                              align="start"
                              alignOffset={-75}
                              sideOffset={15}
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
                                          <div
                                            key={index}
                                            className="space-y-1"
                                          >
                                            <label className="text-xs font-medium capitalize flex items-center justify-between">
                                              <span>
                                                {setting.name ||
                                                  setting.label ||
                                                  `Setting ${index + 1}`}
                                              </span>
                                              {(setting.type === "integer" ||
                                                setting.type === "float") &&
                                                (setting.minValue !==
                                                  undefined ||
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
                                                    <option
                                                      key={opt}
                                                      value={opt}
                                                    >
                                                      {opt}
                                                    </option>
                                                  )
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
                                                  ] !== undefined
                                                    ? modelSettings[model.id][
                                                        setting.name
                                                      ]
                                                    : setting.defaultValue ?? ""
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
                                        )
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
                                                modelSettings[model.id]?.[
                                                  key
                                                ] || ""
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
                                        )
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
                        )}

                        <button
                          onClick={() => toggleModel(model)}
                          className="text-muted-foreground hover:text-foreground transition-colors !p-0 !min-h-0"
                        >
                          <X className="w-3 h-3 font-bold" />
                        </button>
                      </div>
                    );
                  })}

                  {/* Add Model Button */}
                  <Popover
                    open={openModelSelect}
                    onOpenChange={setOpenModelSelect}
                  >
                    <PopoverTrigger asChild>
                      <button className="h-9 md:h-8 min-h-0 p-0 px-2 lg:px-4 flex items-center gap-1.5 transition-all rounded-lg border border-dashed border-[hsl(var(--border))] hover:border-[hsl(var(--primary))] hover:bg-[hsl(var(--accent))] text-muted-foreground hover:text-foreground">
                        <Plus className="w-3.5 h-3.5" />
                        <span className="text-[11px] font-bold">Add Model</span>
                      </button>
                    </PopoverTrigger>
                    <ModelDropdown
                      models={models}
                      selectedModels={selectedModels}
                      base64Image={base64Image}
                      onToggleModel={toggleModel}
                      align="start"
                    />
                  </Popover>
                </div>

                <div className="flex items-center gap-2">
                  {/* Total Cost Badge */}
                  <div className="bg-secondary text-card-foreground px-2 py-1 rounded-md shadow-md">
                    <span className="flex items-center font-bold text-[11px]">
                      Total Cost:
                      {getTotalCost() === 0 ? (
                        <span className="font-bold text-card-foreground ml-1">
                          Free
                        </span>
                      ) : (
                        <>
                          <span className="font-bold text-[11px] text-card-foreground ml-1 flex items-center">
                            {getTotalCost()}
                            <Image
                              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                              alt="Coin"
                              width={17}
                              height={20}
                              className="h-3.5 w-3.5 inline ml-[1px]"
                            />
                          </span>
                        </>
                      )}
                    </span>
                  </div>

                  {/* New Chat Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNewChat}
                    className="h-8 gap-1.5 border-none md:border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))] md:hover:border-[hsl(var(--primary))] transition-all rounded-lg font-bold text-[11px] px-3"
                    title="New Chat"
                  >
                    <SquarePen className="h-[18px] w-[18px] md:h-3.5 md:w-3.5 md:hidden" />
                    <Plus className="h-3.5 w-3.5 hidden md:block" />
                    <span className="hidden md:inline">New Chat</span>
                  </Button>

                  {/* History Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setIsHistorySidebarOpen(!isHistorySidebarOpen)
                    }
                    className="h-8 gap-1.5 border-none md:border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))] md:hover:border-[hsl(var(--primary))] transition-all rounded-lg font-bold text-[11px] px-3"
                    title="History"
                  >
                    <History className="h-[18px] w-[18px] md:h-3.5 md:w-3.5" />
                    <span className="hidden md:inline">History</span>
                  </Button>
                </div>
              </div>
            )}

            {/* Centered Content */}
            <div className="flex-1 flex items-center justify-center py-4">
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
                          className="w-full !bg-transparent rounded-none border-none outline-none focus:ring-0 focus:outline-none focus-visible:outline-none focus-visible:ring-0 text-base resize-none p-0 pr-12 placeholder:text-muted-foreground/50 !min-h-[40px] !h-0 !shadow-none"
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
                                : "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-muted-foreground hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:text-violet-600"
                            )}
                            title="Enhance prompt"
                          >
                            <Sparkles
                              className={cn(
                                "w-5 h-5",
                                isEnhancing && "animate-spin"
                              )}
                            />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Toolbar */}
                    <div className="flex items-center justify-between gap-2 py-3 px-6 bg-[hsl(var(--secondary))]/30 rounded-b-[2rem] border-t border-border/50">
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
                          className="flex items-center gap-2 min-h-0 p-0 h-9 px-4 rounded-full text-xs font-semibold bg-secondary/60 text-muted-foreground border border-border/50 hover:bg-secondary hover:text-pink-500 transition-all hover:scale-105"
                          title="Surprise me"
                        >
                          <Shuffle className="w-4 h-4 text-pink-500" />
                          <span className="hidden md:inline">Surprise Me</span>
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
                              : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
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
                              : "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-105 active:scale-95"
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
                        Free: {freeGenerationsRemaining}/3 images left
                      </span>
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
            {isHistorySidebarOpen && (
              <div className="hidden md:block lg:hidden absolute inset-0 bg-background/30 backdrop-blur-sm z-[15]" />
            )}
            {/* Selected Models Display - Fixed Header */}
            <div className="px-4 md:px-6 pt-4 md:pt-6 pb-0 flex-shrink-0">
              {/* Selected Models Display */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-6 px-0.5 md:px-2 relative z-30">
                <div className="flex flex-wrap items-center gap-2">
                  {selectedModels.map((model) => {
                    const hasSettings =
                      model.settings && Object.keys(model.settings).length > 0;
                    return (
                      <div
                        key={model.id}
                        className={cn(
                          "group h-9 md:h-8 px-2 flex items-center gap-1.5 transition-all rounded-lg border bg-gradient-to-r from-[hsl(var(--accent))] to-[hsl(var(--accent)/0.7)] text-[hsl(var(--foreground))] border-[hsl(var(--border))] hover:shadow-md"
                        )}
                      >
                        <span className="text-[13px] md:text-[11px] font-bold">
                          {model.name}
                        </span>

                        {/* Settings Icon */}
                        {hasSettings && (
                          <Popover
                            open={settingsPopoverOpen === model.id}
                            onOpenChange={(open) =>
                              setSettingsPopoverOpen(open ? model.id : null)
                            }
                          >
                            <PopoverTrigger asChild>
                              <button
                                className="text-muted-foreground hover:text-foreground transition-colors !p-0 !min-h-0"
                                title="Model Settings"
                              >
                                <Settings2 className="w-3 h-3" />
                              </button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-80 z-50"
                              align="start"
                              alignOffset={-80}
                              sideOffset={15}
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
                                          <div
                                            key={index}
                                            className="space-y-1"
                                          >
                                            <label className="text-xs font-medium capitalize flex items-center justify-between">
                                              <span>
                                                {setting.name ||
                                                  setting.label ||
                                                  `Setting ${index + 1}`}
                                              </span>
                                              {(setting.type === "integer" ||
                                                setting.type === "float") &&
                                                (setting.minValue !==
                                                  undefined ||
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
                                                    <option
                                                      key={opt}
                                                      value={opt}
                                                    >
                                                      {opt}
                                                    </option>
                                                  )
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
                                                  {setting.minValue !==
                                                  undefined
                                                    ? setting.minValue
                                                    : "−∞"}{" "}
                                                  to{" "}
                                                  {setting.maxValue !==
                                                  undefined
                                                    ? setting.maxValue
                                                    : "∞"}
                                                  {setting.defaultValue !==
                                                    undefined &&
                                                    ` (Default: ${setting.defaultValue})`}
                                                </p>
                                              )}
                                          </div>
                                        )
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
                                                modelSettings[model.id]?.[
                                                  key
                                                ] || ""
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
                                        )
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
                        )}

                        <button
                          onClick={() => toggleModel(model)}
                          className="text-muted-foreground hover:text-foreground transition-colors !p-0 !min-h-0"
                        >
                          <X className="w-3 h-3 font-bold" />
                        </button>
                      </div>
                    );
                  })}

                  {/* Add Model Button */}
                  <Popover
                    open={openModelSelect}
                    onOpenChange={setOpenModelSelect}
                  >
                    <PopoverTrigger asChild>
                      <button className="h-9 md:h-8 px-2 md:px-4 flex items-center gap-1.5 transition-all rounded-lg border border-dashed border-[hsl(var(--border))] hover:border-[hsl(var(--primary))] hover:bg-[hsl(var(--accent))] text-muted-foreground hover:text-foreground">
                        <Plus className="w-3.5 h-3.5" />
                        <span className="text-[13px] md:text-[11px] font-bold">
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
                    />
                  </Popover>
                </div>

                <div className="flex items-center gap-2">
                  {/* Total Cost Badge */}
                  <div className="bg-secondary text-card-foreground px-2 py-1 rounded-md shadow-md">
                    <span className="flex items-center font-bold text-[11px]">
                      Total Cost:
                      {getTotalCost() === 0 ? (
                        <span className="font-bold text-card-foreground ml-1">
                          Free
                        </span>
                      ) : (
                        <>
                          <span className="font-bold text-[11px] text-card-foreground ml-1 flex items-center">
                            {getTotalCost()}
                            <Image
                              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                              alt="Coin"
                              width={17}
                              height={20}
                              className="h-3.5 w-3.5 inline ml-[1px]"
                            />
                          </span>
                        </>
                      )}
                    </span>
                  </div>

                  {/* New Chat Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleNewChat}
                    className="h-8 gap-1.5 border-none md:border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))] md:hover:border-[hsl(var(--primary))] transition-all rounded-lg font-bold text-[11px] px-3"
                    title="New Chat"
                  >
                    <SquarePen className="h-[18px] w-[18px] md:h-3.5 md:w-3.5 md:hidden" />
                    <Plus className="h-3.5 w-3.5 hidden md:block" />
                    <span className="hidden md:inline">New Chat</span>
                  </Button>

                  {/* History Button */}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setIsHistorySidebarOpen(!isHistorySidebarOpen)
                    }
                    className="h-8 gap-1.5 border-none md:border-[hsl(var(--border))] hover:bg-[hsl(var(--accent))] md:hover:border-[hsl(var(--primary))] transition-all rounded-lg font-bold text-[11px] px-3"
                    title="History"
                  >
                    <History className="h-[18px] w-[18px] md:h-3.5 md:w-3.5" />
                    <span className="hidden md:inline">History</span>
                  </Button>
                </div>
              </div>
            </div>

            {/* Scrollable Results Area */}
            <div
              ref={scrollContainerRef}
              className="flex-1 overflow-y-auto px-4 md:px-6 pb-4 pt-0 no-scrollbar"
            >
              {chatHistory.map((turn) => (
                <div key={turn.id} className="mb-8">
                  {/* User Prompt Bubble */}
                  <div className="flex justify-end mb-4">
                    <div className="flex flex-col items-end max-w-[80%]">
                      <div className="flex items-end gap-2">
                        {editingTurnId === turn.id ? (
                          // Edit Mode
                          <div className="flex flex-col gap-2 flex-1">
                            <Textarea
                              value={editedPrompt}
                              onChange={(e) => setEditedPrompt(e.target.value)}
                              className="min-h-[80px] resize-none"
                              placeholder="Edit your prompt..."
                              autoFocus
                            />
                            <div className="flex gap-2 justify-end">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={handleCancelEdit}
                              >
                                <X className="w-4 h-4 mr-1" />
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleSaveAndRegenerate(turn)}
                              >
                                <Check className="w-4 h-4 mr-1" />
                                Save & Regenerate
                              </Button>
                            </div>
                          </div>
                        ) : (
                          // View Mode
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-2 justify-end">
                              <div className="bg-primary text-primary-foreground px-4 py-2 rounded-[6px] rounded-tr-none text-sm">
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
                        )}
                      </div>
                      {turn.base64Image && (
                        <div className="mt-2 mr-10 relative w-32 h-32 rounded-lg overflow-hidden border border-border">
                          <Image
                            src={turn.base64Image}
                            alt="User upload"
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Model Results Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 max-w-[1600px] mx-auto">
                    {Object.entries(turn.results).map(([modelId, result]) => {
                      // Find the model info from the models array
                      const model = models.find((m) => m.id === modelId);

                      // Extract model name from fallback ID if model not found
                      let modelName = model?.name;
                      let modelImageUrl = null;

                      if (!model) {
                        // Check if this is a fallback ID (format: "model-{modelName}")
                        if (modelId.startsWith("model-")) {
                          modelName = modelId.replace("model-", "");
                          console.warn(
                            "Using fallback model name:",
                            modelName,
                            "for ID:",
                            modelId
                          );
                        } else {
                          console.warn("Model not found for ID:", modelId);
                          // Still try to render with unknown model
                          modelName = "Unknown Model";
                        }
                      } else {
                        // Get model image URL
                        const imageArray = Array.isArray(model.modelImage)
                          ? model.modelImage
                          : [model.modelImage];
                        const validImages =
                          imageArray
                            ?.map((img: any) =>
                              typeof img === "string"
                                ? img
                                : img?.image?.url || img?.url || img
                            )
                            .filter(Boolean) || [];
                        modelImageUrl =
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
                            className={`group relative overflow-hidden min-h-[250px] md:min-h-[300px] aspect-auto
                              ${
                                result.error
                                  ? "border border-destructive/4 bg-destructive/4"
                                  : "bg-muted/20"
                              }`}
                          >
                            {result.loading ? (
                              <div className="flex items-center justify-center h-full gap-2 text-muted-foreground text-sm">
                                <Loader2 className="w-4 h-4 animate-spin" />{" "}
                                Generating...
                              </div>
                            ) : result.error ? (
                              <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground p-6 text-center">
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
                                    This model is currently unavailable. No
                                    coins were deducted for this model. Please
                                    try again later.
                                  </div>
                                </div>
                              </div>
                            ) : result.url ? (
                              <>
                                <button
                                  onClick={() => setPreviewImage(result.url!)}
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
                                  src={result.url}
                                  alt="Generated Image"
                                  fill
                                  className="object-contain"
                                />
                              </>
                            ) : null}
                          </div>

                          <div className="flex">
                            {/* Model Name */}
                            <div className="flex items-center gap-2 px-1">
                              <div className="w-5 h-5 rounded-full overflow-hidden bg-muted relative border border-border flex-shrink-0">
                                {modelImageUrl ? (
                                  <Image
                                    src={modelImageUrl}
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
                              <div className="flex items-center gap-1 px-1 flex-wrap">
                                {/* Copy */}
                                <button
                                  onClick={() => {
                                    navigator.clipboard.writeText(result.url!);
                                    toast.success("Image URL copied!");
                                  }}
                                  className="p-1.5 hover:bg-muted rounded-md transition-colors"
                                  title="Copy URL"
                                >
                                  <Copy className="w-4 h-4" />
                                </button>

                                {/* Regenerate */}
                                <button
                                  onClick={() => handleUseAsInput(result.url!)}
                                  className="p-1.5 hover:bg-muted rounded-md transition-colors"
                                  title="Regenerate"
                                >
                                  <RefreshCw className="w-4 h-4" />
                                </button>

                                {/* Download */}
                                <button
                                  onClick={() =>
                                    handleDownloadImage(
                                      result.url!,
                                      modelName || "image"
                                    )
                                  }
                                  className="p-1.5 hover:bg-muted rounded-md transition-colors"
                                  title="Download"
                                >
                                  <Download className="w-4 h-4" />
                                </button>

                                {/* Save */}
                                <SaveMediaButton
                                  output={result.url!}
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
                                  onClick={() => handleShareImage(result.url!)}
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
            <div className="p-4 bg-background/80 backdrop-blur-lg border-t border-border/50 flex-shrink-0">
              <div className="max-w-4xl mx-auto relative">
                {/* Free Generations Badge */}
                {freeGenerationsRemaining > 0 && (
                  <div className="flex justify-center mb-2">
                    <div className="inline-flex items-center gap-2 px-2 py-1 rounded-full bg-green-500/10 border border-green-500/20">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-[10px] font-medium text-green-600 dark:text-green-400">
                        Free: {freeGenerationsRemaining}/3 images left
                      </span>
                    </div>
                  </div>
                )}
                <div className="relative bg-card/50 transition-all shadow-lg overflow-hidden">
                  {/* File Preview */}
                  {/* {base64Image && (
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
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-100 lg:opacity-0 lg:group-hover/file:opacity-100 transition-opacity shadow-md hover:bg-red-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )} */}
                  {base64Image && (
                    <div className="px-4 pt-3 pb-1 w-fit">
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
                          className="w-full !bg-transparent rounded-none border-none outline-none focus:ring-0 focus:outline-none focus-visible:outline-none focus-visible:ring-0 text-sm resize-none p-0 pr-12 placeholder:text-muted-foreground/50 !min-h-[40px] !h-0 !shadow-none"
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
                                : "bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 text-muted-foreground hover:from-violet-500/20 hover:to-fuchsia-500/20 hover:text-violet-600"
                            )}
                            title="Enhance prompt"
                          >
                            <Sparkles
                              className={cn(
                                "w-3 h-3",
                                isEnhancing && "animate-spin"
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
                              : "bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
                          )}
                          title={isListening ? "Stop listening" : "Voice input"}
                        >
                          {isListening ? (
                            <Volume2 className="w-3.5 h-3.5" />
                          ) : (
                            <Mic className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {/* Send Button */}
                        <button
                          onClick={handleGenerate}
                          disabled={
                            !prompt.trim() || selectedModels.length === 0
                          }
                          className={cn(
                            "flex items-center justify-center min-h-0 p-0 w-7 h-7 rounded-full transition-all duration-200 shrink-0",
                            !prompt.trim() || selectedModels.length === 0
                              ? "bg-secondary/50 text-muted-foreground/50 cursor-not-allowed"
                              : "bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-105 active:scale-95"
                          )}
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* <div className="p-4 bg-background/80 backdrop-blur-lg border-t border-border/50 mb-[10px] flex-shrink-0">
              <div className="max-w-4xl mx-auto relative">
                <div className="relative rounded-xl border border-border bg-card/50 focus-within:ring-1 focus-within:ring-primary/50 transition-all shadow-lg overflow-hidden"> */}
            {/* Image Preview Inside Input Area */}
            {/* {base64Image && (
                    <div className="px-4 pt-3 pb-1 w-fit">
                      <div className="relative w-14 h-14 rounded-md overflow-hidden group border border-border/50 shadow-sm">
                        <Image
                          src={base64Image}
                          alt="Upload"
                          fill
                          className="object-cover"
                        />
                        <button
                          onClick={removeImage}
                          className="absolute top-0.5 right-0.5 bg-black/60 hover:bg-black/80 text-white rounded-full p-0.5 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  )} */}

            {/* <div className="flex items-center w-full">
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
                        className={cn(
                          "rounded-lg w-8 h-8 text-muted-foreground hover:text-foreground",
                          base64Image && "text-primary"
                        )}
                      >
                        <ImageIcon className="w-4 h-4 shrink-0" />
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
                        className="rounded-lg w-8 !h-8 !min-h-0"
                      >
                        {isGenerating ? (
                          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                        ) : (
                          <Send className="w-4 h-4 shrink-0" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div> */}

            {/* <div className="text-xs text-center mt-2 text-muted-foreground flex items-center justify-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  {selectedModels.length > 0 ? (
                    <span>
                      Active: {selectedModels.map((m) => m.name).join(", ")}
                    </span>
                  ) : (
                    <span>No models active</span>
                  )}
                  <span className="hidden sm:inline text-muted-foreground/50">
                    | Press Enter to send
                  </span>
                </div>
              </div>
            </div> */}
          </div>
        )}

        {/* Full Screen Image Editor - Direct Preview */}
        {previewImage && (
          <div className="fixed inset-0 z-[110]">
            <FullScreenImageEditor
              imageSrc={previewImage}
              autoOpen={true}
              onClose={() => setPreviewImage(null)}
            />
          </div>
        )}

        {/* History Sidebar */}
        <HistorySidebar
          isOpen={isHistorySidebarOpen}
          onClose={() => setIsHistorySidebarOpen(false)}
          onLoadChat={handleLoadChat}
          onNewChat={handleNewChat}
          source="image-arena"
          refreshTrigger={historyRefreshTrigger}
          activeChatId={currentChatId}
        />
      </div>
    </div>
  );
};

export default MultiModelInterface;
