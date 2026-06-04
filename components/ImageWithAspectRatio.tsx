"use client";

import React, { useRef, useState, useEffect } from "react";
import ReactDOM from "react-dom";
import "tui-image-editor/dist/tui-image-editor.css";
import ImageEditor from "@toast-ui/react-image-editor";
import customTheme from "./customTheme";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";


interface ImageWithEditorProps {
  imageSrc: string;
  onDownload?: () => void;
  originalFormat?: string;
}

const FullScreenImageEditor: React.FC<ImageWithEditorProps> = ({
  imageSrc,
  onDownload,
  originalFormat,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const editorRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [proxiedSrc, setProxiedSrc] = useState<string | null>(null);
  const [proxyFailed, setProxyFailed] = useState(false);

  const [isMobile, setIsMobile] = useState(false);

  // Fallback image if imageSrc is null
  const fallbackImage = "/hero.png";
  const validImageSrc = imageSrc || fallbackImage;

  // Open modal only if imageSrc is valid
  const openModal = () => {
    if (!imageSrc) {
      alert("Please provide a valid image URL.");
      return;
    }
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
  };

  const handleSaveAndDownload = () => {
    if (editorRef.current) {
      const editorInstance = editorRef.current.getInstance();
      if (editorInstance) {
        try {
          // Determine extension from original format prop or original imageSrc
          let ext = originalFormat || "png";
          if (!originalFormat && imageSrc) {
            if (imageSrc.startsWith("data:")) {
              const mimeMatch = imageSrc.match(/data:image\/(jpeg|jpg|png|webp|gif);/i);
              if (mimeMatch) {
                ext = mimeMatch[1].toLowerCase();
              }
            } else {
              const urlWithoutQuery = imageSrc.split("?")[0];
              const urlExtMatch = urlWithoutQuery.match(/\.(jpeg|jpg|png|webp|gif)(\?|$)/i);
              if (urlExtMatch) {
                ext = urlExtMatch[1].toLowerCase();
              }
            }
          }

          // Map jpg to jpeg for toDataURL format
          const format = ext === "jpg" ? "jpeg" : ext;

          // Generate data URL in the correct format
          const dataURL = editorInstance.toDataURL({ format });
          setEditedImage(dataURL);

          // Trigger download
          const link = document.createElement("a");
          link.href = dataURL;
          link.download = `edited-image.${ext}`;
          link.click();
        } catch (error) {
          console.error("Error saving edited image:", error);
          alert("Failed to save the edited image.");
        }
      } else {
        console.error("Editor instance is not available.");
      }
    } else {
      console.error("Editor ref is not available.");
    }
    closeModal();
  };

  // Detect screen size and update `isMobile` state
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768); // Adjust the breakpoint as needed
    };

    // Initial check
    handleResize();

    // Add event listener for window resize
    window.addEventListener("resize", handleResize);

    // Cleanup the event listener on component unmount
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    if (isOpen && imageSrc) {
      setIsLoading(true);
      setProxyFailed(false);
      const fetchImage = async () => {
        let finalSrc = imageSrc;
        if (imageSrc.startsWith("http") && !imageSrc.includes(window.location.host)) {
          try {
            const fetchSrc = `/api/download-proxy?url=${encodeURIComponent(imageSrc)}`;
            const res = await fetch(fetchSrc);
            if (!res.ok) {
              throw new Error(`Proxy error: ${res.status}`);
            }
            const blob = await res.blob();
            let mimeType = res.headers.get("content-type") || "image/jpeg";
            if (mimeType.includes("application/octet-stream") || mimeType.includes("application/json")) {
              const ext = imageSrc.split('.').pop()?.toLowerCase();
              if (ext === 'png') mimeType = 'image/png';
              else if (ext === 'webp') mimeType = 'image/webp';
              else mimeType = 'image/jpeg';
            }
            const imageBlob = new Blob([blob], { type: mimeType });
            finalSrc = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(imageBlob);
            });
          } catch (fetchErr) {
            console.warn("Failed to fetch image via proxy:", fetchErr);
            // Mark as failed — editor will show error state instead of broken canvas
            setProxyFailed(true);
            setIsLoading(false);
            toast.error("Could not load image for editing. Please try again.");
            return;
          }
        }
        setProxiedSrc(finalSrc);
        setIsLoading(false);
      };
      fetchImage();
    } else if (!isOpen) {
      setProxiedSrc(null);
      setProxyFailed(false);
    }
  }, [isOpen, imageSrc]);

  return (
    <div className="relative w-full">
      {/* Image + mobile pencil button */}
      <div className="relative group w-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={editedImage || imageSrc || fallbackImage}
          alt="Preview"
          className="w-full h-auto object-contain rounded-lg shadow-lg block"
        />
        {/* Mobile: small pencil circle ON image - top right */}
        <button
          onClick={openModal}
          type="button"
          className="absolute top-2 right-2 md:hidden bg-primary text-white hover:bg-primary/90 rounded-full p-2.5 shadow-lg transition-all duration-200 flex items-center justify-center"
          aria-label="Edit Image"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
          </svg>
        </button>
      </div>

      {/* Desktop: Open in Editor + Download buttons below image in one row */}
      <div className="hidden md:flex justify-center items-center gap-3 mt-4">
        <button
          onClick={openModal}
          type="button"
          className="flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground shadow-lg transition hover:bg-primary/80 hover:scale-105"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
          </svg>
          Open in Editor
        </button>
        {onDownload && (
          <button
            onClick={onDownload}
            type="button"
            className="flex items-center gap-2 rounded-full border border-border bg-secondary px-5 py-2 text-sm font-semibold text-foreground shadow transition hover:bg-secondary/80 hover:scale-105"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            Download
          </button>
        )}
      </div>

      {isOpen &&
        ReactDOM.createPortal(
          <div
            className="fixed inset-0 bg-black/70 z-[9999] flex items-center justify-center overflow-hidden"
            onClick={closeModal}
          >
            <div
              className="relative flex flex-col bg-[#1a1a1a] rounded-2xl shadow-2xl overflow-hidden"
              style={{
                width: "min(95vw, 1200px)",
                height: "min(95vh, 850px)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Unified Top Header — always visible on all screens */}
              <div className="flex-shrink-0 flex justify-between items-center bg-gray-900/80 backdrop-blur-sm px-4 py-2 border-b border-gray-700/50">
                <div className="text-white text-sm font-semibold tracking-wide">
                  Edit Image
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveAndDownload}
                    className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground shadow transition hover:bg-primary/80 whitespace-nowrap"
                  >
                    Save &amp; Download
                  </button>
                  <button
                    onClick={closeModal}
                    className="rounded-full bg-red-500 hover:bg-red-600 p-1.5 text-white shadow-lg transition flex items-center justify-center"
                    aria-label="Close"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-5 h-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.293 4.293a1 1 0 011.414 0L10 7.586l4.293-4.293a1 1 0 111.414 1.414L11.414 9l4.293 4.293a1 1 0 11-1.414 1.414L10 10.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 9 4.293 4.707a1 1 0 010-1.414z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Image Editor Container */}
              <div className="flex-1 w-full min-h-0 overflow-hidden">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center h-full gap-3">
                    <Loader2 className="w-10 h-10 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground font-medium">Loading image...</p>
                  </div>
                ) : proxyFailed ? (
                  <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-6">
                    <p className="text-base font-semibold text-foreground/70">Failed to load image</p>
                    <p className="text-sm text-muted-foreground">The image could not be prepared for editing. Try downloading it first.</p>
                  </div>
                ) : (
                  <ImageEditor
                    ref={editorRef}
                    includeUI={{
                      loadImage: {
                        path: proxiedSrc || validImageSrc,
                        name: "Editable Image",
                      },
                      theme: customTheme,
                      menu: [
                        "crop",
                        "rotate",
                        "flip",
                        "filter",
                        "text",
                        "shape",
                        "icon",
                        "mask",
                        "draw",
                      ],
                      uiSize: {
                        width: "100%",
                        height: "100%",
                      },
                      menuBarPosition: "bottom",
                    }}
                    cssMaxHeight={isMobile ? 400 : 680}
                    cssMaxWidth={isMobile ? 360 : 1100}
                    selectionStyle={{
                      cornerSize: 20,
                      rotatingPointOffset: 70,
                    }}
                    usageStatistics={false}
                  />
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default FullScreenImageEditor;
