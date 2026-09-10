/**
 * `GET /api/health` — liveness/readiness for the Next.js frontend.
 *
 * Same contract as the backend's health endpoint so one uptime prober can watch
 * both services with identical configuration:
 *   · unauthenticated, so a prober needs no credentials
 *   · side-effect free — safe to poll at any frequency
 *   · shallow by default: process and configuration state only, no network calls
 *   · `?deep=1` additionally checks that the backend API is reachable
 *   · HTTP 200 while the service can serve; HTTP 503 only when it cannot
 *
 * The frontend's only hard dependency is the Payload backend — every page that
 * renders real data reads from it — so backend reachability is the one probe
 * worth making here, and it is the check that distinguishes "the frontend is up"
 * from "the frontend is up and can actually serve content".
 */

import { NextResponse } from 'next/server'
import { withObservability } from '@/lib/observability/withObservability'

// Always evaluated per request: a cached health response tells a prober nothing.
export const dynamic = 'force-dynamic'
export const revalidate = 0

/** Deep probes are cached this long so `?deep=1` cannot amplify load onto the backend. */
const DEEP_CACHE_MS = 10_000

/** Hard ceiling on the backend probe, so a hanging backend cannot hang this endpoint. */
const PROBE_TIMEOUT_MS = 3000

const PROCESS_STARTED_AT = Date.now()

type DependencyState = 'ok' | 'disabled' | 'unreachable' | 'degraded' | 'unknown'

interface DependencyReport {
  name: string
  state: DependencyState
  critical: boolean
  latencyMs?: number
  detail?: string
}

let deepCache: { at: number; dependencies: DependencyReport[] } | null = null

function buildVersion(): string {
  return (
    process.env.BUILD_SHA ||
    process.env.SOURCE_COMMIT ||
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.RAILWAY_GIT_COMMIT_SHA ||
    'unknown'
  )
}

/**
 * Error text safe to return unauthenticated: no stack, no URL (which can carry
 * credentials or reveal internal hostnames), length-capped.
 */
function safeMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : typeof err === 'string' ? err : 'unknown error'
  return raw
    .replace(/[a-z]+:\/\/[^\s]*/gi, '[redacted-url]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)
}

async function probeBackend(): Promise<DependencyReport> {
  const base = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
  if (!base) {
    return {
      name: 'payload-backend',
      state: 'disabled',
      critical: true,
      detail: 'NEXT_PUBLIC_PAYLOAD_SERVER_URL is not set',
    }
  }

  const started = Date.now()
  try {
    const res = await fetch(`${base.replace(/\/$/, '')}/api/health`, {
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
      cache: 'no-store',
      headers: { accept: 'application/json' },
    })
    const latencyMs = Date.now() - started
    if (!res.ok && res.status !== 503) {
      return {
        name: 'payload-backend',
        state: 'unreachable',
        critical: true,
        latencyMs,
        detail: `backend returned ${res.status}`,
      }
    }
    // A 503 from the backend means it answered — the frontend is reachable and
    // the backend is reporting its own trouble, which is degraded, not down here.
    return {
      name: 'payload-backend',
      state: res.status === 503 ? 'degraded' : latencyMs > 1000 ? 'degraded' : 'ok',
      critical: true,
      latencyMs,
      detail: res.status === 503 ? 'backend reports itself unhealthy' : undefined,
    }
  } catch (err) {
    return {
      name: 'payload-backend',
      state: 'unreachable',
      critical: true,
      latencyMs: Date.now() - started,
      detail: safeMessage(err),
    }
  }
}

function configDependencies(): DependencyReport[] {
  const posthogKey = Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY)
  const serverEnv = process.env.SERVER_ENV
  const analyticsLive = serverEnv === 'prod' || serverEnv === 'production'

  return [
    {
      name: 'posthog',
      state: posthogKey && analyticsLive ? 'ok' : 'disabled',
      critical: false,
      detail: !posthogKey
        ? 'NEXT_PUBLIC_POSTHOG_KEY is not set'
        : !analyticsLive
          ? `SERVER_ENV="${serverEnv ?? 'unset'}" — analytics are production-only`
          : 'enabled (client-side capture additionally requires analytics consent)',
    },
  ]
}

function deriveState(dependencies: DependencyReport[]): 'healthy' | 'degraded' | 'unhealthy' | 'down' {
  let worst: 'healthy' | 'degraded' | 'unhealthy' | 'down' = 'healthy'
  const rank = { healthy: 0, degraded: 1, unhealthy: 2, down: 3 } as const

  for (const dep of dependencies) {
    let state: 'healthy' | 'degraded' | 'unhealthy' | 'down' = 'healthy'
    if (dep.state === 'degraded') state = 'degraded'
    else if (dep.state === 'unreachable') state = dep.critical ? 'down' : 'degraded'
    if (rank[state] > rank[worst]) worst = state
  }
  return worst
}

async function handler(request: Request): Promise<NextResponse> {
  const url = new URL(request.url)
  const deepParam = url.searchParams.get('deep')
  const deep = deepParam === '1' || deepParam === 'true'

  let dependencies: DependencyReport[]
  let cached = false

  if (deep) {
    const now = Date.now()
    if (deepCache && now - deepCache.at < DEEP_CACHE_MS) {
      dependencies = deepCache.dependencies
      cached = true
    } else {
      dependencies = [await probeBackend(), ...configDependencies()]
      deepCache = { at: now, dependencies }
    }
  } else {
    dependencies = [
      { name: 'payload-backend', state: 'unknown', critical: true },
      ...configDependencies(),
    ]
  }

  const status = deriveState(dependencies)

  return NextResponse.json(
    {
      status,
      service: 'rent-prompts-app',
      version: buildVersion(),
      environment: process.env.SERVER_ENV ?? 'unset',
      uptimeSeconds: Math.floor((Date.now() - PROCESS_STARTED_AT) / 1000),
      processUptimeSeconds: Math.floor(process.uptime()),
      checkedAt: new Date().toISOString(),
      depth: deep ? 'deep' : 'shallow',
      ...(cached ? { cachedResult: true } : {}),
      dependencies,
    },
    {
      status: status === 'down' ? 503 : 200,
      headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
    },
  )
}

export const GET = withObservability(handler, 'GET')
