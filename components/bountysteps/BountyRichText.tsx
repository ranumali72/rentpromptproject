import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import rehypeSanitize from 'rehype-sanitize'
import { bountyHtmlSchema, preserveLineBreaks } from '@/lib/utils/richText'

/**
 * The single renderer for creator-authored bounty content — used by the create form's live
 * preview, the public detail page, and the milestone timeline, so what a creator formats
 * in the editor is exactly what an applicant reads. Handles rich-text HTML from the editor
 * and the plain text / light markdown older bounties hold, and always sanitizes: this is
 * public, user-controlled content.
 */
export default function BountyRichText({
  content,
  className = '',
  compact = false,
}: {
  content?: string | null
  className?: string
  compact?: boolean
}) {
  if (!content) return null

  const body = compact ? 'text-xs' : 'text-sm'
  const gap = compact ? 'mb-1.5' : 'mb-2'

  return (
    // min-w-0 + max-w-full stop this growing past a flex/grid parent, and whiteSpace:normal
    // overrides any inherited pre/nowrap — together these keep long prose inside the card
    // instead of running under its edge.
    <div
      className={`min-w-0 max-w-full ${className}`}
      style={{ wordBreak: 'break-word', overflowWrap: 'anywhere', whiteSpace: 'normal' }}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, bountyHtmlSchema]]}
        components={{
          h1: ({ children }) => (
            <h3 className={`font-bold text-foreground leading-tight mt-3 first:mt-0 mb-1.5 ${compact ? 'text-sm' : 'text-lg'}`}>
              {children}
            </h3>
          ),
          h2: ({ children }) => (
            <h4 className={`font-semibold text-foreground leading-tight mt-3 first:mt-0 mb-1.5 ${compact ? 'text-sm' : 'text-base'}`}>
              {children}
            </h4>
          ),
          h3: ({ children }) => (
            <h5 className={`font-semibold text-primary leading-tight mt-2.5 first:mt-0 mb-1 ${compact ? 'text-xs' : 'text-sm'}`}>
              {children}
            </h5>
          ),
          p: ({ children }) => (
            <p className={`${body} leading-relaxed ${gap} last:mb-0 break-words`}>{children}</p>
          ),
          ul: ({ children }) => (
            <ul className={`list-disc list-outside pl-5 ${gap} space-y-1 marker:text-muted-foreground break-words`}>{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className={`list-decimal list-outside pl-5 ${gap} space-y-1 marker:text-muted-foreground break-words`}>{children}</ol>
          ),
          li: ({ children }) => <li className={`${body} leading-relaxed break-words`}>{children}</li>,
          // Code blocks never wrap on their own — scroll them instead of letting one long
          // line push the whole card wide.
          pre: ({ children }) => (
            <pre className={`${gap} max-w-full overflow-x-auto rounded-md bg-muted p-3 text-xs`}>{children}</pre>
          ),
          table: ({ children }) => (
            <div className={`${gap} max-w-full overflow-x-auto`}>
              <table className="text-xs border-collapse">{children}</table>
            </div>
          ),
          strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
          em: ({ children }) => <em className="italic">{children}</em>,
          blockquote: ({ children }) => (
            <blockquote className={`border-l-2 border-primary/40 pl-3 italic text-muted-foreground ${gap}`}>
              {children}
            </blockquote>
          ),
          code: ({ children }) => (
            <code className="px-1 py-0.5 rounded bg-muted text-[0.85em] font-mono">{children}</code>
          ),
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              {children}
            </a>
          ),
        }}
      >
        {preserveLineBreaks(content)}
      </ReactMarkdown>
    </div>
  )
}
