'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertTriangle, ArrowRight, BookOpen, ChevronLeft, ChevronRight, Info, Lightbulb, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { WALLET_DOCS, type Block, type DocSection } from './walletDocs'

export type GuideView = 'overview' | 'statement' | 'governance' | 'integrity' | 'people'

/** One muted line under the tab bar: the question this screen answers. */
const SUBTITLE: Record<GuideView, string> = {
  overview: 'Is everything OK, and how much moved in the dates you picked?',
  statement: 'Every Joule movement, newest first. Click a row for details. Export for accounting.',
  people: 'Check one person’s balance and history by their e-mail.',
  integrity: 'Automatic checks that should all be clear. Anything listed needs a look.',
  governance: 'Create new Joules safely and manage admin sign-in codes.',
}

export function TabSubtitle({ view }: { view: GuideView }) {
  return <p className="text-sm text-muted-foreground">{SUBTITLE[view]}</p>
}

const blockText = (b: Block): string =>
  b.t === 'p' || b.t === 'h'
    ? b.text
    : b.t === 'note'
      ? `${b.title ?? ''} ${b.text}`
      : b.t === 'steps' || b.t === 'list'
        ? b.items.join(' ')
        : b.t === 'table'
          ? [...b.head, ...b.rows.flat()].join(' ')
          : b.items.map((i) => `${i.label} ${i.sub}`).join(' ')

const NOTE = {
  tip: { icon: Lightbulb, cls: 'border-emerald-500/30 bg-emerald-500/10', ic: 'text-emerald-400', label: 'Tip' },
  info: { icon: Info, cls: 'border-sky-500/30 bg-sky-500/10', ic: 'text-sky-400', label: 'Good to know' },
  warn: { icon: AlertTriangle, cls: 'border-amber-500/40 bg-amber-500/10', ic: 'text-amber-400', label: 'Important' },
} as const

function RenderBlock({ b }: { b: Block }) {
  switch (b.t) {
    case 'p':
      return <p className="text-sm leading-relaxed text-muted-foreground">{b.text}</p>
    case 'h':
      return <h4 className="pt-2 !text-base font-semibold">{b.text}</h4>
    case 'list':
      return (
        <ul className="!space-y-1.5 text-sm text-muted-foreground">
          {b.items.map((x) => (
            <li key={x} className="flex gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
              <span className="min-w-0 leading-relaxed">{x}</span>
            </li>
          ))}
        </ul>
      )
    case 'steps':
      return (
        <ol className="!space-y-2">
          {b.items.map((x, i) => (
            <li key={x} className="flex gap-3 rounded-lg border bg-card/60 p-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground" aria-hidden>
                {i + 1}
              </span>
              <span className="min-w-0 text-sm leading-relaxed">
                <span className="sr-only">Step {i + 1}: </span>
                {x}
              </span>
            </li>
          ))}
        </ol>
      )
    case 'note': {
      const n = NOTE[b.tone]
      const Icon = n.icon
      return (
        <div className={cn('flex gap-3 rounded-lg border p-3', n.cls)} role="note">
          <Icon className={cn('mt-0.5 h-4 w-4 shrink-0', n.ic)} aria-hidden />
          <div className="min-w-0 text-sm leading-relaxed">
            <p className="font-semibold">{b.title ?? n.label}</p>
            <p className="text-muted-foreground">{b.text}</p>
          </div>
        </div>
      )
    }
    case 'table':
      return (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="bg-muted/40 text-xs font-medium text-muted-foreground">
              <tr>
                {b.head.map((h) => (
                  <th key={h} scope="col" className="px-3 py-2">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {b.rows.map((r) => (
                <tr key={r[0]}>
                  {r.map((c, i) => (
                    <td key={i} className={cn('px-3 py-2 align-top leading-relaxed', i === 0 ? 'font-medium' : 'text-muted-foreground')}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'flow':
      return (
        <ol className="flex flex-col gap-2 md:flex-row md:items-stretch">
          {b.items.map((it, i) => (
            <li key={it.label} className="flex items-center gap-2 md:flex-1">
              <div className="min-w-0 flex-1 rounded-lg border bg-card/60 p-3">
                <p className="text-sm font-semibold">{it.label}</p>
                <p className="text-xs text-muted-foreground">{it.sub}</p>
              </div>
              {i < b.items.length - 1 && <ArrowRight className="h-4 w-4 shrink-0 rotate-90 text-muted-foreground md:rotate-0" aria-hidden />}
            </li>
          ))}
        </ol>
      )
  }
}

/** The full Wallet guide: searchable, with a chapter list on the left (a dropdown on a phone) and previous/next at the end. */
function GuideBody() {
  const [active, setActive] = useState(WALLET_DOCS[0].id)
  const [query, setQuery] = useState('')
  const scroller = useRef<HTMLDivElement>(null)

  const q = query.trim().toLowerCase()
  const visible: DocSection[] = useMemo(
    () => (q ? WALLET_DOCS.filter((s) => `${s.title} ${s.summary} ${s.blocks.map(blockText).join(' ')}`.toLowerCase().includes(q)) : WALLET_DOCS),
    [q],
  )
  const section = visible.find((s) => s.id === active) ?? visible[0] ?? WALLET_DOCS[0]
  const index = visible.findIndex((s) => s.id === section.id)

  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
  }, [section.id])

  const prev = index > 0 ? visible[index - 1] : null
  const next = index >= 0 && index < visible.length - 1 ? visible[index + 1] : null

  return (
    <div className="grid [&.grid]:!grid-cols-[minmax(0,1fr)] min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] md:[&.grid]:!grid-cols-[16rem_minmax(0,1fr)] md:grid-rows-1">
      <nav aria-label="Guide chapters" className="min-h-0 border-b p-3 md:overflow-y-auto md:border-b-0 md:border-r">
        <label className="relative block">
          <span className="sr-only">Search the guide</span>
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the guide"
            className="h-9 w-full rounded-md border bg-background pl-8 pr-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
        </label>
        <label className="mt-2 block md:hidden">
          <span className="sr-only">Chapter</span>
          <select value={section.id} onChange={(e) => setActive(e.target.value)} className="h-9 w-full rounded-md border bg-background px-2 text-sm">
            {visible.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
        <ul className="mt-3 hidden !space-y-0.5 md:block">
          {visible.length === 0 && <li className="px-2 py-1.5 text-sm text-muted-foreground">Nothing matches “{query}”.</li>}
          {visible.map((s) => {
            const on = s.id === section.id
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setActive(s.id)}
                  aria-current={on ? 'page' : undefined}
                  className={cn(
                    'w-full rounded-md px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                    on ? 'bg-primary/15 text-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <span className="block text-sm font-medium">{s.title}</span>
                  <span className="block text-xs opacity-80">{s.summary}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div ref={scroller} className="min-h-0 overflow-y-auto p-3 sm:p-6">
        {visible.length === 0 ? (
          <p className="text-sm text-muted-foreground">No chapter matches “{query}”. Try a simpler word, for example “export”, “code” or “stuck”.</p>
        ) : (
          <article className="mx-auto max-w-3xl !space-y-3 sm:!space-y-4">
            <header>
              <p className="text-xs font-medium uppercase tracking-wide text-primary">
                Chapter {WALLET_DOCS.findIndex((s) => s.id === section.id) + 1} of {WALLET_DOCS.length}
              </p>
              <h3 className="mt-1 !text-xl font-semibold sm:!text-2xl">{section.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{section.summary}</p>
            </header>
            {section.blocks.map((b, i) => (
              <RenderBlock key={i} b={b} />
            ))}
            <footer className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
              {prev ? (
                <button type="button" onClick={() => setActive(prev.id)} className="inline-flex items-center gap-1.5 rounded-md border bg-[hsl(var(--card))] px-3 py-2 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <ChevronLeft className="h-4 w-4" aria-hidden /> {prev.title}
                </button>
              ) : (
                <span />
              )}
              {next && (
                <button type="button" onClick={() => setActive(next.id)} className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  {next.title} <ChevronRight className="h-4 w-4" aria-hidden />
                </button>
              )}
            </footer>
          </article>
        )}
      </div>
    </div>
  )
}

/** The "Wallet guide" button and the full guide it opens. (Kept under its old export name so WalletTab needs no change.) */
export function GlossaryDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-md border bg-[hsl(var(--card))] px-3 py-1.5 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <BookOpen className="h-4 w-4" aria-hidden /> Wallet guide
        </button>
      </DialogTrigger>
      <DialogContent className="flex h-[90vh] w-[calc(100vw-1rem)] max-w-5xl flex-col gap-0 overflow-hidden whitespace-normal p-0 sm:w-[calc(100vw-2rem)]">
        <DialogHeader className="border-b px-3 py-3 pr-12 text-left sm:px-6 sm:py-4 sm:pr-14">
          <DialogTitle className="!text-lg">Wallet guide</DialogTitle>
          <DialogDescription>How the wallet works, how to read each screen, and step-by-step instructions for every task.</DialogDescription>
        </DialogHeader>
        <GuideBody />
      </DialogContent>
    </Dialog>
  )
}
