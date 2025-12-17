"use client";

import React from "react";
import { Globe, ExternalLink, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

interface WebSource {
  title: string;
  url: string;
  snippet: string;
}

interface WebSearchSourcesProps {
  sources: WebSource[];
  className?: string;
}

/**
 * Displays web search sources with expandable snippets
 * Shown when web search is enabled and sources are returned
 */
export const WebSearchSources: React.FC<WebSearchSourcesProps> = ({ sources, className = "" }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!sources || sources.length === 0) return null;

  // Get favicon from URL
  const getFavicon = (url: string) => {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
    } catch {
      return null;
    }
  };

  return (
    <div className={`mb-4 ${className}`}>
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group w-full"
      >
        <Globe className="w-4 h-4 text-primary/70" />
        <span className="font-medium">Web Sources ({sources.length})</span>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 ml-auto opacity-50 group-hover:opacity-100" />
        ) : (
          <ChevronDown className="w-4 h-4 ml-auto opacity-50 group-hover:opacity-100" />
        )}
      </button>

      {/* Collapsed view - show source pills */}
      {!isExpanded && (
        <div className="flex flex-wrap gap-2 mt-2">
          {sources.slice(0, 3).map((source, idx) => (
            <a
              key={idx}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-secondary/60 hover:bg-secondary text-xs rounded-full border border-border/50 hover:border-primary/30 transition-all group"
            >
              {getFavicon(source.url) && (
                <img 
                  src={getFavicon(source.url)!} 
                  alt="" 
                  className="w-3 h-3 rounded-sm"
                  onError={(e) => (e.currentTarget.style.display = 'none')}
                />
              )}
              <span className="text-foreground/80 group-hover:text-foreground max-w-[120px] truncate">
                {source.title}
              </span>
              <ExternalLink className="w-3 h-3 opacity-40 group-hover:opacity-100" />
            </a>
          ))}
          {sources.length > 3 && (
            <span className="text-xs text-muted-foreground px-2 py-1">
              +{sources.length - 3} more
            </span>
          )}
        </div>
      )}

      {/* Expanded view - show full sources */}
      {isExpanded && (
        <div className="mt-3 space-y-2 animate-in slide-in-from-top-2 duration-200">
          {sources.map((source, idx) => (
            <a
              key={idx}
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-3 bg-secondary/40 hover:bg-secondary/60 rounded-xl border border-border/50 hover:border-primary/30 transition-all group"
            >
              <div className="flex items-start gap-3">
                {/* Favicon */}
                <div className="mt-0.5 shrink-0">
                  {getFavicon(source.url) ? (
                    <img 
                      src={getFavicon(source.url)!} 
                      alt="" 
                      className="w-5 h-5 rounded"
                      onError={(e) => (e.currentTarget.style.display = 'none')}
                    />
                  ) : (
                    <Globe className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm text-foreground line-clamp-1">
                      [{idx + 1}] {source.title}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {source.snippet}
                  </p>
                  <span className="text-xs text-primary/70 mt-1 block truncate">
                    {new URL(source.url).hostname}
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export default WebSearchSources;
