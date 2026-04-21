// DescriptionToggle.jsx
"use client";

import { useState } from "react";

const DescriptionToggle = ({ description = "" }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleDescription = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsExpanded((prev) => !prev);
  };

  // Check if content is long enough to warrant a toggle.
  // We approximate by checking string length of the raw HTML,
  // or we could just always show the toggle if it's over a certain length.
  const isLong = description.length > 400;

  return (
    <div className="text-base text-muted-foreground w-full">
      <div
        className={`w-full relative transition-all duration-300 ${
          !isExpanded && isLong
            ? "line-clamp-6 overflow-hidden max-h-[14em]"
            : "max-h-full"
        }`}
        // Using dangerouslySetInnerHTML to preserve HTML from ReactQuill
        dangerouslySetInnerHTML={{ __html: description }}
      />
      {isLong && (
        <button
          onClick={toggleDescription}
          className="mt-2 text-primary hover:underline focus:outline-none text-sm font-semibold inline-block"
        >
          {isExpanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
};

export default DescriptionToggle;