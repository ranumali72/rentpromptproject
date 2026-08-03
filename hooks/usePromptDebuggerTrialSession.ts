"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { fetchPromptDebuggerTrialStatus } from "@/services/game/promptDebuggerService"

// Shares the same guest-token identity as Say What You See (`rp_guest_token`)
// so a guest playing both games is recognized as one browser — but keeps its
// own module cache so the two games' trial state never cross-contaminate.
const LS_TOKEN_KEY = "rp_guest_token"

export interface PdCreditCosts {
  easy: number
  medium: number
  hard: number
}

export interface PdPlan {
  planId: string
  label: string
  priceINR: number
  jouleCost: number
  credits: number
  bonusCredits?: number
  maxEarnings: number
  period: string
  badge?: string
}

export interface PdTrialState {
  isLoggedIn: boolean
  isPremium: boolean
  guestToken: string | null
  gameCredits: number
  coinBalance: number
  creditCosts: PdCreditCosts
  trialExhausted: boolean
  unlockedLevel: number
  plans: PdPlan[]
  isLoading: boolean
}

const DEFAULT_STATE: PdTrialState = {
  isLoggedIn: false,
  isPremium: false,
  guestToken: null,
  gameCredits: 3,
  coinBalance: 0,
  creditCosts: { easy: 1, medium: 1, hard: 2 },
  trialExhausted: false,
  unlockedLevel: 1,
  plans: [],
  isLoading: true,
}

function safeLocalStorage(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function safeLocalStorageSet(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {}
}

async function generateGuestToken(): Promise<string> {
  try {
    let canvasHash = ""
    try {
      const c = document.createElement("canvas")
      const ctx = c.getContext("2d")
      if (ctx) {
        ctx.textBaseline = "top"
        ctx.font = "14px Arial"
        ctx.fillText("RentPrompts🎮", 2, 15)
        canvasHash = c.toDataURL().slice(-32)
      }
    } catch {}
    const components = [
      navigator.userAgent,
      navigator.language,
      screen.width + "x" + screen.height,
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      canvasHash,
    ].join("|")
    const encoded = new TextEncoder().encode(components)
    const hashBuffer = await crypto.subtle.digest("SHA-256", encoded)
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, 32)
  } catch {
    return typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 32)
      : Array.from(crypto.getRandomValues(new Uint8Array(16)))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("")
  }
}

async function getOrCreateGuestToken(tokenRef: { current: string | null }): Promise<string> {
  if (tokenRef.current) return tokenRef.current
  const stored = safeLocalStorage(LS_TOKEN_KEY)
  if (stored) {
    tokenRef.current = stored
    return stored
  }
  const token = await generateGuestToken()
  safeLocalStorageSet(LS_TOKEN_KEY, token)
  tokenRef.current = token
  return token
}

export function usePromptDebuggerTrialSession(user: any) {
  const tokenRef = useRef<string | null>(null)
  const [trial, setTrial] = useState<PdTrialState>(DEFAULT_STATE)

  const fetchStatus = useCallback(async () => {
    try {
      let guestToken: string | null = null
      if (!user) guestToken = await getOrCreateGuestToken(tokenRef)

      const data = await fetchPromptDebuggerTrialStatus(guestToken)
      const creditCosts: PdCreditCosts = data.creditCosts ?? DEFAULT_STATE.creditCosts
      const gameCredits: number = data.gameCredits ?? 3
      const minCost = Math.min(creditCosts.easy, creditCosts.medium, creditCosts.hard)

      setTrial({
        isLoggedIn: !!user,
        isPremium: Boolean(data.isPremium),
        guestToken,
        gameCredits,
        coinBalance: data.coinBalance ?? 0,
        creditCosts,
        trialExhausted: Boolean(data.trialExhausted) || gameCredits < minCost,
        unlockedLevel: data.unlockedLevel ?? 1,
        plans: data.plans ?? [],
        isLoading: false,
      })
    } catch {
      setTrial((prev) => ({ ...prev, isLoading: false }))
    }
  }, [user])

  useEffect(() => {
    fetchStatus()
  }, [fetchStatus])

  const ensureGuestToken = useCallback(async (): Promise<string | null> => {
    if (user) return null
    return getOrCreateGuestToken(tokenRef)
  }, [user])

  return { trial, ensureGuestToken, refetch: fetchStatus }
}
