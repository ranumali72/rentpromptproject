'use client'

import dynamic from 'next/dynamic'
import { useMemo } from 'react'

// Loaded on demand — Quill touches `document`, so it can't run during SSR, and keeping it
// out of the initial bundle matters on a form this size.
const ReactQuill = dynamic(
  async () => {
    await import('react-quill/dist/quill.snow.css')
    return (await import('react-quill')).default
  },
  {
    ssr: false,
    loading: () => (
      <div className="h-[140px] rounded-md border border-border bg-background animate-pulse" />
    ),
  },
)

// Deliberately text-only: bounties already have a dedicated file-attachment field, and
// images/video inside a spec make the create form heavy for no real gain.
const FULL_TOOLBAR = [
  [{ header: [2, 3, false] }],
  ['bold', 'italic', 'underline'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['blockquote', 'link'],
  ['clean'],
]

// Milestone deliverables are short lists — headings and quotes would be noise.
const COMPACT_TOOLBAR = [
  ['bold', 'italic'],
  [{ list: 'bullet' }, { list: 'ordered' }],
  ['link'],
  ['clean'],
]

const FORMATS = [
  'header',
  'bold',
  'italic',
  'underline',
  'strike',
  'list',
  'bullet',
  'link',
  'blockquote',
]

export default function BountyRichEditor({
  value,
  onChange,
  placeholder,
  disabled = false,
  compact = false,
  ariaLabel,
}: {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  disabled?: boolean
  compact?: boolean
  ariaLabel?: string
}) {
  const modules = useMemo(
    () => ({
      toolbar: compact ? COMPACT_TOOLBAR : FULL_TOOLBAR,
      clipboard: { matchVisual: false },
    }),
    [compact],
  )

  return (
    <div
      className={`bounty-editor ${compact ? 'bounty-editor--compact' : ''} ${
        disabled ? 'opacity-60 pointer-events-none' : ''
      }`}
      aria-label={ariaLabel}
    >
      <ReactQuill
        theme="snow"
        value={value || ''}
        onChange={onChange}
        readOnly={disabled}
        placeholder={placeholder}
        modules={modules}
        formats={FORMATS}
      />

      {/* Quill ships a light-theme stylesheet; these map it onto the app's tokens so the
          editor matches every other field instead of punching a white box into the form. */}
      <style jsx global>{`
        /* Nothing here may exceed the column width — on a narrow phone an overflowing
           editor drags the whole form wider, which clips every label and hint beside it. */
        .bounty-editor {
          max-width: 100%;
          min-width: 0;
        }
        .bounty-editor .ql-toolbar.ql-snow {
          border-color: hsl(var(--border));
          border-top-left-radius: 0.375rem;
          border-top-right-radius: 0.375rem;
          background: hsl(var(--secondary) / 0.3);
          /* Quill's toolbar groups are inline-blocks with no whitespace between them, so
             there is no break opportunity and the row can't wrap. Flex gives it one. */
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 2px 6px;
          max-width: 100%;
        }
        /* Quill spaces groups with margin-right; the flex gap above replaces it, and the
           trailing margin would otherwise push the last group off a narrow row. */
        .bounty-editor .ql-toolbar.ql-snow .ql-formats {
          margin-right: 0;
        }
        .bounty-editor .ql-container.ql-snow {
          border-color: hsl(var(--border));
          border-bottom-left-radius: 0.375rem;
          border-bottom-right-radius: 0.375rem;
          background: hsl(var(--background));
          font-family: inherit;
          font-size: 0.875rem;
          max-width: 100%;
        }
        .bounty-editor .ql-editor {
          min-height: 160px;
          color: hsl(var(--foreground));
          line-height: 1.6;
          max-width: 100%;
          overflow-wrap: anywhere;
          word-break: break-word;
        }
        .bounty-editor--compact .ql-editor {
          min-height: 96px;
        }
        .bounty-editor .ql-editor.ql-blank::before {
          color: hsl(var(--muted-foreground));
          font-style: normal;
          opacity: 0.7;
        }
        /* Toolbar icons/labels default to near-black, invisible on a dark surface. */
        .bounty-editor .ql-snow .ql-stroke {
          stroke: hsl(var(--muted-foreground));
        }
        .bounty-editor .ql-snow .ql-fill {
          fill: hsl(var(--muted-foreground));
        }
        .bounty-editor .ql-snow .ql-picker {
          color: hsl(var(--muted-foreground));
        }
        .bounty-editor .ql-snow button:hover .ql-stroke,
        .bounty-editor .ql-snow button.ql-active .ql-stroke,
        .bounty-editor .ql-snow .ql-picker-label:hover .ql-stroke {
          stroke: hsl(var(--primary));
        }
        .bounty-editor .ql-snow button:hover .ql-fill,
        .bounty-editor .ql-snow button.ql-active .ql-fill {
          fill: hsl(var(--primary));
        }
        .bounty-editor .ql-snow button.ql-active,
        .bounty-editor .ql-snow .ql-picker-item.ql-selected {
          color: hsl(var(--primary));
        }
        /* Dropdown panels (heading picker, link tooltip) render on their own surface. */
        .bounty-editor .ql-snow .ql-picker-options {
          background: hsl(var(--popover));
          border-color: hsl(var(--border));
        }
        .bounty-editor .ql-snow .ql-tooltip {
          background: hsl(var(--popover));
          border-color: hsl(var(--border));
          color: hsl(var(--foreground));
          box-shadow: 0 4px 16px rgb(0 0 0 / 0.3);
        }
        .bounty-editor .ql-snow .ql-tooltip input[type='text'] {
          background: hsl(var(--background));
          border-color: hsl(var(--border));
          color: hsl(var(--foreground));
        }
        .bounty-editor .ql-snow .ql-editor a {
          color: hsl(var(--primary));
        }
      `}</style>
    </div>
  )
}
