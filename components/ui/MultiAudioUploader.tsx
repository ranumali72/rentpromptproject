"use client";

import { useState } from "react";
import { X, Music, RefreshCw } from "lucide-react";
import { MediaUploadEntry } from "@/hooks/useMediaUploadState";

// No trailing `audio/*` wildcard: on some browser/OS combos a wildcard main-type
// filter is interpreted loosely enough to surface video files in the picker too.
// `handleChange`/`handleDrop` below still re-validate via `file.type`, so this is
// belt-and-suspenders — but keeping the accept list itself precise avoids
// confusing users with selectable-but-rejected files in the dialog.
const AUDIO_ACCEPT = "audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/x-m4a";

/**
 * MultiAudioUploader
 * A drop-zone that captures MULTIPLE audio files (up to maxCount). Mirrors
 * MultiImageUploader's shape/API, but renders `<audio>` players and only
 * accepts audio files (both via `accept` and by filtering dropped files).
 */
interface MultiAudioUploaderProps {
  maxCount: number;
  onFilesSelect: (files: File[]) => void;
  uploadEntries: MediaUploadEntry[];
  onRemove: (index: number) => void;
  required?: boolean;
}

export function MultiAudioUploader({
  maxCount,
  onFilesSelect,
  uploadEntries,
  onRemove,
  required,
}: MultiAudioUploaderProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).filter((f) =>
      f.type.startsWith("audio/"),
    );
    if (files.length > 0) onFilesSelect(files);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith("audio/"),
    );
    if (files.length > 0) onFilesSelect(files);
  };

  const isFull = uploadEntries.length >= maxCount;

  return (
    <div className="mb-4">
      <label className="card-title text-card-foreground font-bold mb-2 block">
        Upload Audio Files
        {required && <span className="text-red-500 ml-1">*</span>}
        <span className="text-xs font-normal text-muted-foreground ml-2">
          ({uploadEntries.length}/{maxCount} uploaded)
        </span>
      </label>

      {uploadEntries.length > 0 && (
        <div className="flex flex-col gap-2 mb-3">
          {uploadEntries.map((entry, i) => (
            <div
              key={entry._abortKey ?? i}
              className="relative flex items-center gap-2 rounded-lg border border-border/50 bg-card px-3 py-2"
            >
              <Music className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <audio src={entry.localPreview} controls className="w-full h-8" />
              <button
                type="button"
                onClick={() => onRemove(i)}
                className="p-0.5 rounded-full bg-red-500/90 hover:bg-red-600 transition-colors flex-shrink-0"
              >
                <X className="w-3 h-3 text-white" />
              </button>
              {entry.status === "uploading" && (
                <div className="absolute inset-0 bg-background/50 backdrop-blur-[2px] flex items-center justify-center rounded-lg">
                  <RefreshCw className="w-5 h-5 text-primary animate-spin" />
                </div>
              )}
              {entry.status === "failed" && (
                <div className="absolute inset-0 bg-red-500/10 flex items-center justify-center border-2 border-red-500/50 rounded-lg">
                  <X className="w-5 h-5 text-red-500" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!isFull && (
        <div
          className={`card-border-enhanced bg-card flex items-center justify-center w-full h-32 border border-dashed rounded-xl transition-all duration-200 ${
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
            htmlFor="multi-audio-upload"
            className="flex flex-col items-center gap-2 cursor-pointer w-full h-full justify-center px-4"
          >
            <Music className="w-7 h-7 text-muted-foreground" />
            <p className="card-subtitle text-card-foreground text-sm text-center">
              {isDragOver
                ? "Drop here!"
                : `Tap or drag to add audio (max ${maxCount})`}
            </p>
            <p className="text-xs text-muted-foreground">MP3, WAV, OGG, M4A</p>
            <input
              id="multi-audio-upload"
              type="file"
              accept={AUDIO_ACCEPT}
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

export default MultiAudioUploader;
