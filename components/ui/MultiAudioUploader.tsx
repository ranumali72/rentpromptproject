"use client";

import { useState } from "react";
import { Upload, Music, RefreshCw } from "lucide-react";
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
                <div className="h-10 w-10 rounded bg-secondary/50 flex items-center justify-center shrink-0">
                  <Music className="w-5 h-5 text-muted-foreground" />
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
                  : entry.fileName || "Audio uploaded"}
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
            id="multi-audio-upload"
            type="file"
            accept={AUDIO_ACCEPT}
            multiple
            onChange={handleChange}
            className="hidden"
          />
          <label
            htmlFor="multi-audio-upload"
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
            Add audio
          </label>
        </div>
      )}
    </div>
  );
}

export default MultiAudioUploader;
