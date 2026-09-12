/**
 * Shared by every list on the Health tab (errors, tasks, AI provider
 * requests, emails, …) — extracted after it had been copy-pasted into 5
 * separate files with 3 slightly different signatures. Accepts what each of
 * those call sites was already passing (an ISO string, a raw epoch ms
 * number, or `undefined`) rather than forcing every caller to convert first.
 */
export function timeAgo(input: string | number | undefined, fallback = 'never'): string {
  if (input === undefined) return fallback
  const ms = typeof input === 'number' ? input : Date.parse(input)
  const seconds = Math.max(0, Math.floor((Date.now() - ms) / 1000))
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}
