"use client";

import { useState } from "react";
import { X, ImagePlus, RefreshCw, Upload } from "lucide-react";
import Image from "next/image";
import { MediaUploadEntry } from "@/hooks/useMediaUploadState";

/**
 * SingleFrameUploader
 * A labelled drop-zone that captures ONE image as a base64 string.
 * Used for Start Frame / End Frame inputs.
 */
interface SingleFrameUploaderProps {
  label: string;
  required?: boolean;
  value: string | null;
  onChange: (base64: string | null) => void;
  onFileSelect?: (file: File) => void;
  uploadEntry?: MediaUploadEntry | null;
}

export function SingleFrameUploader({
  label,
  required,
  value,
  onChange,
  onFileSelect,
  uploadEntry,
}: SingleFrameUploaderProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [loading, setLoading] = useState(false);

  const processFile = (file: File) => {
    setLoading(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      onChange(reader.result as string);
      setLoading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (onFileSelect) onFileSelect(file);
      else processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (onFileSelect) onFileSelect(file);
      else processFile(file);
    }
  };

  const inputId = `frame-upload-${label.replace(/\s+/g, "-").toLowerCase()}`;

  return (
    <div className="mb-4">
      <label className="card-title text-card-foreground font-bold mb-2 block">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      {value || uploadEntry?.localPreview ? (
        <div className="relative w-full h-40 rounded-xl overflow-hidden border border-border/50 bg-card">
          <Image
            src={uploadEntry ? uploadEntry.localPreview : (value as string)}
            alt={label}
            fill
            className="object-contain"
          />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute top-2 right-2 p-1 rounded-full bg-red-500/90 hover:bg-red-600 transition-colors z-10"
          >
            <X className="w-3.5 h-3.5 text-white" />
          </button>
          {uploadEntry?.status === "uploading" && (
            <div className="absolute inset-0 bg-background/50 backdrop-blur-[2px] flex items-center justify-center">
              <RefreshCw className="w-8 h-8 text-primary animate-spin" />
            </div>
          )}
          {uploadEntry?.status === "failed" && (
            <div className="absolute inset-0 bg-red-500/10 flex flex-col items-center justify-center border-2 border-red-500/50 rounded-xl">
              <p className="text-red-500 font-bold text-xs bg-background/80 px-2 py-1 rounded">
                Upload Failed
              </p>
            </div>
          )}
          <label
            htmlFor={inputId}
            className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs px-3 py-1 rounded-full bg-primary/80 text-primary-foreground cursor-pointer hover:bg-primary transition-colors"
          >
            Change
          </label>
          <input
            id={inputId}
            type="file"
            accept="image/*"
            onChange={handleChange}
            className="hidden"
          />
        </div>
      ) : (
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
            htmlFor={inputId}
            className="flex flex-col items-center gap-2 cursor-pointer w-full h-full justify-center"
          >
            {loading || uploadEntry?.status === "uploading" ? (
              <svg
                className="animate-spin w-6 h-6 text-primary"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeOpacity="0.3"
                />
                <path
                  d="M4 12a8 8 0 0 1 8-8"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <ImagePlus className="w-7 h-7 text-muted-foreground" />
            )}
            <p className="card-subtitle text-card-foreground text-sm text-center">
              {loading || uploadEntry?.status === "uploading"
                ? "Uploading..."
                : isDragOver
                  ? "Drop here!"
                  : "Tap or drag to upload"}
            </p>
            <p className="text-xs text-muted-foreground">PNG, JPG, WEBP</p>
            <input
              id={inputId}
              type="file"
              accept="image/*"
              onChange={handleChange}
              className="hidden"
            />
          </label>
        </div>
      )}
    </div>
  );
}

/**
 * MultiImageUploader
 * A drop-zone that captures MULTIPLE images (up to maxCount) as base64 strings.
 */
interface MultiImageUploaderProps {
  maxCount: number;
  values: string[];
  onChange: (images: string[]) => void;
  file: string;
  onFilesSelect?: (files: File[]) => void;
  uploadEntries?: MediaUploadEntry[];
  onRemove?: (index: number) => void;
  required?: boolean;
}

export function MultiImageUploader({
  maxCount,
  values,
  onChange,
  file,
  onFilesSelect,
  uploadEntries,
  onRemove,
  required,
}: MultiImageUploaderProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [loading, setLoading] = useState(false);

  const processFiles = (files: File[]) => {
    const remaining = maxCount - values.length;
    const toProcess = files.slice(0, remaining);
    if (toProcess.length === 0) return;

    setLoading(true);
    let processed = 0;
    const newImages: string[] = [];

    toProcess.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newImages.push(reader.result as string);
        processed++;
        if (processed === toProcess.length) {
          onChange([...values, ...newImages]);
          setLoading(false);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (onFilesSelect) onFilesSelect(files);
    else processFiles(files);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith("image/"),
    );
    if (onFilesSelect) onFilesSelect(files);
    else processFiles(files);
  };

  const removeImage = (index: number) => {
    if (onRemove) onRemove(index);
    else onChange(values.filter((_, i) => i !== index));
  };

  const isFull = uploadEntries
    ? uploadEntries.length >= maxCount
    : values.length >= maxCount;
  const renderItems = uploadEntries || values;

  return (
    <div className="mb-4">
      <label className="card-title text-card-foreground font-bold mb-2 block">
        Upload Images
        {required && <span className="text-red-500 ml-1">*</span>}
        <span className="text-xs font-normal text-muted-foreground ml-2">
          ({renderItems.length}/{maxCount} uploaded)
        </span>
      </label>

      {/* Uploaded image thumbnails */}
      {renderItems.length > 0 && (
        <div className="flex flex-col gap-2 mb-2">
          {renderItems.map((item, i) => {
            const isEntry = uploadEntries !== undefined;
            const entry = isEntry ? (item as MediaUploadEntry) : null;
            const img = entry
              ? entry.uploadedUrl || entry.localPreview
              : (item as string);
            const status = entry ? entry.status : "uploaded";

            return (
              <div
                key={i}
                className="flex items-center gap-2.5 bg-secondary/30 rounded-lg p-2 text-xs"
              >
                {status === "uploading" ? (
                  <div className="h-10 w-10 rounded bg-secondary flex items-center justify-center shrink-0">
                    <RefreshCw className="w-4 h-4 animate-spin text-muted-foreground" />
                  </div>
                ) : status === "failed" || !img ? (
                  <div className="h-10 w-10 rounded bg-red-500/10 flex items-center justify-center shrink-0">
                    <span className="text-red-400 text-xs">!</span>
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={img}
                    alt="preview"
                    className="h-10 w-10 rounded object-cover shrink-0"
                  />
                )}
                <span
                  className={`truncate flex-1 font-medium ${
                    status === "uploading"
                      ? "text-muted-foreground animate-pulse"
                      : "text-foreground"
                  }`}
                >
                  {status === "uploading"
                    ? "Uploading…"
                    : entry?.fileName || "Image uploaded"}
                </span>
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="text-red-500 hover:text-red-600 transition-colors px-1 text-xs shrink-0"
                >
                  Remove
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add button — hidden when full */}
      {!isFull && (
        <div>
          <input
            id="multi-image-upload"
            type="file"
            accept="image/*"
            multiple
            onChange={handleChange}
            className="hidden"
          />
          <label
            htmlFor="multi-image-upload"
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
            {loading ? "Uploading…" : "Add image"}
          </label>
        </div>
      )}
    </div>
  );
}
