/**
 * Browser pathname → the pair the activity beacon is allowed to carry:
 *   path  — the concrete path with query/hash dropped and unsafe/opaque segments masked
 *   route — the matching route template ("/product/[slug]")
 *
 * Only paths that match a KNOWN template are tracked (anything else returns null), and auth/admin/token
 * pages are excluded outright, so a one-off URL (a reset link, an OAuth callback) can never reach the beacon.
 * Pure and dependency-free so it can be unit-tested under node.
 */

export interface NormalizedPath {
  path: string
  route: string
}

/** Public app routes (route groups removed). Mirrors the app/ tree; add new page routes here to track them. */
const ROUTE_TEMPLATES = [
  '/', '/aboutus', '/ai-academy', '/ai-academy/course/[slug]', '/ai-academy/test-course/[slug]', '/ai-academy/workshop/[slug]',
  '/ai-apps', '/ai-apps/[slug]', '/ai-games', '/ai-games/daily-challenge', '/ai-games/prompt-debugger', '/ai-games/prompt-debugger/play',
  '/ai-games/prompt-debugger/result', '/ai-games/result', '/ai-games/say-what-you-see', '/ai-games/say-what-you-see/play', '/ai-games/stats',
  '/apidocs', '/blog', '/blog/[slug]', '/bounties', '/bounties/[slug]', '/bounties/create', '/bountytandc', '/business', '/business/products',
  '/business/products/[slug]', '/business/services', '/business/services/[slug]', '/checkout', '/checkout/course', '/checkout/product',
  '/checkout/rapp', '/checkout/workshop', '/community', '/contact-us', '/delete-account', '/events', '/forgot-password', '/marketplace',
  '/marketplace/category/[slug]', '/notifications', '/onboarding/welcome', '/payment-success', '/payout', '/payoutpolicy', '/pricing',
  '/privacypolicy', '/product/[slug]', '/products', '/profile', '/purchases', '/refundpolicy', '/sign-in', '/sign-up', '/space',
  '/termsandconditions', '/thank-you', '/thank-you/brochure-download', '/thank-you/course-coming-soon', '/thank-you/course-success',
  '/thank-you/product-success', '/thank-you/rapp-success', '/thank-you/workshop-success', '/unsubscribe', '/userjourney', '/users/[slug]',
  '/generate', '/generate/ai-chat', '/generate/ai-chat/prompt-battle', '/generate/all-models', '/generate/audio', '/generate/audio/[slug]',
  '/generate/code', '/generate/image', '/generate/image/[slug]', '/generate/image-arena', '/generate/models/[[...filter]]', '/generate/shape',
  '/generate/shared/[shareId]', '/generate/text', '/generate/text/[slug]', '/generate/text-arena', '/generate/video', '/generate/video/[slug]',
  '/dashboard', '/dashboard/ai-app', '/dashboard/ai-app/result', '/dashboard/analytics', '/dashboard/analytics/view/[viewId]',
  '/dashboard/blog/result', '/dashboard/blogs', '/dashboard/bounty', '/dashboard/bounty/create', '/dashboard/bounty/result',
  '/dashboard/create/ai-app', '/dashboard/create/blog', '/dashboard/create/product', '/dashboard/email-campaigns',
  '/dashboard/email-campaigns/[id]', '/dashboard/my-assets', '/dashboard/product/result', '/dashboard/products', '/dashboard/refer-and-earn',
] as const

/** Templates whose dynamic segment is an unguessable-link id: the concrete value is never sent. */
const PRIVATE_TEMPLATES = new Set<string>(['/generate/shared/[shareId]', '/dashboard/analytics/view/[viewId]', '/dashboard/email-campaigns/[id]'])

/** Pages that must never be tracked (auth flows, tokens, admin, API). Checked before template matching. */
const EXCLUDED_RE = /^\/(api|admin|reset-password|verify[^/]*|auth|oauth[^/]*)(\/|$)|^\/dashboard\/analytics\/admin(\/|$)/i

const SAFE_SEGMENT_RE = /^[A-Za-z0-9\-_.~]{1,100}$/
/** Opaque ids/tokens: 24+ chars of [A-Za-z0-9_] containing a digit (a long plain-word slug has dashes or no digit). */
const TOKEN_SEGMENT_RE = /^(?=.*\d)[A-Za-z0-9_]{24,}$/
const MAX_PATH_LENGTH = 200
const MAX_CATCH_ALL_SEGMENTS = 3
const MASK = '_'

interface CompiledTemplate {
  template: string
  segments: string[]
  dynamic: number
  catchAll: boolean
}

// Fewest dynamic segments first, so "/bounties/create" wins over "/bounties/[slug]".
const COMPILED: CompiledTemplate[] = ROUTE_TEMPLATES.map((template) => {
  const segments = template.split('/').filter(Boolean)
  return { template, segments, dynamic: segments.filter((s) => s.startsWith('[')).length, catchAll: template.includes('[[...') }
}).sort((a, b) => a.dynamic - b.dynamic)

const maskSegment = (value: string): string => (SAFE_SEGMENT_RE.test(value) && !TOKEN_SEGMENT_RE.test(value) ? value : MASK)

function match(t: CompiledTemplate, parts: string[]): string[] | null {
  const fixed = t.catchAll ? t.segments.length - 1 : t.segments.length
  if (t.catchAll ? parts.length < fixed : parts.length !== fixed) return null
  const out: string[] = []
  for (let i = 0; i < fixed; i++) {
    const seg = t.segments[i]
    if (seg.startsWith('[')) out.push(PRIVATE_TEMPLATES.has(t.template) ? MASK : maskSegment(parts[i]))
    else if (seg === parts[i]) out.push(seg)
    else return null
  }
  if (t.catchAll) out.push(...parts.slice(fixed, fixed + MAX_CATCH_ALL_SEGMENTS).map(maskSegment))
  return out
}

/** Normalizes a pathname (a query string or hash, if present, is dropped). Returns null when it must not be tracked. */
export function normalizePath(input: string): NormalizedPath | null {
  if (typeof input !== 'string' || !input.startsWith('/')) return null
  const raw = input.split(/[?#]/, 1)[0]
  if (EXCLUDED_RE.test(raw)) return null
  const parts = raw.split('/').filter(Boolean)
  for (const t of COMPILED) {
    const segments = match(t, parts)
    if (!segments) continue
    const path = `/${segments.join('/')}`
    return path.length > MAX_PATH_LENGTH ? null : { path, route: t.template }
  }
  return null
}
