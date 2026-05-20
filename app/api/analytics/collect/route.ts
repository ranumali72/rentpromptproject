import { type NextRequest, NextResponse } from 'next/server'

const AMPLITUDE_API_KEY = process.env.AMPLITUDE_API_KEY ?? ''
const AMPLITUDE_ENDPOINT = 'https://api2.amplitude.com/2/httpapi'
const IS_PROD = process.env.SERVER_ENV === 'prod'

const SILENT_OK = NextResponse.json(
  { code: 200, events_ingested: 0, payload_size_bytes: 0, server_upload_time: Date.now() },
  { status: 200 },
)

/**
 * Server-side proxy for Amplitude analytics events.
 *
 * The browser SDK sends events here instead of directly to Amplitude, so the
 * real API key is never visible in browser DevTools network requests.
 * Only forwards to Amplitude when SERVER_ENV === 'prod'.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!AMPLITUDE_API_KEY || !IS_PROD) return SILENT_OK

  try {
    const body = await request.json()
    const proxiedBody = { ...body, api_key: AMPLITUDE_API_KEY }

    const amplitudeResponse = await fetch(AMPLITUDE_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(proxiedBody),
    })

    const data = await amplitudeResponse.json()
    return NextResponse.json(data, { status: amplitudeResponse.status })
  } catch {
    return NextResponse.json({ error: 'Analytics collection failed' }, { status: 500 })
  }
}
