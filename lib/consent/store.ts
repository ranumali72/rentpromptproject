'use client'

/**
 * Single source of truth for cookie-consent state. Zustand (not React
 * Context) deliberately: lib/gameAnalytics.ts and enroll-modal.tsx call
 * window.gtag/window.fbq directly from plain functions outside React's
 * render cycle, where Context can't be read but useConsentStore.getState()
 * can — see getConsent() below.
 */
import { create } from 'zustand'
import { readConsentCookie, writeConsentCookie, clearCategoryCookies } from './cookie'
import { updateConsentMode } from './consentMode'
import { logConsentDecision } from './api'
import { COOKIE_POLICY_VERSION } from './types'
import type { ConsentCategories, ConsentAction } from './types'

interface ConsentState {
  categories: ConsentCategories
  hasDecided: boolean
  policyVersion: number
  consentId: string | null
  bannerVisible: boolean
  preferencesOpen: boolean
  hydrated: boolean
  hydrate: () => void
  showBanner: () => void
  hideBanner: () => void
  openPreferences: () => void
  closePreferences: () => void
  acceptAll: () => void
  rejectAll: () => void
  saveCustom: (categories: { analytics: boolean; marketing: boolean }) => void
}

const DEFAULT_CATEGORIES: ConsentCategories = { necessary: true, analytics: false, marketing: false }

function applyDecision(
  set: (partial: Partial<ConsentState>) => void,
  get: () => ConsentState,
  categories: ConsentCategories,
  action: ConsentAction,
) {
  const previous = get()
  // A "change" is a decision that actually differs from what's stored, not
  // merely "a decision existed before" — re-confirming an identical choice
  // (e.g. reopening the footer panel and clicking Save with nothing
  // toggled) must not force a reload and lose unsaved page state.
  const isChange =
    previous.hasDecided &&
    (previous.categories.analytics !== categories.analytics ||
      previous.categories.marketing !== categories.marketing)

  const record = writeConsentCookie(categories, action, get().consentId || undefined)
  updateConsentMode(categories)
  logConsentDecision({
    categories: { analytics: categories.analytics, marketing: categories.marketing },
    action,
    policyVersion: COOKIE_POLICY_VERSION,
    anonymousConsentId: record.id,
    page: typeof location !== 'undefined' ? location.pathname : undefined,
  })

  set({
    categories,
    hasDecided: true,
    policyVersion: COOKIE_POLICY_VERSION,
    consentId: record.id,
    bannerVisible: false,
    preferencesOpen: false,
  })

  // A change made after trackers already had a chance to load this session
  // (i.e. the visitor had already decided once, and is now revising via the
  // footer's "Cookie Preferences" link) can't be un-applied to a running
  // page — clear the deselected categories' cookies and reload so
  // ConsentGatedScripts re-evaluates from a clean state. A first-ever
  // decision never needs this: nothing has loaded yet, so the newly-granted
  // scripts simply mount on this same render.
  if (isChange) {
    clearCategoryCookies(categories)
    if (typeof window !== 'undefined') window.location.reload()
  }
}

export const useConsentStore = create<ConsentState>((set, get) => ({
  categories: DEFAULT_CATEGORIES,
  hasDecided: false,
  policyVersion: COOKIE_POLICY_VERSION,
  consentId: null,
  bannerVisible: false,
  preferencesOpen: false,
  hydrated: false,

  hydrate: () => {
    if (get().hydrated) return
    const existing = readConsentCookie()
    if (existing && existing.v === COOKIE_POLICY_VERSION) {
      set({
        categories: existing.categories,
        hasDecided: true,
        policyVersion: existing.v,
        consentId: existing.id,
        hydrated: true,
      })
      updateConsentMode(existing.categories)
    } else {
      // A stale/mismatched policy version re-prompts (categories/hasDecided
      // stay default, so the banner shows again), but the id itself is
      // still worth carrying forward when the cookie was otherwise
      // well-formed — it's what lets the audit log show "this browser
      // accepted v1, then re-accepted v2" as one continuous history rather
      // than minting a disconnected new identity on every policy bump.
      set({ hydrated: true, consentId: existing?.id ?? null })
    }
  },

  showBanner: () => set({ bannerVisible: true }),
  hideBanner: () => set({ bannerVisible: false }),
  openPreferences: () => set({ preferencesOpen: true, bannerVisible: true }),
  closePreferences: () => set({ preferencesOpen: false }),

  acceptAll: () => {
    applyDecision(set, get, { necessary: true, analytics: true, marketing: true }, 'accept_all')
  },
  rejectAll: () => {
    applyDecision(set, get, { necessary: true, analytics: false, marketing: false }, 'reject_all')
  },
  saveCustom: (categories) => {
    applyDecision(
      set, get,
      { necessary: true, analytics: categories.analytics, marketing: categories.marketing },
      'custom',
    )
  },
}))

/**
 * Plain (non-hook) accessor for code outside React's render cycle. Callers
 * (lib/analytics.ts, lib/gameAnalytics.ts, useBountyTracking.ts) only ever
 * run client-side, but don't rely on some *other* component having already
 * called hydrate() first — self-hydrate here. hydrate() is idempotent and a
 * synchronous single cookie read, so this is safe to call on every event.
 */
export function getConsent(): ConsentCategories {
  const state = useConsentStore.getState()
  if (!state.hydrated && typeof document !== 'undefined') {
    state.hydrate()
    return useConsentStore.getState().categories
  }
  return state.categories
}

export function hasConsentDecision(): boolean {
  return useConsentStore.getState().hasDecided
}
