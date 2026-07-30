"use client";

import React, { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { X, Download, ZoomIn, ZoomOut, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

interface ImageFullScreenViewerProps {
  /** Single-image mode (back-compat) — ignored when `images` has >1 entry. */
  imageSrc: string;
  /** Multi-output mode: every image from the same generation, so the user can
   * arrow through all of them without closing the viewer. Optional — omitting
   * it (or passing a 1-element array) keeps single-image behavior identical. */
  images?: string[];
  /** Which image in `images` to open on. Defaults to 0. */
  initialIndex?: number;
  /** Called whenever the viewer's current image changes (navigation), so the
   * caller's own "selected thumbnail" state can stay in sync after closing. */
  onIndexChange?: (index: number) => void;
  autoOpen?: boolean;
  onClose?: () => void;
}

/**
 * A lightweight, zero-dependency full-screen image viewer.
 * No dynamic imports, no editor ref race conditions.
 * Supports zoom, rotation, download (via blob fetch), Escape-to-close, and
 * — when `images` has more than one entry — left/right arrow navigation
 * across every image from the same multi-output generation.
 */
const ImageFullScreenViewer: React.FC<ImageFullScreenViewerProps> = ({
  imageSrc,
  images,
  initialIndex = 0,
  onIndexChange,
  autoOpen = false,
  onClose,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const gallery = images && images.length > 1 ? images : null;
  const currentSrc = gallery ? (gallery[currentIndex] ?? gallery[0]) : imageSrc;

  const goTo = useCallback(
    (index: number) => {
      if (!gallery) return;
      const next = ((index % gallery.length) + gallery.length) % gallery.length; // wrap both ways
      setCurrentIndex(next);
      onIndexChange?.(next);
    },
    [gallery, onIndexChange],
  );
  const goPrev = useCallback(() => goTo(currentIndex - 1), [goTo, currentIndex]);
  const goNext = useCallback(() => goTo(currentIndex + 1), [goTo, currentIndex]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (autoOpen && imageSrc) {
      setIsOpen(true);
    }
  }, [autoOpen, imageSrc]);

  // Re-sync to whichever image the caller opened the viewer on (e.g. the
  // thumbnail the user had selected) each time it's opened.
  useEffect(() => {
    if (autoOpen) setCurrentIndex(initialIndex);
  }, [autoOpen, initialIndex]);

  // Reset zoom/rotation when modal closes
  useEffect(() => {
    if (!isOpen) {
      setScale(1);
      setRotation(0);
    }
  }, [isOpen]);

  // Escape to close, Left/Right arrow keys to navigate between outputs
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, goPrev, goNext]); // eslint-disable-line react-hooks/exhaustive-deps

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setScale(1);
    setRotation(0);
    if (onClose) onClose();
  }, [onClose]);

  const handleDownload = async () => {
    if (!currentSrc) return;
    setIsDownloading(true);
    try {
      // Fetch as blob so the browser actually downloads instead of navigating
      const response = await fetch(
        `${currentSrc}${currentSrc.includes("?") ? "&" : "?"}t=${Date.now()}`,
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
      window.open(currentSrc, "_blank");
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
        className="relative flex-1 flex items-center justify-center overflow-hidden min-h-0 p-4"
        onClick={closeModal}
      >
        {gallery && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            title="Previous image"
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-full bg-white/10 hover:bg-white/25 text-white transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentSrc}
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

        {gallery && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            title="Next image"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 p-2.5 rounded-full bg-white/10 hover:bg-white/25 text-white transition-all"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}

        {gallery && (
          <div
            className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5"
            onClick={(e) => e.stopPropagation()}
          >
            {gallery.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                title={`Image ${i + 1}`}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === currentIndex ? "bg-white" : "bg-white/30 hover:bg-white/50"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer hint */}
      <div
        className="text-center pb-2 text-white/30 text-xs shrink-0 select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {gallery ? `Image ${currentIndex + 1} of ${gallery.length} · ` : ""}
        {Math.round(scale * 100)}% · Press Esc or click outside to close
        {gallery ? " · ← → to navigate" : ""}
      </div>
    </div>
  ) : null;

  return <>{mounted && createPortal(modalContent, document.body)}</>;
};

export default ImageFullScreenViewer;
