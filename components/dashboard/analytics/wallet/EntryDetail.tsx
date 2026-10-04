'use client'

import { Copy } from 'lucide-react'
import { toast } from 'sonner'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { fmtDateTime, fmtJoules, humanize } from '@/lib/wallet/format'
import type { EntryDto } from './types'
import { Amount, Field, StatusPill } from './ui'

const who = (p: { email: string | null; name: string | null } | null, fallback: string) =>
  p ? (p.name ? `${p.name} · ${p.email ?? ''}` : (p.email ?? fallback)) : fallback

async function copy(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(`${what} copied`)
  } catch {
    toast.error('Could not copy — select the text and copy it manually.')
  }
}

/** Everything the ledger recorded about one movement, including who did it and why. */
export function EntryDetail({ entry, tz, onClose }: { entry: EntryDto | null; tz: string; onClose: () => void }) {
  return (
    <Dialog open={!!entry} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] w-[calc(100vw-2rem)] max-w-2xl overflow-y-auto">
        {entry && (
          <>
            <DialogHeader>
              <DialogTitle className="flex flex-wrap items-center gap-2 pr-6">
                <span className="break-words">{entry.categoryLabel}</span>
                <StatusPill tone={entry.direction === 'credit' ? 'ok' : 'info'}>{entry.direction === 'credit' ? 'Into the wallet' : 'Out of the wallet'}</StatusPill>
              </DialogTitle>
              <DialogDescription>
                Entry #{entry.seq} · {fmtDateTime(entry.postedAt, tz)}
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-muted/50 px-4 py-3">
              <span className="text-sm text-muted-foreground">Amount</span>
              <Amount value={entry.direction === 'credit' ? entry.amount : -entry.amount} signed className="text-xl" digits={6} />
            </div>

            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              <Field label="Kind of movement">{humanize(entry.flow)}</Field>
              <Field label="Funded by">{humanize(entry.fundedBy)}</Field>
              <Field label="Wallet balance after">{fmtJoules(entry.runningBalance, 6)}</Field>
              <Field label="Counterparty">{entry.counterpartyType === 'user' ? who(entry.counterpartyUser, 'User') : humanize(entry.counterpartyType)}</Field>
              <Field label="Source">{entry.sourceType ? `${humanize(entry.sourceType)}${entry.sourceId ? ` · ${entry.sourceId}` : ''}` : '—'}</Field>
              <Field label="Caused by">
                {humanize(entry.actorType)}
                {entry.actorUser ? ` · ${who(entry.actorUser, '')}` : ''}
                {entry.actorIp ? ` · ${entry.actorIp}` : ''}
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
                    {humanize(entry.reversalOf.category)} · {fmtJoules(entry.reversalOf.amountMicro / 1_000_000, 6)} Joules
                  </Field>
                </div>
              )}
              <div className="sm:col-span-2">
                <Field label="Idempotency key" mono>
                  <span className="flex items-start justify-between gap-2">
                    <span className="min-w-0 break-all">{entry.idempotencyKey}</span>
                    <button type="button" onClick={() => copy(entry.idempotencyKey, 'Key')} className="shrink-0 rounded-md border p-1.5 text-muted-foreground hover:text-foreground" aria-label="Copy idempotency key">
                      <Copy className="h-3.5 w-3.5" aria-hidden />
                    </button>
                  </span>
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Entry id" mono>
                  <span className="break-all">{entry.id}</span>
                </Field>
              </div>
              {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                <div className="sm:col-span-2">
                  <Field label="Details">
                    <pre className="max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-md bg-muted/60 p-2 font-mono text-[11px]">{JSON.stringify(entry.metadata, null, 2)}</pre>
                  </Field>
                </div>
              )}
            </dl>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
