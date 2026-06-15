"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import { Hash, Copy, Check } from "lucide-react";
import { useState } from "react";

interface TextOutputFormatterProps {
  content: string;
}

// Custom Code Block component with copy button
const CodeBlock = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  const [copied, setCopied] = useState(false);
  const language = className?.replace('language-', '') || '';
  const code = String(children).replace(/\n$/, '');

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group my-4 rounded-xl overflow-hidden border border-border/50 bg-secondary/30">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-secondary/50 border-b border-border/30">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {language || 'code'}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-500" />
              <span className="text-emerald-500">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      {/* Code */}
      <pre className="p-4 overflow-x-auto text-sm">
        <code className="font-mono text-foreground/90">{code}</code>
      </pre>
    </div>
  );
};

// Inline code component
const InlineCode = ({ children }: { children: React.ReactNode }) => (
  <code className="px-1.5 py-0.5 bg-secondary/80 text-primary font-mono text-sm rounded border border-border/30">
    {children}
  </code>
);

export const TextOutputFormatter: React.FC<TextOutputFormatterProps> = ({ content }) => {
  if (!content || typeof content !== 'string') {
    return <p className="text-foreground/80">{String(content)}</p>;
  }

  // Process hashtags to make them styled but keep them as text for markdown
  const processedContent = content;

  return (
    <div className="prose-container w-full min-w-0 break-words [overflow-wrap:anywhere]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-2xl font-bold text-foreground mt-6 mb-4 pb-2 border-b border-border/30 w-full min-w-0 break-words whitespace-pre-wrap first:mt-0 last:mb-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-xl font-bold text-foreground mt-6 mb-3 pb-2 border-b border-border/20 w-full min-w-0 break-words whitespace-pre-wrap first:mt-0 last:mb-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-lg font-semibold text-foreground mt-5 mb-2 flex items-center gap-2 w-full min-w-0 first:mt-0 last:mb-0">
              <span className="w-1 h-5 bg-white/20 rounded-full shrink-0" />
              <span className="flex-1 min-w-0 break-words whitespace-pre-wrap">{children}</span>
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="text-base font-semibold text-foreground mt-4 mb-2 w-full min-w-0 break-words whitespace-pre-wrap first:mt-0 last:mb-0">
              {children}
            </h4>
          ),

          // Paragraphs
          p: ({ children }) => (
            <p
              className="text-foreground/90 leading-7 my-3 break-words whitespace-pre-wrap [overflow-wrap:anywhere] w-full min-w-0 first:mt-0 last:mb-0"
              style={{ overflowWrap: "anywhere", wordBreak: "break-word" }}
            >
              {children}
            </p>
          ),

          // Lists
          ul: ({ children }) => (
            <ul className="my-3 space-y-2 pl-1 first:mt-0 last:mb-0">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-3 space-y-2 pl-1 list-none counter-reset-item first:mt-0 last:mb-0">
              {children}
            </ol>
          ),
          li: ({ children, ordered, index }: any) => (
            <li className="flex items-start gap-3 text-foreground/90 leading-7 w-full min-w-0">
              {ordered !== undefined ? (
                <span className="text-white/40 font-bold text-sm min-w-[1.5rem] mt-0.5 shrink-0">
                  {(index || 0) + 1}.
                </span>
              ) : (
                <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-white/30 shrink-0" />
              )}
              <span className="flex-1 min-w-0 break-words whitespace-pre-wrap">{children}</span>
            </li>
          ),

          // Blockquote
          blockquote: ({ children }) => (
            <blockquote className="my-4 pl-4 py-3 pr-4 border-l-2 border-white/20 bg-white/5 rounded-r-xl italic text-white/70">
              {children}
            </blockquote>
          ),

          // Horizontal rule
          hr: () => (
            <hr className="my-6 border-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
          ),

          // Code blocks
          pre: ({ children }) => <>{children}</>,
          code: ({ inline, className, children }: any) => {
            if (inline) {
              return <InlineCode>{children}</InlineCode>;
            }
            return <CodeBlock className={className}>{children}</CodeBlock>;
          },

          // Links
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary underline underline-offset-2 hover:text-primary/80 transition-colors"
            >
              {children}
            </a>
          ),

          // Strong/Bold
          strong: ({ children }) => (
            <strong className="font-semibold text-foreground">{children}</strong>
          ),

          // Emphasis/Italic
          em: ({ children }) => (
            <em className="italic text-foreground/80">{children}</em>
          ),

          // Tables (if any)
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto rounded-xl border border-border/50">
              <table className="w-full text-sm">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-secondary/50 border-b border-border/50">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-4 py-3 text-left font-semibold text-foreground">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-4 py-3 text-foreground/90 border-t border-border/30">
              {children}
            </td>
          ),
        }}
      >
        {processedContent}
      </ReactMarkdown>

      {/* Post-process hashtags at the end */}
      {content.includes('#') && (
        <HashtagSection content={content} />
      )}
    </div>
  );
};

// Separate component for hashtags
const HashtagSection: React.FC<{ content: string }> = ({ content }) => {
  // Extract all hashtags from content
  const hashtagMatches = content.match(/#[\w]+/g);
  if (!hashtagMatches || hashtagMatches.length === 0) return null;

  // Get unique hashtags
  const uniqueHashtags = Array.from(new Set(hashtagMatches));

  // Only show if there are hashtags that look like social media tags
  const socialHashtags = uniqueHashtags.filter(tag =>
    !tag.match(/^#[0-9]+$/) && // Not just numbers like #1, #2
    tag.length > 2
  );

  if (socialHashtags.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 pt-4 mt-4 border-t border-border/30">
      {socialHashtags.slice(0, 10).map((tag, i) => (
        <span
          key={i}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-primary/15 to-primary/5 text-primary rounded-full text-sm font-medium border border-primary/20 hover:border-primary/40 hover:from-primary/25 hover:to-primary/10 transition-all cursor-pointer"
        >
          <Hash className="w-3.5 h-3.5" />
          <span>{tag.slice(1)}</span>
        </span>
      ))}
    </div>
  );
};

export default TextOutputFormatter;
