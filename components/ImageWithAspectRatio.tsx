"use client";

import React, { useRef, useState, useEffect } from "react";
import "tui-image-editor/dist/tui-image-editor.css";
import ImageEditor from "@toast-ui/react-image-editor";
import customTheme from "./customTheme";
import Image from "next/image";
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
    if (isOpen && imageSrc) {
      setIsLoading(true); // Show loading spinner
      setTimeout(() => {
        if (editorRef.current) {
          const editorInstance = editorRef.current.getInstance();
          if (editorInstance) {
            editorInstance
              .loadImageFromURL(imageSrc, "Editable Image")
              .then(() => {
                setIsLoading(false); // Hide loading spinner
              })
              .catch((error) => {
                console.error("Error loading image:", error);
                alert("Failed to load the image. Please check the URL.");
                setIsLoading(false); // Hide loading spinner
              });
          } else {
            console.error("Editor instance is not available.");
            setIsLoading(false); // Hide loading spinner
          }
        } else {
          console.error("Editor ref is not available.");
          setIsLoading(false); // Hide loading spinner
        }
      }, 500);
    } else {
      setIsLoading(true); // Show spinner if imageSrc is null or undefined
    }
  }, [isOpen, imageSrc]);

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

      {isOpen && (
        <div
          className="fixed top-0 left-0 w-full h-200 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={closeModal}
        >
          <div
            className="relative w-full max-w-7xl h-[600px] md:h-[700px] lg:h-[750px] rounded-2xl border border-gray-600/30 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm shadow-2xl flex flex-col overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Responsive Header (Visible on sm and md, Hidden on lg) */}
            <div className="flex justify-between items-center bg-gray-800/50 backdrop-blur-sm p-2 rounded-t-lg shadow-md md:hidden">
              {/* "Edit Image" Label */}
              <div className="text-white text-sm font-medium p-2">
                Edit Image
              </div>

              {/* Buttons */}
              <div className="flex items-center">
                <button
                  onClick={handleSaveAndDownload}
                  className="rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow transition hover:bg-primary/80 whitespace-nowrap"
                >
                  Save & Download
                </button>
                <button
                  onClick={closeModal}
                  className="ml-2 rounded-full bg-primary px-2 py-1 text-sm font-semibold text-primary-foreground shadow-lg transition hover:bg-primary/80"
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
              </div>
            </div>

            {/* Save & Download Button (Visible on lg) */}
            <button
              onClick={handleSaveAndDownload}
              className="absolute top-4 right-20 z-10 hidden rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-lg transition hover:bg-primary/80 md:block"
            >
              Save & Download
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
            <div className="w-full h-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] overflow-auto">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500"></div>
                </div>
              ) : (
                <ImageEditor
                  ref={editorRef}
                  includeUI={{
                    loadImage: {
                      path: validImageSrc,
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
                  cssMaxHeight={isMobile ? 500 : 700}
                  cssMaxWidth={isMobile ? 400 : 1000}
                  selectionStyle={{
                    cornerSize: 20,
                    rotatingPointOffset: 70,
                  }}
                  usageStatistics={true}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FullScreenImageEditor;
