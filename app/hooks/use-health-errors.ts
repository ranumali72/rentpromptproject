import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query'
import { HEALTH_POLL_INTERVAL_MS } from '@/components/dashboard/analytics/health/healthRange'
import { healthGet, healthPatch } from '@/components/dashboard/analytics/health/healthApi'

export type ErrorResolutionFilter = 'unresolved' | 'resolved' | 'all'
export type ErrorRange = '24h' | '7d' | '30d' | 'all'
export type ErrorStatusClass = '5xx' | '4xx' | 'browser'
export type ErrorKind = 'server' | 'client' | 'frontend'

export interface ErrorOccurrenceContext {
  release?: string
  environment?: string
  instance?: string
  url?: string
  userAgent?: string
}

export interface ErrorOccurrence {
  id?: string
  at: string
  requestId?: string
  userId?: string
  /** Only on GET /api/health-error-groups/:id — the list strips it. */
  context?: ErrorOccurrenceContext
}

export interface ErrorGroupRow {
  id: string
  groupKey: string
  route: string
  method: string
  status: number
  errorType: string
  message: string
  /** Absent with fields=summary. */
  stack?: string
  timedOut: boolean
  /** Lifetime occurrence count. */
  count: number
  /** Occurrences inside the requested range, from the ≤30 stored per group — a lower bound when `countInRangeCapped`. */
  countInRange?: number
  countInRangeCapped?: boolean
  firstSeenAt: string
  lastSeenAt: string
  /** Absent with fields=summary. */
  recentOccurrences?: ErrorOccurrence[]
  resolved: boolean
  resolvedAt?: string
  resolvedBy?: { id: string; name?: string }
  postHogUrl?: string
  release?: string
  firstRelease?: string
  environment?: string
  /** Set when a resolved group happened again. */
  regressedAt?: string
  /** Snoozed until this instant. */
  ignoredUntil?: string
  /** Which system the error comes from. Absent on older backends — fall back to `describeRoute()`. */
  source?: 'backend-api' | 'frontend-api' | 'frontend-page' | 'browser'
  sourceLabel?: string
  /** Route as visitors know it (no internal `/web` prefix). */
  displayRoute?: string
  repo?: 'payload-backend' | 'rent-prompts-app'
  /** Plain-English sentence saying where to start looking. */
  fixIn?: string
}

export interface HealthErrorsResponse {
  kpis: {
    groups: number
    occurrences: number
    newLast24h: number
    serverErrors: number
    regressed?: number
    sampled: boolean
  }
  totalDocs: number
  page: number
  limit: number
  groups: ErrorGroupRow[]
}

export interface ErrorListParams {
  resolved?: ErrorResolutionFilter
  range?: ErrorRange
  page?: number
  limit?: number
  route?: string
  method?: string
  statusClass?: ErrorStatusClass
  kind?: ErrorKind
  q?: string
  requestId?: string
  regressed?: boolean
  includeIgnored?: boolean
  summary?: boolean
}

function toQuery(p: ErrorListParams): Record<string, unknown> {
  return {
    resolved: p.resolved ?? 'unresolved',
    range: p.range ?? 'all',
    page: p.page ?? 1,
    limit: p.limit ?? 50,
    route: p.route,
    method: p.method,
    statusClass: p.statusClass,
    kind: p.kind,
    q: p.q,
    requestId: p.requestId,
    regressed: p.regressed ? 1 : undefined,
    includeIgnored: p.includeIgnored ? 1 : undefined,
    fields: p.summary ? 'summary' : undefined,
  }
}

/**
 * Backs the Errors tab — GET /api/health-error-groups with every filter
 * applied server-side. Not /api/health-errors: that path is Payload's own
 * auto-generated REST route for the collection.
 */
export const useHealthErrors = (params: ErrorListParams, options?: { enabled?: boolean }) => {
  const query = toQuery(params)
  return useQuery<HealthErrorsResponse>({
    queryKey: ['health-errors', query],
    queryFn: () => healthGet<HealthErrorsResponse>('/api/health-error-groups', query),
    retry: false,
    refetchInterval: HEALTH_POLL_INTERVAL_MS,
    enabled: options?.enabled ?? true,
  })
}

/** One group in full — stack plus every stored occurrence with its context. */
export const useHealthErrorGroup = (id: string | null) => {
  return useQuery<{ group: ErrorGroupRow }>({
    queryKey: ['health-error-group', id],
    queryFn: () => healthGet<{ group: ErrorGroupRow }>(`/api/health-error-groups/${id}`),
    retry: false,
    enabled: Boolean(id),
  })
}

type Snapshot = Array<[QueryKey, unknown]>

/**
 * Applies `patch` to the group everywhere it's cached (every list page/filter
 * plus the detail), returning what was there so a failed request can roll back.
 */
async function optimisticPatch(
  queryClient: ReturnType<typeof useQueryClient>,
  id: string,
  patch: Partial<ErrorGroupRow>,
): Promise<Snapshot> {
  await queryClient.cancelQueries({ queryKey: ['health-errors'] })
  await queryClient.cancelQueries({ queryKey: ['health-error-group', id] })
  const snapshot: Snapshot = [
    ...queryClient.getQueriesData({ queryKey: ['health-errors'] }),
    ...queryClient.getQueriesData({ queryKey: ['health-error-group', id] }),
  ]
  queryClient.setQueriesData<HealthErrorsResponse>({ queryKey: ['health-errors'] }, (old) =>
    old?.groups
      ? { ...old, groups: old.groups.map((g) => (g.id === id ? { ...g, ...patch } : g)) }
      : old,
  )
  queryClient.setQueryData<{ group: ErrorGroupRow }>(['health-error-group', id], (old) =>
    old?.group ? { group: { ...old.group, ...patch } } : old,
  )
  return snapshot
}

function useErrorGroupMutation<V extends { id: string }>(
  request: (vars: V) => Promise<unknown>,
  patchFor: (vars: V) => Partial<ErrorGroupRow>,
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: request,
    onMutate: async (vars: V) => ({ snapshot: await optimisticPatch(queryClient, vars.id, patchFor(vars)) }),
    onError: (_err, _vars, context) => {
      for (const [key, data] of context?.snapshot ?? []) queryClient.setQueryData(key, data)
    },
    onSettled: (_data, _err, vars) => {
      void queryClient.invalidateQueries({ queryKey: ['health-errors'] })
      void queryClient.invalidateQueries({ queryKey: ['health-error-group', vars.id] })
    },
  })
}

/** Resolve or re-open one error group — PATCH /api/health-error-groups/:id/resolve. */
export const useResolveHealthError = () =>
  useErrorGroupMutation(
    ({ id, resolved }: { id: string; resolved: boolean }) =>
      healthPatch(`/api/health-error-groups/${id}/resolve`, { resolved }),
    ({ resolved }) => ({ resolved, resolvedAt: resolved ? new Date().toISOString() : undefined }),
  )

/** Snooze for 1..720 hours, or unsnooze with hours: 0 — PATCH /api/health-error-groups/:id/snooze. */
export const useSnoozeHealthError = () =>
  useErrorGroupMutation(
    ({ id, hours }: { id: string; hours: number }) =>
      healthPatch(`/api/health-error-groups/${id}/snooze`, { hours: hours > 0 ? hours : 0 }),
    ({ hours }) => ({ ignoredUntil: hours > 0 ? new Date(Date.now() + hours * 3_600_000).toISOString() : undefined }),
  )
