'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'
const LS_TOKEN_KEY = 'rp_guest_token'
const LS_TRIAL_KEY = 'rp_trial_state'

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

// ── Fingerprint via Web Crypto — deferred to avoid blocking first paint ──
async function generateGuestToken(): Promise<string> {
  try {
    const components = [
      navigator.userAgent,
      navigator.language,
      screen.width + 'x' + screen.height,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      String(navigator.hardwareConcurrency || ''),
      navigator.platform || '',
    ].join('|')
    const encoded = new TextEncoder().encode(components)
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoded)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32)
  } catch {
    return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)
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
  const tokenRef = useRef<string | null>(null)
  const userId = user?.id ?? null

  // Bust module cache when user changes (login / logout)
  if (_cacheUserId !== userId) {
    _cachedStatus = null
    _cacheUserId = userId
  }

  // Always start with isLoading: true — prevents stale cached trialExhausted from
  // triggering the paywall before the fresh server response arrives.
  const [trial, setTrial] = useState<TrialState>(() => {
    if (_cachedStatus) {
      const cached = JSON.parse(safeLocalStorage(LS_TRIAL_KEY) || '{}')
      return { ..._cachedStatus, sessionScore: 0, peakScore: cached.peakScore || 0, isLoading: true }
    }
    return DEFAULT_STATE
  })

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
        creditCosts,
        playsUsed: data.playsUsed || 0,
        playsRemaining: gameCredits,
        paidPlaysRemaining: 0,
        trialExhausted: Boolean(data.trialExhausted) || gameCredits < minCost,
        maxPlays: data.initialFreeGames ?? 3,
        guestCoinsEarned: data.guestCoinsEarned || 0,
      }

      // Write through to module cache
      _cachedStatus = next

      setTrial(prev => ({ ...next, sessionScore: prev.sessionScore, peakScore, guestCoinsEarned: next.guestCoinsEarned, isLoading: false }))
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
    const token = trial.guestToken || tokenRef.current
    if (!token || !user) return
    try {
      await fetch(`${BACKEND_URL}/api/game/trial-sync`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guestToken: token }),
      })
      safeLocalStorageRemove(LS_TOKEN_KEY)
      tokenRef.current = null
    } catch {}
  }, [trial.guestToken, user])

  useEffect(() => {
    // Auto-sync guest data when user logs in
    if (user && trial.guestToken) {
      syncGuestTrial()
    }
  }, [user, trial.guestToken, syncGuestTrial])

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
