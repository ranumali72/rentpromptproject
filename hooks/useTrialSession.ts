'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useUser } from '@/app/context/UserContext'

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'
const LS_TOKEN_KEY = 'rp_guest_token'
const LS_TRIAL_KEY = 'rp_trial_state'
const LS_TRIAL_CACHE_KEY = 'rp_trial_cache' // full state cache for instant render

export interface CreditCosts {
  easy: number
  medium: number
  hard: number
}

export interface TrialState {
  userId: string | null
  isLoggedIn: boolean
  isPremium: boolean
  guestToken: string | null
  // Credit system (primary)
  gameCredits: number
  coinBalance: number
  creditCosts: CreditCosts
  // Legacy fields (kept for compat)
  playsUsed: number
  playsRemaining: number
  paidPlaysRemaining: number
  trialExhausted: boolean
  maxPlays: number
  sessionScore: number
  peakScore: number
  guestCoinsEarned: number
  isLoading: boolean
  hasCachedData: boolean
  tokenClaimed: boolean
  claimedByEmail: string | null
}

// Module-level cache — survives re-renders, cleared on user change
let _cachedStatus: Omit<TrialState, 'sessionScore' | 'peakScore' | 'isLoading'> | null = null
let _cacheUserId: string | null | undefined = undefined

const DEFAULT_STATE: TrialState = {
  userId: null,
  isLoggedIn: false,
  isPremium: false,
  guestToken: null,
  gameCredits: 3,
  coinBalance: 0,
  creditCosts: { easy: 1, medium: 2, hard: 5 },
  playsUsed: 0,
  playsRemaining: 3,
  paidPlaysRemaining: 0,
  trialExhausted: false,
  maxPlays: 3,
  sessionScore: 0,
  peakScore: 0,
  guestCoinsEarned: 0,
  isLoading: true,
  hasCachedData: false,
  tokenClaimed: false,
  claimedByEmail: null,
}

// ── localStorage helpers — one cached read per key per session ──────────
const _lsCache: Record<string, string | null> = {}
function safeLocalStorage(key: string): string | null {
  if (key in _lsCache) return _lsCache[key]
  try { _lsCache[key] = localStorage.getItem(key) } catch { _lsCache[key] = null }
  return _lsCache[key]
}
function safeLocalStorageSet(key: string, value: string) {
  _lsCache[key] = value
  try { localStorage.setItem(key, value) } catch {}
}
function safeLocalStorageRemove(key: string) {
  delete _lsCache[key]
  try { localStorage.removeItem(key) } catch {}
}

// ── Fingerprint via Web Crypto ────────────────────────────────────────────
// Combines multiple browser signals. Harder to spoof than a single value.
// Note: tokens are also registered server-side to one account (registeredUserId),
// so even a spoofed token can only ever transfer earnings to the first claimant.
async function generateGuestToken(): Promise<string> {
  try {
    // Canvas fingerprint — unique per GPU/driver/OS combination
    let canvasHash = ''
    try {
      const c = document.createElement('canvas')
      const ctx = c.getContext('2d')
      if (ctx) {
        ctx.textBaseline = 'top'
        ctx.font = '14px Arial'
        ctx.fillStyle = '#f60'
        ctx.fillRect(125, 1, 62, 20)
        ctx.fillStyle = '#069'
        ctx.fillText('RentPrompts🎮', 2, 15)
        ctx.fillStyle = 'rgba(102,204,0,0.7)'
        ctx.fillText('RentPrompts🎮', 4, 17)
        canvasHash = c.toDataURL().slice(-32)
      }
    } catch {}

    // WebGL renderer string — ties to GPU
    let glRenderer = ''
    try {
      const gl = document.createElement('canvas').getContext('webgl')
      const ext = gl?.getExtension('WEBGL_debug_renderer_info')
      if (ext && gl) glRenderer = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || ''
    } catch {}

    const components = [
      navigator.userAgent,
      navigator.language,
      screen.width + 'x' + screen.height + 'x' + screen.colorDepth,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      String(navigator.hardwareConcurrency || ''),
      navigator.languages?.join(',') || '',
      String(screen.pixelDepth || ''),
      canvasHash,
      glRenderer.slice(0, 64),
    ].join('|')

    const encoded = new TextEncoder().encode(components)
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32)
  } catch {
    // Fallback: use crypto.randomUUID if available, otherwise random
    const id = typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 32)
      : Array.from(crypto.getRandomValues(new Uint8Array(16)))
          .map(b => b.toString(16).padStart(2, '0')).join('')
    return id
  }
}

// ── Token: always resolves synchronously from LS or generates immediately ──
async function getOrCreateGuestToken(tokenRef: { current: string | null }): Promise<string | null> {
  if (tokenRef.current) return tokenRef.current
  const stored = safeLocalStorage(LS_TOKEN_KEY)
  if (stored) {
    tokenRef.current = stored
    return stored
  }
  // Generate immediately — SHA-256 is fast, deferring caused race conditions on click
  const token = await generateGuestToken()
  safeLocalStorageSet(LS_TOKEN_KEY, token)
  tokenRef.current = token
  return token
}

export function useTrialSession(user: any) {
  const { refreshUser } = useUser()
  const tokenRef = useRef<string | null>(null)
  const userId = user?.id ?? null

  // Bust module cache when user changes (login / logout)
  if (_cacheUserId !== userId) {
    _cachedStatus = null
    _cacheUserId = userId
  }

  // Stale-while-revalidate: restore last-known state from localStorage instantly,
  // then background-refresh from server. User sees credits bar immediately.
  // trialExhausted is intentionally forced false on stale restore — paywall only
  // triggers after fresh server confirmation to avoid false positives.
  // Always start with DEFAULT_STATE on server to avoid hydration mismatch.
  // In-memory cache (_cachedStatus) is safe — it only exists on the client after first fetch.
  const [trial, setTrial] = useState<TrialState>(() => {
    if (_cachedStatus) {
      const ls = JSON.parse(safeLocalStorage(LS_TRIAL_KEY) || '{}')
      return { ..._cachedStatus, sessionScore: 0, peakScore: ls.peakScore || 0, trialExhausted: false, isLoading: true, hasCachedData: true }
    }
    return DEFAULT_STATE
  })

  // Restore localStorage cache after hydration (client-only) to avoid SSR mismatch
  useEffect(() => {
    if (_cachedStatus) return // in-memory already applied
    try {
      const raw = localStorage.getItem(LS_TRIAL_CACHE_KEY)
      if (!raw) return
      const cached = JSON.parse(raw)
      if (cached.userId !== userId) return
      const peakScore = (() => {
        try { return JSON.parse(localStorage.getItem(LS_TRIAL_KEY) || '{}').peakScore || 0 } catch { return 0 }
      })()
      setTrial(prev => ({
        ...prev,
        ...cached,
        sessionScore: 0,
        peakScore,
        trialExhausted: false,
        isLoading: true,
        hasCachedData: true,
      }))
    } catch {}
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // run once on mount, after hydration

  const fetchStatus = useCallback(async () => {
    try {
      let guestToken: string | null = null
      if (!user) {
        guestToken = await getOrCreateGuestToken(tokenRef)
      }

      const url = guestToken
        ? `${BACKEND_URL}/api/game/trial-status?gt=${encodeURIComponent(guestToken)}`
        : `${BACKEND_URL}/api/game/trial-status`

      const res = await fetch(url, { credentials: 'include' })
      if (!res.ok) throw new Error('status fetch failed')
      const data = await res.json()

      const peakScore = (() => {
        try { return JSON.parse(safeLocalStorage(LS_TRIAL_KEY) || '{}').peakScore || 0 } catch { return 0 }
      })()

      const creditCosts: CreditCosts = data.creditCosts ?? { easy: 1, medium: 2, hard: 5 }
      const gameCredits: number = data.gameCredits ?? 3
      const minCost = Math.min(creditCosts.easy, creditCosts.medium, creditCosts.hard)

      const next: Omit<TrialState, 'sessionScore' | 'peakScore' | 'isLoading'> = {
        userId,
        isLoggedIn: !!user,
        isPremium: Boolean(data.isPremium),
        guestToken,
        gameCredits,
        coinBalance: data.coinBalance ?? 0,
        creditCosts,
        playsUsed: data.playsUsed || 0,
        playsRemaining: gameCredits,
        paidPlaysRemaining: 0,
        trialExhausted: Boolean(data.trialExhausted) || gameCredits < minCost,
        maxPlays: data.maxPlays ?? 3,
        guestCoinsEarned: data.guestCoinsEarned || 0,
        hasCachedData: true,
        tokenClaimed: Boolean(data.tokenClaimed),
        claimedByEmail: data.claimedByEmail ?? null,
      }

      // Write through to module cache + localStorage (for instant render on next visit)
      _cachedStatus = next
      try {
        safeLocalStorageSet(LS_TRIAL_CACHE_KEY, JSON.stringify(next))
      } catch {}

      setTrial(prev => ({ ...next, sessionScore: prev.sessionScore, peakScore, guestCoinsEarned: next.guestCoinsEarned, isLoading: false, hasCachedData: true }))
    } catch {
      setTrial(prev => ({ ...prev, isLoading: false }))
    }
  }, [user, userId])

  useEffect(() => {
    // If we already have cached data, background-refresh silently (no loading state change)
    fetchStatus()
  }, [fetchStatus])

  const recordPlay = useCallback(() => {
    setTrial(prev => {
      const usingPaid = prev.paidPlaysRemaining > 0 && prev.playsRemaining <= prev.paidPlaysRemaining
      const paidPlaysRemaining = usingPaid ? Math.max(0, prev.paidPlaysRemaining - 1) : prev.paidPlaysRemaining
      const playsUsed = usingPaid ? prev.playsUsed : prev.playsUsed + 1
      const playsRemaining = Math.max(0, prev.playsRemaining - 1)
      const trialExhausted = playsRemaining === 0 && paidPlaysRemaining === 0
      const next = { ...prev, playsUsed, playsRemaining, paidPlaysRemaining, trialExhausted }
      if (_cachedStatus) _cachedStatus = { ..._cachedStatus, playsUsed, playsRemaining, paidPlaysRemaining, trialExhausted }
      return next
    })
  }, [])

  const updatePeakScore = useCallback((score: number) => {
    setTrial(prev => {
      const peakScore = Math.max(prev.peakScore, score)
      try {
        const cached = JSON.parse(safeLocalStorage(LS_TRIAL_KEY) || '{}')
        safeLocalStorageSet(LS_TRIAL_KEY, JSON.stringify({ ...cached, peakScore }))
      } catch {}
      return { ...prev, peakScore, sessionScore: score }
    })
  }, [])

  const syncGuestTrial = useCallback(async () => {
    // Read directly from localStorage/ref — avoids race with fetchStatus clearing trial.guestToken
    const token = tokenRef.current || safeLocalStorage(LS_TOKEN_KEY)
    console.log('[syncGuestTrial] called — token:', token, '| user:', user?.id)
    if (!token || !user) return
    try {
      const res = await fetch(`${BACKEND_URL}/api/game/trial-sync`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guestToken: token, gameName: 'say-what-you-see' }),
      })
      const data = await res.json()
      console.log('[syncGuestTrial] response:', res.status, data)
      if (res.ok) {
        // Keep token in localStorage — permanently registered to this user.
        // Next login on same device will re-sync and claim any new guest rounds.
        await refreshUser()
        fetchStatus()
      } else if (data?.error?.includes('different account')) {
        // Token belongs to another user — clear it so a fresh token is generated
        safeLocalStorageRemove(LS_TOKEN_KEY)
        tokenRef.current = null
      }
    } catch (e) {
      console.error('[syncGuestTrial] fetch error:', e)
    }
  }, [user, fetchStatus, refreshUser])

  useEffect(() => {
    if (!user) return
    const pendingToken = tokenRef.current || safeLocalStorage(LS_TOKEN_KEY)
    console.log('[syncGuestTrial effect] user:', user?.id, '| pendingToken:', pendingToken)
    if (pendingToken) {
      syncGuestTrial()
    }
  }, [user, syncGuestTrial])

  // Sync version — use only when you know the token is already ready
  const getGuestToken = useCallback((): string | null => {
    if (user) return null
    return trial.guestToken || tokenRef.current
  }, [trial.guestToken, user])

  // Async version — ALWAYS use this before making an API call to guarantee token exists
  const ensureGuestToken = useCallback(async (): Promise<string | null> => {
    if (user) return null
    return getOrCreateGuestToken(tokenRef)
  }, [user])

  return { trial, recordPlay, updatePeakScore, syncGuestTrial, getGuestToken, ensureGuestToken, refetch: fetchStatus }
}
