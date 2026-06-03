"use client";

import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { toast } from "sonner";
import { ArrowLeft, Zap, Sparkles } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import ModelSettings from "@/components/ModelSettings";
import ImageUploader from "@/components/ui/ImageUploader";
import VideoUploader from "@/components/ui/VideoUploader";
import { SingleFrameUploader, MultiImageUploader } from "@/components/ui/FrameImageUploader";
import { Textarea } from "@/components/ui/textarea";
import { useSetCoinBalance } from "@/lib/userStore";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
import Image from "next/image";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { set } from "zod";
import { fetchModelBySlug } from "@/services/models/modelServices";
import { BackButton } from "@/components/ui/helper/backbutton";

interface Model {
  settings: any;
  id: string;
  name: string;
  description: string;
  modelType: string;
  type: string;
  organization: string;
  cost: number;
  commision: number; // backend field (single 's') — actual Payload field name
  enablePrompt: boolean;
  imageinput: boolean;
  imageinputopt: boolean;
  videoinput: boolean;
  videoinputopt?: boolean;
  supportsMultipleImages?: boolean;
  maxInputImages?: number;
  supportsStartFrame?: boolean;
  supportsEndFrame?: boolean;
  provider: string;
  examples: { example: string; id: string }[];
  replicatetextsettings: string[];
  costPerSecond?: number;
  // Note: `replicateimagesettings` is now part of `settings`
}

const VideoModelDetails = () => {
  const [model, setModel] = useState<Model | null>(null);
  const [output, setOutput] = useState<string | undefined>();
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const type = "video";
  const { slug } = useParams();
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [base64Video, setBase64Video] = useState<string | null>(null);
  const [multipleImages, setMultipleImages] = useState<string[]>([]);
  const [startFrame, setStartFrame] = useState<string | null>(null);
  const [endFrame, setEndFrame] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [prompt, setPrompt] = React.useState("");
  const [checkUser, setCheckUser] = useState<any>(null);
  const [userLoading, setUserLoading] = useState(false);
  const { user: ctxUser, isLoadingUser } = useUser();
  const { requireAuth } = useAuthGuard();

  const toggleAdvancedSettings = () => setShowAdvanced((prev) => !prev);
  const router = useRouter();
  const { openModal } = useAuthModal();
  const [modelSettings, setModelSettings] = useState<
    Record<string, number | string>
  >({});

  const setCoinBalance = useSetCoinBalance();

  const STORAGE_KEY_FORM = `generateVideoForm_${slug}`;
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
        // Note: base64Image and base64Video are NOT loaded from localStorage due to size limits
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

    // Note: base64Image and base64Video are excluded from localStorage to avoid quota errors
    const dataToSave = { prompt, modelSettings };

    localStorage.setItem(STORAGE_KEY_FORM, JSON.stringify(dataToSave));
  }, [prompt, modelSettings, STORAGE_KEY_FORM, slug]);

  useEffect(() => {
    if (!slug) return;
    const fetchModel = async () => {
      setLoading(true);
      try {
        const data = await fetchModelBySlug(slug);
        setModel(data.data);
        const initialSettings = getInitialSettings(
          data.data.settings.replicatevideosettings,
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

  // ── Measure the actual duration of a remote video by loading it into a
  //    temporary <video> element. Returns 0 if the URL is unreachable or the
  //    browser cannot determine metadata within 10 seconds.
  const getVideoDuration = (url: string): Promise<number> =>
    new Promise((resolve) => {
      try {
        const vid = document.createElement("video");
        vid.preload = "metadata";
        vid.crossOrigin = "anonymous";

        const cleanup = () => {
          vid.src = "";
          vid.load();
        };

        const timeout = setTimeout(() => {
          cleanup();
          resolve(0);
        }, 10_000);

        vid.onloadedmetadata = () => {
          clearTimeout(timeout);
          const duration = isFinite(vid.duration) ? vid.duration : 0;
          cleanup();
          resolve(duration);
        };

        vid.onerror = () => {
          clearTimeout(timeout);
          cleanup();
          resolve(0);
        };

        vid.src = url;
      } catch {
        resolve(0);
      }
    });

  const pollForVideo = async (predictionId: string): Promise<string | null> => {
    const MAX_POLLS = 120; // 120 × 5s = 10 minutes max
    let attempts = 0;

    while (attempts < MAX_POLLS) {
      await new Promise((r) => setTimeout(r, 5000)); // wait 5 seconds
      attempts++;

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/checkPrediction/${predictionId}`,
          { credentials: "include" },
        );
        const data = await res.json();

        if (data.status === "succeeded" && data.url) {
          return data.url;
        }

        if (data.status === "failed" || data.status === "canceled") {
          toast.error(data.error || "Video generation failed.");
          return null;
        }

        // still 'starting' or 'processing' — keep polling
      } catch {
        // transient network error — keep polling
      }
    }

    toast.error("Video generation timed out. Please try again.");
    return null;
  };

  const handleOnSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setOutput("");

    if (!requireAuth("signin")) return;

    const needsImage =
      model?.imageinput && !model?.imageinputopt && !base64Image && !model?.supportsMultipleImages;
    const needsVideo =
      model?.videoinput && !model?.videoinputopt && !base64Video;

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

    if (needsImage && needsVideo) {
      toast.error(
        "Image and video both are required. Please upload both to continue.",
      );
      return;
    }

    if (needsImage) {
      toast.error(
        "This model requires an image. Please upload an image to continue.",
      );
      return;
    }

    if (needsVideo) {
      toast.error(
        "This model requires a video. Please upload a video to continue.",
      );
      return;
    }

    try {
      setSpinLoading(true);

      const formData = new FormData(e.currentTarget);
      const formObject = Object.fromEntries(formData.entries());

      // Run the model
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/runModel/${model?.id}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            obj: formObject,
            settings: modelSettings,
            url: base64Image,
            video: base64Video,
            ...(model?.supportsMultipleImages && multipleImages.length > 0 && { images: multipleImages }),
            ...(model?.supportsStartFrame && startFrame && { startFrame }),
            ...(model?.supportsEndFrame && endFrame && { endFrame }),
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

      let videoUrl = "";
      let usageData: any = {};

      // ── ASYNC PATH: Replicate video models return predictionId immediately ──
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("application/json")) {
        const json = await response.json();

        if (json.async && json.predictionId) {
          // Poll until the video is ready
          const polledUrl = await pollForVideo(json.predictionId);
          if (!polledUrl) {
            setSpinLoading(false);
            return;
          }
          videoUrl = polledUrl;
          setOutput(videoUrl);
        } else if (!json.success) {
          toast.error(json.message || "Generation failed");
          setSpinLoading(false);
          return;
        }
      } else {
        // ── SSE PATH: image/audio models using text/event-stream ──
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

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
                    videoUrl = data.url;
                    usageData = data.usage || {};
                    setOutput(videoUrl);
                  }

                  if (data.type === "permanent" && data.done) {
                    videoUrl = data.url;
                    usageData = data.usage || usageData;
                    setOutput(videoUrl);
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
      }

      if (!videoUrl) {
        toast.error(
          "Currently Model are not available, Please try after some time.",
        );
        setSpinLoading(false);
        return;
      }

      setSpinLoading(false);

      // ── Measure actual video duration for usage-based billing ──
      // Round to nearest whole second so billing isn't charged for fractional seconds.
      const videoDuration = Math.round(await getVideoDuration(videoUrl));

      // ── Try usage-based billing first (cost per second × duration) ──
      //    Falls back to flat-rate if the model isn't configured for usage pricing.
      let purchaseResponse = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchaseGenerateUsageBased`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            modelId: model?.id,
            usage: { duration: videoDuration },
          }),
        },
      );

      // If model doesn't have costPerSecond configured, fall back to flat-rate
      if (!purchaseResponse.ok) {
        const errData = await purchaseResponse.json().catch(() => ({}));
        const isFixedPricingModel =
          purchaseResponse.status === 400 &&
          errData?.message?.includes("fixed pricing");

        if (isFixedPricingModel) {
          purchaseResponse = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/purchaseGenerateText`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({ modelId: model?.id }),
            },
          );
        } else {
          toast.error(errData?.message || "Failed to process purchase");
        }
      }

      const data = await purchaseResponse.json().catch(() => ({}));

      // ── Refresh coin balance after purchase ──
      try {
        const storedToken =
          typeof window !== "undefined" ? localStorage.getItem("token") : null;
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (storedToken) {
          headers["Authorization"] = `Bearer ${storedToken}`;
        }
        const userRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          { credentials: "include", headers },
        );

        if (!userRes.ok) throw new Error("Failed to fetch updated user data");

        const userData = await userRes.json();
        const user = userData.data || userData.user || userData;
        if (user && typeof user.coinBalance !== "undefined") {
          setCoinBalance(user.coinBalance);
        }
      } catch (fetchError) {
        console.error("❌ Error fetching coin balance:", fetchError);
        // Silently fail — generation already succeeded
      }

      // Clear localStorage after successful generation
      localStorage.removeItem(STORAGE_KEY_FORM);

      if (data.status === "success" && (model.cost > 0 || videoDuration > 0)) {
        toast.success("Credits has been deducted for this run");
      } else if (data.status === "success") {
        toast.success("Successfully run");
      }
    } catch (error: any) {
      setSpinLoading(false);
      if (error.response) {
        toast.error(
          "Failed to communicate with  model. Please contact support.",
        );
      } else {
        toast.error("An error occurred. Please try again.");
      }
    } finally {
      setSpinLoading(false);
    }
  };

  const handleShareVideo = async () => {
    try {
      const response = await fetch(output); // 'output' is your video src
      const blob = await response.blob();
      const file = new File([blob], "shared-video.mp4", { type: "video/mp4" });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Check out this video!",
          text: "Here's a video I generated.",
        });
      } else {
        toast.error("Video sharing is not supported on this browser.");
      }
    } catch (error) {
      console.error("Error sharing video:", error);
    }
  };
  const handleDownloadVideo = async () => {
    try {
      // Fetch the video file
      const response = await fetch(output);
      const blob = await response.blob();

      // Create a download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "downloaded-video.mp4"; // You can customize the filename here

      // Append to the body, click and then remove
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      // Revoke the object URL to free up memory
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error downloading video:", error);
      toast.error("Failed to download video");
    }
  };

  const handleSettingsChange = (
    updatedSettings: Record<string, number | string>,
  ) => {
    // console.log("updatedSettings")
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

  const totalCost = (model.costPerSecond || 0) + (model.commision || 0);

  return (
    <div className="min-h-screen pt-16 pb-10">
      <div className="px-4 md:px-6">
        <div className="flex justify-start max-w-6xl mx-auto mt-4 mb-2">
          <BackButton className="mb-0 sm:mb-2" fallbackUrl="/generate/video" />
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
                  {model.cost === 0 && !model.costPerSecond ? (
                    <span className="font-bold text-card-foreground text-xl ml-1 card-title">
                      Free
                    </span>
                  ) : (
                    <>
                      <span className="font-bold text-card-foreground text-xl ml-1 flex items-center card-title">
                        <Image
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                          alt="Coin"
                          width={17}
                          height={20}
                          className="inline ml-[1px] mt-[3px]"
                        />
                        {model.costPerSecond ? totalCost : model.cost}
                        {model.costPerSecond ? " / sec" : "credits"}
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

              {(model.imageinput || model.imageinputopt) && !model.supportsMultipleImages && (
                <ImageUploader
                  model={model}
                  setBase64Image={setBase64Image}
                  base64Image={base64Image}
                />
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

              {/* Video Upload Field */}
              {(model.videoinput || model.videoinputopt) && (
                <VideoUploader
                  model={model}
                  setBase64Video={setBase64Video}
                  base64Video={base64Video}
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
              {showAdvanced && model.settings?.length > 0 && (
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
            <div className="card-border-enhanced rounded-lg p-3 md:p-6 shadow-xl bg-card flex flex-col gap-4 h-full">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-semibold card-title">
                    Output Preview
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Generated Video will appear here after you run the Model.
                  </p>
                </div>
              </div>

              {output ? (
                <div className="flex flex-col justify-center items-center relative mt-2 w-full h-fit">
                  <div className="flex items-center justify-between w-full mb-4">
                    <h2 className="card-title text-card-foreground mr-4">
                      Output:
                    </h2>
                    <MediaActionsDropdown
                      output={output}
                      mediaType="video"
                      sourceType="model"
                      modelName={model?.name}
                      onDownload={handleDownloadVideo}
                      onShare={handleShareVideo}
                    />
                  </div>

                  {/* Video Component */}
                  <video
                    className="rounded-lg shadow-lg mt-5"
                    controls
                    width="640"
                    height="360"
                  >
                    <source src={output} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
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

export default VideoModelDetails;
