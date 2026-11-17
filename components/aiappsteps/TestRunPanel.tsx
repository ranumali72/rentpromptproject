"use client";
// Uses the same inline SSE streaming pattern as MultiGenChatbot — no separate hook needed.
import React, { useEffect, useRef, useState, useMemo } from "react";
import { toast } from "sonner";
import {
  AlertCircle,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Globe,
  Hash,
  Loader2,
  Music,
  Pencil,
  Share2,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import { useUser } from "@/app/context/UserContext";
import { smartUpload, batchUpload } from "@/lib/utils/presignedUpload";
import { SaveMediaButton } from "@/components/SaveMediaButton";
import { PublishModal } from "@/components/ui/PublishModal";
import { MediaActionsDropdown } from "@/components/ui/MediaActionsDropdown";
import NextImage from "next/image";
import dynamic from "next/dynamic";
import useStreamHandler from "@/lib/hooks/useStreamHandler";
import { pollPrediction } from "@/lib/modelRun/pollPrediction";
import { MessageList } from "@/components/generate/MessageList";
import { Message } from "@/components/generate/MultiGenChatbot";
import { useMediaUploadState } from "@/hooks/useMediaUploadState";
import { trackActivity } from "@/lib/activity/client";

const ImageWithAspectRatio = dynamic(
  () => import("@/components/ImageWithAspectRatio"),
  { ssr: false },
);
const ImageGallery = dynamic(() => import("@/components/ImageGallery"), {
  ssr: false,
});

// Matches RentForm's resolution — falls back to the model's configured output_format setting, else png.
const getDefaultOutputFormat = (model: any): string => {
  if (model?.settings && Array.isArray(model.settings)) {
    const formatSetting = model.settings.find(
      (s: any) => s.name === "output_format",
    );
    if (formatSetting?.defaultValueString)
      return formatSetting.defaultValueString;
  }
  return "png";
};

interface Variable {
  identifier: string;
  name: string;
  displayName: string;
  description?: string;
  placeholder?: string;
  type: "string" | "number" | "boolean" | "select";
  options?: string[];
  allowMultiple?: boolean;
  value: any;
}

interface Props {
  formData: {
    type: string;
    model: string;
    modelName: string;
    prompt: string;
    systemprompt: string;
    negativeprompt: string;
    settings: Record<string, any>;
    promptVariables: Variable[];
    systemVariables: Variable[];
    negativeVariables: Variable[];
    mediaCapabilities?: {
      image?: {
        acceptsInput?: boolean;
        optional?: boolean;
        multipleImages?: boolean;
        maxInputImages?: number;
        startFrame?: boolean;
        endFrame?: boolean;
      };
      video?: {
        acceptsInput?: boolean;
        optional?: boolean;
        multipleVideos?: boolean;
        maxInputVideos?: number;
      };
      audio?: {
        acceptsInput?: boolean;
        optional?: boolean;
        multipleAudios?: boolean;
        maxInputAudios?: number;
      };
      file?: {
        acceptsInput?: boolean;
        optional?: boolean;
        multipleFiles?: boolean;
        maxInputFiles?: number;
      };
    };
    image?: string;
    startFrameImage?: string;
    endFrameImage?: string;
    multipleImagesData?: string[];
    video?: string;
    audio?: string;
    files?: { name: string; type: string; data: string }[];
    key?: string;
    totalCost?: number;
    costPerSecond?: number;
    baseImageRate?: number;
    inputTokenRate?: number;
    outputTokenRate?: number;
  };
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  selectedModel: any;
}

const BACKEND = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;

const getDuration = (url: string): Promise<number> =>
  new Promise((r) => {
    const el = document.createElement("video");
    el.preload = "metadata";
    el.onloadedmetadata = () => r(el.duration || 0);
    el.onerror = () => r(0);
    el.src = url;
  });

const TestRunPanel: React.FC<Props> = ({
  formData,
  setFormData,
  selectedModel,
}) => {
  const { user, refreshUser: refreshContextUser } = useUser() ?? {};
  const [output, setOutput] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  // All image URLs for a multi-output test run (num_images > 1). `imageUrl`
  // always mirrors imageUrls[0] — every existing single-image code path
  // (download/share/the ImageWithAspectRatio editor) is untouched.
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [videoOutput, setVideoOutput] = useState("");
  const [audioFile, setAudioFile] = useState<string | null>(null);
  const [audioKey, setAudioKey] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [imgUp, setImgUp] = useState(false);
  const [vidUp, setVidUp] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishData, setPublishData] = useState<any>(null);
  const [editingVar, setEditingVar] = useState<string | null>(null);

  const {
    images,
    video: videoUpload,
    videos,
    audio: audioUpload,
    audios,
    files: documentFiles,
    startFrame,
    endFrame,
    isAnyUploading,
    hasAnyFailed,
    uploadedImageUrls,
    uploadedVideoUrls,
    uploadedAudioUrls,
    addImages,
    addStartFrame: setStartFrameImage,
    addEndFrame: setEndFrameImage,
    addVideo: setVideoFile,
    addVideos,
    addAudio: setAudioFileInput,
    addAudios,
    addFiles,
    removeImage,
    removeFile,
    removeStartFrame: clearStartFrame,
    removeEndFrame: clearEndFrame,
    removeVideo,
    removeAudio,
    clearImages,
    trimImages,
    trimFiles,
    trimVideos,
    trimAudios,
    clearAll,
  } = useMediaUploadState();

  const isImageUploading = images.some((i) => i.status === "uploading");
  const isStartFrameUploading = startFrame?.status === "uploading";
  const isEndFrameUploading = endFrame?.status === "uploading";
  const isVideoUploading = videoUpload?.status === "uploading";
  const isFileUploading = documentFiles.some((f) => f.status === "uploading");

  const imgRef = useRef<HTMLInputElement>(null);
  const vidRef = useRef<HTMLInputElement>(null);
  const startFrameRef = useRef<HTMLInputElement>(null);
  const endFrameRef = useRef<HTMLInputElement>(null);
  const multiImgRef = useRef<HTMLInputElement>(null);
  const multiVidRef = useRef<HTMLInputElement>(null);
  const multiAudRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLInputElement>(null);

  const abortRef = useRef<AbortController | null>(null);

  // ── Mode flags — derived from formData so they're always current ────────────
  const isMultiImageEnabled = !!formData.mediaCapabilities?.image?.multipleImages;
  const isMultiFileEnabled = !!formData.mediaCapabilities?.file?.multipleFiles;
  const isMultiVideoEnabled = !!formData.mediaCapabilities?.video?.multipleVideos;
  const isMultiAudioEnabled = !!formData.mediaCapabilities?.audio?.multipleAudios;

  // Refs give the effects stale-closure-safe access to the current arrays
  const imagesRef = useRef(images);
  imagesRef.current = images;
  const documentFilesRef = useRef(documentFiles);
  documentFilesRef.current = documentFiles;
  const videosRef = useRef(videos);
  videosRef.current = videos;
  const audiosRef = useRef(audios);
  audiosRef.current = audios;

  // When the creator unchecks "Multi Image Input", trim down to one image immediately
  useEffect(() => {
    if (!isMultiImageEnabled && imagesRef.current.length > 1) {
      trimImages(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMultiImageEnabled]);

  // When the creator unchecks "Multi File Input", trim down to one file immediately
  useEffect(() => {
    if (!isMultiFileEnabled && documentFilesRef.current.length > 1) {
      trimFiles(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMultiFileEnabled]);

  // When the creator unchecks "Multi Video Input", trim down to one video immediately
  useEffect(() => {
    if (!isMultiVideoEnabled && videosRef.current.length > 1) {
      trimVideos(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMultiVideoEnabled]);

  // When the creator unchecks "Multi Audio Input", trim down to one audio immediately
  useEffect(() => {
    if (!isMultiAudioEnabled && audiosRef.current.length > 1) {
      trimAudios(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMultiAudioEnabled]);

  // Messages we author ourselves are already user-friendly — pass them through as-is.
  const FRIENDLY_ERRORS = useMemo(
    () =>
      new Set([
        "User prompt is required.",
        "Image is required.",
        "Video is required.",
        "Insufficient balance.",
        "Generation timed out.",
        "Generation failed.",
        "Something went wrong.",
      ]),
    [],
  );

  // Hides raw provider/API errors (Replicate URLs, status codes, JSON payloads, etc.) from
  // end users — they don't know what "Replicate" or a model slug is, just show what they need to know.
  const toFriendlyError = (raw?: string | null | unknown): string => {
    // Normalise to string
    let msg: string;
    if (raw === null || raw === undefined) {
      msg = "";
    } else if (typeof raw === "string") {
      msg = raw.trim();
    } else {
      try {
        msg = JSON.stringify(raw);
      } catch {
        msg = String(raw);
      }
    }

    if (!msg) return "Something went wrong. Please try again.";
    if (FRIENDLY_ERRORS.has(msg)) return msg;

    const lower = msg.toLowerCase();

    // ── Balance / auth ──────────────────────────────────────────────────────
    if (lower.includes("insufficient") || lower.includes("balance")) {
      trackActivity("engage.paywall_shown", { reason: "insufficient_balance" });
      return "Insufficient balance. Please top up to continue.";
    }

    // ── Try to parse JSON (Zod validation arrays, backend error objects) ────
    let parsed: any = null;
    if (msg.startsWith("[") || msg.startsWith("{")) {
      try {
        parsed = JSON.parse(msg);
      } catch {}
    }

    if (parsed !== null) {
      // Zod error array: [{ code, path, message }, ...]
      if (Array.isArray(parsed)) {
        const zodErr = parsed[0];
        if (zodErr && zodErr.code) {
          // Settings misconfiguration (e.g. duration sent as array instead of number)
          if (
            zodErr.code === "invalid_type" ||
            zodErr.code === "invalid_union"
          ) {
            const field = zodErr.path?.join(".") || "a setting";
            return `There's a configuration issue with the "${field}" setting for this model. Please adjust it and try again.`;
          }
          if (zodErr.code === "too_small" || zodErr.code === "too_big") {
            const field = zodErr.path?.join(".") || "a setting";
            return `The value for "${field}" is out of the allowed range. Please adjust it and try again.`;
          }
          // Fallback: use first message in array if it looks readable
          if (
            zodErr.message &&
            typeof zodErr.message === "string" &&
            zodErr.message.length < 120
          ) {
            const field = zodErr.path?.join(".") || null;
            return field
              ? `Invalid value for "${field}": ${zodErr.message.replace(/^Invalid input:\s*/i, "")}.`
              : zodErr.message;
          }
        }
        // Generic JSON array — treat as technical
        return "This model encountered a configuration error. Please try adjusting your settings and run again.";
      }

      // Plain error object from backend
      if (parsed && typeof parsed === "object") {
        const detail = parsed.detail || parsed.message || parsed.error;
        if (detail && typeof detail === "string" && detail.length < 200) {
          // Recurse once to clean up the inner message
          return toFriendlyError(detail);
        }
        return "This model is temporarily unavailable. Please try again later or use a different model.";
      }
    }

    // ── Known technical patterns ─────────────────────────────────────────────
    if (
      lower.includes("invalid_type") ||
      lower.includes("invalid_union") ||
      lower.includes("received array")
    )
      return `There's a configuration issue with this model's settings. Please try adjusting your settings and run again.`;

    const looksTechnical =
      /https?:\/\/|\{.*"detail"|api\.[\w.-]+|status\s*\d{3}|not found|replicate|openrouter|openai|groq|\bxai\b/i.test(
        msg,
      );
    if (looksTechnical)
      return "This model is temporarily unavailable. Please try again later or use a different model.";

    // If the message is suspiciously long or looks like raw JSON, hide it
    if (msg.length > 500 || /["[\]{]/.test(msg.slice(0, 10)))
      return "Something went wrong. Please try again.";

    return msg;
  };

  const {
    makeRequest,
    streamOutput,
    reset: resetStream,
  } = useStreamHandler({
    onStart: () => {
      setIsStreaming(true);
      setOutput("");
    },
    onProgress: (content) => {
      setOutput(content);
    },
    onError: (err) => {
      const friendly = toFriendlyError(err);
      setError(friendly);
      toast.error(friendly);
      setIsStreaming(false);
      setLoading(false);
    },
  });

  const getJwt = async () => {
    try {
      const r = await fetch("/api/auth/token", { credentials: "include" });
      if (r.ok) return (await r.json()).token;
    } catch {}
  };

  /**
   * Poll an async task to completion. Originally video-only (the only async
   * modality at the time), but Kie also runs image and audio generation as
   * tasks — renamed and widened accordingly. Returns every URL the provider
   * delivered so multi-output image models aren't silently truncated to one.
   */
  const pollAsyncResult = async (
    predId: string,
    jwt?: string,
  ): Promise<{ url: string; urls: string[] } | null> => {
    // Behaviour identical to the previous inline loop, via the shared poller:
    // wait-first 5s × 120, JWT header when present, parse the body unconditionally
    // (no response.ok check), SWALLOW network errors, and only treat
    // failed/canceled as terminal. Toasts kept exactly (failure vs timeout).
    const outcome = await pollPrediction({
      baseUrl: BACKEND as string,
      predictionId: predId,
      intervalMs: 5000,
      maxAttempts: 120,
      waitFirst: true,
      checkResponseOk: false,
      swallowNetworkErrors: true,
      authHeader: jwt ? `JWT ${jwt}` : undefined,
    });

    if (!outcome.ok) {
      if (outcome.reason === "timedOut") {
        toast.error("Generation timed out.");
      } else if (outcome.reason === "failed") {
        toast.error(toFriendlyError(outcome.error) || "Generation failed.");
      }
      return null;
    }
    const url = outcome.url as string;
    return { url, urls: outcome.urls?.length ? outcome.urls : [url] };
  };

  // Media upload is now handled by useMediaUploadState

  // Collect variable values — arrays (multi-select) are joined with comma
  const buildVarValues = (vars: Variable[]) =>
    vars.reduce(
      (acc, v) => ({
        ...acc,
        [v.name]: Array.isArray(v.value) ? v.value.join(", ") : (v.value ?? ""),
      }),
      {} as Record<string, string>,
    );

  const run = async () => {
    setError("");
    const noPrompt =
      selectedModel?.systemprompt === false &&
      selectedModel?.enablePrompt === false &&
      selectedModel?.negativeprompt === false;
    if (!noPrompt && !formData.prompt.trim()) {
      setError("User prompt is required.");
      return;
    }
    const missingInputs: string[] = [];

    const mImg = selectedModel?.mediaCapabilities?.image;
    const fImg = formData?.mediaCapabilities?.image;
    // imgRequired: multipleImages alone is NOT required — it's a mode flag (single vs multi)
    // The fImg second-clause only applies when the model itself doesn't offer optional image;
    // if the model supports optional image, fImg.optional=false means "creator disabled it" (not required).
    const imgRequired =
      (mImg &&
        !mImg.optional &&
        (mImg.acceptsInput ||
          mImg.multipleImages ||
          mImg.startFrame ||
          mImg.endFrame)) ||
      (!mImg?.optional &&
        fImg &&
        !fImg.optional &&
        (fImg.acceptsInput || fImg.startFrame || fImg.endFrame));

    const modelSupportsFrames =
      mImg?.startFrame || mImg?.endFrame || fImg?.startFrame || fImg?.endFrame;
    const hasAnyFrameOrImage =
      uploadedImageUrls.length > 0 ||
      startFrame?.uploadedUrl ||
      endFrame?.uploadedUrl;

    if (imgRequired) {
      if (!hasAnyFrameOrImage) {
        missingInputs.push(
          modelSupportsFrames
            ? "at least one image, first frame, or last frame"
            : "an image",
        );
      }
    }

    const mVid = selectedModel?.mediaCapabilities?.video;
    const fVid = formData?.mediaCapabilities?.video;
    // The fVid second-clause only applies when the model itself doesn't offer optional video;
    // if the model supports optional video, fVid.optional=false means "creator disabled it" (not required).
    const vidRequired =
      (mVid && !mVid.optional && (mVid.acceptsInput || mVid.multipleVideos)) ||
      (!mVid?.optional &&
        fVid &&
        !fVid.optional &&
        (fVid.acceptsInput || fVid.multipleVideos));

    if (vidRequired && !videoUpload?.uploadedUrl) {
      missingInputs.push("a video");
    }

    const mAud = selectedModel?.mediaCapabilities?.audio;
    const fAud = formData?.mediaCapabilities?.audio;
    // The fAud second-clause only applies when the model itself doesn't offer optional audio;
    // if the model supports optional audio, fAud.optional=false means "creator disabled it" (not required).
    const audRequired =
      (mAud && !mAud.optional && (mAud.acceptsInput || mAud.multipleAudios)) ||
      (!mAud?.optional &&
        fAud &&
        !fAud.optional &&
        (fAud.acceptsInput || fAud.multipleAudios));

    if (audRequired && !audioUpload?.uploadedUrl) {
      missingInputs.push("audio");
    }

    const mFile = selectedModel?.mediaCapabilities?.file;
    const fFile = formData?.mediaCapabilities?.file;
    // fileRequired: multipleFiles alone is NOT required — it's a mode flag
    // The fFile second-clause only applies when the model itself doesn't offer optional file;
    // if the model supports optional file, fFile.optional=false means "creator disabled it" (not required).
    const fileRequired =
      (mFile &&
        !mFile.optional &&
        (mFile.acceptsInput || mFile.multipleFiles)) ||
      (!mFile?.optional && fFile && !fFile.optional && fFile.acceptsInput);

    if (fileRequired && documentFiles.length === 0) {
      const isMulti = mFile?.multipleFiles || fFile?.multipleFiles;
      missingInputs.push(isMulti ? "at least one document" : "a document");
    }

    if (missingInputs.length > 0) {
      let errorMessage = "This app requires ";
      if (missingInputs.length === 1) {
        errorMessage += missingInputs[0] + ".";
      } else if (missingInputs.length === 2) {
        errorMessage += missingInputs[0] + " and " + missingInputs[1] + ".";
      } else {
        errorMessage +=
          missingInputs.slice(0, -1).join(", ") +
          ", and " +
          missingInputs[missingInputs.length - 1] +
          ".";
      }
      setError(errorMessage);
      return;
    }

    // Cancel any in-progress request
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setIsStreaming(false);
    setOutput("");
    setImageUrl("");
    setImageUrls([]);
    setSelectedImageIndex(0);
    setVideoOutput("");
    setAudioFile(null);
    resetStream(); // clear any stale text from a previous run so the animation shows, not old output

    // Send raw prompts + variable values separately — backend (replaceVariables) substitutes them.
    // This is the secure approach: prompt templates stay on the server for deployed apps.
    // Clamp to single when the creator has disabled multi-input — ensures the payload always
    // matches what is visible in the UI even if the trim effect hasn't flushed yet.
    const effectiveImageUrls = isMultiImageEnabled
      ? uploadedImageUrls
      : uploadedImageUrls.slice(0, 1);
    const effectiveVideoUrls = isMultiVideoEnabled
      ? uploadedVideoUrls
      : uploadedVideoUrls.slice(0, 1);
    const effectiveAudioUrls = isMultiAudioEnabled
      ? uploadedAudioUrls
      : uploadedAudioUrls.slice(0, 1);
    const effectiveDocumentFiles = isMultiFileEnabled
      ? documentFiles
      : documentFiles.slice(0, 1);
    // Image semantic classification — mirrors RentForm.tsx's `imgIsReference`.
    // When the app exposes image as a plain (non-frame) input AND the underlying
    // MODEL treats its own `image` param as a first-frame anchor (e.g. Seedance),
    // even a single uploaded image must go through `images[]` so the backend
    // routes it to `reference_images` instead of the first-frame `image` field —
    // otherwise Seedance rejects it when combined with reference video/audio.
    const testRunModelImgCaps = selectedModel?.mediaCapabilities?.image;
    const testRunAppImgCaps = formData?.mediaCapabilities?.image;
    const imgIsReference =
      !!testRunAppImgCaps?.acceptsInput &&
      !testRunAppImgCaps?.startFrame &&
      !testRunAppImgCaps?.endFrame &&
      !!testRunModelImgCaps?.startFrame;
    const payload = {
      promptRaw: formData.prompt,
      systemPromptRaw: formData.systemprompt,
      negativePromptRaw: formData.negativeprompt,
      promptValues: buildVarValues(formData.promptVariables || []),
      systemValues: buildVarValues(formData.systemVariables || []),
      negativeValues: buildVarValues(formData.negativeVariables || []),
      settingsRaw: formData.settings,
      modelId: formData.model,
      keyRaw: formData.key || "test",
      // Only pass exactly the requested media once to prevent backend duplication.
      // Field names here must match runRapp.ts's ReqData interface exactly.
      //
      // IMPORTANT: never send empty strings for optional fields — the backend's
      // buildReplicateInput uses `??` (nullish coalescing) which treats "" as a
      // real value, causing empty startFrame/endFrame to silently override the
      // actual uploaded image URL with an empty string (dropping the image).
      // Reference images (imgIsReference) always go through `images[]` — even a
      // single one — so the backend can route them to `reference_images` instead
      // of the first-frame `image` field. Otherwise, use the singular `image`
      // field for single images so models like p-video (whose `image` param IS
      // the reference input) receive it as expected.
      ...(effectiveImageUrls.length > 0 && imgIsReference
        ? { images: effectiveImageUrls }
        : effectiveImageUrls.length === 1
          ? { image: effectiveImageUrls[0] }
          : effectiveImageUrls.length > 1
            ? { images: effectiveImageUrls }
            : {}),
      // Only include startFrame/endFrame when they carry a real URL — never send
      // empty strings, which would be treated as truthy by `??` in buildReplicateInput.
      ...(startFrame?.uploadedUrl ? { startFrame: startFrame.uploadedUrl } : {}),
      ...(endFrame?.uploadedUrl ? { endFrame: endFrame.uploadedUrl } : {}),
      ...(effectiveVideoUrls.length === 1 ? { video: effectiveVideoUrls[0] } : {}),
      ...(effectiveVideoUrls.length > 1 ? { videos: effectiveVideoUrls } : {}),
      ...(effectiveAudioUrls.length === 1 ? { audio: effectiveAudioUrls[0] } : {}),
      ...(effectiveAudioUrls.length > 1 ? { audios: effectiveAudioUrls } : {}),

      // Pass the complete AttachedFileEntry object array, exactly matching /generate/ai-chat
      files: effectiveDocumentFiles,

      mediaCapabilities: formData.mediaCapabilities,
    };

    try {
      const jwt = await getJwt();
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(jwt ? { Authorization: `JWT ${jwt}` } : {}),
      };

      // ── TEXT / VISION: SSE streaming via useStreamHandler ──
      if (formData.type === "text" || formData.type === "vision") {
        const res = await makeRequest(`${BACKEND}/api/privateRapps/run/live`, {
          method: "POST",
          body: JSON.stringify(payload),
          headers,
          credentials: "include",
          signal: abortRef.current.signal,
        });
        if (res?.success) {
          setOutput(res.data);
          await handlePurchase(jwt, undefined, undefined, res.usage);
          await refreshUser();
          toast.success("Generated!");
        }
        setIsStreaming(false);
        setLoading(false);
        return;
      }

      // ── IMAGE / AUDIO / VIDEO: direct JSON response ──────────────────────────
      const res = await fetch(`${BACKEND}/api/privateRapps/run/live`, {
        method: "POST",
        body: JSON.stringify(payload),
        headers,
        credentials: "include",
        signal: abortRef.current.signal,
      });
      const data = await res.json();

      // Async generation (Replicate/OpenRouter video, or any Kie modality —
      // image, audio, video are all task-based on Kie). Route the resolved
      // output into the state matching the ACTUAL model type, not always
      // video — async used to mean video exclusively, so `setVideoOutput` was
      // safe unconditionally; Kie broke that assumption.
      if (data?.async && data?.predictionId) {
        const resolved = await pollAsyncResult(data.predictionId, jwt);
        if (!resolved) {
          setLoading(false);
          return;
        }

        if (formData.type === "image") {
          // Mirror the sync image path: blob-convert each URL (provider URLs
          // aren't always directly loadable cross-origin) and keep every
          // output — billing already charged for all of them.
          setSelectedImageIndex(0);
          const converted = await Promise.all(
            resolved.urls.map(async (u) => {
              try {
                const b = await (await fetch(u)).blob();
                return await new Promise<string>((res) => {
                  const r = new FileReader();
                  r.onloadend = () => res(r.result as string);
                  r.readAsDataURL(b);
                });
              } catch {
                return u;
              }
            }),
          );
          setImageUrls(converted);
          setImageUrl(converted[0]);
        } else if (formData.type === "audio") {
          setAudioFile(resolved.url);
          setAudioKey((k) => k + 1);
        } else {
          setVideoOutput(resolved.url);
        }

        toast.success("Generated!");
        setLoading(false);
        await handlePurchase(jwt, resolved.url, undefined, {});
        await refreshUser();
        return;
      }

      // Note: `data?.message` is NOT a failure signal — every successful runRapp
      // response also sets `message: 'Rapp run successfully'`. Only `error` and
      // `success === false` (and a non-2xx status) indicate an actual failure.
      if (!res.ok || data?.error || data?.success === false) {
        const friendly = toFriendlyError(data?.error);
        toast.error(friendly);
        setError(friendly);
        setLoading(false);
        return;
      }

      // Resolve the output data
      const raw = data?.data;
      const isAudio =
        typeof raw === "string" &&
        (raw.startsWith("data:audio/") ||
          (raw.startsWith("http") &&
            /\.(mp3|wav|ogg|flac|aac|webm)(\?|$)/i.test(raw)));
      const resolved =
        typeof raw === "string"
          ? raw
          : (raw?.result ??
            raw?.Url ??
            raw?.text ??
            (raw != null ? JSON.stringify(raw) : ""));

      if (formData.type === "image") {
        const imgUrl = raw?.Url || raw;
        // Multi-output: backend includes `urls` (every returned image) when
        // there's more than one; falls back to the single imgUrl otherwise —
        // no behavior change for any model that still returns one image.
        const allUrls: string[] =
          Array.isArray(data?.urls) && data.urls.length > 0 ? data.urls : imgUrl ? [imgUrl] : [];
        setSelectedImageIndex(0);
        if (allUrls.length > 0) {
          // Blob-convert each URL to a data-URI (same reason the single-image
          // path already did this — provider URLs aren't always directly
          // loadable cross-origin), fall back to the raw URL per-item on failure.
          const converted = await Promise.all(
            allUrls.map(async (u) => {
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
          setImageUrls(converted);
          setImageUrl(converted[0]);
        }
      } else if (isAudio) {
        setAudioFile(resolved);
        setAudioKey((k) => k + 1);
        setOutput("");
      } else {
        setOutput(resolved);
      }

      const vUrl =
        typeof raw === "string"
          ? raw
          : raw?.Url || raw?.["0"] || (Array.isArray(raw) ? raw[0] : undefined);
      if (vUrl && formData.type === "video") setVideoOutput(vUrl);
      const aUrl =
        raw?.audioUrl || raw?.Url || (isAudio ? resolved : undefined);
      if (aUrl && !isAudio) {
        setAudioFile(aUrl);
        setAudioKey((k) => k + 1);
      }

      toast.success("Generated!");
      setLoading(false);
      await handlePurchase(
        jwt,
        vUrl,
        aUrl || (isAudio ? resolved : undefined),
        {},
      );
      await refreshUser();
    } catch (err: any) {
      if (err?.name === "AbortError") return;
      const friendly = toFriendlyError(err?.message);
      toast.error(friendly);
      setError(friendly);
    } finally {
      setLoading(false);
      setIsStreaming(false);
    }
  };

  // ── Purchase — exact MultiGenChatbot pattern ─────────────────────────────────
  const handlePurchase = async (
    jwt: string | undefined,
    vUrl?: string,
    aUrl?: string,
    streamUsage?: Record<string, number>,
  ) => {
    // Deduction is handled SERVER-SIDE by /api/privateRapps/run/live now — the
    // charge happens in the same request that produced the output, so the client
    // no longer calls a deduction endpoint it could skip to run for free. The
    // caller refreshes the balance after this returns.
    return;
  };

  // Fresh /meapi through the shared UserContext query (updates `user` everywhere).
  const refreshUser = async () => {
    await refreshContextUser?.();
  };

  const copyOutput = () => {
    if (!output) return;
    navigator.clipboard
      .writeText(output.replace(/[#*_`>-]/g, "").replace(/\n{2,}/g, "\n"))
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
  };

  // ── Image output actions — same handlers/UX as the AI app's live page (RentForm) ──
  // The image download/share should act on — the currently selected gallery
  // thumbnail when there are multiple outputs, else the single image (unchanged).
  const activeImageUrl =
    imageUrls.length > 1 ? (imageUrls[selectedImageIndex] ?? imageUrls[0]) : imageUrl;

  const handleDownloadImage = async () => {
    if (!activeImageUrl) return;
    try {
      const response = await fetch(activeImageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const format =
        formData.settings?.output_format ||
        getDefaultOutputFormat(selectedModel);
      link.href = url;
      link.download = `output.${format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Download failed.");
    }
  };

  const handleShareImage = async () => {
    if (!activeImageUrl) return;
    try {
      const response = await fetch(activeImageUrl);
      const blob = await response.blob();
      const file = new File([blob], "shared-image.jpg", { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Check this out!",
          text: "Here's the image I generated.",
        });
      } else {
        toast.error("Sharing not supported on this browser.");
      }
    } catch {}
  };

  // ── Video output actions — same handlers/UX as the AI app's live page (RentForm) ──
  const handleDownloadVideo = async () => {
    if (!videoOutput) return;
    try {
      const response = await fetch(videoOutput);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "downloaded-video.mp4";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Failed to download video");
    }
  };

  const handleShareVideo = async () => {
    if (!videoOutput) return;
    try {
      const response = await fetch(videoOutput);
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
    } catch {}
  };

  // ── Audio output actions — same handlers/UX as the AI app's live page (RentForm) ──
  const handleDownloadAudio = async () => {
    if (!audioFile) {
      toast.error("No audio file available to download");
      return;
    }
    try {
      let downloadUrl = audioFile;
      let blob: Blob | undefined;
      if (audioFile.startsWith("blob:") || audioFile.startsWith("http")) {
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
      setTimeout(() => {
        document.body.removeChild(link);
        if (downloadUrl.startsWith("blob:"))
          window.URL.revokeObjectURL(downloadUrl);
      }, 100);
    } catch {
      toast.error("Failed to download audio");
    }
  };

  const handleShareAudio = async () => {
    if (!audioFile) {
      toast.error("No audio file available to share");
      return;
    }
    try {
      if (navigator.share) {
        const response = await fetch(audioFile);
        const blob = await response.blob();
        const file = new File([blob], "audio-output.wav", {
          type: "audio/wav",
        });
        await navigator.share({
          title: "Audio Output",
          text: `Check out this audio generated by ${formData.modelName}`,
          files: [file],
        });
      } else {
        await navigator.clipboard.writeText(audioFile);
        toast.success("Audio link copied to clipboard");
      }
    } catch (error: any) {
      if (error?.name !== "AbortError") toast.error("Failed to share audio");
    }
  };

  const isRunning = loading || isStreaming;
  const hasOutput = output || imageUrl || videoOutput || audioFile;

  const isPromptActive = selectedModel?.enablePrompt !== false;
  const isSystemActive = !!selectedModel?.systemprompt;
  const isNegativeActive = !!selectedModel?.negativeprompt;

  const activePromptText = [
    isPromptActive ? formData.prompt || "" : "",
    isSystemActive ? formData.systemprompt || "" : "",
    isNegativeActive ? formData.negativeprompt || "" : "",
  ].join(" ");

  // All $$variables across all active prompt fields (deduped by identifier and strictly validated against actual prompt text)
  const allVars = [
    ...(isPromptActive ? formData.promptVariables || [] : []),
    ...(isSystemActive ? formData.systemVariables || [] : []),
    ...(isNegativeActive ? formData.negativeVariables || [] : []),
  ]
    .filter(
      (v) =>
        v &&
        v.identifier &&
        v.name &&
        v.name.trim() !== "" &&
        activePromptText.includes(v.name),
    )
    .filter(
      (v, i, a) => a.findIndex((x) => x.identifier === v.identifier) === i,
    );

  // Update variable value (for test run inputs)
  const updateVar = (id: string, val: any) => {
    const upd = (vars: Variable[]) =>
      vars.map((v) => (v.identifier === id ? { ...v, value: val } : v));
    setFormData((p: any) => ({
      ...p,
      promptVariables: upd(p.promptVariables || []),
      systemVariables: upd(p.systemVariables || []),
      negativeVariables: upd(p.negativeVariables || []),
    }));
  };

  // Update variable metadata (display name, type, options, allowMultiple)
  const updateVarMeta = (id: string, patch: Partial<Variable>) => {
    const upd = (vars: Variable[]) =>
      vars.map((v) => (v.identifier === id ? { ...v, ...patch } : v));
    setFormData((p: any) => ({
      ...p,
      promptVariables: upd(p.promptVariables || []),
      systemVariables: upd(p.systemVariables || []),
      negativeVariables: upd(p.negativeVariables || []),
    }));
  };

  const toggleEdit = (id: string) =>
    setEditingVar((prev) => (prev === id ? null : id));

  // Image / video / audio outputs render through their own cards (matching the AI app's live
  // page) — only text/vision streams go through MessageList, which is what mockMessages feeds.
  const mockMessages: Message[] = useMemo(() => {
    const msgs: Message[] = [];
    const isTextLike = formData.type === "text" || formData.type === "vision";
    const content = isTextLike ? output || streamOutput : "";

    if (isTextLike && (content || isStreaming)) {
      msgs.push({
        role: "assistant",
        content,
        type: (formData.type === "vision" ? "text" : formData.type) as any,
        modelName: formData.modelName,
        timestamp: Date.now(),
      });
    }

    return msgs;
  }, [formData.type, formData.modelName, output, streamOutput, isStreaming]);

  const isMissingRequiredInput = useMemo(() => {
    // 1. Prompt
    const noPrompt =
      selectedModel?.systemprompt === false &&
      selectedModel?.enablePrompt === false &&
      selectedModel?.negativeprompt === false;
    if (!noPrompt && !formData.prompt.trim()) return true;

    // 2. Image
    const mImg = selectedModel?.mediaCapabilities?.image;
    const fImg = formData?.mediaCapabilities?.image;
    // multipleImages is a mode flag, not required on its own for formData
    // The fImg second-clause only applies when the model itself doesn't offer optional image;
    // if the model supports optional image, fImg.optional=false means "creator disabled it" (not required).
    const imgRequired =
      (mImg &&
        !mImg.optional &&
        (mImg.acceptsInput ||
          mImg.multipleImages ||
          mImg.startFrame ||
          mImg.endFrame)) ||
      (!mImg?.optional &&
        fImg &&
        !fImg.optional &&
        (fImg.acceptsInput || fImg.startFrame || fImg.endFrame));

    if (imgRequired) {
      const hasAnyFrameOrImage =
        uploadedImageUrls.length > 0 ||
        !!startFrame?.uploadedUrl ||
        !!endFrame?.uploadedUrl;
      if (!hasAnyFrameOrImage) return true;
    }

    // 3. Video
    const mVid = selectedModel?.mediaCapabilities?.video;
    const fVid = formData?.mediaCapabilities?.video;
    // The fVid second-clause only applies when the model itself doesn't offer optional video;
    // if the model supports optional video, fVid.optional=false means "creator disabled it" (not required).
    const vidRequired =
      (mVid && !mVid.optional && (mVid.acceptsInput || mVid.multipleVideos)) ||
      (!mVid?.optional &&
        fVid &&
        !fVid.optional &&
        (fVid.acceptsInput || fVid.multipleVideos));

    if (vidRequired && !videoUpload?.uploadedUrl) return true;

    // 4. File
    const mFile = selectedModel?.mediaCapabilities?.file;
    const fFile = formData?.mediaCapabilities?.file;
    // multipleFiles is a mode flag, not required on its own for formData
    // The fFile second-clause only applies when the model itself doesn't offer optional file;
    // if the model supports optional file, fFile.optional=false means "creator disabled it" (not required).
    const fileRequired =
      (mFile &&
        !mFile.optional &&
        (mFile.acceptsInput || mFile.multipleFiles)) ||
      (!mFile?.optional && fFile && !fFile.optional && fFile.acceptsInput);

    if (fileRequired && documentFiles.length === 0) return true;

    // 5. Audio
    const mAud = selectedModel?.mediaCapabilities?.audio;
    const fAud = formData?.mediaCapabilities?.audio;
    // The fAud second-clause only applies when the model itself doesn't offer optional audio;
    // if the model supports optional audio, fAud.optional=false means "creator disabled it" (not required).
    const audRequired =
      (mAud && !mAud.optional && (mAud.acceptsInput || mAud.multipleAudios)) ||
      (!mAud?.optional &&
        fAud &&
        !fAud.optional &&
        (fAud.acceptsInput || fAud.multipleAudios));

    if (audRequired && !audioUpload?.uploadedUrl) return true;

    return false;
  }, [
    selectedModel,
    formData,
    uploadedImageUrls,
    startFrame,
    endFrame,
    videoUpload,
    documentFiles,
    audioUpload,
  ]);

  return (
    <>
      {/* Card — flex-col, full height, internal scrolling */}
      <div className="flex-1 min-h-0 min-w-0 flex flex-col w-full rounded-2xl border border-border bg-card overflow-hidden">
        {/* ── Header ── */}
        <div className="flex-shrink-0 flex items-center justify-between md:px-4 py-3 border-b border-border/60 bg-background/40">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${isRunning ? "bg-primary animate-ping" : hasOutput ? "bg-status-success" : "bg-muted-foreground/30"}`}
              />
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${isRunning ? "bg-primary" : hasOutput ? "bg-status-success" : "bg-muted-foreground/30"}`}
              />
            </span>
            <span className="text-[11px] font-black tracking-widest uppercase text-muted-foreground">
              {isRunning ? "Generating…" : hasOutput ? "Output" : "Live Test"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {formData.modelName && (
              <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary border border-border flex-shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50" />
                <span className="text-[11px] font-medium text-muted-foreground truncate max-w-[130px]">
                  {formData.modelName}
                </span>
              </div>
            )}
            {hasOutput && output && (
              <div className="flex items-center gap-1">
                <button
                  onClick={copyOutput}
                  className="h-7 w-7 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-all"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-status-success" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Scrollable Content Area ── */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar min-h-0 w-full min-w-0 flex flex-col">
          {/* ── Variable inputs ── */}
          {allVars.length > 0 && (
            <div className="border-b border-border/60">
              {/* Section header */}
              <div className="flex items-center justify-between px-4 pt-3 pb-2">
                <div className="flex items-center gap-1.5">
                  <Hash className="w-3 h-3 text-muted-foreground" />
                  <span className="text-[10px] font-black tracking-widest uppercase text-muted-foreground">
                    Variables
                  </span>
                </div>
                <span className="text-[10px] text-muted-foreground">
                  {allVars.length}
                </span>
              </div>

              {/* Variable rows — value input + inline edit on pencil click */}
              <div className="px-3 pb-3 space-y-1">
                {allVars.map((v) => {
                  const isEditing = editingVar === v.identifier;
                  const isMulti = v.allowMultiple === true;
                  const selected: string[] =
                    v.type === "select"
                      ? isMulti
                        ? Array.isArray(v.value)
                          ? v.value
                          : v.value
                            ? [v.value]
                            : []
                        : v.value
                          ? [v.value]
                          : []
                      : [];

                  const toggleChip = (opt: string) => {
                    if (isMulti) {
                      const next = selected.includes(opt)
                        ? selected.filter((x) => x !== opt)
                        : [...selected, opt];
                      updateVar(v.identifier, next);
                    } else {
                      updateVar(v.identifier, selected[0] === opt ? "" : opt);
                    }
                  };

                  return (
                    <div
                      key={v.identifier}
                      className="overflow-hidden transition-all group"
                    >
                      {/* ── Main row ── */}
                      <div className="flex flex-col gap-1.5 px-3 py-2">
                        <div className="flex items-center justify-between">
                          <span
                            className="text-xs font-bold text-foreground flex items-center gap-1.5"
                            title={v.displayName || v.name}
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                            {v.displayName || v.name}
                          </span>

                          {/* Edit toggle */}
                          <button
                            type="button"
                            onClick={() => toggleEdit(v.identifier)}
                            className={`flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-md transition-all ${
                              isEditing
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:text-foreground hover:bg-secondary/80"
                            }`}
                            title="Edit label, type & options"
                          >
                            {isEditing ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <Pencil className="w-3 h-3" />
                            )}
                          </button>
                        </div>

                        {/* Value control */}
                        <div>
                          {v.type === "select" && v.options?.length ? (
                            <div className="flex flex-wrap gap-1.5 min-w-0">
                              {v.options.map((opt, i) => {
                                const active = selected.includes(opt);
                                return (
                                  <button
                                    key={i}
                                    type="button"
                                    onClick={() => toggleChip(opt)}
                                    className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${
                                      active
                                        ? "bg-primary text-primary-foreground border-primary shadow-[0_0_12px_hsl(var(--primary)_/_0.2)]"
                                        : "bg-background border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                );
                              })}
                            </div>
                          ) : v.type === "boolean" ? (
                            <button
                              type="button"
                              onClick={() => updateVar(v.identifier, !v.value)}
                              className={`relative inline-flex h-6 w-11 rounded-full border-2 transition-all flex-shrink-0 ${
                                v.value
                                  ? "bg-primary border-primary"
                                  : "bg-background border-border"
                              }`}
                            >
                              <span
                                className={`absolute top-[1px] left-[1px] w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${v.value ? "translate-x-5" : "translate-x-0"}`}
                              />
                            </button>
                          ) : (
                            <input
                              type={v.type === "number" ? "number" : "text"}
                              value={v.value || ""}
                              placeholder={
                                v.placeholder ||
                                `Enter value for ${v.displayName}…`
                              }
                              onChange={(e) =>
                                updateVar(v.identifier, e.target.value)
                              }
                              className="w-full h-10 px-4 rounded-full bg-background border border-border text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-muted-foreground transition-colors shadow-sm"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* ── Variable Edit Modal ── */}
              {editingVar &&
                allVars.find((v) => v.identifier === editingVar) &&
                (() => {
                  const v = allVars.find((v) => v.identifier === editingVar)!;
                  return (
                    <div
                      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm"
                      onClick={() => setEditingVar(null)}
                    >
                      <div
                        className="w-full max-w-md bg-card border border-border rounded-xl shadow-2xl overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="px-5 py-4 border-b border-border flex items-center justify-between bg-secondary/30">
                          <h3 className="text-sm font-bold text-foreground">
                            Edit Variable
                          </h3>
                          <button
                            onClick={() => setEditingVar(null)}
                            className="w-6 h-6 flex items-center justify-center text-muted-foreground hover:text-foreground rounded-full hover:bg-secondary transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="p-5 max-h-[80vh] overflow-y-auto overflow-x-hidden">
                          <div className="flex flex-col gap-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                              {/* Label */}
                              <div className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">
                                  Label
                                </label>
                                <input
                                  type="text"
                                  value={v.displayName}
                                  onChange={(e) =>
                                    updateVarMeta(v.identifier, {
                                      displayName: e.target.value,
                                    })
                                  }
                                  className="w-full h-10 px-4 rounded-full border border-border bg-background text-sm text-foreground focus:outline-none focus:border-muted-foreground transition-colors shadow-sm"
                                />
                              </div>
                              {/* Data Type */}
                              <div className="flex flex-col gap-1.5">
                                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">
                                  Data Type
                                </label>
                                <select
                                  value={v.type}
                                  onChange={(e) =>
                                    updateVarMeta(v.identifier, {
                                      type: e.target.value as Variable["type"],
                                    })
                                  }
                                  className="w-full h-10 px-4 rounded-full border border-border bg-background text-sm text-foreground focus:outline-none focus:border-muted-foreground transition-colors shadow-sm cursor-pointer appearance-none"
                                >
                                  <option value="string">Text</option>
                                  <option value="number">Number</option>
                                  <option value="boolean">Toggle</option>
                                  <option value="select">Select</option>
                                </select>
                              </div>
                            </div>

                            {/* Placeholder */}
                            <div className="flex flex-col gap-1.5">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">
                                Placeholder
                              </label>
                              <input
                                type="text"
                                value={v.placeholder || ""}
                                onChange={(e) =>
                                  updateVarMeta(v.identifier, {
                                    placeholder: e.target.value,
                                  })
                                }
                                placeholder={`e.g. Enter ${v.displayName}`}
                                className="w-full h-10 px-4 rounded-full border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-muted-foreground transition-colors shadow-sm"
                              />
                            </div>

                            {/* Description */}
                            <div className="flex flex-col gap-1.5">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">
                                Description
                              </label>
                              <input
                                type="text"
                                value={v.description || ""}
                                onChange={(e) =>
                                  updateVarMeta(v.identifier, {
                                    description: e.target.value,
                                  })
                                }
                                placeholder="Explain what this variable is used for"
                                className="w-full h-10 px-4 rounded-full border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-muted-foreground transition-colors shadow-sm"
                              />
                            </div>

                            {/* Select-specific: options + multi toggle */}
                            {v.type === "select" && (
                              <div className="space-y-2">
                                <div className="flex flex-wrap gap-1.5 items-center">
                                  {(v.options || []).map((opt, i) => (
                                    <div
                                      key={i}
                                      className="flex items-center gap-0.5 bg-secondary border border-border rounded-lg pl-2 pr-0.5 h-7"
                                    >
                                      <input
                                        type="text"
                                        value={opt}
                                        onChange={(e) => {
                                          const opts = [...(v.options || [])];
                                          opts[i] = e.target.value;
                                          updateVarMeta(v.identifier, {
                                            options: opts,
                                          });
                                        }}
                                        className="bg-transparent text-xs text-foreground focus:outline-none"
                                        style={{
                                          width: `${Math.max(36, opt.length * 7)}px`,
                                        }}
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateVarMeta(v.identifier, {
                                            options: (v.options || []).filter(
                                              (_, j) => j !== i,
                                            ),
                                          })
                                        }
                                        className="w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors rounded text-xs flex-shrink-0"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </div>
                                  ))}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateVarMeta(v.identifier, {
                                        options: [...(v.options || []), ""],
                                      })
                                    }
                                    className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground border border-dashed border-border rounded-lg transition-all"
                                  >
                                    + option
                                  </button>
                                </div>
                                {/* Multi-select toggle */}
                                <div
                                  className="flex items-center gap-2 cursor-pointer pt-2"
                                  onClick={() =>
                                    updateVarMeta(v.identifier, {
                                      allowMultiple: !v.allowMultiple,
                                    })
                                  }
                                >
                                  <div
                                    className={`relative inline-flex h-4 w-7 rounded-full border transition-all ${
                                      v.allowMultiple
                                        ? "bg-primary border-primary"
                                        : "bg-secondary border-border"
                                    }`}
                                  >
                                    <span
                                      className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white shadow transition-transform ${v.allowMultiple ? "translate-x-3" : "translate-x-0"}`}
                                    />
                                  </div>
                                  <span className="text-[10px] text-muted-foreground">
                                    {v.allowMultiple
                                      ? "Multi-select"
                                      : "Single select"}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
            </div>
          )}

          {/* ── Image upload section ── */}
          {(() => {
            const imgCaps = formData?.mediaCapabilities?.image;
            const modelImgCaps = selectedModel?.mediaCapabilities?.image;

            // Enabled ONLY if model requires it OR creator explicitly enabled it (via acceptsInput OR optional toggle).
            // multipleImages does NOT control visibility — only upload count.
            const mImgRequired =
              modelImgCaps &&
              !modelImgCaps?.optional &&
              (modelImgCaps?.acceptsInput ||
                modelImgCaps?.multipleImages ||
                modelImgCaps?.startFrame ||
                modelImgCaps?.endFrame);
            const isImageOptedIn = imgCaps?.optional === true || (imgCaps?.optional === undefined && (!!imgCaps?.acceptsInput || !!imgCaps?.startFrame || !!imgCaps?.endFrame || !!imgCaps?.multipleImages));
            const isImageEnabled = mImgRequired || isImageOptedIn;
            if (!isImageEnabled) return null;

            const hasAlternatives = !!(
              modelImgCaps?.multipleImages ||
              modelImgCaps?.startFrame ||
              modelImgCaps?.endFrame
            );

            // Rules:
            const maxInputLimit =
              formData.mediaCapabilities?.image?.maxInputImages ||
              selectedModel?.mediaCapabilities?.image?.maxInputImages ||
              2;
            const isEffectivelySingle = maxInputLimit === 1;

            // showMulti: only when multipleImages IS checked AND max > 1
            const showMulti = !!imgCaps?.multipleImages && !isEffectivelySingle;
            const showStart = !!imgCaps?.startFrame;
            const showEnd = !!imgCaps?.endFrame;

            // showSingle: only show if no other specific image inputs (multi, start, end) are active
            const showSingle = !showMulti && !showStart && !showEnd;

            // If nothing is selected, show nothing
            const hasAnyUploader =
              showSingle || showMulti || showStart || showEnd;
            if (!hasAnyUploader) return null;

            return (
              <div className="md:px-4 py-2.5 border-b border-border/60 space-y-2">
                {/* Single Image Uploader — only when multipleImages is NOT checked */}
                {showSingle && (
                  <>
                    <input
                      ref={imgRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        if (files.length) addImages(files, undefined, 1);
                        if (imgRef.current) imgRef.current.value = "";
                      }}
                      className="hidden"
                    />
                    {images.length > 0 ? (
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg overflow-hidden border border-border flex-shrink-0 relative group">
                          <NextImage
                            src={images[0]?.localPreview || images[0]?.uploadedUrl || ""}
                            alt="input"
                            width={32}
                            height={32}
                            className="w-full h-full object-cover"
                          />
                          {images[0]?.status === "uploading" && (
                            <div className="absolute inset-0 bg-background/50 flex items-center justify-center">
                              <Loader2 className="w-4 h-4 animate-spin" />
                            </div>
                          )}
                        </div>
                        <span className="text-xs text-foreground flex-1">
                          {images[0]?.status === "uploading"
                            ? "Uploading..."
                            : "Reference image ready"}
                        </span>
                        <button
                          onClick={() => removeImage(0)}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => imgRef.current?.click()}
                        disabled={isAnyUploading}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background text-xs text-white transition-all"
                      >
                        <Upload className="w-3.5 h-3.5 text-white" />
                        Upload image input
                      </button>
                    )}
                  </>
                )}

                {/* Multi Image Uploader */}
                {showMulti && (
                  <>
                    <input
                      ref={multiImgRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        if (!files.length) return;
                        const maxLimit =
                          formData.mediaCapabilities?.image?.maxInputImages ||
                          selectedModel?.mediaCapabilities?.image
                            ?.maxInputImages ||
                          2;
                        const allowedRemaining = maxLimit - images.length;
                        if (files.length > allowedRemaining) {
                          toast.error(
                            `You can only upload up to ${maxLimit} images total.`,
                          );
                          addImages(
                            files.slice(0, Math.max(0, allowedRemaining)),
                            undefined,
                            maxLimit,
                          );
                        } else {
                          addImages(files, undefined, maxLimit);
                        }
                        if (multiImgRef.current) multiImgRef.current.value = "";
                      }}
                      className="hidden"
                    />
                    {images.length ? (
                      <div className="flex flex-col gap-2">
                        <div className="flex gap-1.5 flex-wrap">
                          {images.map((img, i: number) => (
                            <div
                              key={i}
                              className="relative w-8 h-8 rounded-lg overflow-hidden border border-border flex-shrink-0 group"
                            >
                              <NextImage
                                src={img.localPreview || img.uploadedUrl || ""}
                                alt={`img${i}`}
                                width={32}
                                height={32}
                                className="w-full h-full object-cover"
                              />
                              {img.status === "uploading" && (
                                <div className="absolute inset-0 bg-background/50 flex items-center justify-center">
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                </div>
                              )}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeImage(i);
                                }}
                                className="absolute top-0 right-0 bg-black/60 hover:bg-black/80 rounded-bl text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center w-4 h-4"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          ))}
                          {images.length <
                            (formData.mediaCapabilities?.image
                              ?.maxInputImages ||
                              selectedModel?.mediaCapabilities?.image
                                ?.maxInputImages ||
                              2) && (
                            <button
                              onClick={() => multiImgRef.current?.click()}
                              disabled={isAnyUploading}
                              className="w-8 h-8 rounded-lg border border-dashed border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors bg-background flex-shrink-0"
                            >
                              <Upload className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-xs text-foreground flex-1">
                            {images.length} image
                            {images.length > 1 ? "s" : ""} ready
                          </span>
                          <button
                            onClick={clearImages}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => multiImgRef.current?.click()}
                        disabled={isAnyUploading}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background text-xs text-white transition-all"
                      >
                        <Upload className="w-3.5 h-3.5 text-white" />
                        Upload multiple images
                      </button>
                    )}
                  </>
                )}

                {/* First Frame Uploader */}
                {showStart && (
                  <>
                    <input
                      ref={startFrameRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          setStartFrameImage(e.target.files[0]);
                        }
                        if (startFrameRef.current)
                          startFrameRef.current.value = "";
                      }}
                      className="hidden"
                    />
                    {startFrame ? (
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg overflow-hidden border border-border flex-shrink-0 relative">
                          <NextImage
                            unoptimized
                            src={
                              startFrame.localPreview ||
                              startFrame.uploadedUrl ||
                              ""
                            }
                            alt="first frame"
                            width={32}
                            height={32}
                            className="w-full h-full object-cover"
                          />
                          {startFrame.status === "uploading" && (
                            <div className="absolute inset-0 bg-background/50 flex items-center justify-center">
                              <Loader2 className="w-4 h-4 animate-spin" />
                            </div>
                          )}
                        </div>
                        <span className="text-xs text-foreground flex-1">
                          {startFrame.status === "uploading"
                            ? "Uploading..."
                            : "First frame ready"}
                        </span>
                        <button
                          onClick={clearStartFrame}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => startFrameRef.current?.click()}
                        disabled={isAnyUploading}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background text-xs text-white transition-all mt-2"
                      >
                        <Upload className="w-3.5 h-3.5 text-white" />
                        Upload first frame
                      </button>
                    )}
                  </>
                )}

                {/* Last Frame Uploader */}
                {showEnd && (
                  <>
                    <input
                      ref={endFrameRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          setEndFrameImage(e.target.files[0]);
                        }
                        if (endFrameRef.current) endFrameRef.current.value = "";
                      }}
                      className="hidden"
                    />
                    {endFrame ? (
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg overflow-hidden border border-border flex-shrink-0 relative">
                          <NextImage
                            unoptimized
                            src={
                              endFrame.localPreview ||
                              endFrame.uploadedUrl ||
                              ""
                            }
                            alt="last frame"
                            width={32}
                            height={32}
                            className="w-full h-full object-cover"
                          />
                          {endFrame.status === "uploading" && (
                            <div className="absolute inset-0 bg-background/50 flex items-center justify-center">
                              <Loader2 className="w-4 h-4 animate-spin" />
                            </div>
                          )}
                        </div>
                        <span className="text-xs text-foreground flex-1">
                          {endFrame.status === "uploading"
                            ? "Uploading..."
                            : "Last frame ready"}
                        </span>
                        <button
                          onClick={clearEndFrame}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => endFrameRef.current?.click()}
                        disabled={isAnyUploading}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background text-xs text-white transition-all mt-2"
                      >
                        <Upload className="w-3.5 h-3.5 text-white" />
                        Upload last frame
                      </button>
                    )}
                  </>
                )}
              </div>
            );
          })()}

          {/* ── Video upload ── */}
          {(() => {
            const vidCaps = formData?.mediaCapabilities?.video;
            const modelVidCaps = selectedModel?.mediaCapabilities?.video;

            // Visibility depends ONLY on acceptsInput or optional being enabled, not multipleVideos
            const mVidRequired =
              modelVidCaps &&
              !modelVidCaps?.optional &&
              (modelVidCaps?.acceptsInput || modelVidCaps?.multipleVideos);
            const isVideoOptedIn = vidCaps?.optional === true || (vidCaps?.optional === undefined && (!!vidCaps?.acceptsInput || !!vidCaps?.multipleVideos));
            const isVideoEnabled = mVidRequired || isVideoOptedIn;
            if (!isVideoEnabled) return null;

            const maxLimitVid =
              formData?.mediaCapabilities?.video?.maxInputVideos ||
              selectedModel?.mediaCapabilities?.video?.maxInputVideos ||
              2;
            const isVidSingle = maxLimitVid === 1;

            // showMulti: only when multipleVideos IS checked AND max > 1
            const showMultiVid = !!vidCaps?.multipleVideos && !isVidSingle;
            // showSingle: show whenever video is enabled and not multi
            const showSingleVid = !showMultiVid;

            const hasAnyVidUploader = showSingleVid || showMultiVid;
            if (!hasAnyVidUploader) return null;

            return (
              <div className="md:px-4 py-2.5 border-b border-border/60 space-y-2">
                {/* Single Video Uploader */}
                {showSingleVid && (
                  <>
                    <input
                      ref={vidRef}
                      type="file"
                      accept="video/*"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          setVideoFile(e.target.files[0]);
                        }
                        if (vidRef.current) vidRef.current.value = "";
                      }}
                      className="hidden"
                    />
                    {videoUpload ? (
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg overflow-hidden border border-border flex-shrink-0 bg-secondary flex items-center justify-center relative">
                          <Volume2 className="w-4 h-4 text-muted-foreground" />
                          {videoUpload.status === "uploading" && (
                            <div className="absolute inset-0 bg-background/50 flex items-center justify-center">
                              <Loader2 className="w-4 h-4 animate-spin" />
                            </div>
                          )}
                        </div>
                        <span className="text-xs text-foreground flex-1">
                          {videoUpload.status === "uploading"
                            ? "Uploading..."
                            : "Video ready"}
                        </span>
                        <button
                          onClick={() =>
                            videoUpload && removeVideo(videoUpload._abortKey)
                          }
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => vidRef.current?.click()}
                        disabled={isAnyUploading}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background text-xs text-white transition-all"
                      >
                        <Upload className="w-3.5 h-3.5 text-white" />
                        Upload video input
                      </button>
                    )}
                  </>
                )}

                {/* Multi video uploader */}
                {showMultiVid && (
                  <>
                    <input
                      ref={multiVidRef}
                      type="file"
                      accept="video/*"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        if (!files.length) return;
                        const maxLimit =
                          formData.mediaCapabilities?.video?.maxInputVideos ||
                          selectedModel?.mediaCapabilities?.video
                            ?.maxInputVideos ||
                          2;
                        const allowedRemaining = maxLimit - videos.length;
                        if (files.length > allowedRemaining) {
                          toast.error(
                            `You can only upload up to ${maxLimit} videos total.`,
                          );
                          addVideos(
                            files.slice(0, Math.max(0, allowedRemaining)),
                            undefined,
                            maxLimit,
                          );
                        } else {
                          addVideos(files, undefined, maxLimit);
                        }
                        if (multiVidRef.current) multiVidRef.current.value = "";
                      }}
                      className="hidden"
                    />
                    {videos.length ? (
                      <div className="flex flex-col gap-2">
                        <div className="flex gap-1.5 flex-wrap">
                          {videos.map((vid, i: number) => (
                            <div
                              key={vid._abortKey ?? i}
                              className="relative w-8 h-8 rounded-lg overflow-hidden border border-border flex-shrink-0 group bg-secondary"
                            >
                              <video
                                src={vid.localPreview}
                                className="w-full h-full object-cover"
                                muted
                              />
                              {vid.status === "uploading" && (
                                <div className="absolute inset-0 bg-background/50 flex items-center justify-center">
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                </div>
                              )}
                              <button
                                onClick={(e) => {
                                   e.stopPropagation();
                                  removeVideo(i);
                                }}
                                className="absolute top-0 right-0 bg-black/60 hover:bg-black/80 rounded-bl text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center w-4 h-4"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          ))}
                          {videos.length <
                            (formData.mediaCapabilities?.video
                              ?.maxInputVideos ||
                              selectedModel?.mediaCapabilities?.video
                                ?.maxInputVideos ||
                              2) && (
                            <button
                              onClick={() => multiVidRef.current?.click()}
                              disabled={isAnyUploading}
                              className="w-8 h-8 rounded-lg border border-dashed border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors bg-background flex-shrink-0"
                            >
                              <Upload className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-xs text-foreground flex-1">
                            {videos.length} video
                            {videos.length > 1 ? "s" : ""} ready
                          </span>
                          <button
                            onClick={() => trimVideos(0)}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => multiVidRef.current?.click()}
                        disabled={isAnyUploading}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background text-xs text-white transition-all"
                      >
                        <Upload className="w-3.5 h-3.5 text-white" />
                        Upload multiple videos
                      </button>
                    )}
                  </>
                )}
              </div>
            );
          })()}

          {/* ── Audio upload ── */}
          {(() => {
            const audCaps = formData?.mediaCapabilities?.audio;
            const modelAudCaps = selectedModel?.mediaCapabilities?.audio;

            const mAudRequired =
              modelAudCaps &&
              !modelAudCaps?.optional &&
              (modelAudCaps?.acceptsInput || modelAudCaps?.multipleAudios);
            const isAudioOptedIn =
              audCaps?.optional === true ||
              (audCaps?.optional === undefined &&
                (!!audCaps?.acceptsInput || !!audCaps?.multipleAudios));
            const isAudioEnabled = mAudRequired || isAudioOptedIn;
            if (!isAudioEnabled) return null;

            const maxLimitAud =
              formData?.mediaCapabilities?.audio?.maxInputAudios ||
              selectedModel?.mediaCapabilities?.audio?.maxInputAudios ||
              2;
            const isAudSingle = maxLimitAud === 1;

            // showMulti: only when multipleAudios IS checked AND max > 1
            const showMultiAud = !!audCaps?.multipleAudios && !isAudSingle;
            const showSingleAud = !showMultiAud;

            const hasAnyAudUploader = showSingleAud || showMultiAud;
            if (!hasAnyAudUploader) return null;

            return (
              <div className="md:px-4 py-2.5 border-b border-border/60 space-y-2">
                {/* Single Audio Uploader */}
                {showSingleAud && (
                  <>
                    <input
                      ref={audioRef}
                      type="file"
                      accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/x-m4a"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          // The native file picker's `accept` filter is unreliable
                          // across browsers/OSes (e.g. can surface video files) —
                          // re-validate here.
                          if (!file.type.startsWith("audio/")) {
                            toast.error(`"${file.name}" is not an audio file.`);
                          } else {
                            setAudioFileInput(file);
                          }
                        }
                        if (audioRef.current) audioRef.current.value = "";
                      }}
                      className="hidden"
                    />
                    {audioUpload ? (
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg overflow-hidden border border-border flex-shrink-0 bg-secondary flex items-center justify-center relative">
                          <Music className="w-4 h-4 text-muted-foreground" />
                          {audioUpload.status === "uploading" && (
                            <div className="absolute inset-0 bg-background/50 flex items-center justify-center">
                              <Loader2 className="w-4 h-4 animate-spin" />
                            </div>
                          )}
                        </div>
                        <span className="text-xs text-foreground flex-1">
                          {audioUpload.status === "uploading"
                            ? "Uploading..."
                            : "Audio ready"}
                        </span>
                        <button
                          onClick={() =>
                            audioUpload && removeAudio(audioUpload._abortKey)
                          }
                          className="text-muted-foreground hover:text-destructive transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => audioRef.current?.click()}
                        disabled={isAnyUploading}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background text-xs text-white transition-all"
                      >
                        <Upload className="w-3.5 h-3.5 text-white" />
                        Upload audio input
                      </button>
                    )}
                  </>
                )}

                {/* Multi audio uploader */}
                {showMultiAud && (
                  <>
                    <input
                      ref={multiAudRef}
                      type="file"
                      accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/x-m4a"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.target.files || []);
                        if (!files.length) return;
                        const maxLimit =
                          formData.mediaCapabilities?.audio?.maxInputAudios ||
                          selectedModel?.mediaCapabilities?.audio
                            ?.maxInputAudios ||
                          2;
                        const allowedRemaining = maxLimit - audios.length;
                        if (files.length > allowedRemaining) {
                          toast.error(
                            `You can only upload up to ${maxLimit} audio files total.`,
                          );
                          addAudios(
                            files.slice(0, Math.max(0, allowedRemaining)),
                            undefined,
                            maxLimit,
                          );
                        } else {
                          addAudios(files, undefined, maxLimit);
                        }
                        if (multiAudRef.current) multiAudRef.current.value = "";
                      }}
                      className="hidden"
                    />
                    {audios.length ? (
                      <div className="flex flex-col gap-2">
                        <div className="flex gap-1.5 flex-wrap">
                          {audios.map((aud, i: number) => (
                            <div
                              key={aud._abortKey ?? i}
                              className="relative w-8 h-8 rounded-lg overflow-hidden border border-border flex-shrink-0 group bg-secondary flex items-center justify-center"
                            >
                              <Music className="w-4 h-4 text-muted-foreground" />
                              {aud.status === "uploading" && (
                                <div className="absolute inset-0 bg-background/50 flex items-center justify-center">
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                </div>
                              )}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeAudio(i);
                                }}
                                className="absolute top-0 right-0 bg-black/60 hover:bg-black/80 rounded-bl text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center w-4 h-4"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </div>
                          ))}
                          {audios.length <
                            (formData.mediaCapabilities?.audio
                              ?.maxInputAudios ||
                              selectedModel?.mediaCapabilities?.audio
                                ?.maxInputAudios ||
                              2) && (
                            <button
                              onClick={() => multiAudRef.current?.click()}
                              disabled={isAnyUploading}
                              className="w-8 h-8 rounded-lg border border-dashed border-border flex items-center justify-center text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors bg-background flex-shrink-0"
                            >
                              <Upload className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-xs text-foreground flex-1">
                            {audios.length} audio file
                            {audios.length > 1 ? "s" : ""} ready
                          </span>
                          <button
                            onClick={() => trimAudios(0)}
                            className="text-muted-foreground hover:text-destructive transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => multiAudRef.current?.click()}
                        disabled={isAnyUploading}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background text-xs text-white transition-all"
                      >
                        <Upload className="w-3.5 h-3.5 text-white" />
                        Upload multiple audio files
                      </button>
                    )}
                  </>
                )}
              </div>
            );
          })()}

          {/* ── Document File upload ── */}
          {(() => {
            const fileCaps = formData?.mediaCapabilities?.file;
            const modelFileCaps = selectedModel?.mediaCapabilities?.file;

            // Visibility depends ONLY on acceptsInput or optional being enabled, not multipleFiles
            const mFileRequired =
              modelFileCaps &&
              !modelFileCaps?.optional &&
              (modelFileCaps?.acceptsInput || modelFileCaps?.multipleFiles);
            const isFileOptedIn = fileCaps?.optional === true || (fileCaps?.optional === undefined && (!!fileCaps?.acceptsInput || !!fileCaps?.multipleFiles));
            const isFileEnabled = mFileRequired || isFileOptedIn;
            if (!isFileEnabled) return null;

            const maxLimit =
              fileCaps?.maxInputFiles || modelFileCaps?.maxInputFiles || 5;
            const isMultiFile = !!fileCaps?.multipleFiles && maxLimit > 1;

            return (
              <div className="md:px-4 py-2.5 border-b border-border/60 space-y-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt,.csv,.json,.xlsx,.md"
                  multiple={isMultiFile}
                  onChange={async (e) => {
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
                    if (fileRef.current) fileRef.current.value = "";
                  }}
                  className="hidden"
                />
                {documentFiles.length ? (
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-col gap-2 max-h-[70px] overflow-y-auto pr-1 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-thumb]:rounded-full">
                      {documentFiles.map((file, idx: number) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2.5 bg-secondary/30 rounded p-2 text-xs"
                        >
                          {file.status === "uploading" && (
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground shrink-0" />
                          )}
                          <span className={`truncate flex-1 font-medium ${file.status === "uploading" ? "text-muted-foreground opacity-70" : ""}`}>
                            {file.name}
                          </span>
                          <button
                            onClick={() => removeFile(idx)}
                            className="text-red-500 hover:text-red-600 transition-colors px-1 shrink-0"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                    {isMultiFile && documentFiles.length < maxLimit && (
                      <button
                        onClick={() => fileRef.current?.click()}
                        disabled={isAnyUploading}
                        className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-lg border border-dashed border-border hover:border-primary/50 text-xs text-white transition-all"
                      >
                        + Add Document
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => fileRef.current?.click()}
                    disabled={isAnyUploading}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background text-xs text-white transition-all"
                  >
                    <Upload className="w-3.5 h-3.5 text-white" />
                    Upload document{isMultiFile ? "s" : ""}
                  </button>
                )}
              </div>
            );
          })()}

          {/* ── Output ── renders at full natural height, no internal scroll ── */}
          <div className="flex-1 flex flex-col md:px-4 py-5 space-y-4 w-full min-w-0">
            {/* Empty state — centered in the available space, without growing or scrolling the panel */}
            {!output &&
              !imageUrl &&
              !videoOutput &&
              !audioFile &&
              !loading &&
              !error && (
                <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <Zap className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex flex-col items-center text-center">
                    <p className="text-sm font-semibold text-foreground mb-1">
                      Test before publishing
                    </p>
                    <p className="text-xs text-muted-foreground max-w-[260px] leading-relaxed">
                      Configure prompts, fill variables if any, then hit
                      Generate.
                    </p>
                  </div>
                </div>
              )}

            {/* Generating placeholder — shown while loading produces no content yet (text streaming warm-up, or image/video/audio before the asset is ready) */}
            {loading && mockMessages.length === 0 && !error && (
              <div className="py-10 flex flex-col items-center justify-center gap-4 text-center">
                <div className="relative w-14 h-14 flex items-center justify-center">
                  {/* Orbiting particles */}
                  <span className="absolute inset-0 animate-[spin_1.6s_linear_infinite]">
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-primary shadow-[0_0_10px_hsl(var(--primary)_/_0.8)]" />
                  </span>
                  <span className="absolute inset-0 animate-[spin_2.4s_linear_infinite_reverse]">
                    <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary/50" />
                  </span>
                  {/* Pulsing glow core */}
                  <span className="absolute inset-3 rounded-full bg-primary/20 animate-ping" />
                  <span className="absolute inset-3 rounded-full bg-primary/10" />
                  <Sparkles className="relative w-5 h-5 text-primary animate-pulse" />
                </div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
                <p className="text-xs font-medium text-muted-foreground">
                  {formData.type === "text" || formData.type === "vision"
                    ? "Warming up the model…"
                    : "Generating your output…"}
                </p>
              </div>
            )}

            {/* Error is now only shown in a toast per user request */}

            {/* Message List Output */}
            {mockMessages.length > 0 && (
              <div className="-mx-4 md:-mx-4 w-full min-w-0">
                <MessageList
                  messages={mockMessages}
                  isGenerating={loading}
                  isStreaming={isStreaming}
                  setPrompt={() => {}}
                  setAttachedImages={() => {}}
                  setPinnedContexts={() => {}}
                  handlePublishClick={(msg) => {
                    setPublishData({
                      prompt: formData.prompt,
                      image: msg.content,
                      modelId: formData.model,
                      modelName: formData.modelName,
                    });
                    setShowPublishModal(true);
                  }}
                  handleMessageDownload={(msg) => {
                    try {
                      const ext =
                        msg.type === "video"
                          ? "mp4"
                          : msg.type === "audio"
                            ? "mp3"
                            : "png";
                      const url = msg.content;
                      const isExternal =
                        url.startsWith("http") &&
                        !url.includes(window.location.host);
                      const fetchUrl = isExternal
                        ? `/api/download-proxy?url=${encodeURIComponent(url)}&filename=output.${ext}`
                        : url;
                      const a = document.createElement("a");
                      a.href = fetchUrl;
                      a.download = `output.${ext}`;
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                    } catch {
                      toast.error("Download failed");
                    }
                  }}
                  scrollToBottomRef={{ current: null } as any}
                  activeTab={
                    formData.type === "vision" ? "text" : (formData.type as any)
                  }
                  selectedModel={selectedModel}
                  fullWidth={true}
                  hideActionBar={true}
                />
              </div>
            )}

            {/* Image Output — same card style as the AI app's live page (RentForm) */}
            {formData.type === "image" && imageUrl && (
              <div className="min-w-0 rounded-xl border-2 border-border bg-background/50 p-5 md:border md:border-border/60">
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="text-base font-semibold text-foreground">
                    Image Output
                  </h4>
                  <MediaActionsDropdown
                    output={activeImageUrl}
                    mediaType="image"
                    sourceType="ai-apps"
                    modelName={formData.modelName}
                    user={user}
                    onDownload={handleDownloadImage}
                    onShare={handleShareImage}
                  />
                </div>
                {imageUrls.length > 1 ? (
                  <>
                    <ImageGallery
                      images={imageUrls}
                      currentIndex={selectedImageIndex}
                      onIndexChange={setSelectedImageIndex}
                    />
                    <ImageWithAspectRatio
                      imageSrc={imageUrl ?? ""}
                      images={imageUrls}
                      initialIndex={selectedImageIndex}
                      onIndexChange={setSelectedImageIndex}
                      hidePreview
                      originalFormat={
                        formData.settings?.output_format ||
                        getDefaultOutputFormat(selectedModel)
                      }
                    />
                  </>
                ) : (
                  <ImageWithAspectRatio
                    imageSrc={imageUrl}
                    originalFormat={
                      formData.settings?.output_format ||
                      getDefaultOutputFormat(selectedModel)
                    }
                  />
                )}
              </div>
            )}

            {/* Video Output — same card style as the AI app's live page (RentForm) */}
            {formData.type === "video" && videoOutput && (
              <div className="rounded-xl border-2 border-border bg-background/50 p-5 md:border md:border-border/60">
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="text-base font-semibold text-foreground">
                    Video Output
                  </h4>
                  <MediaActionsDropdown
                    output={videoOutput}
                    mediaType="video"
                    sourceType="ai-apps"
                    modelName={formData.modelName}
                    user={user}
                    onDownload={handleDownloadVideo}
                    onShare={handleShareVideo}
                  />
                </div>
                <video className="w-full rounded-lg" controls>
                  <source src={videoOutput} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            )}

            {/* Audio Output — same card style as the AI app's live page (RentForm) */}
            {formData.type === "audio" && audioFile && (
              <div className="rounded-xl border-2 border-border bg-background/50 p-5 md:border md:border-border/60">
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="text-base font-semibold text-foreground">
                    Audio Output
                  </h4>
                  <MediaActionsDropdown
                    output={audioFile}
                    mediaType="audio"
                    sourceType="ai-apps"
                    modelName={formData.modelName}
                    user={user}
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
                  <source src={audioFile} type="audio/mpeg" />
                  Your browser does not support the audio tag.
                </audio>
              </div>
            )}
          </div>
        </div>

        {/* ── Generate button ── */}
        <div className="flex-shrink-0 md:px-4 py-3.5 border-t border-border/60 bg-background/30 flex justify-center">
          <button
            onClick={run}
            disabled={
              isRunning ||
              isMissingRequiredInput ||
              isAnyUploading ||
              hasAnyFailed
            }
            className="h-9 px-8 flex items-center justify-center gap-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground text-sm font-bold transition-all disabled:opacity-50 shadow-[0_0_20px_hsl(var(--primary)_/_0.3)] hover:shadow-[0_0_28px_hsl(var(--primary)_/_0.5)] active:scale-[0.99] min-w-[140px]"
          >
            {isRunning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Generating…
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" /> Generate
              </>
            )}
          </button>
        </div>
      </div>

      <PublishModal
        isOpen={showPublishModal}
        onClose={() => setShowPublishModal(false)}
        data={publishData}
      />
    </>
  );
};
export default TestRunPanel;
