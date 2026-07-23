"use client";

import { useState } from "react";
import { X, Video as VideoIcon, RefreshCw } from "lucide-react";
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
        <div className="flex flex-wrap gap-2 mb-3">
          {uploadEntries.map((entry, i) => (
            <div
              key={entry._abortKey ?? i}
              className="relative w-28 h-20 rounded-lg overflow-hidden border border-border/50 bg-black group"
            >
              <video
                src={entry.localPreview}
                className="w-full h-full object-cover"
                muted
              />
              <button
                type="button"
                onClick={() => onRemove(i)}
                className="absolute top-1 right-1 p-0.5 rounded-full bg-red-500/90 hover:bg-red-600 transition-colors z-10"
              >
                <X className="w-3 h-3 text-white" />
              </button>
              {entry.status === "uploading" && (
                <div className="absolute inset-0 bg-background/50 backdrop-blur-[2px] flex items-center justify-center">
                  <RefreshCw className="w-6 h-6 text-primary animate-spin" />
                </div>
              )}
              {entry.status === "failed" && (
                <div className="absolute inset-0 bg-red-500/10 flex flex-col items-center justify-center border-2 border-red-500/50 rounded-lg">
                  <X className="w-6 h-6 text-red-500" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!isFull && (
        <div
          className={`card-border-enhanced bg-card flex items-center justify-center w-full h-36 border border-dashed rounded-xl transition-all duration-200 ${
            isDragOver
              ? "border-primary bg-primary/5 shadow-lg"
              : "border-border/50"
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
        >
          <label
            htmlFor="multi-video-upload"
            className="flex flex-col items-center gap-2 cursor-pointer w-full h-full justify-center px-4"
          >
            <VideoIcon className="w-7 h-7 text-muted-foreground" />
            <p className="card-subtitle text-card-foreground text-sm text-center">
              {isDragOver
                ? "Drop here!"
                : `Tap or drag to add videos (max ${maxCount})`}
            </p>
            <p className="text-xs text-muted-foreground">MP4, MOV</p>
            <input
              id="multi-video-upload"
              type="file"
              accept={VIDEO_ACCEPT}
              multiple
              onChange={handleChange}
              className="hidden"
            />
          </label>
        </div>
      )}
    </div>
  );
}

export default MultiVideoUploader;
