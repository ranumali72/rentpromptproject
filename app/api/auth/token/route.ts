import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

const ALLOWED_ORIGIN = process.env.NEXT_PUBLIC_SERVER_URL || 'https://rentprompts.com'

export async function GET(req: NextRequest) {
  // Only serve same-origin requests — blocks XSS token theft from external origins
  const origin = req.headers.get('origin') || req.headers.get('referer') || ''
  if (origin && !origin.startsWith(ALLOWED_ORIGIN)) {
    return NextResponse.json({ token: null }, { status: 403 })
  }

  const cookieStore = cookies()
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
