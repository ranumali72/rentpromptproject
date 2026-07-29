// DescriptionToggle.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import { sanitizeRichText } from "@/lib/sanitizeHtml";

import "react-quill/dist/quill.snow.css";

const COLLAPSED_HEIGHT_EM = 14;

const DescriptionToggle = ({ description = "" }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const innerContentRef = useRef<HTMLDivElement | null>(null);

  const toggleDescription = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsExpanded((prev) => !prev);
  };

  useEffect(() => {
    const element = contentRef.current;
    const innerElement = innerContentRef.current;

    if (!element || !innerElement) return;

    const checkOverflow = () => {
      const fontSize = Number.parseFloat(window.getComputedStyle(element).fontSize) || 16;
      const collapsedHeight = fontSize * COLLAPSED_HEIGHT_EM;
      const contentHeight = innerElement.scrollHeight;
      const hasOverflow = contentHeight > collapsedHeight + 1;

      setIsOverflowing(hasOverflow);
    };

    checkOverflow();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", checkOverflow);
      return () => window.removeEventListener("resize", checkOverflow);
    }

    const resizeObserver = new ResizeObserver(() => {
      checkOverflow();
    });

    resizeObserver.observe(element);
    window.addEventListener("resize", checkOverflow);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener("resize", checkOverflow);
    };
  }, [description]);

  return (
    <div className="text-base text-muted-foreground w-full rentprompts-quill-renderer">
      <style>{`
        /* Provide massive headings to match the editor UI */
        .rentprompts-quill-renderer .ql-editor h1 {
          font-size: 2.75em !important;
          font-weight: 600 !important;
          margin-top: 0 !important;
          margin-bottom: 0.8888em !important;
          line-height: 1.11 !important;
        }
        .rentprompts-quill-renderer .ql-editor h2 {
          font-size: 2em !important;
          font-weight: 600 !important;
          margin-top: 2em !important;
          margin-bottom: 1em !important;
          line-height: 1.3333 !important;
        }
        .rentprompts-quill-renderer .ql-editor h3 {
          font-size: 1.75em !important;
          font-weight: 600 !important;
          margin-top: 1.6em !important;
          margin-bottom: 0.6em !important;
          line-height: 1.6 !important;
        }
        /* Fix code block overflow */
        .rentprompts-quill-renderer .ql-editor pre.ql-syntax {
          max-width: 100% !important;
          overflow-x: auto !important;
          white-space: pre-wrap !important;
          word-wrap: break-word !important;
          background-color: rgba(255, 255, 255, 0.05) !important;
          padding: 1em !important;
          border-radius: 0.5rem !important;
        }
        /* Ensure lists are visible */
        .rentprompts-quill-renderer .ql-editor ul, 
        .rentprompts-quill-renderer .ql-editor ol {
          padding-left: 1.5em !important;
        }
        /* Remove default Quill padding so text aligns properly */
        .rentprompts-quill-renderer .ql-editor {
          padding: 0 !important;
        }
      `}</style>
      <div
        ref={contentRef}
        className="w-full relative transition-all duration-300 ql-snow"
        style={
          !isExpanded
            ? {
                maxHeight: `${COLLAPSED_HEIGHT_EM}em`,
                overflow: "hidden",
              }
            : undefined
        }
      >
        <div
          ref={innerContentRef}
          className="ql-editor px-0 py-0"
          dangerouslySetInnerHTML={{ __html: sanitizeRichText(description) }}
        />
      </div>
      {isOverflowing && (
        <button
          onClick={toggleDescription}
          className="p-0 min-h-0 text-primary hover:underline focus:outline-none text-sm font-semibold inline-block"
        >
          {isExpanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
};

export default DescriptionToggle;
