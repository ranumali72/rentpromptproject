"use client";

import React, { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { X, Download, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { toast } from "sonner";

interface ImageFullScreenViewerProps {
  imageSrc: string;
  autoOpen?: boolean;
  onClose?: () => void;
}

/**
 * A lightweight, zero-dependency full-screen image viewer.
 * No dynamic imports, no editor ref race conditions.
 * Supports zoom, rotation, download (via blob fetch), and Escape-to-close.
 */
const ImageFullScreenViewer: React.FC<ImageFullScreenViewerProps> = ({
  imageSrc,
  autoOpen = false,
  onClose,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (autoOpen && imageSrc) {
      setIsOpen(true);
    }
  }, [autoOpen, imageSrc]);

  // Reset zoom/rotation when modal closes
  useEffect(() => {
    if (!isOpen) {
      setScale(1);
      setRotation(0);
    }
  }, [isOpen]);

  // Escape key to close
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setScale(1);
    setRotation(0);
    if (onClose) onClose();
  }, [onClose]);

  const handleDownload = async () => {
    if (!imageSrc) return;
    setIsDownloading(true);
    try {
      // Fetch as blob so the browser actually downloads instead of navigating
      const response = await fetch(
        `${imageSrc}${imageSrc.includes("?") ? "&" : "?"}t=${Date.now()}`,
        { mode: "cors" },
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `image-${Date.now()}.png`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Image downloaded!");
    } catch (err: any) {
      console.error("Download failed:", err);
      // Fallback: open in new tab so user can right-click → save
      window.open(imageSrc, "_blank");
      toast.info("Opened in new tab — right-click to save.");
    } finally {
      setIsDownloading(false);
    }
  };

  const zoomIn = () => setScale((s) => Math.min(s + 0.25, 4));
  const zoomOut = () => setScale((s) => Math.max(s - 0.25, 0.25));
  const resetView = () => {
    setScale(1);
    setRotation(0);
  };
  const rotate = () => setRotation((r) => (r + 90) % 360);

  const modalContent = isOpen ? (
    <div
      className="fixed inset-0 z-[9999] bg-black/90 flex flex-col"
      onClick={closeModal}
    >
      {/* Top toolbar */}
      <div
        className="flex items-center justify-between px-4 py-3 bg-black/60 backdrop-blur-sm shrink-0"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="text-white text-sm font-medium opacity-60">
          Image Preview
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={zoomOut}
            title="Zoom out"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={zoomIn}
            title="Zoom in"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={rotate}
            title="Rotate 90°"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-all"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={resetView}
            title="Reset view"
            className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-all"
          >
            Reset
          </button>
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            title="Download image"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary hover:bg-primary/80 text-primary-foreground text-xs font-semibold transition-all disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            {isDownloading ? "Saving…" : "Download"}
          </button>
          <button
            onClick={closeModal}
            title="Close (Esc)"
            className="p-2 rounded-lg bg-red-500 hover:bg-red-600 text-white transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Image area — click outside to close */}
      <div
        className="flex-1 flex items-center justify-center overflow-hidden min-h-0 p-4"
        onClick={closeModal}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageSrc}
          alt="Full screen preview"
          onClick={(e) => e.stopPropagation()}
          style={{
            transform: `scale(${scale}) rotate(${rotation}deg)`,
            transition: "transform 0.2s ease",
            maxWidth: "100%",
            maxHeight: "100%",
            objectFit: "contain",
            cursor: scale > 1 ? "grab" : "default",
            userSelect: "none",
          }}
          draggable={false}
        />
      </div>

      {/* Footer hint */}
      <div
        className="text-center pb-2 text-white/30 text-xs shrink-0 select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {Math.round(scale * 100)}% · Press Esc or click outside to close
      </div>
    </div>
  ) : null;

  return <>{mounted && createPortal(modalContent, document.body)}</>;
};

export default ImageFullScreenViewer;
