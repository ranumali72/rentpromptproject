'use client'
import Link from 'next/link'
import { PenSquare } from 'lucide-react'
import { useAdminUserInsights } from '@/app/hooks/use-admin-users'
import { humanize } from '../../adminTable'
import { EmptyState, fmtFull, Panel } from '../../ui'
import { fmtRelative } from '../usersTable'
import { QueryBoundary } from './shared'

const num = (n: number | null) => (n === null ? '—' : fmtFull(n, 0))

export function CreationsTab({ userRef }: { userRef: string }) {
  const query = useAdminUserInsights(userRef, 'creations')
  return (
    <QueryBoundary query={query}>
      {(c) => (
        <div className="space-y-4">
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {c.counts.map((k) => (
              <div key={k.kind} className="min-w-0 rounded-lg border bg-background px-3 py-2">
                <dt className="truncate text-[11px] uppercase tracking-wide text-muted-foreground">{humanize(k.kind)}</dt>
                <dd className="mt-0.5 text-base font-semibold tabular-nums">{num(k.total)}</dd>
                <dd className="text-[11px] text-muted-foreground">{num(k.approved)} approved</dd>
              </div>
            ))}
          </dl>
          <Panel title="Recent creations" icon={PenSquare} iconClass="text-amber-500" bodyClassName="p-0">
            {c.recent.length === 0 ? (
              <EmptyState text="Nothing created yet" />
            ) : (
              <ul className="divide-y">
                {c.recent.map((r) => (
                  <li key={`${r.kind}-${r.id}-${r.at}`} className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
                    <div className="min-w-0 flex-1">
                      {r.href ? (
                        <Link href={r.href} className="block truncate text-sm font-medium hover:text-primary hover:underline" title={r.title ?? undefined}>
                          {r.title ?? `${humanize(r.kind)} ${r.id.slice(-6)}`}
                        </Link>
                      ) : (
                        <span className="block truncate text-sm font-medium">{r.title ?? `${humanize(r.kind)} ${r.id.slice(-6)}`}</span>
                      )}
                      <p className="text-[11px] text-muted-foreground">{humanize(r.kind)}{r.status ? ` · ${humanize(r.status)}` : ''}</p>
                    </div>
                    <span className="shrink-0 text-xs text-muted-foreground" suppressHydrationWarning>{fmtRelative(r.at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      )}
    </QueryBoundary>
  )
}
