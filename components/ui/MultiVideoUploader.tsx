"use client";

import { useState } from "react";
import { Upload, RefreshCw } from "lucide-react";
import { MediaUploadEntry } from "@/hooks/useMediaUploadState";

const VIDEO_ACCEPT = "video/mp4,video/quicktime";

/**
 * MultiVideoUploader
 * A drop-zone that captures MULTIPLE videos (up to maxCount). Mirrors
 * MultiImageUploader's shape/API so it plugs into the same accordion pattern,
 * but renders `<video>` thumbnails and only accepts video files.
 */
interface MultiVideoUploaderProps {
  maxCount: number;
  onFilesSelect: (files: File[]) => void;
  uploadEntries: MediaUploadEntry[];
  onRemove: (index: number) => void;
  required?: boolean;
}

export function MultiVideoUploader({
  maxCount,
  onFilesSelect,
  uploadEntries,
  onRemove,
  required,
}: MultiVideoUploaderProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) onFilesSelect(files);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith("video/"),
    );
    if (files.length > 0) onFilesSelect(files);
  };

  const isFull = uploadEntries.length >= maxCount;

  return (
    <div className="mb-4">
      <label className="card-title text-card-foreground font-bold mb-2 block">
        Upload Videos
        {required && <span className="text-red-500 ml-1">*</span>}
        <span className="text-xs font-normal text-muted-foreground ml-2">
          ({uploadEntries.length}/{maxCount} uploaded)
        </span>
      </label>

      {uploadEntries.length > 0 && (
        <div className="flex flex-col gap-2 mb-2">
          {uploadEntries.map((entry, i) => (
            <div
              key={entry._abortKey ?? i}
              className="flex items-center gap-2.5 bg-secondary/30 rounded-lg p-2 text-xs"
            >
              {entry.status === "uploading" ? (
                <div className="h-10 w-10 rounded bg-secondary flex items-center justify-center shrink-0">
                  <RefreshCw className="w-4 h-4 animate-spin text-muted-foreground" />
                </div>
              ) : entry.status === "failed" ? (
                <div className="h-10 w-10 rounded bg-red-500/10 flex items-center justify-center shrink-0">
                  <span className="text-red-400 text-xs">!</span>
                </div>
              ) : (
                <div className="h-10 w-10 rounded overflow-hidden bg-secondary shrink-0 relative">
                  <video
                    src={entry.localPreview || entry.uploadedUrl || ""}
                    className="h-full w-full object-cover"
                    muted
                  />
                </div>
              )}
              <span
                className={`truncate flex-1 font-medium ${
                  entry.status === "uploading"
                    ? "text-muted-foreground animate-pulse"
                    : "text-foreground"
                }`}
              >
                {entry.status === "uploading"
                  ? "Uploading…"
                  : entry.fileName || "Video uploaded"}
              </span>
              <button
                type="button"
                onClick={() => onRemove(i)}
                className="text-red-500 hover:text-red-600 transition-colors px-1 text-xs shrink-0"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {!isFull && (
        <div>
          <input
            id="multi-video-upload"
            type="file"
            accept={VIDEO_ACCEPT}
            multiple
            onChange={handleChange}
            className="hidden"
          />
          <label
            htmlFor="multi-video-upload"
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed bg-background text-xs text-white cursor-pointer transition-all hover:border-primary/50 ${
              isDragOver ? "border-primary bg-primary/5" : "border-border"
            }`}
          >
            <Upload className="w-3.5 h-3.5 text-white" />
            Add video
          </label>
        </div>
      )}
    </div>
  );
}

export default MultiVideoUploader;
