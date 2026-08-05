import { defaultSchema } from 'rehype-sanitize'

// Helpers for content authored in the rich-text editor. Bounty descriptions may be
// rich-text HTML (new) or plain text / light markdown (existing bounties), so everything
// here has to stay correct for both.

/**
 * Sanitization schema for user-authored bounty content rendered on public pages. Raw HTML
 * has to be allowed (the editor emits it) but every render path must strip scripts, event
 * handlers, iframes, and form elements. Extends the default with the tags/attributes the
 * editor actually produces — classes are inert, so allowing them is safe.
 */
export const bountyHtmlSchema = {
  ...defaultSchema,
  tagNames: [...(defaultSchema.tagNames || []), 'u', 's', 'span'],
  attributes: {
    ...defaultSchema.attributes,
    '*': [...(defaultSchema.attributes?.['*'] || []), 'className'],
  },
}

const BLOCK_END = /<\/(p|div|h[1-6]|li|blockquote|tr)>/gi
const TAG = /<[^>]*>/g
const SCRIPTISH = /<(script|style)[\s\S]*?<\/\1>/gi

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
}

/**
 * The editor emits markup even when nothing has been typed (an empty Quill document is
 * `<p><br></p>`), so a plain `!value.trim()` check reads an empty editor as filled and
 * lets a blank description through validation.
 */
export function isRichTextEmpty(value?: string | null): boolean {
  if (!value) return true
  const text = decodeEntities(value.replace(SCRIPTISH, '').replace(TAG, ''))
  return text.trim().length === 0
}

/**
 * Older bounties were typed in a plain textarea, where every newline is a real line break —
 * but markdown collapses single newlines into spaces, turning a multi-line requirements
 * list into one run-on paragraph. Promote those to hard breaks. Rich-text content already
 * carries its own block structure and is passed through untouched, as are fenced code
 * blocks, where trailing whitespace is meaningful.
 */
export function preserveLineBreaks(markdown: string): string {
  if (/<\/?(p|div|h[1-6]|ul|ol|li|blockquote|pre|br)\b/i.test(markdown)) return markdown
  return markdown
    .split(/(```[\s\S]*?```)/g)
    .map((chunk, i) => {
      if (i % 2 === 1) return chunk // odd chunks are the fenced code blocks
      return chunk
        .split('\n')
        .map((line) => (line.trim() === '' ? line : `${line.replace(/\s+$/, '')}  `))
        .join('\n')
    })
    .join('')
}

/** Flattens rich text to a single-line excerpt for cards, previews, and meta tags. */
export function richTextToPlainText(value?: string | null): string {
  if (!value) return ''
  return decodeEntities(
    value
      .replace(SCRIPTISH, '')
      .replace(BLOCK_END, ' ')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(TAG, ''),
  )
    .replace(/\s+/g, ' ')
    .trim()
}
