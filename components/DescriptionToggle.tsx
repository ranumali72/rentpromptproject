// DescriptionToggle.jsx
"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";

const DescriptionToggle = ({ description = "" }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleDescription = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsExpanded((prev) => !prev);
  };

  const maxLength = 200;
  const isLong = description.length > maxLength;
  const shortDescription = description.slice(0, maxLength);
  
  const inlineComponents = {
    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-500 hover:underline"
      >
        {children}
      </a>
    ),
    p: ({ children }) => <span>{children}</span>,
  };

  return (
    <div className="text-base text-muted-foreground">
      <div className="inline-block">
        {isExpanded ? (
          <div className="inline">
            <ReactMarkdown
              components={{
                ...inlineComponents,
                p: ({ children }) => <span className="inline">{children}</span>
              }}
              className="inline first-letter:uppercase"
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
            >
              {description}
            </ReactMarkdown>
            {isLong && (
              <button
                onClick={toggleDescription}
                className="ml-1.5 px-1.5 py-0.5 -mt-0.5 text-blue-500 hover:underline focus:outline-none whitespace-nowrap inline-block text-sm"
              >
                Show less
              </button>
            )}
          </div>
        ) : (
          <div className="inline">
            <ReactMarkdown
              components={{
                ...inlineComponents,
                p: ({ children }) => <span className="inline">{children}</span>
              }}
              className="inline first-letter:uppercase"
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
            >
              {isLong ? shortDescription : description}
            </ReactMarkdown>
            {isLong && (
              <span className="inline-flex items-baseline -mt-1">
                <span className="inline-block">…</span>
                <button
                  onClick={toggleDescription}
                  className="ml-1.5 px-1.5 py-0.5 -mt-0.5 text-blue-500 hover:underline focus:outline-none whitespace-nowrap inline-block text-sm"
                >
                  Show more
                </button>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DescriptionToggle;