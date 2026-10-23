'use client'

import { ExternalLink, RotateCcw, X } from 'lucide-react'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { useHealthErrorGroup, type ErrorGroupRow, type ErrorOccurrence } from '@/app/hooks/use-health-errors'
import { httpStatusOf } from './healthApi'
import { CopyButton } from './CopyButton'
import { ErrorGroupActions, isSnoozed } from './ErrorGroupActions'
import { ErrorGroupBadges } from './ErrorGroupBadges'
import { statusColor } from './format'
import { Timestamp } from './Timestamp'
import { RouteSourceBadge } from './RouteSourceBadge'
import { describeRoute } from './routeSource'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-xs text-foreground break-words">{children}</dd>
    </div>
  )
}

/** "Chrome 126 · Windows" from a raw user-agent string; falls back to a truncated original. */
function shortUserAgent(ua: string): string {
  const browser =
    /Edg\/(\d+)/.exec(ua)?.[0].replace('Edg/', 'Edge ') ??
    /OPR\/(\d+)/.exec(ua)?.[0].replace('OPR/', 'Opera ') ??
    /Firefox\/(\d+)/.exec(ua)?.[0].replace('/', ' ') ??
    /Chrome\/(\d+)/.exec(ua)?.[0].replace('/', ' ') ??
    (/Safari\//.test(ua) ? 'Safari' : undefined)
  const os = /Windows/.test(ua)
    ? 'Windows'
    : /Android/.test(ua)
      ? 'Android'
      : /iPhone|iPad|iOS/.test(ua)
        ? 'iOS'
        : /Mac OS X|Macintosh/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : undefined
  const short = [browser, os].filter(Boolean).join(' · ')
  return short || (ua.length > 40 ? `${ua.slice(0, 40)}…` : ua)
}

function CopyableMono({ value, label }: { value: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono">
      <span className="break-all">{value}</span>
      <CopyButton text={value} label="" ariaLabel={`Copy ${label}`} />
    </span>
  )
}

function OccurrencesTable({ occurrences }: { occurrences: ErrorOccurrence[] }) {
  // Newest first, regardless of how the API ordered them.
  const rows = [...occurrences].sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
  const has = (pick: (o: ErrorOccurrence) => string | undefined) => rows.some((o) => Boolean(pick(o)))
  const cols = [
    { key: 'requestId', label: 'Request id', show: has((o) => o.requestId) },
    { key: 'userId', label: 'User id', show: has((o) => o.userId) },
    { key: 'release', label: 'Release', show: has((o) => o.context?.release) },
    { key: 'environment', label: 'Environment', show: has((o) => o.context?.environment) },
    { key: 'instance', label: 'Instance', show: has((o) => o.context?.instance) },
    { key: 'url', label: 'Page URL', show: has((o) => o.context?.url) },
    { key: 'userAgent', label: 'Browser', show: has((o) => o.context?.userAgent) },
  ].filter((c) => c.show)

  const cell = (o: ErrorOccurrence, key: string): React.ReactNode => {
    const c = o.context ?? {}
    switch (key) {
      case 'requestId':
        return o.requestId ? <CopyableMono value={o.requestId} label="request id" /> : '—'
      case 'userId':
        return o.userId ? <CopyableMono value={o.userId} label="user id" /> : '—'
      case 'release':
        return c.release ? <span className="font-mono">{c.release.slice(0, 12)}</span> : '—'
      case 'environment':
        return c.environment ?? '—'
      case 'instance':
        return c.instance ? <span className="font-mono">{c.instance}</span> : '—'
      case 'url':
        return c.url ? (
          <span className="font-mono break-all" title={c.url}>
            {c.url}
          </span>
        ) : (
          '—'
        )
      case 'userAgent':
        return c.userAgent ? <span title={c.userAgent}>{shortUserAgent(c.userAgent)}</span> : '—'
      default:
        return null
    }
  }

  return (
    <div className="overflow-x-auto rounded border">
      <table className="w-full min-w-max text-left text-xs">
        <caption className="sr-only">Stored occurrences of this error, newest first</caption>
        <thead className="bg-muted/30 text-muted-foreground">
          <tr>
            <th scope="col" className="px-3 py-2 font-medium">
              Time
            </th>
            {cols.map((c) => (
              <th key={c.key} scope="col" className="px-3 py-2 font-medium">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((o, i) => (
            <tr key={o.id ?? `${o.at}-${i}`} className="border-t align-top">
              <td className="px-3 py-2 whitespace-nowrap text-foreground">
                <Timestamp value={o.at} />
              </td>
              {cols.map((c) => (
                <td key={c.key} className="max-w-[18rem] px-3 py-2 text-foreground">
                  {cell(o, c.key)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DrawerBody({ group }: { group: ErrorGroupRow }) {
  const occurrences = group.recentOccurrences ?? []
  const info = describeRoute(group.route, group.method)
  const displayRoute = group.displayRoute ?? info.displayRoute
  const repo = group.repo ?? info.repo
  const fixIn = group.fixIn
  const snoozed = isSnoozed(group)
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <RouteSourceBadge route={group.route} method={group.method} />
          <span className={`text-sm font-semibold tabular-nums ${statusColor(group.status)}`}>{group.status || 'Browser'}</span>
          <span className="font-mono text-xs text-muted-foreground">{group.method}</span>
          <span className="font-mono text-xs text-foreground break-all">{displayRoute}</span>
        </div>
        <ErrorGroupBadges group={group} />
        <p className="text-sm text-foreground break-words">{group.message}</p>
        <ErrorGroupActions group={group} />
      </div>

      <section aria-labelledby="where-heading" className="rounded border bg-muted/20 p-3 space-y-1.5">
        <h3 id="where-heading" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Where to fix
        </h3>
        <p className="text-xs text-foreground">
          <span className="text-muted-foreground">Repository: </span>
          <span className="font-mono">{repo}</span>
        </p>
        {fixIn && <p className="text-xs text-foreground break-words">{fixIn}</p>}
        <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          <span>Route key</span>
          <span className="font-mono text-foreground break-all">{group.route}</span>
          <CopyButton text={group.route} ariaLabel="Copy route key" />
        </p>
        {group.route !== displayRoute && (
          <p className="text-[11px] text-muted-foreground">The leading /web is an internal marker, not part of the visitor-facing URL.</p>
        )}
      </section>

      <dl className="grid grid-cols-1 gap-3 rounded border bg-muted/20 p-3 sm:grid-cols-2">
        <Field label="First seen">
          <Timestamp value={group.firstSeenAt} variant="inline" />
        </Field>
        <Field label="Last seen">
          <Timestamp value={group.lastSeenAt} variant="inline" />
        </Field>
        {group.regressedAt && (
          <Field label="Regressed">
            <Timestamp value={group.regressedAt} variant="inline" />
          </Field>
        )}
        {group.resolved && group.resolvedAt && (
          <Field label="Resolved">
            <Timestamp value={group.resolvedAt} variant="inline" />
            {group.resolvedBy?.name ? ` by ${group.resolvedBy.name}` : ''}
          </Field>
        )}
        {snoozed && group.ignoredUntil && (
          <Field label="Snoozed until">
            <Timestamp value={group.ignoredUntil} variant="inline" />
            <span className="block text-muted-foreground">Hidden from the default list and KPIs.</span>
          </Field>
        )}
        <Field label="Total occurrences">{group.count.toLocaleString()}</Field>
        {group.firstRelease && (
          <Field label="First release">
            <span className="font-mono">{group.firstRelease}</span>
          </Field>
        )}
        {group.release && (
          <Field label="Latest release">
            <span className="font-mono">{group.release}</span>
          </Field>
        )}
        {group.environment && <Field label="Environment">{group.environment}</Field>}
      </dl>

      <section aria-labelledby="stack-heading">
        <div className="mb-1 flex items-center justify-between gap-2">
          <h3 id="stack-heading" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Stack trace
          </h3>
          <CopyButton text={group.stack} ariaLabel="Copy stack trace" />
        </div>
        {group.stack ? (
          <pre className="max-h-80 overflow-auto whitespace-pre rounded border bg-card p-3 font-mono text-xs text-status-danger">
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
            Occurrences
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
          <>
            {group.count > occurrences.length && (
              <p className="text-xs text-muted-foreground">
                Showing the {occurrences.length} most recent of {group.count.toLocaleString()} — only the newest are stored.
              </p>
            )}
            <OccurrencesTable occurrences={occurrences} />
          </>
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
