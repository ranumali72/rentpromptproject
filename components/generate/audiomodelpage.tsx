"use client";

import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { toast } from "sonner";
import { Zap, Sparkles } from "lucide-react";
import { BackButton } from "@/components/ui/helper/backbutton";
import { useParams, useRouter } from "next/navigation";
import ModelSettings from "@/components/ModelSettings"; // Import your ModelSettings component
import ImageUploader from "@/components/ui/ImageUploader";
import { Textarea } from "@/components/ui/textarea";
import { useSetCoinBalance } from "@/lib/userStore";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
import Image from "next/image";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { fetchModelBySlug } from "@/services/models/modelServices";

interface Model {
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
  imageinput: boolean;
  imageinputopt: boolean;
  provider: string;
  examples: { example: string; id: string }[];
  replicatetextsettings: string[];
}

const AudioModelDetails = () => {
  const [model, setModel] = useState<Model | null>(null);
  const [output, setOutput] = useState<string | undefined>();
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const type = "audio";
  const { slug } = useParams();
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [prompt, setPrompt] = React.useState("");
  const [checkUser, setCheckUser] = useState<any>(null);
  const [userLoading, setUserLoading] = useState(false);
  const { user: ctxUser, isLoadingUser } = useUser();
  const { requireAuth } = useAuthGuard();

  const [audioFile, setAudioFile] = useState<string | null>(null);
  const toggleAdvancedSettings = () => setShowAdvanced(!showAdvanced);
  const router = useRouter();
  const { openModal } = useAuthModal();
  const [audioKey, setAudioKey] = useState(0);
  const [modelSettings, setModelSettings] = useState<
    Record<string, number | string>
  >({});

  const setCoinBalance = useSetCoinBalance();

  const STORAGE_KEY_FORM = `generateAudioForm_${slug}`;
  const isInitialized = useRef(false);
  const currentSlug = useRef(slug);
  const isLoadingData = useRef(false);

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined" || !slug) return;

    // If slug changed, reset initialization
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
        setBase64Image(parsed.base64Image || null);
        setModelSettings(parsed.modelSettings || {});
      } catch (error) {
        console.error("Failed to parse saved form data:", error);
      }
    }

    // Use setTimeout to ensure state updates complete before marking as initialized
    setTimeout(() => {
      isLoadingData.current = false;
      isInitialized.current = true;
    }, 0);
  }, [slug, STORAGE_KEY_FORM]);

  // Save to localStorage whenever form data changes (only after initialization)
  useEffect(() => {
    if (!isInitialized.current || isLoadingData.current || !slug) return;

    if (typeof window === "undefined") return;

    const dataToSave = { prompt, base64Image, modelSettings };

    localStorage.setItem(STORAGE_KEY_FORM, JSON.stringify(dataToSave));
  }, [prompt, base64Image, modelSettings, STORAGE_KEY_FORM, slug]);

  useEffect(() => {
    if (!slug) return;
    const fetchModel = async () => {
      setLoading(true);
      try {
        const data = await fetchModelBySlug(slug);
        setModel(data.data);
        const initialSettings = getInitialSettings(
          data.data.settings.ModelAudioFalSettings,
        );

        setModelSettings(initialSettings);
      } catch (error) {
        console.error("Error fetching model:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchModel();
  }, [slug, type]);

  const getInitialSettings = (settings) => {
    const initialSettings = {};

    for (const [key, group] of Object.entries(settings)) {
      // Get the first key in each group as the initial setting
      const firstKey = Object.keys(group)[0];
      initialSettings[key] = group[firstKey];
    }

    return initialSettings;
  };

  // Sync checkUser from shared UserContext to avoid race conditions
  useEffect(() => {
    if (ctxUser) {
      setCheckUser(ctxUser);
      setUserLoading(false);
    } else if (!isLoadingUser) {
      setCheckUser(null);
      setUserLoading(false);
    } else {
      setUserLoading(true);
    }
  }, [ctxUser, isLoadingUser]);


  const handleOnSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAudioFile(null);

    if (!requireAuth("signin")) return;

    try {
      setSpinLoading(true);
      const formData = new FormData(e.currentTarget);
      const formObject = Object.fromEntries(formData.entries());
      const finalModelSetting = modelSettings ? modelSettings : model.settings;

      // Run the model - now returns SSE format for media
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModel/${model?.id}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            obj: formObject,
            settings: finalModelSetting,
            url: base64Image,
          }),
          credentials: "include",
        },
      );

      if (!response.ok) {
        const errorData = await response.json();
        toast.error(errorData.message || "Generation failed");
        setSpinLoading(false);
        return;
      }

      // Handle SSE response format
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let audioUrl = "";
      let usageData: any = {};

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));

                if (data.type === "preview") {
                  // Show preview immediately
                  audioUrl = data.url;
                  usageData = data.usage || {};
                  // Update audio immediately for preview
                  setAudioFile(audioUrl);
                  setAudioKey((prevKey) => prevKey + 1);
                }

                if (data.type === "permanent" && data.done) {
                  // Use permanent URL for final display
                  audioUrl = data.url;
                  usageData = data.usage || usageData;
                  setAudioFile(audioUrl);
                  setAudioKey((prevKey) => prevKey + 1);
                }

                if (data.type === "error") {
                  toast.error(data.error || "Generation failed");
                  setSpinLoading(false);
                  return;
                }
              } catch (e) {
                // Ignore parse errors for incomplete chunks
              }
            }
          }
        }
      }

      if (!audioUrl) {
        toast.error(
          "Currently Model are not available, Please try after some time.",
        );
        setSpinLoading(false);
        return;
      }

      setSpinLoading(false);

      const purchaseResponse = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchaseGenerateText`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            modelId: model?.id,
          }),
        },
      );

      const data = await purchaseResponse.json();

      try {
        const storedToken = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (storedToken) {
          headers["Authorization"] = `Bearer ${storedToken}`;
        }
        const userRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          {
            credentials: "include",
            headers,
          },
        );

        if (!userRes.ok) {
          throw new Error("Failed to fetch updated user data");
        }

        const data = await userRes.json();
        const userData = data.data || data.user || data;
        if (userData && typeof userData.coinBalance !== "undefined") {
          setCoinBalance(userData.coinBalance);
        }
      } catch (fetchError) {
        console.error("❌ Error fetching coin balance:", fetchError);
        // Silently fail to avoid showing an alarming error toast on successful generation
      }

      // Clear localStorage after successful generation
      localStorage.removeItem(STORAGE_KEY_FORM);

      if (data.status === "success" && model.cost > 0) {
        toast.success("Credits has been deducted for this run");
      }
      if (data.status === "success" && model.cost === 0) {
        toast.success("Model run successfully");
      }

      toast.dismiss();
    } catch (error: any) {
      setSpinLoading(false);
      if (error.response) {
        toast.error(
          "Failed to communicate with model. Please contact support.",
        );
      } else {
        toast.error("An error occurred. Please try again.");
      }
    } finally {
      setSpinLoading(false);
    }
  };

  const handleCopy = () => {
    if (output) {
      navigator.clipboard.writeText(output).then(
        () => {
          toast.success("Output copied to clipboard");
        },
        (err) => {
          toast.error("Failed to copy output");
          console.error("Could not copy text: ", err);
        },
      );
    }
  };
  const handleDownload = async () => {
    if (audioFile) {
      try {
        // Assume `output` is the URL to the audio file
        const response = await axios.get(audioFile, { responseType: "blob" });
        const blob = new Blob([response.data], {
          type: "audio/wav", // Adjust MIME type if necessary
        });

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "output.wav"; // Specify the default download file name
        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
        window.URL.revokeObjectURL(url); // Clean up
      } catch (error) {
        toast.error("Download failed: " + error.message);
      }
    } else {
      toast.error("No output URL provided for download.");
    }
  };

  const handleDownloadAudio = async () => {
    if (!audioFile) {
      toast.error("No audio file available to download");
      return;
    }

    try {
      let downloadUrl = audioFile;
      let blob; // To hold the blob for cleanup if needed

      // Handle blob URLs (from MediaRecorder etc.)
      if (audioFile.startsWith("blob:")) {
        const response = await fetch(audioFile);
        blob = await response.blob();
        downloadUrl = window.URL.createObjectURL(blob);
      }
      // Handle external URLs - we need to fetch them first to force download
      else if (audioFile.startsWith("http")) {
        const response = await fetch(audioFile);
        blob = await response.blob();
        downloadUrl = window.URL.createObjectURL(blob);
      }

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `audio-output-${Date.now()}.${
        blob?.type.includes("mp3") ? "mp3" : "wav"
      }`;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();

      // Cleanup
      setTimeout(() => {
        document.body.removeChild(link);
        if (downloadUrl.startsWith("blob:")) {
          window.URL.revokeObjectURL(downloadUrl);
        }
      }, 100);
    } catch (error) {
      toast.error("Failed to download audio");
      console.error("Download error:", error);
    }
  };
  const handleShareAudio = async () => {
    if (audioFile) {
      try {
        if (navigator.share) {
          // First fetch the audio file as a blob
          const response = await fetch(audioFile);
          const blob = await response.blob();

          // Create a File object from the blob
          const file = new File([blob], "audio-output.wav", {
            type: "audio/wav",
          });

          // Share the file
          await navigator.share({
            title: "Audio Output",
            text: `Check out this audio generated by ${model?.name}`,
            files: [file],
          });
        } else {
          // Fallback for browsers that don't support the Web Share API
          await navigator.clipboard.writeText(audioFile);
          toast.success("Audio link copied to clipboard");
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Share error:", error);
          toast.error("Failed to share audio");
        }
      }
    } else {
      toast.error("No audio file available to share");
    }
  };

  const handleSettingsChange = (
    updatedSettings: Record<string, number | string>,
  ) => {
    setModelSettings(updatedSettings);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImageFile(e.target.files?.[0] || null);
  };

  if (loading)
    return (
      <div className="w-full h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50" />
    );
  if (!model) return <p>No model found.</p>;

  return (
    <div className="min-h-screen pt-16 pb-10">
      <div className="px-4 md:px-6">
        <div className="flex justify-start max-w-6xl mx-auto mt-4 mb-2">
          <BackButton fallbackUrl="/generate/audio" />
        </div>
        <div className="max-w-6xl mx-auto grid gap-8">
          {/* Model Information Section */}
          <div className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card">
            <div className="flex flex-col md:flex-row justify-between items-start gap-2 mb-4">
              <h2 className="card-title capitalize">
                {model.organization}/{model.name}
              </h2>
              <div className="card-subtitle bg-secondary text-card-foreground px-3 py-2 rounded-md shadow-md">
                <span className="mb-1 flex items-center card-title">
                  Cost :
                  {model.cost + model.commission === 0 ? (
                    <span className="font-bold text-card-foreground text-xl ml-1 card-title">
                      Free
                    </span>
                  ) : (
                    <>
                      <span className="font-bold text-card-foreground text-xl ml-1 flex items-center card-title">
                        {model.cost}
                        <Image
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                          alt="Coin"
                          width={17}
                          height={20}
                          className="inline ml-[1px] mt-[3px]"
                        />
                      </span>
                      <span className="text-lg ml-1 mt-[3px] card-subtitle text-card-foreground">
                        credits
                      </span>
                    </>
                  )}
                </span>
              </div>
            </div>
            <p className="card-subtitle mb-4 first-letter:uppercase">
              {model.description}
            </p>
            <p className="text-base mb-2">
              <strong>Model Type:</strong>
              <div className="px-2 py-[2px] rounded-md w-fit inline ml-2 bg-secondary text-card-foreground uppercase">
                {model.type}
              </div>
            </p>
            <p className="text-base">
              <strong>Model Provider:</strong>
              <div className="px-2 py-[2px] rounded-md w-fit inline ml-2 bg-secondary text-card-foreground uppercase">
                {model.provider}
              </div>
            </p>

            {/* Highlight Examples Section */}
            {model.examples.length > 0 && (
              <div className="mt-6">
                <h4 className="card-title text-card-foreground">Examples:</h4>
                <div className="flex flex-col md:flex-row gap-1 md:gap-2">
                  {model.examples.map((example, index) => (
                    <div
                      key={example.id}
                      className="bg-card text-card-foreground p-4 mt-3 rounded-md card-border-enhanced w-fit"
                    >
                      <p>
                        <strong className="text-card-foreground">
                          Example {index + 1}:
                        </strong>{" "}
                        <span className="text-muted-foreground">
                          {example.example}
                        </span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Form and Output Section in Two-Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Form Section */}
            <form
              className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card relative"
              onSubmit={handleOnSubmit}
            >
              {model.enablePrompt && (
                <div className="mb-4">
                  <label className="card-title mb-2 block" htmlFor="prompt">
                    Enter Prompt:
                  </label>
                  <Textarea
                    name="prompt"
                    id="prompt"
                    className="text-card-foreground bg-secondary border-border focus:outline-none focus:ring-2 focus:ring-primary card-subtitle"
                    placeholder="Type your prompt here..."
                    required
                    value={prompt}
                    onChange={(e) => {
                      setPrompt(e.target.value);
                    }}
                    style={{ overflow: "hidden", resize: "none" }}
                    rows={5}
                  />
                </div>
              )}

              {model.imageinput ||
                (model.imageinputopt && (
                  <ImageUploader
                    model={model}
                    setBase64Image={setBase64Image}
                    base64Image={base64Image}
                  />
                ))}

              {/* Advanced Settings */}
              {model?.settings?.length > 0 ? (
                <div className="mb-4">
                  <button
                    type="button"
                    onClick={toggleAdvancedSettings}
                    className="w-full py-3 rounded-lg text-lg font-semibold card-title text-primary-foreground bg-primary hover:bg-primary/80 transition-all ease-in-out shadow-lg"
                  >
                    {showAdvanced
                      ? "Hide Advanced Settings"
                      : "Show Advanced Settings"}
                  </button>
                </div>
              ) : (
                <div className="py-2 card-subtitle">
                  ▶ This model does not support settings.
                </div>
              )}

              {/* Dynamically render the provider-specific settings */}
              {showAdvanced && model.settings.length > 0 && (
                <ModelSettings
                  settings={modelSettings}
                  model={model}
                  onSettingsChange={handleSettingsChange}
                  showAdvancedSettings={showAdvanced}
                />
              )}

              <button
                type="submit"
                disabled={spinLoading || userLoading}
                className="w-full py-3 mt-4 rounded-lg text-lg font-semibold card-title text-primary-foreground bg-primary hover:bg-primary/80 transition-all ease-in-out shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {userLoading ? (
                  "Loading..."
                ) : spinLoading ? (
                  "Generating..."
                ) : (
                  <div className="flex items-center justify-center text-center space-x-2">
                    <span>Generate</span>
                    <Zap className="fill-primary-foreground stroke-2 w-6 h-6" />
                  </div>
                )}
              </button>
            </form>

            {/* Output Section */}
            <div className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card flex flex-col gap-4 justify-between h-full">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-semibold card-title">
                    Output Preview
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Generated Audio will appear here after you run the Model.
                  </p>
                </div>
              </div>

              {audioFile ? (
                <div className="relative flex flex-col justify-between h-full">
                  <div className="relative flex-1 mt-4">
                    <div className="flex items-center justify-between w-full mb-4">
                      <h2 className="card-title text-card-foreground mr-4">
                        Output:
                      </h2>
                      <MediaActionsDropdown
                        output={audioFile}
                        mediaType="audio"
                        sourceType="model"
                        sourceName={model?.name}
                        onDownload={handleDownloadAudio}
                        onShare={handleShareAudio}
                      />
                    </div>

                    <audio key={audioKey} controls className="w-full">
                      <source src={audioFile} type="audio/mpeg" />
                      Your browser does not support the audio tag.
                    </audio>
                  </div>
                </div>
              ) : (
                <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-border/60 bg-background/40 px-6 py-12 text-center">
                  <Sparkles
                    className={`h-10 w-10 text-primary ${spinLoading ? "animate-spin" : ""}`}
                    style={spinLoading ? { animationDuration: "1.5s" } : {}}
                  />
                  <p className="mt-3 text-base font-semibold text-foreground">
                    {spinLoading
                      ? "Generating output..."
                      : "Output will be displayed here"}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {spinLoading
                      ? "Please wait while we process your request..."
                      : "Fill in the inputs on the left and hit Generate to preview the results."}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AudioModelDetails;
