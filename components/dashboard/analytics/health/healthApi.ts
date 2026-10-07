import axios from 'axios'

/**
 * One place for the axios/API_URL boilerplate every health-* hook used to
 * repeat. Admin-only endpoints on payload-backend, authenticated by the
 * session cookie (withCredentials), never retried by react-query (a failing
 * health read should show as failing, not hammer the backend).
 */
export const HEALTH_API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

/** Drops undefined/null/'' so they never reach the query string as "undefined". */
function cleanParams(params?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!params) return undefined
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue
    out[k] = v
  }
  return out
}

export async function healthGet<T>(path: string, params?: Record<string, unknown>): Promise<T> {
  const { data } = await axios.get<T>(`${HEALTH_API_URL}${path}`, {
    params: cleanParams(params),
    withCredentials: true,
  })
  return data
}

export async function healthPatch<T>(path: string, body: unknown): Promise<T> {
  const { data } = await axios.patch<T>(`${HEALTH_API_URL}${path}`, body, { withCredentials: true })
  return data
}

/** HTTP status of a failed axios call, when there was a response at all. */
export function httpStatusOf(error: unknown): number | undefined {
  const status = (error as { response?: { status?: unknown } } | null)?.response?.status
  return typeof status === 'number' ? status : undefined
}
