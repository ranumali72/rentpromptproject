// DescriptionToggle.jsx
"use client";

import { useState } from "react";

import "react-quill/dist/quill.snow.css";

const DescriptionToggle = ({ description = "" }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleDescription = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsExpanded((prev) => !prev);
  };

  const isLong = description.length > 400;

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
        className={`w-full relative transition-all duration-300 ql-snow ${
          !isExpanded && isLong
            ? "line-clamp-6 overflow-hidden max-h-[14em]"
            : "max-h-full"
        }`}
      >
        <div
          className="ql-editor px-0 py-0"
          dangerouslySetInnerHTML={{ __html: description }}
        />
      </div>
      {isLong && (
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
