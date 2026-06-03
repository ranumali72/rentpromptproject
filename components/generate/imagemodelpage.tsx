"use client";

import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";
import { toast } from "sonner";
import { ArrowLeft, Copy, Zap, Sparkles } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import ModelSettings from "@/components/ModelSettings";
import ImageUploader from "@/components/ui/ImageUploader";
import { SingleFrameUploader, MultiImageUploader } from "@/components/ui/FrameImageUploader";
import { Textarea } from "@/components/ui/textarea";
import { useSetCoinBalance } from "@/lib/userStore";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
import Image from "next/image";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { fetchModelBySlug } from "@/services/models/modelServices";
import { useUser } from "@/app/context/UserContext";
import dynamic from "next/dynamic";
import { BackButton } from "@/components/ui/helper/backbutton";
const ReactMarkdown = dynamic(
  () => import("react-markdown").then((mod) => {
    const Component = mod.default as any;
    return ({ children, ...props }: any) => <Component {...props}>{children}</Component>;
  }),
  { ssr: false }
);
const ImageWithAspectRatio = dynamic(() => import("@/components/ImageWithAspectRatio"), {
  ssr: false,
});

export interface Model {
  id: string;
  name: string;
  description: string;
  modelType: string;
  type: "text" | "audio" | "image" | "video"; // Ensure all definitions match!
  organization: string;
  cost: number;
  commission: number;
  enablePrompt: boolean;
  imageinput: boolean;
  imageinputopt: boolean;
  supportsMultipleImages?: boolean;
  maxInputImages?: number;
  supportsStartFrame?: boolean;
  supportsEndFrame?: boolean;
  provider: string;
  examples: { example: string; id: string }[];
  settings: any; // Ensure the settings type is consistent
}

const ImageModelDetails = () => {
  const [model, setModel] = useState<Model | null>(null);
  const [output, setOutput] = useState<string | undefined>();
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const type = "image";
  const { slug } = useParams();
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [multipleImages, setMultipleImages] = useState<string[]>([]);
  const [startFrame, setStartFrame] = useState<string | null>(null);
  const [endFrame, setEndFrame] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [prompt, setPrompt] = React.useState("");
  const { user: checkUser, isLoadingUser: userLoading } = useUser();
  const [modelSettings, setModelSettings] = useState<
    Record<string, number | string>
  >({});
  const router = useRouter();
  const { openModal } = useAuthModal();
  const { requireAuth } = useAuthGuard();
  const toggleAdvancedSettings = () => setShowAdvanced(!showAdvanced);

  const setCoinBalance = useSetCoinBalance();

  const STORAGE_KEY_FORM = `generateImgForm_${slug}`;
  const isInitialized = useRef(false);
  const currentSlug = useRef(slug);
  const isLoadingData = useRef(false);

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

  useEffect(() => {
    if (!isInitialized.current || isLoadingData.current || !slug) return;
    
    if (typeof window === "undefined") return;
    
    // Note: base64Image is excluded to avoid localStorage quota limits (~5MB)
    const dataToSave = { prompt, modelSettings };
    
    localStorage.setItem(
      STORAGE_KEY_FORM,
      JSON.stringify(dataToSave)
    );
  }, [prompt, modelSettings, STORAGE_KEY_FORM, slug]);

  useEffect(() => {
    const fetchModel = async () => {
      setLoading(true);
      try {
        const data = await fetchModelBySlug(slug);
        setModel(data.data);
      } catch (error) {
        console.error("Error fetching model:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchModel();
  }, [slug, type]);


  const handleOnSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setOutput("");

    if (!requireAuth("signin")) return;

    // Validate required image input before submitting
    const isImageRequired = model?.imageinput && !model?.imageinputopt;
    if (isImageRequired && !base64Image && !model?.supportsMultipleImages) {
      toast.error("Please upload an image to use this model.");
      return;
    }
    if (model?.supportsMultipleImages && multipleImages.length === 0) {
      toast.error("Please upload at least one image.");
      return;
    }
    if (model?.supportsStartFrame && !startFrame) {
      toast.error("Please upload a start frame image.");
      return;
    }
    if (model?.supportsEndFrame && !endFrame) {
      toast.error("Please upload an end frame image.");
      return;
    }

    try {
      setSpinLoading(true);

      const formData = new FormData(e.currentTarget);

      const formObject = Object.fromEntries(formData.entries());

      const selectedFields = {
        image: formObject.image || base64Image, // Use base64Image if `image` is missing
        prompt: formObject.prompt || "", // Default to empty string if `prompt` is missing
        ...(model?.supportsMultipleImages && multipleImages.length > 0 && { images: multipleImages }),
        ...(model?.supportsStartFrame && startFrame && { startFrame }),
        ...(model?.supportsEndFrame && endFrame && { endFrame }),
      };

      const modelSettingsWithSeed = modelSettings
        ? {
            ...modelSettings,
            seed: modelSettings.seed
              ? parseInt(modelSettings.seed as string, 10)
              : undefined, // Convert seed to integer if it exists
          }
        : model.settings.reduce((acc, setting) => {
            acc[setting.name] = setting.type === "integer" ? 0 : ""; // Default values based on type
            return acc;
          }, {} as Record<string, any>);

      // Run the model - now returns SSE format for media
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModel/${model?.id}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            obj: selectedFields,
            settings: modelSettingsWithSeed,
            url: base64Image,
          }),
          credentials: 'include',
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        toast.error(errorData.message || "Generation failed");
        setSpinLoading(false);
        return;
      }

      const contentType = response.headers.get("content-type");
      let generationSuccess = false;

      if (contentType && contentType.includes("application/json")) {
        const responseData = await response.json();
        if (responseData.success) {
          let finalOutput = "";
          if (typeof responseData.data === 'string') finalOutput = responseData.data;
          else if (typeof responseData.output === 'string') finalOutput = responseData.output;
          else if (responseData.output?.result) finalOutput = responseData.output.result;
          else if (responseData.data?.result) finalOutput = responseData.data.result;
          else if (responseData.url) finalOutput = responseData.url;
          else finalOutput = JSON.stringify(responseData.output || responseData.data || "");
          
          setOutput(finalOutput);
          generationSuccess = true;
          setSpinLoading(false);
        } else {
          toast.error(responseData.message || responseData.error || "Generation failed");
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
            const lines = buffer.split('\n');
            // Keep the last potentially incomplete line in buffer
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                try {
                  const data = JSON.parse(line.slice(6));
                  
                  if (data.type === 'preview') {
                    // INSTANT: Show preview image immediately
                    imageUrl = data.url;
                    usageData = data.usage || {};
                    
                    // Display preview instantly - use URL directly
                    setOutput(imageUrl);
                    generationSuccess = true;
                    setSpinLoading(false);
                  }

                  if (data.type === 'error') {
                    toast.error(data.error || "Generation failed");
                    setSpinLoading(false);
                    return;
                  }
                } catch (e) {
                  // Ignore parse errors for incomplete chunks
                  console.log("[SSE] Parse error (incomplete chunk):", e);
                }
              }
            }
          }
        }

        if (!generationSuccess) {
          toast.error("Currently Model are not available, Please try after some time.");
          setSpinLoading(false);
          return;
        }
      }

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
        }
      );
      const purchaseData = await purchaseResponse.json();

      if (purchaseData.status === "success" && model.cost > 0) {
        toast.success("Credits have been deducted for this run");
      }
      if (purchaseData.status === "success" && model.cost === 0) {
        toast.success("Model run successfully");
      }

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
          }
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

      localStorage.removeItem(STORAGE_KEY_FORM);

    } catch (error) {
      setSpinLoading(false);
      if (error.response) {
        toast.error(
          "Failed to communicate with  model. Please contact support."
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
        }
      );
    }
  };

  const handleDownloadImage = async () => {
    if (output) {
      try {
        const response = await axios.get(output, { responseType: "blob" });
        const blob = new Blob([response.data], {
          type: response.headers["content-type"] || "image/png",
        });

        const url = window.URL.createObjectURL(blob);

        const link = document.createElement("a");

        const format = modelSettings.output_format || "png";
        link.href = url;
        link.download = `output.${format}`;
        document.body.appendChild(link);
        link.click();

        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (error) {
        toast.error("Download failed: ", error);
      }
    } else {
      toast.error("No output URL provided for download.");
    }
  };

  const handleShareImage = async () => {
    try {
      // First try to download (works everywhere)
      const response = await fetch(output);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "shared-image.jpg";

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
            return; // Success - exit early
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
          toast.error(
            "Image copied to clipboard! You can paste it in chats or emails."
          );
          return;
        } catch (clipboardError) {
          console.log("Clipboard copy failed, falling back to download");
        }
      }

      // Final fallback - trigger download
      // a.click();
      // alert(
      //   "Image downloaded! You can now share it from your downloads folder."
      // );

      // Clean up
      setTimeout(() => URL.revokeObjectURL(url), 100);
    } catch (error) {
      console.error("Sharing failed:", error);
      // alert(
      //   "Sharing failed. Right-click the image and select 'Save image as...'"
      // );
    }
  };

  const handleSettingsChange = (
    updatedSettings: Record<string, number | string>
  ) => {
    setModelSettings(updatedSettings);
  };

  if (loading) return <div className="w-full h-[350px] bg-card/30 animate-pulse rounded-xl border border-border/50" />
  if (!model) return <p>No model found.</p>;

  return (
    <div className="min-h-screen pt-16 pb-10">
      <div className="px-4 md:px-6">
      <div className="flex justify-start max-w-6xl mx-auto mt-4 mb-2">
        
          <BackButton
            className="mb-0 sm:mb-2"
            fallbackUrl="/generate/image"
          />
        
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

            {/* Single image input */}
            {(model.imageinputopt || model.imageinput) && !model.supportsMultipleImages && (
              <ImageUploader model={model} setBase64Image={setBase64Image} base64Image={base64Image} />
            )}

            {/* Multiple images input */}
            {model.supportsMultipleImages && (
              <MultiImageUploader
                maxCount={model.maxInputImages ?? 4}
                values={multipleImages}
                onChange={setMultipleImages}
              />
            )}

            {/* Start frame */}
            {model.supportsStartFrame && (
              <SingleFrameUploader
                label="Start Frame"
                required
                value={startFrame}
                onChange={setStartFrame}
              />
            )}

            {/* End frame */}
            {model.supportsEndFrame && (
              <SingleFrameUploader
                label="End Frame"
                required
                value={endFrame}
                onChange={setEndFrame}
              />
            )}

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
              <h3 className="text-xl font-semibold card-title">Output Preview</h3>
              <p className="mt-1 text-sm text-muted-foreground">Generated results will appear here after you run the Model.</p>
            </div>
          </div>

            {output ? (
              <div className="relative flex flex-col justify-between h-full">
                {model?.type === "text" ? (
                  <div className="relative flex-1">
                    <div
                      className="absolute top-0 right-0 m-2 cursor-pointer p-2 bg-secondary hover:bg-primary/80 rounded-full"
                      onClick={handleCopy}
                    >
                      {spinLoading ? <div className="loader"></div> : <Copy />}
                    </div>
                    <h2 className="card-title text-card-foreground mb-4">
                      Output:
                    </h2>
                    <div className="text-sm overflow-y-scroll max-h-80 custom-scrollbar p-4 bg-secondary rounded-lg text-card-foreground card-subtitle">
                      <ReactMarkdown
                        rehypePlugins={[rehypeSanitize]}
                        remarkPlugins={[remarkGfm]}
                      >
                        {output}
                      </ReactMarkdown>
                    </div>
                  </div>
                ) : (
                  <div className="w-full mt-2 flex flex-col">
                    <div className="relative w-full">
                      {/* Row: Output label + Dropdown */}
                      <div className="flex items-center justify-between w-full mb-4">
                        <h2 className="card-title text-card-foreground mr-4">
                          Output:
                        </h2>
                        <MediaActionsDropdown
                          output={output}
                          mediaType="image"
                          sourceType="model"
                          modelName={model?.name}
                          onDownload={handleDownloadImage}
                          onShare={handleShareImage}
                        />
                      </div>

                      {/* Image Component */}
                      <ImageWithAspectRatio imageSrc={output} />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-border/60 bg-background/40 px-6 py-12 text-center">
                <Sparkles 
                  className={`h-10 w-10 text-primary ${spinLoading ? 'animate-spin' : ''}`}
                  style={spinLoading ? { animationDuration: '1.5s' } : {}}
                />
                <p className="mt-3 text-base font-semibold text-foreground">
                  {spinLoading ? 'Generating output...' : 'Output will be displayed here'}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {spinLoading ? 'Please wait while we process your request...' : 'Fill in the inputs on the left and hit Generate to preview the results.'}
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

export default ImageModelDetails;
