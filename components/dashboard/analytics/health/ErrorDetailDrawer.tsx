'use client'

import { ExternalLink, RotateCcw, X } from 'lucide-react'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { useHealthErrorGroup, type ErrorGroupRow, type ErrorOccurrence } from '@/app/hooks/use-health-errors'
import { httpStatusOf } from './healthApi'
import { CopyButton } from './CopyButton'
import { ErrorGroupActions, isSnoozed } from './ErrorGroupActions'
import { ErrorGroupBadges } from './ErrorGroupBadges'
import { formatLocalDateTime, statusColor } from './format'
import { timeAgo } from './timeAgo'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-xs text-foreground break-words">{children}</dd>
    </div>
  )
}

function OccurrenceCard({ occ }: { occ: ErrorOccurrence }) {
  const c = occ.context ?? {}
  return (
    <li className="rounded border bg-card/50 p-3">
      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Field label="Time">{new Date(occ.at).toLocaleString()}</Field>
        <Field label="Request id">
          {occ.requestId ? (
            <span className="inline-flex items-center gap-2 font-mono">
              <span className="break-all">{occ.requestId}</span>
              <CopyButton text={occ.requestId} ariaLabel="Copy request id" />
            </span>
          ) : (
            '—'
          )}
        </Field>
        <Field label="User id">
          {occ.userId ? (
            <span className="inline-flex items-center gap-2 font-mono">
              <span className="break-all">{occ.userId}</span>
              <CopyButton text={occ.userId} ariaLabel="Copy user id" />
            </span>
          ) : (
            '—'
          )}
        </Field>
        <Field label="Release">{c.release ? <span className="font-mono">{c.release}</span> : '—'}</Field>
        <Field label="Instance">{c.instance ? <span className="font-mono">{c.instance}</span> : '—'}</Field>
        <Field label="Environment">{c.environment ?? '—'}</Field>
        <Field label="URL">{c.url ? <span className="font-mono break-all">{c.url}</span> : '—'}</Field>
        <Field label="User agent">{c.userAgent ?? '—'}</Field>
      </dl>
    </li>
  )
}

function DrawerBody({ group }: { group: ErrorGroupRow }) {
  const occurrences = group.recentOccurrences ?? []
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-sm font-semibold tabular-nums ${statusColor(group.status)}`}>{group.status || 'Browser'}</span>
          <span className="font-mono text-xs text-muted-foreground">{group.method}</span>
          <span className="font-mono text-xs text-foreground break-all">{group.route}</span>
        </div>
        <ErrorGroupBadges group={group} />
        <p className="text-sm text-foreground break-words">{group.message}</p>
        <ErrorGroupActions group={group} />
        {isSnoozed(group) && (
          <p className="text-xs text-muted-foreground">Snoozed until {formatLocalDateTime(group.ignoredUntil)} — hidden from the default list and KPIs.</p>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-3 rounded border bg-muted/20 p-3 sm:grid-cols-3">
        <Field label="First seen">
          {formatLocalDateTime(group.firstSeenAt)} ({timeAgo(group.firstSeenAt)})
        </Field>
        <Field label="Last seen">
          {formatLocalDateTime(group.lastSeenAt)} ({timeAgo(group.lastSeenAt)})
        </Field>
        <Field label="Total occurrences">{group.count.toLocaleString()}</Field>
        <Field label="First release">{group.firstRelease ? <span className="font-mono">{group.firstRelease}</span> : '—'}</Field>
        <Field label="Latest release">{group.release ? <span className="font-mono">{group.release}</span> : '—'}</Field>
        <Field label="Environment">{group.environment ?? '—'}</Field>
        {group.regressedAt && <Field label="Regressed">{formatLocalDateTime(group.regressedAt)}</Field>}
        {group.resolved && group.resolvedAt && (
          <Field label="Resolved">
            {formatLocalDateTime(group.resolvedAt)}
            {group.resolvedBy?.name ? ` by ${group.resolvedBy.name}` : ''}
          </Field>
        )}
      </dl>

      <section aria-labelledby="stack-heading">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h3 id="stack-heading" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Stack trace
          </h3>
          <CopyButton text={group.stack} ariaLabel="Copy stack trace" />
        </div>
        {group.stack ? (
          <pre className="max-h-80 overflow-auto whitespace-pre-wrap break-words rounded border bg-card p-3 font-mono text-xs text-status-danger">
            {group.stack}
          </pre>
        ) : (
          <p className="text-xs italic text-muted-foreground">
            No stack trace — the route caught its own failure and returned an error response instead of throwing.
          </p>
        )}
      </section>

      <section aria-labelledby="occ-heading" className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3 id="occ-heading" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Recent occurrences ({occurrences.length}
            {group.count > occurrences.length ? ` of ${group.count.toLocaleString()} — only the newest are stored` : ''})
          </h3>
          {group.postHogUrl && (
            <a
              href={group.postHogUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 text-xs text-primary hover:underline"
            >
              PostHog <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>
        {occurrences.length === 0 ? (
          <p className="text-xs text-muted-foreground">No stored occurrences.</p>
        ) : (
          <ul className="space-y-2">
            {occurrences.map((occ, i) => (
              <OccurrenceCard key={occ.id ?? `${occ.at}-${i}`} occ={occ} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

/**
 * Full detail for one error group (GET /api/health-error-groups/:id), opened
 * from the Errors list. The open id lives in the URL (`e_group`) so the link
 * to a specific error can be shared.
 */
export function ErrorDetailDrawer({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { data, isPending, isError, error, refetch } = useHealthErrorGroup(id)
  const notFound = httpStatusOf(error) === 404

  return (
    <Sheet open={Boolean(id)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="w-full max-w-full sm:max-w-2xl p-4 sm:p-6 whitespace-normal">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <SheetTitle className="text-base">Error details</SheetTitle>
            <SheetDescription className="text-xs">Stack, context and every stored occurrence for this error group.</SheetDescription>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close error details"
            className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {isPending ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : isError ? (
          <div className="space-y-2 py-6 text-center">
            <p className="text-sm text-muted-foreground">{notFound ? 'This error group no longer exists.' : 'Could not load this error group.'}</p>
            {!notFound && (
              <button type="button" onClick={() => refetch()} className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
                <RotateCcw className="h-3 w-3" aria-hidden="true" /> Try again
              </button>
            )}
          </div>
        ) : data?.group ? (
          <DrawerBody group={data.group} />
        ) : null}
      </SheetContent>
    </Sheet>
  )
}
