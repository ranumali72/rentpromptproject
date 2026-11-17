/**
 * Formatting helpers shared by every Health sub-tab — previously copy-pasted
 * (formatMs ×4, statusColor ×2, formatLatency/formatTokens/formatDuration
 * each in their own file).
 */

/** 850 → "850ms", 1234 → "1.2s". Rounds sub-ms noise away. */
export function formatMs(ms: number | undefined | null): string {
  if (ms === undefined || ms === null || !Number.isFinite(ms)) return '—'
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`
}

/** Like formatMs, but minutes for very long provider calls; null when unknown (so callers can omit the slot). */
export function formatLatency(ms?: number): string | null {
  if (ms === undefined || ms === null || !Number.isFinite(ms)) return null
  if (ms < 1000) return `${Math.round(ms)}ms`
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`
  return `${Math.round(ms / 60_000)}m`
}

export function formatTokens(n?: number): string | null {
  if (n === undefined || n === null || !Number.isFinite(n)) return null
  if (n < 1000) return `${n}`
  if (n < 1_000_000) return `${(n / 1000).toFixed(1)}K`
  return `${(n / 1_000_000).toFixed(2)}M`
}

/** Fraction 0..1 → "12.3%". */
export function formatPct(fraction: number | undefined | null, digits = 1): string {
  if (fraction === undefined || fraction === null || !Number.isFinite(fraction)) return '—'
  return `${(fraction * 100).toFixed(digits)}%`
}

/**
 * Human duration for "how long has this been going on": 45s, 12m, 3h 5m, 6d 2h.
 * Two units at most — precise enough to act on, short enough for a banner.
 */
export function humanDuration(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  if (h < 24) return m % 60 ? `${h}h ${m % 60}m` : `${h}h`
  const d = Math.floor(h / 24)
  return h % 24 ? `${d}d ${h % 24}h` : `${d}d`
}

/** Text colour for an HTTP status — always rendered next to the number itself, never colour alone. */
export function statusColor(status: number): string {
  if (status >= 500) return 'text-status-danger'
  if (status >= 400) return 'text-status-warning'
  return 'text-muted-foreground'
}

/** 'published-app-run' → 'Published App Run'. */
export function kebabLabel(value: string | undefined | null, fallback = 'Uncategorized'): string {
  if (!value) return fallback
  return value
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

/**
 * The viewer's own timezone, e.g. "IST (UTC+5:30)" — every chart axis and
 * timestamp on this dashboard is rendered in local time, so say which.
 */
export function viewerTimezoneLabel(date: Date = new Date()): string {
  const offsetMin = -date.getTimezoneOffset()
  const sign = offsetMin >= 0 ? '+' : '-'
  const abs = Math.abs(offsetMin)
  const hh = Math.floor(abs / 60)
  const mm = abs % 60
  const utc = `UTC${sign}${hh}${mm ? `:${String(mm).padStart(2, '0')}` : ''}`
  let short = ''
  try {
    short =
      new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' })
        .formatToParts(date)
        .find((p) => p.type === 'timeZoneName')?.value ?? ''
  } catch {
    short = ''
  }
  // Some locales only know "GMT+5:30" — don't print the offset twice.
  if (!short || /^(GMT|UTC)/.test(short)) {
    // India is the common case for this admin team and Intl often lacks its abbreviation.
    if (offsetMin === 330) return `IST (${utc})`
    return utc
  }
  return `${short} (${utc})`
}

/** "30 Sep, 14:05" in the viewer's locale — for "as of" lines. */
export function formatLocalDateTime(input: string | number | Date | undefined): string {
  if (input === undefined) return '—'
  const d = input instanceof Date ? input : new Date(input)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

/** "21 Oct 2026, 14:05:32" in the viewer's locale — exact time down to the second, with the year, for records an admin may need to quote. */
export function formatExactDateTime(input: string | number | Date | undefined): string {
  if (input === undefined) return '—'
  const d = input instanceof Date ? input : new Date(input)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}
