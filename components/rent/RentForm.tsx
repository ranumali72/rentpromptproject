"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { pollPrediction } from "@/lib/modelRun/pollPrediction";
import remarkGfm from "remark-gfm";
import {
  Copy,
  Download,
  Pencil,
  Zap,
  Save,
  Share2,
  Sparkles,
  FileText,
  Upload,
  X,
  Loader2,
  Music,
  Video,
} from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { User } from "@/server/payload-types";
import RentModal from "./RentModal";
import { UpdatedTextArea } from "../ui/updatedTextArea";
import { useSetCoinBalance } from "@/lib/userStore";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
import { cn } from "@/lib/utils";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useAuthGuard } from "@/app/hooks/use-auth-guard";
import { useUser } from "@/app/context/UserContext";
import { useMediaUploadState } from "@/hooks/useMediaUploadState";
const ReactMarkdown = dynamic(() => import("react-markdown"), {
  ssr: false,
});
const ImageWithAspectRatio = dynamic(
  () => import("@/components/ImageWithAspectRatio"),
  {
    ssr: false,
  },
);
const ImageGallery = dynamic(() => import("@/components/ImageGallery"), {
  ssr: false,
});
import Image from "next/image";
import VideoUploader from "@/components/ui/VideoUploader";
import {
  MultiImageUploader,
  SingleFrameUploader,
} from "@/components/ui/FrameImageUploader";
import MultiVideoUploader from "@/components/ui/MultiVideoUploader";
import MultiAudioUploader from "@/components/ui/MultiAudioUploader";

interface RentFormProps {
  rapp: any;
  user: User;
  onRunStarted?: (runType?: "creator_run" | "user_purchase") => void;
  onRunCompleted?: (sessionDuration?: number) => void;
  onFormInteraction?: () => void;
}

const formatVarName = (name: string): string => {
  if (!name) return "";
  if (name.startsWith("$$")) {
    return name
      .replace(/^\$\$/, "")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return name;
};

const getVarPlaceholder = (
  placeholder: string | undefined,
  formattedName: string,
): string => {
  if (placeholder && !placeholder.includes("$$")) return placeholder;
  return `Enter ${formattedName}`;
};

const getVarDescription = (
  desc: string | undefined,
  formattedName: string,
): string | null => {
  if (!desc) return null;
  if (desc.includes("$$")) {
    return `Please provide the ${formattedName.toLowerCase()}`;
  }
  return desc;
};

const RentForm = ({
  rapp,
  user,
  onRunStarted,
  onRunCompleted,
  onFormInteraction,
}: RentFormProps) => {
  const [output, setOutput] = useState<string | undefined>();
  // All image URLs for a multi-output run (num_images > 1). `output` always
  // mirrors `outputs[0]` — every existing single-image code path is untouched.
  const [outputs, setOutputs] = useState<string[]>([]);
  const [selectedOutputIndex, setSelectedOutputIndex] = useState(0);
  const [data, setData] = useState<string | undefined>();
  const [spinLoading, setSpinLoading] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [audioKey, setAudioKey] = useState(0);
  const [videoOutput, setVideoOutput] = useState("");
  const [audioFile, setAudioFile] = useState<string | null>(null);
  const [isStartFrameUploading, setIsStartFrameUploading] = useState(false);
  const [isEndFrameUploading, setIsEndFrameUploading] = useState(false);
  const [base64Video, setBase64Video] = useState<string | null>(null);
  const [isVideoUploading, setIsVideoUploading] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [base64StartFrame, setBase64StartFrame] = useState<string | null>(null);
  const [base64EndFrame, setBase64EndFrame] = useState<string | null>(null);
  const [base64Audio, setBase64Audio] = useState<string | null>(null);
  const [uploadedAudioFileName, setUploadedAudioFileName] = useState<string | null>(null);
  const [isAudioUploading, setIsAudioUploading] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const documentFileInputRef = useRef<HTMLInputElement>(null);
  const imageFileInputRef = useRef<HTMLInputElement>(null);
  const videoFileInputRef = useRef<HTMLInputElement>(null);
  const audioFileInputRef = useRef<HTMLInputElement>(null);
  const [showWarning, setShowWarning] = useState(true);

  // ── Pre-upload image/video/audio state (uploads immediately on selection) ──
  const {
    images: hookImages,
    uploadedImageUrls,
    addImages,
    removeImage,
    clearImages,
    isAnyUploading: isAnyImageUploading,
    files: documentFiles,
    addFiles,
    removeFile,
    videos: hookVideos,
    uploadedVideoUrls,
    addVideos,
    removeVideo,
    trimVideos,
    audios: hookAudios,
    uploadedAudioUrls,
    addAudios,
    removeAudio,
    trimAudios,
  } = useMediaUploadState();

  const isAnyVideoUploading = isVideoUploading || hookVideos.some((v) => v.status === "uploading");
  const isAnyAudioUploading = isAudioUploading || hookAudios.some((a) => a.status === "uploading");
  const isFileUploading = documentFiles.some((f) => f.status === "uploading");

  const setCoinBalance = useSetCoinBalance();

  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string | string[]>
  >({});
  const [modelSettings, setModelSettings] = useState<
    Record<string, number | string>
  >({});

  const { openModal } = useAuthModal();
  const { requireAuth } = useAuthGuard();
  const { user: contextUser } = useUser();
  const activeUser = contextUser || user;
  const formRef = useRef<HTMLFormElement>(null);
  const runStartTimeRef = useRef<number | null>(null);
  const interactionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const handleFormInteraction = useCallback(() => {
    if (!onFormInteraction) return;
    if (interactionTimerRef.current) clearTimeout(interactionTimerRef.current);
    interactionTimerRef.current = setTimeout(() => {
      onFormInteraction();
      interactionTimerRef.current = null;
    }, 1500);
  }, [onFormInteraction]);

  // Recovery logic for OAuth reloads
  useEffect(() => {
    if (typeof window === "undefined") return;

    const savedState = sessionStorage.getItem(`rent-form-${rapp.id}`);
    if (savedState) {
      try {
        const {
          selectedOptions: savedOptions,
          formValues,
          pendingSubmit,
        } = JSON.parse(savedState);

        // Restore options
        setSelectedOptions(savedOptions);

        // Restore form fields after a short delay to ensure DOM is ready
        setTimeout(() => {
          if (formRef.current) {
            Object.entries(formValues).forEach(([name, value]) => {
              const input = formRef.current?.querySelector(
                `[name="${name}"]`,
              ) as HTMLInputElement | HTMLTextAreaElement;
              if (input && input.type !== "file") {
                input.value = value as string;
              }
            });

            // Clear storage if we're not pending or if we've successfully restored
            if (!pendingSubmit) {
              sessionStorage.removeItem(`rent-form-${rapp.id}`);
            } else if (activeUser) {
              // Auto-submit if it was pending and user is now logged in
              sessionStorage.removeItem(`rent-form-${rapp.id}`);
              formRef.current.requestSubmit();
            }
          }
        }, 150);
      } catch (err) {
        console.error("Failed to restore form state", err);
      }
    }
  }, [rapp.id, user]);

  const saveFormState = (pendingSubmit = false) => {
    if (typeof window === "undefined" || !formRef.current) return;

    const formData = new FormData(formRef.current);
    const formValues: Record<string, string> = {};
    formData.forEach((value, key) => {
      if (typeof value === "string") formValues[key] = value;
    });

    sessionStorage.setItem(
      `rent-form-${rapp.id}`,
      JSON.stringify({
        selectedOptions,
        formValues,
        pendingSubmit,
      }),
    );
  };

  const rappsPurchasesCount = rapp?.purchases?.length;

  // Normalize markdown for exports so bullets and headings render correctly
  const normalizeMarkdownForExport = (md: string): string => {
    if (!md) return md;
    let text = md;
    // Convert Unicode bullets and asterisk bullets to markdown dashes
    text = text.replace(/^\s*[•\*]\s+/gm, "- ");
    // Ensure a blank line before list blocks so parser recognizes them
    text = text.replace(/([^\n])\n(-\s)/g, "$1\n\n$2");
    // Collapse excessive blank lines to max two
    text = text.replace(/\n{3,}/g, "\n\n");
    // Remove trailing spaces
    text = text.replace(/[ \t]+$/gm, "");
    return text;
  };

  // ── Image: handled by useMediaUploadState — uploads immediately on selection ──
  // addImages() is called directly from the file input onChange handlers below.
  // base64StartFrame and base64EndFrame use their existing smartUpload logic.

  const uploadVideoToR2 = async (file: File) => {
    try {
      setIsVideoUploading(true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "video");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media/upload`,
        {
          method: "POST",
          body: formData,
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();

      if (data.success && data.url) {
        setBase64Video(data.url);
        toast.success("Video uploaded successfully.");
      } else {
        throw new Error("Upload failed");
      }
    } catch (error: any) {
      console.error("Video upload error:", error);
      toast.error(`Video upload failed: ${error.message}`);
      setBase64Video(null);
    } finally {
      setIsVideoUploading(false);
    }
  };

  const handleVideoFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      const maxSize = 50 * 1024 * 1024; // 50MB
      if (file.size > maxSize) {
        toast.error("Video file size must be less than 50MB.");
        e.target.value = "";
        return;
      }
      await uploadVideoToR2(file);
    } else {
      setBase64Video(null);
    }
  };

  const handleStartFrameChange = async (
    e: React.ChangeEvent<HTMLInputElement> | string | null,
  ) => {
    if (typeof e === "string" || e === null) {
      setBase64StartFrame(e as string | null);
      setImageError(null);
      return;
    }
    const file = e.target.files?.[0] || null;
    if (file) {
      if (file.size < 1024 * 1024) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setBase64StartFrame(reader.result as string);
          setImageError(null);
        };
        reader.readAsDataURL(file);
      } else {
        setIsStartFrameUploading(true);
        try {
          const { smartUpload } = await import("@/lib/utils/presignedUpload");
          const r = await smartUpload(file, "media");
          setBase64StartFrame(r.url);
          setImageError(null);
        } catch (err) {
          console.error(err);
        } finally {
          setIsStartFrameUploading(false);
        }
      }
    } else {
      setBase64StartFrame(null);
    }
  };

  const handleEndFrameChange = async (
    e: React.ChangeEvent<HTMLInputElement> | string | null,
  ) => {
    if (typeof e === "string" || e === null) {
      setBase64EndFrame(e as string | null);
      setImageError(null);
      return;
    }
    const file = e.target.files?.[0] || null;
    if (file) {
      if (file.size < 1024 * 1024) {
        const reader = new FileReader();
        reader.onloadend = () => {
          setBase64EndFrame(reader.result as string);
          setImageError(null);
        };
        reader.readAsDataURL(file);
      } else {
        setIsEndFrameUploading(true);
        try {
          const { smartUpload } = await import("@/lib/utils/presignedUpload");
          const r = await smartUpload(file, "media");
          setBase64EndFrame(r.url);
          setImageError(null);
        } catch (err) {
          console.error(err);
        } finally {
          setIsEndFrameUploading(false);
        }
      }
    } else {
      setBase64EndFrame(null);
    }
  };

  const uploadAudioToR2 = async (file: File) => {
    try {
      setIsAudioUploading(true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "audio");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media/upload`,
        {
          method: "POST",
          body: formData,
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();

      if (data.success && data.url) {
        setBase64Audio(data.url);
        setUploadedAudioFileName(file.name);
        toast.success("Audio uploaded successfully.");
      } else {
        throw new Error("Upload failed");
      }
    } catch (error: any) {
      console.error("Audio upload error:", error);
      toast.error(`Audio upload failed: ${error.message}`);
      setBase64Audio(null);
      setUploadedAudioFileName(null);
    } finally {
      setIsAudioUploading(false);
    }
  };

  const handleAudioFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      // The native file picker's `accept="audio/*"` filter is unreliable across
      // browsers/OSes (e.g. can surface video files) — re-validate here.
      if (!file.type.startsWith("audio/")) {
        toast.error(`"${file.name}" is not an audio file.`);
        e.target.value = "";
        return;
      }
      const maxSize = 50 * 1024 * 1024; // 50MB
      if (file.size > maxSize) {
        toast.error("Audio file size must be less than 50MB.");
        e.target.value = "";
        return;
      }
      await uploadAudioToR2(file);
    } else {
      setBase64Audio(null);
      setUploadedAudioFileName(null);
    }
  };

  /**
   * Poll an async task to completion. Originally video-only (the only async
   * modality at the time — hence the toast copy and the name), but Kie also
   * runs image and audio generation as tasks, so both are widened here: the
   * label follows the app's real modality, and every URL the provider
   * returned is surfaced (not just the first) so multi-output image models
   * aren't silently truncated.
   */
  const pollAsyncResult = async (
    predictionId: string,
  ): Promise<{ url: string; urls: string[] } | null> => {
    const label =
      rapp.modelType === "audio"
        ? "Audio"
        : rapp.modelType === "video"
          ? "Video"
          : "Image";
    // Behaviour identical to the previous inline loop, via the shared poller:
    // wait-first 5s × 240, parse the body unconditionally (no response.ok check),
    // tolerate up to 3 consecutive not-found/expired or network errors (the
    // budget resets on any clean poll), and map every outcome to its exact toast.
    const outcome = await pollPrediction({
      baseUrl: process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL as string,
      predictionId,
      intervalMs: 5000,
      maxAttempts: 240, // 20 minutes max for large videos
      waitFirst: true,
      checkResponseOk: false,
      handleJsonFailureBody: true,
      raceTolerance: 3,
    });

    if (!outcome.ok) {
      switch (outcome.reason) {
        case "failed":
          toast.error(outcome.error || `${label} generation failed.`);
          break;
        case "expired":
          toast.error(
            `${label} generation failed: prediction expired. Please try again.`,
          );
          break;
        case "jsonError":
          toast.error(`${label} generation failed: ${outcome.error}`);
          break;
        case "networkError":
          toast.error(
            `Network error while waiting for ${label.toLowerCase()}. Please try again.`,
          );
          break;
        case "timedOut":
          toast.error(`${label} generation timed out. Please try again.`);
          break;
      }
      return null;
    }
    const url = outcome.url as string;
    return { url, urls: outcome.urls?.length ? outcome.urls : [url] };
  };

  const handleOnSubmit = async (e: any) => {
    if (e && e.preventDefault) e.preventDefault();
    setOutput("");
    setOutputs([]);
    setSelectedOutputIndex(0);

    // Save state before auth check (in case of OAuth redirect)
    saveFormState(true);

    // If not logged in, open modal. The callback will handle email login continuity.
    // OAuth continuity is handled by the useEffect above.
    if (!requireAuth("signin", () => formRef.current?.requestSubmit())) return;

    // If we reach here, we are logged in. Clear the "pending" state.
    sessionStorage.removeItem(`rent-form-${rapp.id}`);
    // Validate required media before submitting
    const missingInputs: string[] = [];

    // Image Validation
    const imgCaps = rapp?.mediaCapabilities?.image;
    const acceptsImage = Boolean(imgCaps?.acceptsInput || imgCaps?.multipleImages);
    const acceptsFrame = Boolean(imgCaps?.startFrame || imgCaps?.endFrame);
    
    const isImageRequired = Boolean(
      imgCaps && !imgCaps.optional && (acceptsImage || acceptsFrame)
    );

    if (isImageRequired) {
      const hasImage = uploadedImageUrls.length > 0;
      const hasStart = !!base64StartFrame;
      const hasEnd = !!base64EndFrame;
      if (!hasImage && !hasStart && !hasEnd) {
        if (acceptsImage && acceptsFrame) {
          missingInputs.push("at least one image or frame");
        } else if (acceptsImage) {
          missingInputs.push("at least one image");
        } else if (acceptsFrame) {
          missingInputs.push("at least one frame");
        }
      }
    }

    // Video Validation
    const vidCaps = rapp?.mediaCapabilities?.video;
    const isVidRequired = Boolean(
      vidCaps && !vidCaps.optional && (vidCaps.acceptsInput || vidCaps.multipleVideos)
    );

    if (isVidRequired && !base64Video && uploadedVideoUrls.length === 0) {
      missingInputs.push("at least one video");
    }

    // Audio Validation
    const audCaps = rapp?.mediaCapabilities?.audio;
    const isAudRequired = Boolean(
      audCaps && !audCaps.optional && (audCaps.acceptsInput || audCaps.multipleAudios)
    );

    if (isAudRequired && !base64Audio && uploadedAudioUrls.length === 0) {
      missingInputs.push("at least one audio file");
    }

    // File Validation
    const fileCaps = rapp?.mediaCapabilities?.file;
    const isFileRequired = Boolean(
      fileCaps && !fileCaps.optional && (fileCaps.acceptsInput || fileCaps.multipleFiles)
    );

    if (isFileRequired && documentFiles.length === 0) {
      missingInputs.push("at least one document");
    }

    if (missingInputs.length > 0) {
      let errorMessage = "This app requires ";
      if (missingInputs.length === 1) {
        errorMessage += missingInputs[0] + ".";
      } else if (missingInputs.length === 2) {
        errorMessage += missingInputs[0] + " and " + missingInputs[1] + ".";
      } else {
        errorMessage += missingInputs.slice(0, -1).join(", ") + ", and " + missingInputs[missingInputs.length - 1] + ".";
      }
      errorMessage += " Please upload the required media to continue.";
      toast.error(errorMessage);
      setSpinLoading(false);
      return;
    }
    if (imageError || videoError || audioError) return;
    if (activeUser?.coinBalance <= rapp?.totalCost) {
      toast.error("Insufficient Credits to Run this app");
      return;
    }
    try {
      setSpinLoading(true);

      const formData = new FormData(e.target);
      // Add selected options to FormData
      // Convert selected options to a comma-separated string
      Object.entries(selectedOptions).forEach(([name, option]) => {
        if (Array.isArray(option)) {
          formData.append(name, option.join(", ")); // Convert array to comma-separated string
        } else {
          formData.append(name, option); // Single value remains the same
        }
      });

      const formObject: Record<string, any> = {};
      for (const [key, value] of Array.from(formData.entries())) {
        if (!(value instanceof File)) {
          formObject[key] = value;
        }
      }

      // Build image payload from pre-uploaded CDN URLs (via useMediaUploadState hook)
      //
      // Image semantic classification:
      // - acceptsInput=true (no startFrame/endFrame) on the APP, AND the underlying MODEL
      //   itself treats `image` as a first-frame anchor (model.mediaCapabilities.image.startFrame=true):
      //   → reference image, send as `images[]` so the backend routes it to `reference_images`
      //     in buildReplicateInput (not the `image`/first-frame field).
      //   Example: Seedance — its `image` param = first-frame, so reference images must go
      //   to `reference_images` to avoid the "can't combine first-frame with references" error.
      //
      // - acceptsInput=true but the MODEL's own `image` IS the reference input (startFrame=false):
      //   → send as plain `url` so the backend maps url → image (the model's reference param).
      //   Example: p-video — its `image` param = the reference image, not a first-frame anchor.
      //
      // - startFrame=true / endFrame=true on the app → explicit first/last frame, sent via
      //   `startFrame` / `endFrame` fields (handled by base64StartFrame / base64EndFrame state).
      const modelImgCaps = (rapp?.model as any)?.mediaCapabilities?.image;
      const imgIsReference =
        !!rapp?.mediaCapabilities?.image?.acceptsInput &&
        !rapp?.mediaCapabilities?.image?.startFrame &&
        !rapp?.mediaCapabilities?.image?.endFrame &&
        !!modelImgCaps?.startFrame; // Only if the MODEL's own `image` param = first-frame anchor

      const payload = {
        credentials: "include",
        obj: formObject,
        // Image: send as reference (images[]) or as first-frame (url) depending on
        // the app's mediaCapabilities configuration.
        ...(uploadedImageUrls.length > 0 && imgIsReference
          ? { images: uploadedImageUrls }  // reference → `reference_images` in Replicate
          : uploadedImageUrls.length === 1
            ? { url: uploadedImageUrls[0] }  // first-frame / single-mode
            : uploadedImageUrls.length > 1
              ? { images: uploadedImageUrls }  // multi-image (non-reference path also uses array)
              : {}),
        ...(base64StartFrame ? { startFrame: base64StartFrame } : {}),
        ...(base64EndFrame ? { endFrame: base64EndFrame } : {}),
        // Single video: legacy base64Video (single-mode uploader) or the first
        // hook-uploaded URL; multi-video: all hook-uploaded URLs.
        ...(uploadedVideoUrls.length === 1
          ? { video: uploadedVideoUrls[0] }
          : base64Video
            ? { video: base64Video }
            : {}),
        ...(uploadedVideoUrls.length > 1 ? { videos: uploadedVideoUrls } : {}),
        ...(uploadedAudioUrls.length === 1
          ? { audio: uploadedAudioUrls[0] }
          : base64Audio
            ? { audio: base64Audio }
            : {}),
        ...(uploadedAudioUrls.length > 1 ? { audios: uploadedAudioUrls } : {}),
        // Files: kept as base64 (matching behavior in /generate/ai-chat and model detail pages)
        ...(documentFiles.length > 0 ? { files: documentFiles } : {}),
      };

      // Track: user passed all validation — API call is imminent
      runStartTimeRef.current = Date.now();
      onRunStarted?.();

      const { data: runResponse } = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/run/${rapp.id}`,
        payload,
        { withCredentials: true },
      );

      if (runResponse.success === false) {
        toast.error(runResponse.message);
        setSpinLoading(false);
        return;
      }

      // ── ASYNC PATH: Replicate video, or any Kie modality (image/audio/video
      // are all task-based on Kie) — returns a predictionId immediately ──
      let finalPolledUrl: string | null = null;
      let finalPolledUrls: string[] = [];
      if (runResponse.async && runResponse.predictionId) {
        const resolved = await pollAsyncResult(runResponse.predictionId);
        if (!resolved) {
          setSpinLoading(false);
          return;
        }
        finalPolledUrl = resolved.url;
        finalPolledUrls = resolved.urls;
      } else {
        //audio generation model or sync models
        const { output } = runResponse;

        if (output?.error) {
          toast.error(
            "Currently Model are not available, Please try after some time.",
          );
          const emailResponse = await fetch("/api/model-error-email-sent", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ errorMessage: output.error }),
          });
          setSpinLoading(false);
          return;
        }
      }

      let outputUrlForDuration = finalPolledUrl;
      if (!outputUrlForDuration) {
        const out = runResponse.output;
        outputUrlForDuration =
          out?.Url ||
          out?.audioUrl ||
          out?.rawResponse?.data?.audio?.url ||
          out?.rawResponse?.data?.audio_file?.url ||
          (typeof out === "string" &&
          (out.startsWith("http") ||
            out.startsWith("data:audio") ||
            out.startsWith("data:video"))
            ? out
            : null) ||
          (typeof out?.result === "string" &&
          (out.result.startsWith("http") ||
            out.result.startsWith("data:audio") ||
            out.result.startsWith("data:video"))
            ? out.result
            : null);
      }

      // Billing is SERVER-SIDE now: /api/run/:id charges the runner and pays the
      // creator their app fee in the same request (async video settles in
      // checkPrediction). The client no longer calls /deduct-joules — a call it
      // could skip to run published apps for free. The balance is refreshed just
      // below, after the output renders.
      toast.dismiss();
      toast.success("App Run Successful and Credits have been deducted.");
      const sessionDuration = runStartTimeRef.current
        ? Math.round((Date.now() - runStartTimeRef.current) / 1000)
        : undefined;
      onRunCompleted?.(sessionDuration);

      if (finalPolledUrl) {
        // Async result resolved — route by the app's ACTUAL modality. Async
        // used to mean video exclusively, so unconditionally calling
        // setVideoOutput was safe; Kie makes image and audio async too, so the
        // target state must follow rapp.modelType or the output silently never
        // appears (the render below is itself gated on rapp.modelType).
        if (rapp.modelType === "audio") {
          setAudioFile(null);
          setAudioFile(finalPolledUrl);
          setAudioKey((prevKey) => prevKey + 1);
          setOutput(finalPolledUrl);
        } else if (rapp.modelType === "video") {
          setVideoOutput(finalPolledUrl);
          setOutput(finalPolledUrl);
        } else {
          // Image (default) — same blob-conversion + multi-output handling as
          // the sync image branch below, over every URL Kie returned; billing
          // already charged for all of them, so none should go undisplayed.
          setSelectedOutputIndex(0);
          const converted = await Promise.all(
            finalPolledUrls.map(async (u) => {
              try {
                const b = await (await fetch(u)).blob();
                return await new Promise<string>((resolve) => {
                  const r = new FileReader();
                  r.onloadend = () => resolve(r.result as string);
                  r.readAsDataURL(b);
                });
              } catch {
                return u;
              }
            }),
          );
          setOutputs(converted);
          setOutput(converted[0]);
          setData(finalPolledUrl);
        }
      } else {
        if (rapp.modelType === "text" || rapp.modelType === "vision") {
          if (rapp?.modelName.toLowerCase() === "deepseek-r1") {
            let output = runResponse.output?.result || runResponse.output[0];
            output = output.replace(/<\/?think>/g, "");
            output = output.trim();
            setOutput(output);
          } else if (
            rapp?.modelName.toLowerCase() === "meta/llama-4-maverick-instruct"
          ) {
            const textOutput = runResponse.output
              ? runResponse.output.filter(Boolean).join(" ")
              : "No response from model";
            setOutput(textOutput);
          } else {
            const out = runResponse.output;
            setOutput(
              out?.result || (typeof out === "string" ? out : out?.[0]),
            );
          }
          setData(runResponse.output);
        } else if (rapp.modelType === "audio") {
          const newAudioFile = outputUrlForDuration;
          setAudioFile(null);
          setAudioFile(newAudioFile);
          setAudioKey((prevKey) => prevKey + 1);
          setOutput(runResponse.output);
        } else if (rapp.modelType === "video") {
          setVideoOutput(runResponse?.output?.Url);
          setOutput(runResponse.output);
        } else {
          const imageUrl = runResponse.output?.Url;
          // Multi-output: /api/run/:id includes `urls` (every returned image)
          // when there's more than one — falls back to the single imageUrl
          // otherwise, so any model still returning one image is unaffected.
          const allImageUrls: string[] =
            Array.isArray(runResponse.urls) && runResponse.urls.length > 0
              ? runResponse.urls
              : imageUrl
                ? [imageUrl]
                : [];
          setSelectedOutputIndex(0);

          if (allImageUrls.length > 0) {
            const converted = await Promise.all(
              allImageUrls.map(async (u) => {
                try {
                  const b = await (await fetch(u)).blob();
                  return await new Promise<string>((resolve) => {
                    const r = new FileReader();
                    r.onloadend = () => resolve(r.result as string);
                    r.readAsDataURL(b);
                  });
                } catch {
                  return u;
                }
              }),
            );
            setOutputs(converted);
            setOutput(converted[0]);
          }
          setData(runResponse.output.imageUrl);
        }
      }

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
    } catch (error) {
      toast.dismiss();
      console.log("Error caught in catch block:", error); // Check if it enters here

      if (error.response) {
        toast.error(error.response.data.message);
      } else {
        toast.error("An error occurred. Please try again.");
      }
    } finally {
      toast.dismiss();
      setSpinLoading(false);
    }
  };

  const handleCopy = () => {
    setSpinLoading(true);
    if (output) {
      // Strip basic markdown symbols like ##, **, *, etc.
      const plainText = output
        .replace(/[#*_`>-]/g, "") // remove markdown symbols
        .replace(/\n{2,}/g, "\n"); // collapse extra line breaks

      navigator.clipboard.writeText(plainText).then(
        () => {
          toast.success("Output copied to clipboard");
          setSpinLoading(false);
        },
        (err) => {
          toast.error("Failed to copy output");
          console.error("Could not copy text: ", err);
          setSpinLoading(false);
        },
      );
    }
  };

  const [text, setText] = useState("");
  const [showOptions, setShowOptions] = useState(false);

  const handleDownloadPdf = async () => {
    const html2pdf = (await import("html2pdf.js")).default;
    const showdown = (await import("showdown")).default;
    if (!output) return;

    const converter = new showdown.Converter({
      tables: true,
      strikethrough: true,
      tasklists: true,
      simpleLineBreaks: true,
      smartIndentationFix: true,
    });
    const html = converter.makeHtml(normalizeMarkdownForExport(output));

    const container = document.createElement("div");

    // Create <style> tag for consistent light-theme typography in exported PDF
    const style = document.createElement("style");
    style.textContent = `
      #print-root, #print-root * { box-sizing: border-box; }
      #print-root {
        color: #000 !important;
        background: #ffffff !important;
        padding: 20px 28px;
        max-width: 820px;
        font-family: system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
        line-height: 1.7;
        font-size: 14px;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      #print-root h1 { color:#000; font-size: 28px; line-height: 1.25; margin: 12px 0 8px; font-weight: 800; }
      #print-root h2 { color:#000; font-size: 24px; line-height: 1.3;  margin: 16px 0 8px; font-weight: 700; }
      #print-root h3 { color:#000; font-size: 20px; line-height: 1.35; margin: 12px 0 6px; font-weight: 700; }
      #print-root h4 { color:#000; font-size: 18px; line-height: 1.4;  margin: 10px 0 6px; font-weight: 700; }
      #print-root p  { margin: 8px 0; }
      #print-root strong { font-weight: 700; }
      #print-root em { font-style: italic; }
      #print-root a { color: #0b5fff; text-decoration: underline; }
      #print-root ul { list-style: disc; margin: 6px 0 6px 22px; }
      #print-root ol { list-style: decimal; margin: 6px 0 6px 22px; }
      #print-root li { margin: 4px 0; }
      /* Keep list item content with its marker on the same page/line */
      #print-root li { break-inside: avoid; page-break-inside: avoid; display: flex; align-items: flex-start; }
      #print-root li .__marker { flex: 0 0 auto; }
      #print-root li .__content { flex: 1 1 auto; }
      /* Keep headings with the first block of content that follows */
      .section-keep { break-inside: avoid; page-break-inside: avoid; }
      #print-root h1, #print-root h2, #print-root h3, #print-root h4 {
        page-break-after: avoid;
        break-after: avoid;
      }
      #print-root hr { border: none; border-top: 1px solid #ddd; margin: 16px 0; }
      #print-root code { background: #f4f4f5; padding: 2px 4px; border-radius: 4px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; }
      #print-root pre { background: #f4f4f5; padding: 10px 12px; border-radius: 8px; overflow: auto; }
      #print-root table { border-collapse: collapse; width: 100%; margin: 10px 0; }
      #print-root th, #print-root td { border: 1px solid #ddd; padding: 6px 8px; }
      #print-root img { max-width: 100%; height: auto; }
      /* Page breaks for large documents */
      .page-break { page-break-after: always; }
    `;

    const styledHtml = `
      <div id="print-root">${html}</div>
    `;

    container.innerHTML = styledHtml;
    container.style.position = "absolute";
    container.style.top = "-9999px";
    document.body.appendChild(container);
    container.appendChild(style); // append style after content is there

    // Workaround: html2canvas sometimes fails to render list counters correctly.
    // Convert <ol>/<ul> markers to explicit inline markers for reliable rendering.
    try {
      const root = container.firstElementChild as HTMLElement | null;
      if (root) {
        // Wrap headings with their next content block to avoid lonely headings at page bottom
        const headingSelectors = "h1, h2, h3, h4";
        Array.from(root.querySelectorAll(headingSelectors)).forEach((h) => {
          const heading = h as HTMLElement;
          const next = heading.nextElementSibling as HTMLElement | null;
          if (!next) return;
          // Only wrap if next is a block content element
          if (!["P", "UL", "OL", "DIV"].includes(next.tagName)) return;
          const wrapper = document.createElement("div");
          wrapper.className = "section-keep";
          heading.parentElement?.insertBefore(wrapper, heading);
          wrapper.appendChild(heading);
          wrapper.appendChild(next);
        });
        // Ordered lists -> prefix numbers
        root.querySelectorAll("ol").forEach((ol) => {
          (ol as HTMLElement).style.listStyleType = "none";
          (ol as HTMLElement).style.paddingLeft = "0";
          let index = 1;
          ol.querySelectorAll(":scope > li").forEach((li) => {
            const liEl = li as HTMLElement;
            const currentChildren = Array.from(liEl.childNodes);
            // Clear and rebuild with marker + content wrapper to preserve alignment
            liEl.innerHTML = "";
            const marker = document.createElement("span");
            marker.className = "__marker";
            marker.textContent = `${index}.`;
            marker.style.fontWeight = "700";
            marker.style.marginRight = "8px";
            const contentWrap = document.createElement("span");
            contentWrap.className = "__content";
            currentChildren.forEach((n) => contentWrap.appendChild(n));
            // Drop empty content list items
            if ((contentWrap.textContent || "").trim().length === 0) return;
            liEl.appendChild(marker);
            liEl.appendChild(contentWrap);
            liEl.style.marginLeft = "22px";
            index++;
          });
        });
        // Unordered lists -> prefix bullet
        root.querySelectorAll("ul").forEach((ul) => {
          (ul as HTMLElement).style.listStyleType = "none";
          (ul as HTMLElement).style.paddingLeft = "0";
          ul.querySelectorAll(":scope > li").forEach((li) => {
            const liEl = li as HTMLElement;
            const currentChildren = Array.from(liEl.childNodes);
            liEl.innerHTML = "";
            const marker = document.createElement("span");
            marker.className = "__marker";
            marker.textContent = "•";
            marker.style.fontWeight = "700";
            marker.style.marginRight = "8px";
            const contentWrap = document.createElement("span");
            contentWrap.className = "__content";
            currentChildren.forEach((n) => contentWrap.appendChild(n));
            if ((contentWrap.textContent || "").trim().length === 0) return;
            liEl.appendChild(marker);
            liEl.appendChild(contentWrap);
            liEl.style.marginLeft = "22px";
          });
        });
        // Indent nested lists slightly more
        root.querySelectorAll("li > ol, li > ul").forEach((nested) => {
          (nested as HTMLElement).style.marginLeft = "18px";
        });
      }
    } catch (e) {
      console.warn("List marker transform failed:", e);
    }

    setTimeout(() => {
      const contentToPrint = container.firstElementChild;

      if (!contentToPrint) {
        toast.error("Failed to render content for PDF");
        document.body.removeChild(container);
        return;
      }

      html2pdf()
        .set({
          margin: [12, 10, 12, 10],
          filename: "output.pdf",
          image: { type: "jpeg", quality: 1 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            backgroundColor: "#ffffff",
          },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(contentToPrint as HTMLElement)
        .save()
        .then(() => {
          document.body.removeChild(container);
          setShowOptions(false);
        });
    }, 300);
  };

  const handleDownloadWord = async () => {
    const showdown = (await import("showdown")).default;

    const converter = new showdown.Converter({
      tables: true,
      strikethrough: true,
      tasklists: true,
      simpleLineBreaks: true,
      smartIndentationFix: true,
    });
    const html = converter.makeHtml(normalizeMarkdownForExport(output)); // output is your Markdown string

    const header = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' 
            xmlns:w='urn:schemas-microsoft-com:office:word' 
            xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset='utf-8'>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <!--[if gte mso 9]>
        <xml>
          <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>100</w:Zoom>
            <w:DoNotOptimizeForBrowser/>
            <w:Compatibility>
              <w:BreakWrappedTables/>
              <w:SnapToGridInCell/>
              <w:WrapTextWithPunct/>
              <w:UseAsianBreakRules/>
              <w:DontGrowAutofit/>
            </w:Compatibility>
          </w:WordDocument>
        </xml>
        <![endif]-->
        <style>
          @page { size: A4; margin: 18mm 12mm 18mm 12mm; }
          body { color:#111; background:#fff; font-family: Arial, Helvetica, sans-serif; line-height:1.7; font-size:12pt; }
          h1{ font-size:22pt; margin:12px 0 6px; font-weight:800; }
          h2{ font-size:18pt; margin:12px 0 6px; font-weight:700; }
          h3{ font-size:16pt; margin:10px 0 6px; font-weight:700; }
          h4{ font-size:14pt; margin:10px 0 6px; font-weight:600; }
          p { margin:8px 0; }
          ul { list-style: disc; margin:6px 0 6px 22px; }
          ol { list-style: decimal; margin:6px 0 6px 22px; }
          li { margin:4px 0; }
          hr { border:none; border-top:1px solid #ddd; margin:12px 0; }
          table { border-collapse: collapse; width:100%; margin:10px 0; }
          th, td { border:1px solid #ddd; padding:6px 8px; }
          code { background:#f4f4f5; padding:2px 4px; border-radius:4px; }
          pre { background:#f4f4f5; padding:10px 12px; border-radius:8px; }
          img { max-width:100%; height:auto; }
        </style>
      </head>
      <body>`;
    const footer = `</body></html>`;

    const sourceHTML = header + html + footer;

    // Prepend UTF-8 BOM so Word reliably detects encoding
    const BOM = "\uFEFF";
    const blob = new Blob([BOM + sourceHTML], {
      type: "application/vnd.ms-word;charset=utf-8",
    });

    // Try ObjectURL first
    try {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "output.doc";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback to data URL
      const dataUrl =
        "data:application/vnd.ms-word;charset=utf-8," +
        encodeURIComponent(BOM + sourceHTML);
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = "output.doc";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
    setShowOptions(false);
  };

  const handleSelectOption = (
    allowMultiple: boolean,
    variableName: string,
    option: string,
  ) => {
    setSelectedOptions((prev) => {
      const currentSelection = prev[variableName] || [];

      if (allowMultiple === true) {
        // Toggle the option in the array
        const selectionArray = Array.isArray(currentSelection)
          ? currentSelection
          : [];

        const newSelection = selectionArray.includes(option)
          ? selectionArray.filter((item) => item !== option) // Remove if already selected
          : [...selectionArray, option]; // Add if not selected

        return { ...prev, [variableName]: newSelection };
      } else {
        return { ...prev, [variableName]: option }; // Single select case
      }
    });
  };

  const optionsRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (optionsRef.current && !optionsRef.current.contains(event.target)) {
        setShowOptions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getDefaultOutputFormat = (model: any): string => {
    if (model?.settings && Array.isArray(model.settings)) {
      const formatSetting = model.settings.find(
        (s: any) => s.name === "output_format",
      );
      if (formatSetting && formatSetting.defaultValueString) {
        return formatSetting.defaultValueString;
      }
    }
    return "png"; // Global fallback
  };

  // The image download/share should act on — the currently selected gallery
  // thumbnail when there are multiple outputs, else the single output (unchanged).
  const activeOutput =
    outputs.length > 1 ? (outputs[selectedOutputIndex] ?? outputs[0]) : output;

  const handleDownloadImage = async () => {
    setSpinLoading(true);
    if (activeOutput) {
      try {
        const response = await axios.get(activeOutput, { responseType: "blob" });
        const blob = new Blob([response.data], {
          type: response.headers["content-type"] || "image/png",
        });

        const url = window.URL.createObjectURL(blob);

        const link = document.createElement("a");

        const format =
          rapp?.settings?.output_format || getDefaultOutputFormat(rapp.model);
        link.href = url;
        link.download = `output.${format}`;
        document.body.appendChild(link);
        link.click();
        setSpinLoading(false);
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } catch (error) {
        toast.error("Download failed: ", error);
        setSpinLoading(false);
      }
    } else {
      toast.error("No output URL provided for download.");
    }
  };

  const handleShareImage = async () => {
    try {
      const response = await fetch(activeOutput); // active image src
      const blob = await response.blob();
      const file = new File([blob], "shared-image.jpg", { type: blob.type });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Check this out!",
          text: "Here's the image I generated.",
        });
      } else {
        alert("Sharing not supported on this browser.");
      }
    } catch (error) {
      console.error("Error sharing image:", error);
    }
  };

  const handleShareVideo = async () => {
    try {
      const response = await fetch(videoOutput); // videoOutput = base64 or blob URL
      const blob = await response.blob();
      const file = new File([blob], "shared-video.mp4", { type: "video/mp4" });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Check out this video!",
          text: "Here's a video I generated.",
        });
      } else {
        alert("Video sharing is not supported on this browser.");
      }
    } catch (error) {
      console.error("Error sharing video:", error);
    }
  };
  const handleDownloadVideo = async () => {
    try {
      // Fetch the video file
      const response = await fetch(videoOutput);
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
      link.download = `audio-output-${Date.now()}.${blob?.type.includes("mp3") ? "mp3" : "wav"}`;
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
            text: `Check out this audio generated by ${rapp?.name}`,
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

  const handleImageClick = () => {
    setIsModalOpen(true);
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height = "auto"; // Reset height to auto to calculate new height
    e.target.style.height = `${e.target.scrollHeight}px`; // Set the height to the scroll height
  };

  function closeModal(): void {
    setIsModalOpen(false);
  }

  // Add a style tag to ensure consistent cursor behavior
  React.useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      .input-cursor-fix * {
        cursor: text !important;
      }
      .input-cursor-fix input,
      .input-cursor-fix textarea {
        caret-color: auto !important;
      }
    `;
    document.head.appendChild(style);

    // Cleanup function that doesn't return the removed node
    return () => {
      document.head.removeChild(style);
    };
  }, [user]);

  return (
    <div className="space-y-6 p-4 sm:p-6 min-h-[530px] ">
      <div className="grid gap-6 min-w-0 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] items-stretch">
        <form
          ref={formRef}
          className="
          flex flex-col gap-6 rounded-2xl border-2 border-border
          bg-background/40 p-4 sm:p-6 md:border md:border-border/60
          transition-none
          [transform:translateZ(0)]
          will-change:transform
        "
          onSubmit={handleOnSubmit}
          onInput={handleFormInteraction}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                Customize App
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Fill in the details below to generate personalized results.
              </p>
            </div>
            {user && rapp.creatorId === user?.id && (
              <Link
                href={`/dashboard/create/ai-app?Id=${rapp.id}`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition hover:text-foreground"
              >
                <Pencil size={18} />
              </Link>
            )}
          </div>

          <div className="space-y-6">
            {rapp ? (
              <>
                {rapp.systemVariables?.length > 0 && (
                  <div className="space-y-4">
                    {rapp.systemVariables.map((variable, index) => {
                      const formattedName = formatVarName(
                        variable.displayName || variable.name,
                      );
                      const formattedPlaceholder = getVarPlaceholder(
                        variable.placeholder,
                        formattedName,
                      );
                      const formattedDescription = getVarDescription(
                        variable.description,
                        formattedName,
                      );

                      return (
                        <div key={index} className="space-y-2">
                          <Label className="block text-sm font-semibold text-foreground">
                            {formattedName}
                          </Label>
                          {variable.type === "string" && (
                            <>
                              <UpdatedTextArea
                                name={variable.name}
                                className="w-full rounded-lg border border-border/60 bg-background/40 p-3 text-sm text-foreground placeholder:text-muted-foreground"
                                placeholder={formattedPlaceholder}
                                required={true}
                                rows={1}
                              />
                              {formattedDescription && (
                                <p className="text-xs text-muted-foreground">
                                  {formattedDescription}
                                </p>
                              )}
                            </>
                          )}
                          {variable.type === "number" && (
                            <>
                              <Input
                                type="number"
                                name={variable.name}
                                className="w-full rounded-lg border border-border/60 bg-background/40 p-3 text-sm text-foreground placeholder:text-muted-foreground"
                                placeholder={formattedPlaceholder}
                                required={true}
                              />
                              {formattedDescription && (
                                <p className="text-xs text-muted-foreground">
                                  {formattedDescription}
                                </p>
                              )}
                            </>
                          )}
                          {variable.type === "select" && (
                            <div className="space-y-2">
                              <div className="flex flex-wrap gap-2">
                                {variable.options?.map(
                                  (option, optionIndex) => {
                                    const isSelected = Array.isArray(
                                      selectedOptions[variable.name],
                                    )
                                      ? selectedOptions[variable.name].includes(
                                          option,
                                        )
                                      : selectedOptions[variable.name] ===
                                        option;
                                    return (
                                      <button
                                        key={optionIndex}
                                        type="button"
                                        onClick={() =>
                                          handleSelectOption(
                                            variable.allowMultiple,
                                            variable.name,
                                            option,
                                          )
                                        }
                                        className={cn(
                                          "rounded-lg border px-3 py-2 text-sm transition",
                                          isSelected
                                            ? "border-primary bg-primary/20 text-primary"
                                            : "border-border/60 bg-background/40 text-muted-foreground hover:border-primary/60",
                                        )}
                                      >
                                        {option}
                                      </button>
                                    );
                                  },
                                )}
                              </div>
                              {formattedDescription && (
                                <p className="text-xs text-muted-foreground">
                                  {formattedDescription}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {rapp.userVariables?.length > 0 && (
                  <div className="space-y-4">
                    {rapp.userVariables.map((variable, index) => {
                      const formattedName = formatVarName(
                        variable.displayName || variable.name,
                      );
                      const formattedPlaceholder = getVarPlaceholder(
                        variable.placeholder,
                        formattedName,
                      );
                      const formattedDescription = getVarDescription(
                        variable.description,
                        formattedName,
                      );

                      return (
                        <div key={index} className="space-y-2">
                          <Label className="block text-sm font-semibold text-foreground">
                            {formattedName}
                          </Label>
                          {variable.type === "string" && (
                            <>
                              <UpdatedTextArea
                                name={variable.name}
                                className="w-full rounded-lg border border-border/60 bg-background/40 p-3 text-sm text-foreground placeholder:text-muted-foreground"
                                placeholder={formattedPlaceholder}
                                required={true}
                                rows={1}
                              />
                              {formattedDescription && (
                                <p className="text-xs text-muted-foreground">
                                  {formattedDescription}
                                </p>
                              )}
                            </>
                          )}
                          {variable.type === "number" && (
                            <>
                              <Input
                                type="number"
                                name={variable.name}
                                className="w-full rounded-lg border border-border/60 bg-background/40 p-3 text-sm text-foreground placeholder:text-muted-foreground"
                                placeholder={formattedPlaceholder}
                                required={true}
                              />
                              {formattedDescription && (
                                <p className="text-xs text-muted-foreground">
                                  {formattedDescription}
                                </p>
                              )}
                            </>
                          )}
                          {variable.type === "select" && (
                            <div className="space-y-2">
                              <div className="flex flex-wrap gap-2">
                                {variable.options?.map(
                                  (option, optionIndex) => {
                                    const isSelected = Array.isArray(
                                      selectedOptions[variable.name],
                                    )
                                      ? selectedOptions[variable.name].includes(
                                          option,
                                        )
                                      : selectedOptions[variable.name] ===
                                        option;
                                    return (
                                      <button
                                        key={optionIndex}
                                        type="button"
                                        onClick={() =>
                                          handleSelectOption(
                                            variable.allowMultiple,
                                            variable.name,
                                            option,
                                          )
                                        }
                                        className={cn(
                                          "rounded-lg border px-3 py-2 text-sm transition",
                                          isSelected
                                            ? "border-primary bg-primary/20 text-primary"
                                            : "border-border/60 bg-background/40 text-muted-foreground hover:border-primary/60",
                                        )}
                                      >
                                        {option}
                                      </button>
                                    );
                                  },
                                )}
                              </div>
                              {formattedDescription && (
                                <p className="text-xs text-muted-foreground">
                                  {formattedDescription}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {rapp.negativeVariables?.length > 0 && (
                  <div className="space-y-4">
                    {rapp.negativeVariables.map((variable, index) => {
                      const formattedName = formatVarName(
                        variable.displayName || variable.name,
                      );
                      const formattedPlaceholder = getVarPlaceholder(
                        variable.placeholder,
                        formattedName,
                      );
                      const formattedDescription = getVarDescription(
                        variable.description,
                        formattedName,
                      );

                      return (
                        <div key={index} className="space-y-2">
                          <Label className="block text-sm font-semibold text-foreground">
                            {formattedName}
                          </Label>
                          {variable.type === "string" && (
                            <>
                              <UpdatedTextArea
                                name={variable.name}
                                className="w-full rounded-lg border border-border/60 bg-background/40 p-3 text-sm text-foreground placeholder:text-muted-foreground"
                                placeholder={formattedPlaceholder}
                                required={true}
                                rows={1}
                              />
                              {formattedDescription && (
                                <p className="text-xs text-muted-foreground">
                                  {formattedDescription}
                                </p>
                              )}
                            </>
                          )}
                          {variable.type === "number" && (
                            <>
                              <Input
                                type="number"
                                name={variable.name}
                                className="w-full rounded-lg border border-border/60 bg-background/40 p-3 text-sm text-foreground placeholder:text-muted-foreground"
                                placeholder={formattedPlaceholder}
                                required={true}
                              />
                              {formattedDescription && (
                                <p className="text-xs text-muted-foreground">
                                  {formattedDescription}
                                </p>
                              )}
                            </>
                          )}
                          {variable.type === "select" && (
                            <div className="space-y-2">
                              <div className="flex flex-wrap gap-2">
                                {variable.options?.map(
                                  (option, optionIndex) => {
                                    const isSelected = Array.isArray(
                                      selectedOptions[variable.name],
                                    )
                                      ? selectedOptions[variable.name].includes(
                                          option,
                                        )
                                      : selectedOptions[variable.name] ===
                                        option;
                                    return (
                                      <button
                                        key={optionIndex}
                                        type="button"
                                        onClick={() =>
                                          handleSelectOption(
                                            variable.allowMultiple,
                                            variable.name,
                                            option,
                                          )
                                        }
                                        className={cn(
                                          "rounded-lg border px-3 py-2 text-sm transition",
                                          isSelected
                                            ? "border-primary bg-primary/20 text-primary"
                                            : "border-border/60 bg-background/40 text-muted-foreground hover:border-primary/60",
                                        )}
                                      >
                                        {option}
                                      </button>
                                    );
                                  },
                                )}
                              </div>
                              {formattedDescription && (
                                <p className="text-xs text-muted-foreground">
                                  {formattedDescription}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Loading input fields…
              </p>
            )}
          </div>

          {(() => {
            const imgCaps = rapp?.mediaCapabilities?.image;

            // For text/vision rapps, image input is never required by the underlying model —
            // it can only be an optional creator choice. If optional === false the creator
            // explicitly disabled it, so hide regardless of a stale acceptsInput flag.
            const isTextRapp = rapp?.modelType === "text" || rapp?.modelType === "vision";
            const isImageEnabled = isTextRapp
              ? imgCaps?.optional === true
              : (imgCaps?.acceptsInput || imgCaps?.multipleImages || imgCaps?.startFrame || imgCaps?.endFrame || !!imgCaps?.optional);
            if (!isImageEnabled) return null;

            const hasAlternatives = !!(imgCaps?.multipleImages || imgCaps?.startFrame || imgCaps?.endFrame);
            const showMulti = !!imgCaps?.multipleImages;
            const showSingle = (!hasAlternatives || !!imgCaps?.acceptsInput) && !showMulti;
            const showStart = !!imgCaps?.startFrame;
            const showEnd = !!imgCaps?.endFrame;

            const isRequiredUI = Boolean((imgCaps?.acceptsInput || imgCaps?.multipleImages || imgCaps?.startFrame || imgCaps?.endFrame) && !imgCaps?.optional);

            if (!showSingle && !showMulti && !showStart && !showEnd) return null;

            return (
              <div className="space-y-4">
                {/* ── WARNING FOR SENSITIVE MODELS (FLOATING ABOVE) ── */}
                {(rapp?.modelName?.toLowerCase().includes("seedance") ||
                  rapp?.slug?.toLowerCase().includes("seedance")) &&
                  uploadedImageUrls.length === 0 &&
                  showWarning && (
                    <div className="w-full mb-3 animate-in fade-in slide-in-from-bottom-2">
                      <div className="relative overflow-hidden rounded-xl bg-secondary/95 border border-white/10 shadow-lg px-3 py-2">
                        <div className="absolute inset-0 pointer-events-none" />
                        <div className="relative z-10 flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3">
                            <div className="flex flex-col">
                              <p className="text-xs text-white/80 leading-snug mt-0.5">
                                <span className="text-white font-bold">
                                  Info:{" "}
                                </span>
                                Use{" "}
                                <span className="text-white font-medium">
                                  anime, stylized characters, or distorted faces
                                </span>
                                . Real human faces are rejected by the safety
                                filter.
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => setShowWarning(false)}
                            className="shrink-0 p-1 rounded-md text-white/50 hover:bg-white/10 hover:text-white transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                {showSingle && (
                  <div className="space-y-2">
                    <label className="card-title text-card-foreground font-bold mb-2 block">
                      Image{" "}
                      {isRequiredUI && (
                        <span className="text-red-500">*</span>
                      )}
                    </label>
                    {/* Show upload status or preview if already uploaded */}
                    <input
                      ref={imageFileInputRef}
                      type="file"
                      name="image"
                      accept="image/*"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        if (files.length) {
                          if (hookImages.length > 0) clearImages();
                          addImages(files, rapp);
                          setImageError(null);
                        }
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                    {hookImages.length > 0 ? (
                      <div className="flex flex-col gap-2">
                        {hookImages.map((img, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2.5 bg-secondary/30 rounded-lg p-2 text-xs"
                          >
                            {img.status === "uploading" ? (
                              <div className="h-10 w-10 rounded bg-secondary flex items-center justify-center shrink-0">
                                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                              </div>
                            ) : img.status === "uploaded" && (img.uploadedUrl || img.localPreview) ? (
                              <img
                                src={img.uploadedUrl || img.localPreview}
                                alt="preview"
                                className="h-10 w-10 rounded object-cover shrink-0"
                              />
                            ) : (
                              <div className="h-10 w-10 rounded bg-red-500/10 flex items-center justify-center shrink-0">
                                <span className="text-red-400 text-xs">!</span>
                              </div>
                            )}
                            <span
                              className={cn(
                                "truncate flex-1 font-medium",
                                img.status === "uploading"
                                  ? "text-muted-foreground animate-pulse"
                                  : "text-foreground",
                              )}
                            >
                              {img.status === "uploading"
                                ? "Uploading…"
                                : img.fileName || "Image uploaded"}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              className="text-red-500 hover:text-red-600 transition-colors px-1 text-xs shrink-0"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => imageFileInputRef.current?.click()}
                        className={cn(
                          "w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed bg-background text-xs text-white transition-all hover:border-primary/50",
                          imageError ? "border-red-500" : "border-border",
                        )}
                      >
                        <Upload className="w-3.5 h-3.5 text-white" />
                        Add image
                      </button>
                    )}
                  </div>
                )}

                {showMulti && (
                  <div className="space-y-2">
                    <MultiImageUploader
                      maxCount={
                        rapp?.mediaCapabilities?.image?.maxInputImages ||
                        rapp?.model?.mediaCapabilities?.image?.maxInputImages ||
                        9
                      }
                      values={uploadedImageUrls}
                      uploadEntries={hookImages}
                      onFilesSelect={(files) => {
                        addImages(files, rapp);
                        setImageError(null);
                      }}
                      onRemove={(idx) => removeImage(idx)}
                      onChange={(urls) => {
                        if (urls.length === 0) clearImages();
                        setImageError(null);
                      }}
                      file="Rentform"
                      required={isRequiredUI}
                    />
                    {isAnyImageUploading && (
                      <p className="text-xs text-muted-foreground animate-pulse">
                        Uploading image(s)…
                      </p>
                    )}
                  </div>
                )}

                {showStart && (
                  <SingleFrameUploader
                    label="First Frame"
                    required={isRequiredUI}
                    value={base64StartFrame}
                    onChange={handleStartFrameChange}
                  />
                )}

                {showEnd && (
                  <SingleFrameUploader
                    label="Last Frame"
                    required={isRequiredUI}
                    value={base64EndFrame}
                    onChange={handleEndFrameChange}
                  />
                )}

                {imageError && (
                  <p className="text-xs text-red-500 mt-1">{imageError}</p>
                )}
              </div>
            );
          })()}

          {(() => {
            const vidCaps = rapp?.mediaCapabilities?.video;
            const isVidEnabled = vidCaps?.acceptsInput || vidCaps?.multipleVideos || vidCaps?.optional;
            if (!isVidEnabled) return null;

            const isVidRequiredUI = Boolean(
              (vidCaps?.acceptsInput || vidCaps?.multipleVideos) && !vidCaps?.optional,
            );
            const showMultiVid = !!vidCaps?.multipleVideos;
            const showSingleVid = !showMultiVid;

            return (
              <div className="space-y-2">
                {showSingleVid && (
                  <div className="space-y-2">
                    <label className="card-title text-card-foreground font-bold mb-2 block">
                      Video{" "}
                      {isVidRequiredUI && (
                        <span className="text-red-500">*</span>
                      )}
                    </label>
                    <input
                      ref={videoFileInputRef}
                      type="file"
                      name="video"
                      accept="video/*"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        if (files.length) {
                          if (hookVideos.length > 0) trimVideos(0);
                          addVideos(files, rapp);
                          setVideoError(null);
                        }
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                    {hookVideos.length > 0 ? (
                      <div className="flex flex-col gap-2">
                        {hookVideos.map((vid, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2.5 bg-secondary/30 rounded-lg p-2 text-xs"
                          >
                            {vid.status === "uploading" ? (
                              <div className="h-10 w-10 rounded bg-secondary flex items-center justify-center shrink-0">
                                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                              </div>
                            ) : vid.status === "uploaded" && (vid.uploadedUrl || vid.localPreview) ? (
                              <div className="h-10 w-10 rounded overflow-hidden bg-secondary shrink-0 relative">
                                <video
                                  src={vid.localPreview || vid.uploadedUrl || ""}
                                  className="h-full w-full object-cover"
                                  muted
                                />
                              </div>
                            ) : (
                              <div className="h-10 w-10 rounded bg-red-500/10 flex items-center justify-center shrink-0">
                                <span className="text-red-400 text-xs">!</span>
                              </div>
                            )}
                            <span
                              className={cn(
                                "truncate flex-1 font-medium",
                                vid.status === "uploading"
                                  ? "text-muted-foreground animate-pulse"
                                  : "text-foreground",
                              )}
                            >
                              {vid.status === "uploading"
                                ? "Uploading…"
                                : vid.fileName || "Video uploaded"}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeVideo(idx)}
                              className="text-red-500 hover:text-red-600 transition-colors px-1 text-xs shrink-0"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => videoFileInputRef.current?.click()}
                        className={cn(
                          "w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed bg-background text-xs text-white transition-all hover:border-primary/50",
                          videoError ? "border-red-500" : "border-border",
                        )}
                      >
                        <Upload className="w-3.5 h-3.5 text-white" />
                        Add video
                      </button>
                    )}
                  </div>
                )}
                {showMultiVid && (
                  <MultiVideoUploader
                    maxCount={
                      vidCaps?.maxInputVideos ||
                      rapp?.model?.mediaCapabilities?.video?.maxInputVideos ||
                      3
                    }
                    uploadEntries={hookVideos}
                    onFilesSelect={(files) => {
                      addVideos(files, rapp);
                      setVideoError(null);
                    }}
                    onRemove={(idx) => removeVideo(idx)}
                    required={isVidRequiredUI}
                  />
                )}
                {videoError && (
                  <p className="text-xs text-red-500 mt-1">{videoError}</p>
                )}
              </div>
            );
          })()}

          {(() => {
            const audCaps = rapp?.mediaCapabilities?.audio;
            const isAudEnabled = audCaps?.acceptsInput || audCaps?.multipleAudios || audCaps?.optional;
            const isAudRequiredUI = Boolean((audCaps?.acceptsInput || audCaps?.multipleAudios) && !audCaps?.optional);

            if (!isAudEnabled) return null;

            const showMultiAud = !!audCaps?.multipleAudios;
            const showSingleAud = !showMultiAud;

            return (
              <div className="space-y-2">
                {showSingleAud && (
                  <div className="space-y-2">
                    <label className="card-title text-card-foreground font-bold mb-2 block">
                      Audio{" "}
                      {isAudRequiredUI && (
                        <span className="text-red-500">*</span>
                      )}
                    </label>
                    <input
                      ref={audioFileInputRef}
                      type="file"
                      name="audio"
                      accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/x-m4a"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        if (files.length) {
                          if (hookAudios.length > 0) trimAudios(0);
                          addAudios(files, rapp);
                          setAudioError(null);
                        }
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                    {hookAudios.length > 0 ? (
                      <div className="flex flex-col gap-2">
                        {hookAudios.map((aud, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-2.5 bg-secondary/30 rounded-lg p-2 text-xs"
                          >
                            {aud.status === "uploading" ? (
                              <div className="h-10 w-10 rounded bg-secondary flex items-center justify-center shrink-0">
                                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                              </div>
                            ) : aud.status === "uploaded" && (aud.uploadedUrl || aud.localPreview) ? (
                              <div className="h-10 w-10 rounded bg-secondary/50 flex items-center justify-center shrink-0">
                                <Music className="w-5 h-5 text-muted-foreground" />
                              </div>
                            ) : (
                              <div className="h-10 w-10 rounded bg-red-500/10 flex items-center justify-center shrink-0">
                                <span className="text-red-400 text-xs">!</span>
                              </div>
                            )}
                            <span
                              className={cn(
                                "truncate flex-1 font-medium",
                                aud.status === "uploading"
                                  ? "text-muted-foreground animate-pulse"
                                  : "text-foreground",
                              )}
                            >
                              {aud.status === "uploading"
                                ? "Uploading…"
                                : aud.fileName || "Audio uploaded"}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeAudio(idx)}
                              className="text-red-500 hover:text-red-600 transition-colors px-1 text-xs shrink-0"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => audioFileInputRef.current?.click()}
                        className={cn(
                          "w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed bg-background text-xs text-white transition-all hover:border-primary/50",
                          audioError ? "border-red-500" : "border-border",
                        )}
                      >
                        <Upload className="w-3.5 h-3.5 text-white" />
                        Add audio
                      </button>
                    )}
                  </div>
                )}
                {showMultiAud && (
                  <MultiAudioUploader
                    maxCount={
                      audCaps?.maxInputAudios ||
                      rapp?.model?.mediaCapabilities?.audio?.maxInputAudios ||
                      3
                    }
                    uploadEntries={hookAudios}
                    onFilesSelect={(files) => {
                      addAudios(files, rapp);
                      setAudioError(null);
                    }}
                    onRemove={(idx) => removeAudio(idx)}
                    required={isAudRequiredUI}
                  />
                )}
                {audioError && (
                  <p className="text-xs text-red-500 mt-1">{audioError}</p>
                )}
              </div>
            );
          })()}

          {(() => {
            const fileCaps = rapp?.mediaCapabilities?.file;

            // Same rationale as image: text/vision rapps never require file input —
            // only show when the creator explicitly opted in (optional === true).
            const isTextRappForFile = rapp?.modelType === "text" || rapp?.modelType === "vision";
            const isFileEnabled = isTextRappForFile
              ? fileCaps?.optional === true
              : (!!fileCaps?.acceptsInput || !!fileCaps?.multipleFiles || !!fileCaps?.optional);

            if (!isFileEnabled) return null;

            const isMultiFile = !!fileCaps?.multipleFiles;
            const maxLimit =
              fileCaps?.maxInputFiles ||
              rapp?.model?.mediaCapabilities?.file?.maxInputFiles ||
              5;

            return (
              <div className="space-y-2">
                <label className="card-title text-card-foreground font-bold mb-2 block">
                  Document(s){" "}
                  {((fileCaps?.acceptsInput || fileCaps?.multipleFiles) && !fileCaps?.optional) && (
                    <span className="text-red-500">*</span>
                  )}
                  {isMultiFile && (
                    <span className="text-xs font-normal text-muted-foreground ml-2">
                      ({documentFiles.length}/{maxLimit} uploaded)
                    </span>
                  )}
                </label>
                <input
                  ref={documentFileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.rtf,.md,.csv,.json,.xml"
                  multiple={isMultiFile}
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    if (!files.length) return;

                    const currentCount = documentFiles.length;
                    const allowedRemaining = isMultiFile
                      ? maxLimit - currentCount
                      : 1 - currentCount;

                    let filesToProcess = files;
                    if (files.length > allowedRemaining) {
                      toast.error(
                        `You can only upload up to ${isMultiFile ? maxLimit : 1} document(s) total.`,
                      );
                      filesToProcess = files.slice(
                        0,
                        Math.max(0, allowedRemaining),
                      );
                    }
                    if (filesToProcess.length) {
                      addFiles(
                        filesToProcess,
                        undefined,
                        isMultiFile ? maxLimit : 1,
                      );
                    }
                    if (documentFileInputRef.current)
                      documentFileInputRef.current.value = "";
                  }}
                  className="hidden"
                />
                {documentFiles.length ? (
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-col gap-2 max-h-[140px] overflow-y-auto pr-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-thumb]:rounded-full">
                      {documentFiles.map((file, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2.5 bg-secondary/30 rounded-lg p-2 text-xs"
                        >
                          {file.status === "uploading" ? (
                            <div className="h-10 w-10 rounded bg-secondary flex items-center justify-center shrink-0">
                              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                            </div>
                          ) : (
                            <div className="h-10 w-10 rounded bg-secondary/50 flex items-center justify-center shrink-0">
                              <FileText className="w-5 h-5 text-muted-foreground" />
                            </div>
                          )}
                          <span
                            className={cn(
                              "truncate flex-1 font-medium",
                              file.status === "uploading"
                                ? "text-muted-foreground animate-pulse"
                                : "text-foreground",
                            )}
                          >
                            {file.status === "uploading"
                              ? "Uploading…"
                              : file.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFile(idx)}
                            className="text-red-500 hover:text-red-600 transition-colors px-1 text-xs shrink-0"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                    {isMultiFile && documentFiles.length < maxLimit && (
                      <button
                        type="button"
                        onClick={() => documentFileInputRef.current?.click()}
                        disabled={isFileUploading}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background text-xs text-white transition-all"
                      >
                        <Upload className="w-3.5 h-3.5 text-white" />
                        + Add Document
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => documentFileInputRef.current?.click()}
                    disabled={isFileUploading}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background text-xs text-white transition-all"
                  >
                    <Upload className="w-3.5 h-3.5 text-white" />
                    Upload document{isMultiFile ? "s" : ""}
                  </button>
                )}
              </div>
            );
          })()}

          <div className="pt-2">
            <button
              type="submit"
              disabled={
                spinLoading ||
                isAnyVideoUploading ||
                isAnyAudioUploading ||
                isAnyImageUploading ||
                isFileUploading
              }
              className={cn(
                "group inline-flex w-full items-center justify-center gap-2 rounded-xl border bg-primary text-primary-foreground px-6 py-3 text-base font-semibold shadow-lg transition min-w-[120px]",
                spinLoading ||
                  isAnyVideoUploading ||
                  isAnyAudioUploading ||
                  isAnyImageUploading ||
                  isFileUploading
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
              )}
            >
              {isAnyImageUploading ? (
                <span>Uploading image…</span>
              ) : isAnyVideoUploading ? (
                <span>Uploading video…</span>
              ) : isAnyAudioUploading ? (
                <span>Uploading audio…</span>
              ) : isFileUploading ? (
                <span>Uploading document…</span>
              ) : spinLoading ? (
                <span>Generating…</span>
              ) : (
                <>
                  <span className="relative z-10 flex items-center gap-2">
                    <span>Generate</span>
                    <Zap className="h-5 w-5" />
                  </span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="flex h-full min-w-0 flex-col rounded-2xl border-2 border-border bg-card/40 p-4 sm:p-6 shadow-sm md:border md:border-border/60">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-xl font-semibold text-foreground">
                Output Preview
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Generated results will appear here after you run the app.
              </p>
            </div>
          </div>

          <div className="mt-6 flex-1">
            {output ? (
              <div className="flex h-full flex-col space-y-6">
                {rapp.modelType === "text" || rapp.modelType === "vision" ? (
                  <div className="relative rounded-xl border-2 border-border bg-background/50 p-5 md:border md:border-border/60">
                    <div className="mb-4 flex items-center justify-between">
                      <h4 className="text-base font-semibold text-foreground">
                        Output
                      </h4>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className="inline-flex h-15 w-15 md:h-9 md:w-9 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition hover:text-foreground"
                          onClick={handleCopy}
                        >
                          <Copy className="h-5 w-5 md:h-4 md:w-4" />
                        </button>
                        <button
                          type="button"
                          className="inline-flex h-15 w-15 md:h-9 md:w-9 items-center justify-center rounded-full border border-border/60 text-muted-foreground transition hover:text-foreground"
                          onClick={() => setShowOptions(!showOptions)}
                        >
                          <Download className="h-5 w-5 md:h-4 md:w-4" />
                        </button>
                        {showOptions && (
                          <div
                            ref={optionsRef}
                            className="absolute right-5 top-14 w-48 rounded-lg border border-border/60 bg-background/95 p-3 shadow-xl"
                          >
                            <button
                              type="button"
                              className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-foreground transition hover:bg-background/70"
                              onClick={handleDownloadPdf}
                            >
                              <FileText className="h-4 w-4" />
                              Download PDF
                            </button>
                            <button
                              type="button"
                              className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-foreground transition hover:bg-background/70"
                              onClick={handleDownloadWord}
                            >
                              <Download className="h-4 w-4" />
                              Download Word
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    <div
                      id="content-to-print"
                      className="max-h-[420px] overflow-auto pr-2 leading-relaxed"
                    >
                      {/* react-markdown 10 dropped the className prop; this is the wrapper it used to render. */}
                      <div className="prose prose-invert max-w-none">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            h1: ({ node, ...props }) => (
                              <h1
                                className="mt-2 mb-3 text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight"
                                {...props}
                              />
                            ),
                            h2: ({ node, ...props }) => (
                              <h2
                                className="mt-4 mb-2 text-xl sm:text-2xl font-bold text-foreground"
                                {...props}
                              />
                            ),
                            h3: ({ node, ...props }) => (
                              <h3
                                className="mt-3 mb-2 text-lg sm:text-xl font-semibold text-foreground"
                                {...props}
                              />
                            ),
                            h4: ({ node, ...props }) => (
                              <h4
                                className="mt-3 mb-2 text-base sm:text-lg font-semibold text-foreground"
                                {...props}
                              />
                            ),
                            p: ({ node, ...props }) => (
                              <p
                                className="my-2 text-sm sm:text-base text-muted-foreground/90"
                                {...props}
                              />
                            ),
                            a: ({ node, ...props }) => (
                              <a className="text-primary underline" {...props} />
                            ),
                            ul: ({ node, ...props }) => (
                              <ul className="list-disc pl-5" {...props} />
                            ),
                            ol: ({ node, ...props }) => (
                              <ol className="list-decimal pl-5" {...props} />
                            ),
                            li: ({ node, children, ...props }) => {
                              if (
                                typeof children === "string" &&
                                children.startsWith("•")
                              ) {
                                return (
                                  <li className="flex items-start">
                                    <span className="mr-2">•</span>
                                    <span>
                                      {children.replace("•", "").trim()}
                                    </span>
                                  </li>
                                );
                              }
                              return <li {...props}>{children}</li>;
                            },
                          }}
                        >
                          {output || ""}
                        </ReactMarkdown>
                      </div>
                    </div>
                  </div>
                ) : null}

                {rapp.modelType === "image" ? (
                  <div className="min-w-0 overflow-x-hidden rounded-xl border-2 border-border bg-background/50 p-5 md:border md:border-border/60">
                    <div className="mb-4 flex items-center justify-between">
                      <h4 className="text-base font-semibold text-foreground">
                        Image Output
                      </h4>
                      <MediaActionsDropdown
                        output={activeOutput}
                        mediaType="image"
                        sourceType="ai-apps"
                        modelName={rapp?.name}
                        user={activeUser}
                        onDownload={handleDownloadImage}
                        onShare={handleShareImage}
                      />
                    </div>
                    {outputs.length > 1 ? (
                      <>
                        <ImageGallery
                          images={outputs}
                          currentIndex={selectedOutputIndex}
                          onIndexChange={setSelectedOutputIndex}
                        />
                        <ImageWithAspectRatio
                          imageSrc={output ?? ""}
                          images={outputs}
                          initialIndex={selectedOutputIndex}
                          onIndexChange={setSelectedOutputIndex}
                          hidePreview
                          originalFormat={
                            (rapp?.settings?.output_format as string) ||
                            getDefaultOutputFormat(rapp.model)
                          }
                        />
                      </>
                    ) : (
                      <ImageWithAspectRatio
                        imageSrc={output}
                        originalFormat={
                          (rapp?.settings?.output_format as string) ||
                          getDefaultOutputFormat(rapp.model)
                        }
                      />
                    )}
                  </div>
                ) : null}

                {rapp.modelType === "video" ? (
                  <div className="rounded-xl border-2 border-border bg-background/50 p-5 md:border md:border-border/60">
                    <div className="mb-4 flex items-center justify-between">
                      <h4 className="text-base font-semibold text-foreground">
                        Video Output
                      </h4>
                      <MediaActionsDropdown
                        output={videoOutput}
                        mediaType="video"
                        sourceType="ai-apps"
                        modelName={rapp?.name}
                        user={activeUser}
                        onDownload={handleDownloadVideo}
                        onShare={handleShareVideo}
                      />
                    </div>
                    <video className="w-full rounded-lg" controls>
                      <source src={videoOutput || output} type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>
                  </div>
                ) : null}

                {rapp.modelType === "audio" ? (
                  <div className="rounded-xl border-2 border-border bg-background/50 p-5 md:border md:border-border/60">
                    <div className="mb-4 flex items-center justify-between">
                      <h4 className="text-base font-semibold text-foreground">
                        Audio Output
                      </h4>
                      <MediaActionsDropdown
                        output={audioFile}
                        mediaType="audio"
                        sourceType="ai-apps"
                        modelName={rapp?.name}
                        user={activeUser}
                        onDownload={handleDownloadAudio}
                        onShare={handleShareAudio}
                      />
                    </div>
                    <audio
                      key={audioKey}
                      controls
                      className="w-full"
                      onPlay={(e) => e.stopPropagation()}
                    >
                      <source src={audioFile ?? undefined} type="audio/mpeg" />
                      Your browser does not support the audio tag.
                    </audio>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-xl border border-dashed border-border/60 bg-background/40 px-6 py-12 text-center">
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
      <RentModal isOpen={isModalOpen} onClose={closeModal}>
        <Image
          src={output}
          alt="Output in modal"
          className="h-auto w-full object-contain"
          width={800}
          height={600}
        />
      </RentModal>
    </div>
  );
};

export default RentForm;
