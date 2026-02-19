"use client";

import React, { useRef, useState, useEffect } from "react";
import "tui-image-editor/dist/tui-image-editor.css";
import dynamic from "next/dynamic";
const ImageEditor = dynamic(() => import("@toast-ui/react-image-editor"), { ssr: false }) as any;
import customTheme from "./customTheme";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { createPortal } from "react-dom";
import { toast } from "sonner";

interface ImageWithEditorProps {
  imageSrc: string;
  autoOpen?: boolean;
  onClose?: () => void;
}

const FullScreenImageEditor: React.FC<ImageWithEditorProps> = ({
  imageSrc,
  autoOpen = false,
  onClose,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const editorRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);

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
    if (onClose) {
      onClose();
    }
  };

  const handleSaveAndDownload = () => {
    if (editorRef.current) {
      const editorInstance = editorRef.current.getInstance();
      if (editorInstance) {
        try {
          const dataURL = editorInstance.toDataURL();
          setEditedImage(dataURL);

          // Trigger download
          const link = document.createElement("a");
          link.href = dataURL;
          link.download = "edited-image.png";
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

    setMounted(true);

    // Add event listener for window resize
    window.addEventListener("resize", handleResize);

    // Cleanup the event listener on component unmount
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Auto-open editor if autoOpen prop is true
  useEffect(() => {
    if (autoOpen && imageSrc) {
      setIsOpen(true);
    }
  }, [autoOpen, imageSrc]);

  // Suppress Toast UI Image Editor errors
  useEffect(() => {
    const originalError = console.error;
    console.error = (...args) => {
      // Suppress specific Toast UI Image Editor errors
      if (
        args[0]?.toString().includes("Cannot read properties of null") ||
        args[0]?.toString().includes("tui-image-editor") ||
        args[0]?.toString().includes("CustomEvents.fire")
      ) {
        return; // Ignore this error
      }
      originalError.apply(console, args);
    };

    // Also suppress runtime errors in Next.js error overlay
    const handleError = (event: ErrorEvent) => {
      if (
        event.message?.includes("Cannot read properties of null") ||
        event.message?.includes("tui-image-editor") ||
        event.message?.includes("CustomEvents.fire")
      ) {
        event.preventDefault();
        event.stopPropagation();
        return false;
      }
    };

    window.addEventListener("error", handleError);

    return () => {
      console.error = originalError;
      window.removeEventListener("error", handleError);
    };
  }, []);

  useEffect(() => {
    let objectUrl: string | null = null;
    let isCancelled = false;

    if (isOpen && imageSrc) {
      setIsLoading(true);

      const loadAndInit = async () => {
        // Wait for editor ref to be available first
        await new Promise((resolve) => setTimeout(resolve, 800));
        if (isCancelled) return;

        // Strategy 1: Fetch as blob (no credentials — these are public CDN URLs)
        try {
          const fetchUrl = `${imageSrc}${imageSrc.includes("?") ? "&" : "?"}t=${Date.now()}`;
          console.log("Fetching image for editor:", fetchUrl);

          const response = await fetch(fetchUrl, {
            mode: "cors",
            // No credentials — external CDNs (Replicate, R2) reject credentialed requests
          });

          if (!response.ok) {
            throw new Error(
              `Failed to fetch image: ${response.status} ${response.statusText}`,
            );
          }

          const blob = await response.blob();
          console.log("Image fetched as blob successfully, size:", blob.size);

          if (isCancelled) return;

          objectUrl = URL.createObjectURL(blob);
          console.log("Created object URL:", objectUrl);

          if (editorRef.current) {
            const editorInstance = editorRef.current.getInstance();
            if (editorInstance) {
              await editorInstance.loadImageFromURL(
                objectUrl,
                "Editable Image",
              );
              console.log("Image loaded into editor successfully");
              return; // Success — done
            }
          }
          throw new Error("Editor ref is not available.");
        } catch (fetchError: any) {
          if (isCancelled) return;
          console.warn(
            "Blob fetch failed, trying direct URL fallback:",
            fetchError.message,
          );

          // Strategy 2: Load the image URL directly into the editor
          // (works if the server allows img-tag CORS; canvas may be tainted but at least shows the image)
          try {
            if (editorRef.current) {
              const editorInstance = editorRef.current.getInstance();
              if (editorInstance) {
                await editorInstance.loadImageFromURL(
                  imageSrc,
                  "Editable Image",
                );
                console.log("Image loaded via direct URL fallback");
                return; // Success via fallback
              }
            }
            throw new Error("Editor ref is not available.");
          } catch (fallbackError: any) {
            if (!isCancelled) {
              console.error("Both load strategies failed:", fallbackError);
              toast.error(
                `Failed to load image: ${fetchError.message || "Unknown error"}`,
              );
            }
          }
        } finally {
          if (!isCancelled) {
            setIsLoading(false);
          }
        }
      };

      loadAndInit();
    } else {
      setIsLoading(true);
    }

    return () => {
      isCancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [isOpen, imageSrc]);

  const modalContent = isOpen ? (
    <div
      className="fixed inset-0 w-full h-full bg-black bg-opacity-75 z-[9999] flex items-center justify-center p-0 md:p-4"
      onClick={closeModal}
    >
      <div
        className="relative bg-white w-full h-[100vh] rounded-none md:rounded-lg shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Responsive Header (Visible on sm and md, Hidden on lg) */}
        <div className="flex justify-between items-center bg-gray-800/50 backdrop-blur-sm p-2 rounded-t-lg shadow-md md:hidden">
          {/* "Edit Image" Label */}
          <div className="text-white text-sm font-medium p-2">Edit Image</div>

          {/* Buttons */}
          <div className="flex items-center">
            <button
              onClick={handleSaveAndDownload}
              className="rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow transition hover:bg-primary/80 whitespace-nowrap"
            >
              Download
            </button>
            <button
              onClick={closeModal}
              className="ml-2 rounded-full bg-red-500 hover:bg-red-600 p-2 text-white shadow-lg transition w-[44px] flex justify-center items-center"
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

        {/* Save & Download Button (Visible on lg) */}
        <button
          onClick={handleSaveAndDownload}
          className="absolute top-4 right-20 z-10 hidden rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-lg transition hover:bg-primary/80 md:block"
        >
          Download
        </button>

        {/* Cross Button (Visible on lg) */}
        <button
          onClick={closeModal}
          className="absolute top-4 right-4 z-10 hidden rounded-full bg-red-500 hover:bg-red-600 p-2 text-white shadow-lg transition md:block"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-6 h-6"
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

        {/* Image Editor Container */}
        <div className="w-full flex-1 overflow-hidden flex items-center justify-center bg-gray-900/50">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="h-16 w-16 animate-spin text-primary" />
            </div>
          ) : null}

          <div className={isLoading ? "hidden" : "w-full h-full"}>
            <ImageEditor
              ref={editorRef}
              key={validImageSrc} // Force remount on image change
              includeUI={{
                // Remove automatic load to prevent race condition with manual load
                // loadImage: { ... },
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
                toolbar: {
                  menu: [
                    "crop",
                    "flip",
                    "rotate",
                    "draw",
                    "shape",
                    "text",
                    "filter",
                  ],
                },
              }}
              cssMaxHeight={
                typeof window !== "undefined"
                  ? isMobile
                    ? Math.floor(window.innerHeight * 0.62) // Mobile: leave room for header (~50px) + bottom menu bar (~50px)
                    : Math.floor(window.innerHeight * 0.75)
                  : isMobile
                    ? 400
                    : 600
              }
              cssMaxWidth={
                typeof window !== "undefined"
                  ? Math.floor(window.innerWidth * 0.95)
                  : isMobile
                    ? 600
                    : 1100
              }
              selectionStyle={{
                cornerSize: 20,
                rotatingPointOffset: 70,
              }}
              usageStatistics={true}
            />
          </div>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <div className="relative">
      {/* Hide Toast UI Image Editor error notifications */}
      <style jsx global>{`
        .__react_component_tooltip,
        .tui-image-editor-container .tui-image-editor-help-menu,
        [data-nextjs-toast-wrapper],
        nextjs-portal,
        #__next-build-watcher,
        [data-nextjs-dialog-overlay],
        [data-nextjs-dialog],
        [data-nextjs-toast] {
          display: none !important;
        }
        /* Hide all scrollbars in image editor */
        .tui-image-editor-container,
        .tui-image-editor-container *,
        .tui-image-editor-main-container,
        .tui-image-editor-wrap {
          scrollbar-width: none !important;
          -ms-overflow-style: none !important;
        }
        .tui-image-editor-container::-webkit-scrollbar,
        .tui-image-editor-container *::-webkit-scrollbar,
        .tui-image-editor-main-container::-webkit-scrollbar,
        .tui-image-editor-wrap::-webkit-scrollbar {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
        }
        /* Constrain canvas to prevent overflow */
        .tui-image-editor-canvas-container,
        .lower-canvas,
        .upper-canvas {
          max-width: 100% !important;
          object-fit: contain !important;
        }
        .tui-image-editor-main {
          overflow: hidden !important;
        }
        /* Shrink bottom menu icons on mobile so all 9 fit and stay centered */
        @media (max-width: 768px) {
          /* Keep TUI's native table-cell + text-align:center — just shrink item spacing */
          .tui-image-editor-menu > .tui-image-editor-item {
            padding: 6px 6px 2px 6px !important;
            margin: 0 1px !important;
          }
          .tui-image-editor-container .svg_ic-menu {
            width: 24px !important;
            height: 24px !important;
          }
        }
      `}</style>

      {!autoOpen && (
        <div className="flex flex-col items-center mb-4">
          <div className="relative group">
            <Image
              src={editedImage || imageSrc || fallbackImage}
              alt="Preview"
              className="border rounded shadow-lg"
              width={500}
              height={0} // actual height
            />
            {/* Mobile Edit Button - Only visible on mobile */}
            <button
              onClick={openModal}
              type="button"
              className="absolute top-2 right-2 md:hidden bg-primary text-white hover:bg-primary/90 rounded-full p-2 shadow-md transition-all duration-200 flex items-center justify-center"
              aria-label="Edit Image"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
            </button>
          </div>
          {/* Desktop Edit Button - Only visible on md and up */}
          <button
            onClick={openModal}
            type="button"
            className="hidden md:block mt-4 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-lg transition hover:bg-primary/80"
          >
            Open in Editor
          </button>
        </div>
      )}

      {/* Render the modal content using a Portal into document.body */}
      {mounted && createPortal(modalContent, document.body)}
    </div>
  );
};

export default FullScreenImageEditor;
