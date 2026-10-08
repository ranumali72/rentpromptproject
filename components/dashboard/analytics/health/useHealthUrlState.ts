'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

/**
 * Every Health dashboard control (sub-tab, range, per-tab filters, page, open
 * error group) lives in the URL so a link reproduces exactly what an admin was
 * looking at, and browser back/forward walks through it. Keys are namespaced
 * (`htab`, `hrange`, `e_*`, `t_*`, …) so they never clash with the outer
 * `?tab=health` param owned by AnalyticsView.
 *
 * Discrete choices (tab, range, a filter dropdown, opening a group) push a
 * history entry; free-text inputs replace it (see useDebouncedUrlText) so
 * typing a search doesn't bury the back button under one entry per keystroke.
 *
 * Writes go through window.history, not router.push/replace: this page is a
 * dynamic server page (cookies + user lookup), so a router navigation would
 * refetch the RSC payload and re-run that lookup on every filter change. Next
 * syncs native history calls with useSearchParams/usePathname, so every reader
 * still updates.
 */
export type UrlUpdates = Record<string, string | number | boolean | null | undefined>

export function useHealthUrlState() {
  const searchParams = useSearchParams()
  const pathname = usePathname()

  const get = useCallback((key: string): string | null => searchParams.get(key), [searchParams])

  const set = useCallback(
    (updates: UrlUpdates, opts?: { replace?: boolean }) => {
      const params = new URLSearchParams(searchParams.toString())
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === undefined || value === '' || value === false) params.delete(key)
        else params.set(key, value === true ? '1' : String(value))
      }
      const next = params.toString()
      if (next === searchParams.toString()) return
      const url = next ? `${pathname}?${next}` : pathname
      if (opts?.replace) window.history.replaceState(null, '', url)
      else window.history.pushState(null, '', url)
    },
    [pathname, searchParams],
  )

  return { get, set, searchParams }
}

/**
 * A text input bound to a URL param: local state for instant typing, written
 * to the URL (replace, not push) after `delayMs` of quiet. External URL
 * changes (back/forward, "clear filters") flow back into the input.
 */
export function useDebouncedUrlText(key: string, extraUpdates?: UrlUpdates, delayMs = 400) {
  const { get, set } = useHealthUrlState()
  const urlValue = get(key) ?? ''
  const [value, setValue] = useState(urlValue)
  const lastWritten = useRef(urlValue)
  const extraRef = useRef(extraUpdates)
  useEffect(() => {
    extraRef.current = extraUpdates
  })

  useEffect(() => {
    // lastWritten holds what the input last wrote; the URL holds it trimmed, so compare trimmed or a trailing space typed mid-word would be stripped.
    if (urlValue !== lastWritten.current.trim()) {
      lastWritten.current = urlValue
      setValue(urlValue)
    }
  }, [urlValue])

  useEffect(() => {
    if (value === lastWritten.current) return
    const t = setTimeout(() => {
      lastWritten.current = value
      set({ [key]: value.trim() || null, ...(extraRef.current ?? {}) }, { replace: true })
    }, delayMs)
    return () => clearTimeout(t)
  }, [value, key, delayMs, set])

  return [value, setValue] as const
}

/** Parses a positive page number from the URL, defaulting to 1. */
export function parsePage(raw: string | null): number {
  const n = Math.floor(Number(raw))
  return Number.isFinite(n) && n >= 1 ? n : 1
}
