'use client'

import { Copy } from 'lucide-react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { describeEntry } from '@/lib/wallet/describe'
import { flowLabel, fmtDateTime, fmtJoules, fundedByLabel, humanize } from '@/lib/wallet/format'
import type { EntryDto } from './types'
import { Amount, Field, StatusPill } from './ui'

const who = (p: { email: string | null; name: string | null } | null, fallback: string) =>
  p ? (p.name ? `${p.name} · ${p.email ?? ''}` : (p.email ?? fallback)) : fallback

async function copy(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(`${what} copied`)
  } catch {
    toast.error('Could not copy. Select the text and copy it manually.')
  }
}

function CopyBtn({ text, what }: { text: string; what: string }) {
  return (
    <button type="button" onClick={() => copy(text, what)} className="shrink-0 rounded-md border p-1.5 text-muted-foreground hover:text-foreground" aria-label={`Copy ${what.toLowerCase()}`}>
      <Copy className="h-3.5 w-3.5" aria-hidden />
    </button>
  )
}

/** Everything the ledger recorded about one movement, including who did it and why. Ids and keys sit under "Technical details". */
export function EntryDetail({ entry, tz, onClose }: { entry: EntryDto | null; tz: string; onClose: () => void }) {
  return (
    <Dialog open={!!entry} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] [&.grid]:!grid-cols-[minmax(0,1fr)] w-[calc(100vw-1rem)] max-w-2xl overflow-y-auto whitespace-normal p-3 sm:w-[calc(100vw-2rem)] sm:p-6">
        {entry && (
          <>
            <DialogHeader>
              <DialogTitle className="flex flex-wrap items-center gap-2 pr-6">
                <span className="break-words">{entry.categoryLabel}</span>
                <StatusPill tone={entry.direction === 'credit' ? 'ok' : 'info'}>{entry.direction === 'credit' ? 'Into the platform wallet' : 'Out of the platform wallet'}</StatusPill>
              </DialogTitle>
              <DialogDescription>
                Transaction #{entry.seq} · {fmtDateTime(entry.postedAt, tz)}
              </DialogDescription>
            </DialogHeader>

            <p className="break-words rounded-lg border bg-muted/30 px-3 py-2.5 text-sm font-medium sm:px-4">{describeEntry(entry).headline}</p>

            <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-muted/50 px-3 sm:px-4 py-3">
              <span className="text-sm text-muted-foreground">Amount</span>
              <Amount value={entry.direction === 'credit' ? entry.amount : -entry.amount} signed className="text-xl" digits={6} />
            </div>

            <dl className="grid [&.grid]:!grid-cols-[minmax(0,1fr)] [&.grid]:!gap-x-4 [&.grid]:!gap-y-3 sm:[&.grid]:!grid-cols-2">
              <Field label="Type">{flowLabel(entry.flow)}</Field>
              <Field label="Paid for by">{fundedByLabel(entry.fundedBy)}</Field>
              <Field label="Platform balance after">{fmtJoules(entry.runningBalance, 2)}</Field>
              <Field label="Other side">{entry.counterpartyType === 'user' ? who(entry.counterpartyUser, 'User') : humanize(entry.counterpartyType)}</Field>
              <Field label="Source">{entry.sourceType ? humanize(entry.sourceType) : '—'}</Field>
              <Field label="Caused by">
                {humanize(entry.actorType)}
                {entry.actorUser ? ` · ${who(entry.actorUser, '')}` : ''}
              </Field>
              {entry.reason && (
                <div className="sm:col-span-2">
                  <Field label="Reason">{entry.reason}</Field>
                </div>
              )}
              {entry.note && (
                <div className="sm:col-span-2">
                  <Field label="Note">{entry.note}</Field>
                </div>
              )}
              {entry.reversalOf && (
                <div className="sm:col-span-2">
                  <Field label="Reverses">
                    {humanize(entry.reversalOf.category)} · {fmtJoules(entry.reversalOf.amountMicro / 1_000_000, 2)} Joules
                  </Field>
                </div>
              )}
            </dl>

            <details className="rounded-lg border bg-muted/20 px-3 sm:px-4 py-3 text-sm">
              <summary className="cursor-pointer select-none font-medium text-muted-foreground hover:text-foreground">Technical details</summary>
              <dl className="mt-3 grid [&.grid]:!grid-cols-[minmax(0,1fr)] [&.grid]:!gap-3">
                <Field label="Reference id" mono>
                  <span className="flex items-start justify-between gap-2">
                    <span className="min-w-0 break-all">{entry.sourceId ?? '—'}</span>
                    {entry.sourceId && <CopyBtn text={entry.sourceId} what="Reference id" />}
                  </span>
                </Field>
                <Field label="Idempotency key" mono>
                  <span className="flex items-start justify-between gap-2">
                    <span className="min-w-0 break-all">{entry.idempotencyKey}</span>
                    <CopyBtn text={entry.idempotencyKey} what="Key" />
                  </span>
                </Field>
                <Field label="Entry id" mono>
                  <span className="break-all">{entry.id}</span>
                </Field>
                {entry.actorIpHash && (
                  <Field label="Network (hashed address)" mono>
                    <span className="break-all" title="The same value means the same network address; the address itself is never shown.">{entry.actorIpHash}</span>
                  </Field>
                )}
                {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                  <Field label="Raw data">
                    <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-md bg-muted/60 p-2 font-mono text-xs">{JSON.stringify(entry.metadata, null, 2)}</pre>
                  </Field>
                )}
              </dl>
            </details>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
