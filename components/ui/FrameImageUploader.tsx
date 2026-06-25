"use client";

import { useState } from "react";
import { X, ImagePlus, RefreshCw } from "lucide-react";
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
            className="flex flex-col items-center gap-2 cursor-pointer w-full h-full justify-center px-4"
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
      <label
        className={`${file === "Rentform" ? "text-sm font-semibold text-foreground" : "text-card-foreground font-bold"} card-title mb-2 block`}
      >
        Upload Images
        {required && (
          <span className="text-red-500 ml-1">*</span>
        )}
        <span className="text-xs font-normal text-muted-foreground ml-2">
          ({renderItems.length}/{maxCount} uploaded)
        </span>
      </label>

      {/* Uploaded image thumbnails */}
      {renderItems.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {renderItems.map((item, i) => {
            const isEntry = uploadEntries !== undefined;
            const img = isEntry
              ? (item as MediaUploadEntry).localPreview
              : (item as string);
            const status = isEntry
              ? (item as MediaUploadEntry).status
              : "uploaded";

            return (
              <div
                key={i}
                className="relative w-20 h-20 rounded-lg overflow-hidden border border-border/50 group"
              >
                <Image
                  src={img}
                  alt={`image-${i + 1}`}
                  fill
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 p-0.5 rounded-full bg-red-500/90 hover:bg-red-600 transition-colors z-10"
                >
                  <X className="w-3 h-3 text-white" />
                </button>
                {status === "uploading" && (
                  <div className="absolute inset-0 bg-background/50 backdrop-blur-[2px] flex items-center justify-center">
                    <RefreshCw className="w-6 h-6 text-primary animate-spin" />
                  </div>
                )}
                {status === "failed" && (
                  <div className="absolute inset-0 bg-red-500/10 flex flex-col items-center justify-center border-2 border-red-500/50 rounded-lg">
                    <X className="w-6 h-6 text-red-500" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Upload zone — hidden when full */}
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
            htmlFor="multi-image-upload"
            className="flex flex-col items-center gap-2 cursor-pointer w-full h-full justify-center px-4"
          >
            {loading ? (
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
              {loading
                ? "Uploading..."
                : isDragOver
                  ? "Drop here!"
                  : `Tap or drag to add images (max ${maxCount})`}
            </p>
            <p className="text-xs text-muted-foreground">PNG, JPG, WEBP</p>
            <input
              id="multi-image-upload"
              type="file"
              accept="image/*"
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
