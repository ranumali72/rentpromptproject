/**
 * Plain-words rendering of the cron expressions the scheduled jobs actually use.
 * Anything not recognised falls back to the raw expression, so it is never wrong, only less friendly.
 *
 *   '* * * * *'    -> every minute
 *   '*\/5 * * * *'  -> every 5 min
 *   '0 *\/6 * * *'  -> every 6 hours
 *   '15 * * * *'   -> hourly at :15
 *   '0 3 * * *'    -> daily at 03:00
 */
export function cronToWords(cron: string | undefined | null): string {
  if (!cron) return '—'
  const raw = cron.trim()
  const parts = raw.split(/\s+/)
  if (parts.length !== 5) return raw
  const [min, hour, dom, mon, dow] = parts
  if (dom !== '*' || mon !== '*' || dow !== '*') return raw

  const isInt = (s: string) => /^\d+$/.test(s)
  const step = (s: string) => {
    const m = /^\*\/(\d+)$/.exec(s)
    return m ? Number(m[1]) : null
  }

  if (min === '*' && hour === '*') return 'every minute'

  const minStep = step(min)
  if (minStep !== null && hour === '*') return minStep === 1 ? 'every minute' : `every ${minStep} min`

  const hourStep = step(hour)
  if (hourStep !== null && isInt(min)) {
    const at = Number(min) === 0 ? '' : ` at :${min.padStart(2, '0')}`
    return hourStep === 1 ? `every hour${at}` : `every ${hourStep} hours${at}`
  }

  if (isInt(min) && hour === '*') return `hourly at :${min.padStart(2, '0')}`

  if (isInt(min) && isInt(hour)) {
    return `daily at ${hour.padStart(2, '0')}:${min.padStart(2, '0')} (server time)`
  }
  return raw
}
