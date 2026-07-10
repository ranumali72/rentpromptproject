import DOMPurify from 'isomorphic-dompurify'

// DOMPurify strips the `target` attribute by default, which would make
// rich-text links that were authored to open in a new tab open in the same tab
// instead. We keep `target` (via ADD_ATTR below) but force a safe `rel` here so
// that keeping it can never reintroduce reverse-tabnabbing.
if (typeof (DOMPurify as any).addHook === 'function') {
  DOMPurify.addHook('afterSanitizeAttributes', (node: any) => {
    if (node?.tagName === 'A' && node.getAttribute?.('target') === '_blank') {
      node.setAttribute('rel', 'noopener noreferrer')
    }
  })
}

/**
 * Sanitize creator/user-authored rich-text HTML before rendering it via
 * `dangerouslySetInnerHTML`.
 *
 * Rich-text descriptions (Quill/Lexical output) are shown to every visitor of a
 * product / AI-app / blog page. Rendering them raw is a stored-XSS vector: a
 * creator could embed `<img src=x onerror=...>` or `<script>` to run JS in every
 * viewer's browser (and steal their session). DOMPurify keeps the safe
 * formatting tags (bold, links, lists, headings, images, …) while stripping
 * `<script>`, inline event handlers (`onerror`/`onclick`/…), and dangerous URI
 * schemes (`javascript:`), so legitimate formatting is preserved.
 *
 * Works on both the server (SSR) and the client (isomorphic build).
 */
export function sanitizeRichText(dirty: string | undefined | null): string {
  if (!dirty) return ''
  return DOMPurify.sanitize(String(dirty), {
    USE_PROFILES: { html: true },
    // Keep target="_blank" on links (rel is forced safe by the hook above).
    ADD_ATTR: ['target'],
  })
}
