/**
 * useMediaUploadState
 *
 * Centralises all media attachment + upload logic for the generate chat input.
 *
 * KEY BEHAVIOUR
 * ─────────────
 * • Files are uploaded immediately when the user selects them.
 * • Each file gets an individual status: 'pending' | 'uploading' | 'uploaded' | 'failed'.
 * • The Generate button should be disabled while any upload is in progress or has failed.
 * • handleGenerate reads pre-uploaded URLs — it no longer uploads anything itself.
 */

"use client";

import { useState, useCallback, useRef } from "react";
import { compressImage } from "@/lib/imageUtils";
import { uploadChatImages } from "@/services/chats/chatImageService";
import { toast } from "sonner";

// ─── Types ────────────────────────────────────────────────────────────────────

export type UploadStatus = "pending" | "uploading" | "uploaded" | "failed";

export interface MediaUploadEntry {
  /** base64 or object-URL used for immediate local preview */
  localPreview: string;
  /** Permanent R2 URL returned by the server after upload */
  uploadedUrl: string | null;
  status: UploadStatus;
  error?: string;
  /** internal key used to abort an in-flight upload */
  _abortKey: string;
  /**
   * When true the image is kept in the UI but greyed-out/blacked-out because
   * the currently selected model cannot accept it (e.g. it only supports fewer
   * images). Disabled images are excluded from the generation payload.
   * Switching to a model with a higher limit automatically re-enables them.
   */
  disabled?: boolean;
}

/** Shape for document attachments */
export interface AttachedFileEntry {
  name: string;
  type: string;
  data: string; // base64 data URL
  uploadedUrl: string | null;
  status: UploadStatus;
  error?: string;
  _abortKey: string;
  /**
   * When true the file is kept in the UI but greyed-out because the current
   * model cannot accept file inputs. Excluded from the generation payload.
   */
  disabled?: boolean;
}

// ─── Helper: generate a stable key per upload attempt ─────────────────────────

let _keyCounter = 0;
function nextKey(): string {
  return `media-${Date.now()}-${++_keyCounter}`;
}

// ─── Upload helpers ────────────────────────────────────────────────────────────

const PAYLOAD_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;

async function uploadBinaryFile(
  file: File,
  type: "video" | "audio" | "file",
): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("type", type);

  const response = await fetch(`${PAYLOAD_URL}/api/media/upload`, {
    method: "POST",
    body: formData,
    credentials: "include",
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error((err as any).message || "Upload failed");
  }

  const data = await response.json();
  if (data.success && data.url) return data.url;
  throw new Error("Upload failed — no URL returned");
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useMediaUploadState() {
  // ── State ──
  const [images, setImages] = useState<MediaUploadEntry[]>([]);
  const [video, setVideo] = useState<MediaUploadEntry | null>(null);
  const [audio, setAudio] = useState<MediaUploadEntry | null>(null);
  const [files, setFiles] = useState<AttachedFileEntry[]>([]);
  const [startFrame, setStartFrame] = useState<MediaUploadEntry | null>(null);
  const [endFrame, setEndFrame] = useState<MediaUploadEntry | null>(null);

  // Track which upload keys are currently in-flight so we can ignore stale results
  const activeKeysRef = useRef<Set<string>>(new Set());

  // ── Internal upload runner for images / frames ──────────────────────────────

  const _uploadBase64 = useCallback(
    async (
      key: string,
      preview: string,
      onStart: (entry: MediaUploadEntry) => void,
      onSuccess: (key: string, url: string) => void,
      onFail: (key: string, err: string) => void,
    ) => {
      activeKeysRef.current.add(key);

      const entry: MediaUploadEntry = {
        localPreview: preview,
        uploadedUrl: null,
        status: "uploading",
        _abortKey: key,
      };
      onStart(entry);

      try {
        // If the preview is already a permanent URL (https://…), skip upload
        if (preview.startsWith("http://") || preview.startsWith("https://")) {
          if (activeKeysRef.current.has(key)) {
            onSuccess(key, preview);
          }
          return;
        }

        const urls = await uploadChatImages([preview]);
        const url = urls[0];

        if (!url) throw new Error("Upload returned empty URL");

        if (activeKeysRef.current.has(key)) {
          onSuccess(key, url);
        }
      } catch (err: any) {
        if (activeKeysRef.current.has(key)) {
          onFail(key, err.message || "Upload failed");
        }
      } finally {
        activeKeysRef.current.delete(key);
      }
    },
    [],
  );

  // ── Internal upload runner for video / audio binary files ───────────────────

  const _uploadBinary = useCallback(
    async (
      key: string,
      file: File,
      preview: string,
      type: "video" | "audio" | "file",
      onStart: (entry: MediaUploadEntry) => void,
      onSuccess: (key: string, url: string) => void,
      onFail: (key: string, err: string) => void,
    ) => {
      activeKeysRef.current.add(key);

      const entry: MediaUploadEntry = {
        localPreview: preview,
        uploadedUrl: null,
        status: "uploading",
        _abortKey: key,
      };
      onStart(entry);

      try {
        const url = await uploadBinaryFile(file, type);
        if (activeKeysRef.current.has(key)) {
          onSuccess(key, url);
        }
      } catch (err: any) {
        if (activeKeysRef.current.has(key)) {
          onFail(key, err.message || "Upload failed");
        }
      } finally {
        activeKeysRef.current.delete(key);
      }
    },
    [],
  );

  // ── IMAGE helpers ────────────────────────────────────────────────────────────

  const _doImageUpload = useCallback(
    async (key: string, preview: string) => {
      _uploadBase64(
        key,
        preview,
        (entry) =>
          setImages((prev) =>
            prev.map((e) => (e._abortKey === key ? { ...e, ...entry } : e)),
          ),
        (k, url) =>
          setImages((prev) =>
            prev.map((e) =>
              e._abortKey === k
                ? { ...e, uploadedUrl: url, status: "uploaded" }
                : e,
            ),
          ),
        (k, err) =>
          setImages((prev) =>
            prev.map((e) =>
              e._abortKey === k
                ? { ...e, status: "failed", error: err }
                : e,
            ),
          ),
      );
    },
    [_uploadBase64],
  );

  const addImages = useCallback(
    async (newFiles: File[], model?: any, maxLimitOverride?: number) => {
      const maxImages = maxLimitOverride !== undefined 
        ? maxLimitOverride 
        : (model?.mediaCapabilities?.image?.multipleImages
          ? model?.mediaCapabilities?.image?.maxInputImages || 1
          : 1);

      setImages((prev) => {
        const remaining = maxImages - prev.length;
        if (remaining <= 0) {
          toast.error(`You can only upload up to ${maxImages} images for this model.`);
          return prev;
        }
        return prev; // We add after compression below
      });

      // Compress then add (async)
      const toProcess = newFiles.slice(
        0,
        Math.max(0, maxImages - images.length),
      );
      if (toProcess.length === 0) {
        toast.error(`You can only upload up to ${maxImages} images for this model.`);
        return;
      }

      const previews = await Promise.all(
        toProcess.map(async (file) => {
          try {
            return await compressImage(file, 1024, 1024, 0.8);
          } catch {
            return await new Promise<string>((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.readAsDataURL(file);
            });
          }
        }),
      );

      const keys = previews.map(() => nextKey());

      // Insert entries in 'uploading' status immediately so UI shows spinners
      const entries: MediaUploadEntry[] = previews.map((preview, i) => ({
        localPreview: preview,
        uploadedUrl: null,
        status: "uploading" as UploadStatus,
        _abortKey: keys[i],
      }));

      setImages((prev) => {
        const combined = [...prev, ...entries];
        return combined.slice(0, maxImages);
      });

      // Kick off uploads
      for (let i = 0; i < previews.length; i++) {
        const key = keys[i];
        const preview = previews[i];
        activeKeysRef.current.add(key);

        uploadChatImages([preview])
          .then((urls) => {
            const url = urls[0];
            if (!url) throw new Error("Empty URL");
            if (activeKeysRef.current.has(key)) {
              setImages((prev) =>
                prev.map((e) =>
                  e._abortKey === key
                    ? { ...e, uploadedUrl: url, status: "uploaded" }
                    : e,
                ),
              );
            }
          })
          .catch((err) => {
            if (activeKeysRef.current.has(key)) {
              setImages((prev) =>
                prev.map((e) =>
                  e._abortKey === key
                    ? { ...e, status: "failed", error: err.message }
                    : e,
                ),
              );
              toast.error(`Image upload failed: ${err.message}`);
            }
          })
          .finally(() => {
            activeKeysRef.current.delete(key);
          });
      }
    },
    [images.length, _uploadBase64],
  );

  /**
   * Remove an image by its stable `_abortKey` (preferred) or, for legacy callers,
   * by array position. Positional indices shift or get reused as the list is
   * filtered/reordered by model-compatibility state, so callers that render
   * disabled/incompatible items alongside active ones must pass the entry's own
   * `_abortKey` rather than its position to guarantee the right item is removed.
   */
  const removeImage = useCallback((keyOrIdx: string | number) => {
    setImages((prev) => {
      const entry =
        typeof keyOrIdx === "string"
          ? prev.find((e) => e._abortKey === keyOrIdx)
          : prev[keyOrIdx];
      if (entry) activeKeysRef.current.delete(entry._abortKey);
      return prev.filter((e) => e !== entry);
    });
  }, []);

  const clearImages = useCallback(() => {
    setImages((prev) => {
      prev.forEach((entry) => activeKeysRef.current.delete(entry._abortKey));
      return [];
    });
  }, []);

  const trimImages = useCallback((keepCount: number) => {
    setImages((prev) => {
      const removed = prev.slice(keepCount);
      removed.forEach((e) => activeKeysRef.current.delete(e._abortKey));
      return prev.slice(0, keepCount);
    });
  }, []);

  /**
   * Mark images at index >= keepCount as disabled (greyed-out in UI, excluded
   * from generation payload) without removing them from state. Images within
   * the new limit are re-enabled so switching back to a wider model restores
   * them automatically.
   *
   * Pass keepCount = 0 to disable ALL images (e.g. model doesn't accept images).
   */
  const disableImages = useCallback((keepCount: number) => {
    setImages((prev) =>
      prev.map((e, i) => (i < keepCount ? { ...e, disabled: false } : { ...e, disabled: true }))
    );
  }, []);

  const trimFiles = useCallback((keepCount: number) => {
    setFiles((prev) => {
      const removed = prev.slice(keepCount);
      removed.forEach((e) => activeKeysRef.current.delete(e._abortKey));
      return prev.slice(0, keepCount);
    });
  }, []);

  /**
   * Mark files at index >= keepCount as disabled without removing them.
   * Pass keepCount = 0 to disable all files.
   */
  const disableFiles = useCallback((keepCount: number) => {
    setFiles((prev) =>
      prev.map((e, i) => (i < keepCount ? { ...e, disabled: false } : { ...e, disabled: true }))
    );
  }, []);

  /**
   * Mark the attached video as disabled (true) or re-enable it (false).
   * Disabled video is excluded from the generation payload.
   */
  const disableVideo = useCallback((disabled: boolean) => {
    setVideo((prev) => (prev ? { ...prev, disabled } : prev));
  }, []);

  /**
   * Mark the attached audio as disabled (true) or re-enable it (false).
   * Disabled audio is excluded from the generation payload.
   */
  const disableAudio = useCallback((disabled: boolean) => {
    setAudio((prev) => (prev ? { ...prev, disabled } : prev));
  }, []);

  const retryImage = useCallback(
    (idx: number) => {
      setImages((prev) => {
        const entry = prev[idx];
        if (!entry || entry.status !== "failed") return prev;
        const key = nextKey();
        const updated = prev.map((e, i) =>
          i === idx
            ? { ...e, _abortKey: key, status: "uploading" as UploadStatus, error: undefined }
            : e,
        );
        // Kick off upload outside setState
        setTimeout(() => _doImageUpload(key, entry.localPreview), 0);
        return updated;
      });
    },
    [_doImageUpload],
  );

  // ── VIDEO helpers ────────────────────────────────────────────────────────────

  const addVideo = useCallback(
    async (file: File) => {
      const maxSize = 50 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error("Video file size must be less than 50MB.");
        return;
      }
      const allowedTypes = ["video/mp4", "video/quicktime"];
      if (!allowedTypes.includes(file.type)) {
        toast.error("Only MP4 and MOV video files are supported.");
        return;
      }

      // Create object URL for instant preview
      const preview = URL.createObjectURL(file);
      const key = nextKey();

      _uploadBinary(
        key,
        file,
        preview,
        "video",
        (entry) => setVideo(entry),
        (k, url) => {
          setVideo((prev) =>
            prev && prev._abortKey === k
              ? { ...prev, uploadedUrl: url, status: "uploaded" }
              : prev,
          );
          toast.success("Video uploaded!");
        },
        (k, err) => {
          setVideo((prev) =>
            prev && prev._abortKey === k
              ? { ...prev, status: "failed", error: err }
              : prev,
          );
          toast.error(`Video upload failed: ${err}`);
        },
      );
    },
    [_uploadBinary],
  );

  const removeVideo = useCallback(() => {
    setVideo((prev) => {
      if (prev) {
        activeKeysRef.current.delete(prev._abortKey);
        // Revoke object URL if it was a blob
        if (prev.localPreview.startsWith("blob:")) {
          URL.revokeObjectURL(prev.localPreview);
        }
      }
      return null;
    });
  }, []);

  const retryVideo = useCallback(() => {
    // For video retry we need the original File object, but we only have the URL.
    // Instead, clear the failed state and let the user re-select.
    toast.info("Please re-select the video file to retry the upload.");
    setVideo(null);
  }, []);

  // ── AUDIO helpers ────────────────────────────────────────────────────────────

  const addAudio = useCallback(
    async (file: File) => {
      const maxSize = 20 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error("Audio file size must be less than 20MB.");
        return;
      }
      const allowedTypes = [
        "audio/mpeg",
        "audio/mp3",
        "audio/wav",
        "audio/ogg",
        "audio/x-m4a",
      ];
      if (!allowedTypes.includes(file.type)) {
        toast.error("Only MP3, WAV, OGG, and M4A audio files are supported.");
        return;
      }

      const preview = URL.createObjectURL(file);
      const key = nextKey();

      _uploadBinary(
        key,
        file,
        preview,
        "audio",
        (entry) => setAudio(entry),
        (k, url) => {
          setAudio((prev) =>
            prev && prev._abortKey === k
              ? { ...prev, uploadedUrl: url, status: "uploaded" }
              : prev,
          );
          toast.success("Audio uploaded!");
        },
        (k, err) => {
          setAudio((prev) =>
            prev && prev._abortKey === k
              ? { ...prev, status: "failed", error: err }
              : prev,
          );
          toast.error(`Audio upload failed: ${err}`);
        },
      );
    },
    [_uploadBinary],
  );

  const removeAudio = useCallback(() => {
    setAudio((prev) => {
      if (prev) {
        activeKeysRef.current.delete(prev._abortKey);
        if (prev.localPreview.startsWith("blob:")) {
          URL.revokeObjectURL(prev.localPreview);
        }
      }
      return null;
    });
  }, []);

  const retryAudio = useCallback(() => {
    toast.info("Please re-select the audio file to retry the upload.");
    setAudio(null);
  }, []);

  // ── DOCUMENT / FILE helpers ──────────────────────────────────────────────────

  const addFiles = useCallback(
    async (newFiles: File[], model?: any, maxLimitOverride?: number) => {
      const maxFiles = maxLimitOverride !== undefined
        ? maxLimitOverride
        : (model?.mediaCapabilities?.file?.multipleFiles
          ? model?.mediaCapabilities?.file?.maxInputFiles || 5
          : 1);

      setFiles((prev) => {
        const remaining = maxFiles - prev.length;
        if (remaining <= 0) {
          toast.error(`You can only upload up to ${maxFiles} documents for this model.`);
          return prev;
        }
        return prev;
      });

      const toProcess = newFiles.slice(0, Math.max(0, maxFiles - files.length));
      if (toProcess.length === 0) {
        toast.error(`You can only upload up to ${maxFiles} documents for this model.`);
        return;
      }
      if (newFiles.length > toProcess.length) {
        toast.warning(
          `Only ${toProcess.length} document(s) added. This model supports up to ${maxFiles} at once.`,
        );
      }

      const keys = toProcess.map(() => nextKey());

      const newEntries = await Promise.all(
        toProcess.map(
          (file, idx) =>
            new Promise<AttachedFileEntry>((resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () =>
                resolve({
                  name: file.name,
                  type: file.type,
                  data: reader.result as string,
                  uploadedUrl: null,
                  status: "uploading",
                  _abortKey: keys[idx],
                });
              reader.onerror = reject;
              reader.readAsDataURL(file);
            }),
        ),
      );

      setFiles((prev) => {
        const combined = [...prev, ...newEntries];
        return combined.slice(0, maxFiles);
      });

      // Kick off uploads
      for (let i = 0; i < toProcess.length; i++) {
        const file = toProcess[i];
        const key = keys[i];
        const preview = newEntries[i].data;

        _uploadBinary(
          key,
          file,
          preview,
          "file",
          () => {
            // onStart is ignored because we already set it to uploading above
          },
          (k, url) => {
            setFiles((prev) =>
              prev.map((e) =>
                e._abortKey === k
                  ? { ...e, uploadedUrl: url, status: "uploaded" }
                  : e,
              ),
            );
          },
          (k, err) => {
            setFiles((prev) =>
              prev.map((e) =>
                e._abortKey === k
                  ? { ...e, status: "failed", error: err }
                  : e,
              ),
            );
            toast.error(`Document upload failed: ${err}`);
          },
        );
      }
    },
    [files.length, _uploadBinary],
  );

  /** Remove a file by its stable `_abortKey` (preferred) or legacy index — see removeImage for rationale. */
  const removeFile = useCallback((keyOrIdx: string | number) => {
    setFiles((prev) => {
      const entry =
        typeof keyOrIdx === "string"
          ? prev.find((e) => e._abortKey === keyOrIdx)
          : prev[keyOrIdx];
      if (entry) activeKeysRef.current.delete(entry._abortKey);
      return prev.filter((e) => e !== entry);
    });
  }, []);

  const retryFile = useCallback((idx: number) => {
    toast.info("Please re-select the document to retry the upload.");
    setFiles((prev) => {
      const entry = prev[idx];
      if (entry) activeKeysRef.current.delete(entry._abortKey);
      return prev.filter((_, i) => i !== idx);
    });
  }, []);

  // ── START FRAME helpers ──────────────────────────────────────────────────────

  const _doFrameUpload = useCallback(
    (
      key: string,
      preview: string,
      setter: React.Dispatch<React.SetStateAction<MediaUploadEntry | null>>,
    ) => {
      activeKeysRef.current.add(key);

      uploadChatImages([preview])
        .then((urls) => {
          const url = urls[0];
          if (!url) throw new Error("Empty URL");
          if (activeKeysRef.current.has(key)) {
            setter((prev) =>
              prev && prev._abortKey === key
                ? { ...prev, uploadedUrl: url, status: "uploaded" }
                : prev,
            );
          }
        })
        .catch((err) => {
          if (activeKeysRef.current.has(key)) {
            setter((prev) =>
              prev && prev._abortKey === key
                ? { ...prev, status: "failed", error: err.message }
                : prev,
            );
            toast.error(`Frame upload failed: ${err.message}`);
          }
        })
        .finally(() => {
          activeKeysRef.current.delete(key);
        });
    },
    [],
  );

  const addStartFrame = useCallback(
    async (file: File) => {
      let preview: string;
      try {
        preview = await compressImage(file, 1024, 1024, 0.8);
      } catch {
        preview = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
      }

      const key = nextKey();
      setStartFrame({
        localPreview: preview,
        uploadedUrl: null,
        status: "uploading",
        _abortKey: key,
      });
      _doFrameUpload(key, preview, setStartFrame);
    },
    [_doFrameUpload],
  );

  const removeStartFrame = useCallback(() => {
    setStartFrame((prev) => {
      if (prev) activeKeysRef.current.delete(prev._abortKey);
      return null;
    });
  }, []);

  const retryStartFrame = useCallback(() => {
    setStartFrame((prev) => {
      if (!prev || prev.status !== "failed") return prev;
      const key = nextKey();
      const updated = { ...prev, _abortKey: key, status: "uploading" as UploadStatus, error: undefined };
      setTimeout(() => _doFrameUpload(key, prev.localPreview, setStartFrame), 0);
      return updated;
    });
  }, [_doFrameUpload]);

  // ── END FRAME helpers ────────────────────────────────────────────────────────

  const addEndFrame = useCallback(
    async (file: File) => {
      let preview: string;
      try {
        preview = await compressImage(file, 1024, 1024, 0.8);
      } catch {
        preview = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
      }

      const key = nextKey();
      setEndFrame({
        localPreview: preview,
        uploadedUrl: null,
        status: "uploading",
        _abortKey: key,
      });
      _doFrameUpload(key, preview, setEndFrame);
    },
    [_doFrameUpload],
  );

  const removeEndFrame = useCallback(() => {
    setEndFrame((prev) => {
      if (prev) activeKeysRef.current.delete(prev._abortKey);
      return null;
    });
  }, []);

  const retryEndFrame = useCallback(() => {
    setEndFrame((prev) => {
      if (!prev || prev.status !== "failed") return prev;
      const key = nextKey();
      const updated = { ...prev, _abortKey: key, status: "uploading" as UploadStatus, error: undefined };
      setTimeout(() => _doFrameUpload(key, prev.localPreview, setEndFrame), 0);
      return updated;
    });
  }, [_doFrameUpload]);

  // ── clearAll ────────────────────────────────────────────────────────────────

  const clearAll = useCallback(() => {
    // Revoke object URLs to avoid memory leaks
    setVideo((prev) => {
      if (prev?.localPreview.startsWith("blob:")) URL.revokeObjectURL(prev.localPreview);
      return null;
    });
    setAudio((prev) => {
      if (prev?.localPreview.startsWith("blob:")) URL.revokeObjectURL(prev.localPreview);
      return null;
    });
    activeKeysRef.current.clear();
    setImages([]);
    setFiles([]);
    setStartFrame(null);
    setEndFrame(null);
  }, []);

  // ── Computed values ──────────────────────────────────────────────────────────

  const isAnyUploading =
    images.some((e) => e.status === "uploading") ||
    files.some((e) => e.status === "uploading") ||
    video?.status === "uploading" ||
    audio?.status === "uploading" ||
    startFrame?.status === "uploading" ||
    endFrame?.status === "uploading";

  const hasAnyFailed =
    images.some((e) => e.status === "failed") ||
    files.some((e) => e.status === "failed") ||
    video?.status === "failed" ||
    audio?.status === "failed" ||
    startFrame?.status === "failed" ||
    endFrame?.status === "failed";

  // ── Legacy-compatible flat accessors (for backward compat with handleGenerate) ─

  /** Previews for display in chat bubbles and thumbnails */
  const attachedImages = images.map((e) => e.localPreview);
  const attachedVideo = video?.localPreview ?? null;
  const attachedAudio = audio?.localPreview ?? null;
  const attachedFiles = files.map(({ name, type, data, uploadedUrl, status, disabled }) => ({ name, type, data, uploadedUrl, status, disabled }));
  const startFramePreview = startFrame?.localPreview ?? null;
  const endFramePreview = endFrame?.localPreview ?? null;

  /** Uploaded permanent URLs — use these in the generation API call */
  const uploadedImageUrls = images
    .filter((e) => e.status === "uploaded" && e.uploadedUrl && !e.disabled)
    .map((e) => e.uploadedUrl as string);

  const uploadedVideoUrl = video?.status === "uploaded" && !video.disabled ? video.uploadedUrl : null;
  const uploadedAudioUrl = audio?.status === "uploaded" && !audio.disabled ? audio.uploadedUrl : null;
  const uploadedStartFrameUrl =
    startFrame?.status === "uploaded" ? startFrame.uploadedUrl : null;
  const uploadedEndFrameUrl =
    endFrame?.status === "uploaded" ? endFrame.uploadedUrl : null;

  return {
    // ── Raw state (for rich thumbnail rendering)
    images,
    video,
    audio,
    files,
    startFrame,
    endFrame,

    // ── Computed
    isAnyUploading,
    hasAnyFailed,

    // ── Legacy flat accessors (for display + compatibility)
    attachedImages,
    attachedVideo,
    attachedAudio,
    attachedFiles,
    startFramePreview,
    endFramePreview,

    // ── Uploaded URLs (for generation API)
    uploadedImageUrls,
    uploadedVideoUrl,
    uploadedAudioUrl,
    uploadedStartFrameUrl,
    uploadedEndFrameUrl,

    // ── Actions
    addImages,
    addVideo,
    addAudio,
    addFiles,
    addStartFrame,
    addEndFrame,

    removeImage,
    removeVideo,
    removeAudio,
    removeFile,
    removeStartFrame,
    removeEndFrame,

    clearImages,
    trimImages,
    disableImages,
    trimFiles,
    disableFiles,
    disableVideo,
    disableAudio,

    retryImage,
    retryVideo,
    retryAudio,
    retryFile,
    retryStartFrame,
    retryEndFrame,

    clearAll,
  };
}
