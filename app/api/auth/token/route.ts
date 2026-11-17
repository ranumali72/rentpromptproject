import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { withObservability } from '@/lib/observability/withObservability'

async function handler(req: NextRequest) {
  // Guard against cross-origin token theft: the request's own host is the source of truth.
  // Using req.headers.get('host') works across all environments (dev, staging, prod)
  // without relying on NEXT_PUBLIC_SERVER_URL which may not match the current host.
  const host = req.headers.get('host') || ''
  const origin = req.headers.get('origin') || req.headers.get('referer') || ''

  // Hard-fail if host is empty (misconfigured reverse proxy) — prevents bypass via empty-includes
  if (!host) {
    return NextResponse.json({ token: null }, { status: 403 })
  }

  // Allow if: no origin header (same-origin fetch, server-to-server), OR origin includes our host
  if (origin && !origin.includes(host)) {
    return NextResponse.json({ token: null }, { status: 403 })
  }

  const cookieStore = await cookies()
  const token = cookieStore.get('payload-token')?.value

  if (!token) {
    return NextResponse.json({ token: null }, { status: 401 })
  }

  return NextResponse.json(
    { token },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache',
        'X-Content-Type-Options': 'nosniff',
      },
    },
  )
}

export const GET = withObservability(handler, 'GET')
