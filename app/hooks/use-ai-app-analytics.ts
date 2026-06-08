'use client'

import { useCallback, useRef } from 'react'
import { trackEvent, isReady } from '@/lib/amplitude'

function fireAll(name: string, props: Record<string, string | number | boolean>): void {
  if (typeof window === 'undefined') return
  // Amplitude (proxied through /api/analytics/collect)
  if (isReady()) trackEvent(name, props)
  // GA4
  if (typeof (window as any).gtag === 'function') {
    ;(window as any).gtag('event', name, props)
  }
  // Microsoft Clarity — tags the session recording with the event name
  if (typeof (window as any).clarity === 'function') {
    ;(window as any).clarity('event', name)
  }
}

export interface AiAppTrackers {
  trackViewed(): void
  trackStarted(runType?: 'creator_run' | 'user_purchase'): void
  trackInteraction(): void
  trackCompleted(sessionDuration?: number): void
  trackAbandoned(): void
}

/**
 * Client-side analytics for AI app pages.
 * Fires AI_APP_VIEWED / AI_APP_STARTED / AI_APP_INTERACTION / AI_APP_COMPLETED / AI_APP_ABANDONED
 * to Amplitude, GA4, and Clarity simultaneously.
 *
 * All internal state lives in refs — callbacks are stable across renders.
 */
export function useAiAppAnalytics(
  appId: string,
  appName: string,
  modelType?: string,
): AiAppTrackers {
  const viewedRef = useRef(false)
  const completedRef = useRef(false)
  const interactionCountRef = useRef(0)
  const mountTimeRef = useRef(Date.now())

  const trackViewed = useCallback(() => {
    if (viewedRef.current) return
    viewedRef.current = true
    mountTimeRef.current = Date.now()
    const props: Record<string, string | number | boolean> = { app_id: appId, app_name: appName }
    if (modelType) props.model_type = modelType
    fireAll('AI_APP_VIEWED', props)
  }, [appId, appName, modelType])

  const trackStarted = useCallback((runType?: 'creator_run' | 'user_purchase') => {
    interactionCountRef.current++
    const props: Record<string, string | number | boolean> = { app_id: appId, app_name: appName }
    if (modelType) props.model_type = modelType
    if (runType) props.run_type = runType
    fireAll('AI_APP_STARTED', props)
  }, [appId, appName, modelType])

  const trackInteraction = useCallback(() => {
    interactionCountRef.current++
    const props: Record<string, string | number | boolean> = {
      app_id: appId,
      app_name: appName,
      step: interactionCountRef.current,
    }
    if (modelType) props.model_type = modelType
    fireAll('AI_APP_INTERACTION', props)
  }, [appId, appName, modelType])

  const trackCompleted = useCallback((sessionDuration?: number) => {
    completedRef.current = true
    const props: Record<string, string | number | boolean> = {
      app_id: appId,
      app_name: appName,
      actions_count: interactionCountRef.current,
    }
    if (modelType) props.model_type = modelType
    if (sessionDuration !== undefined) props.session_duration = sessionDuration
    fireAll('AI_APP_COMPLETED', props)
  }, [appId, appName, modelType])

  const trackAbandoned = useCallback(() => {
    if (completedRef.current) return
    const sessionDuration = Math.round((Date.now() - mountTimeRef.current) / 1000)
    const props: Record<string, string | number | boolean> = {
      app_id: appId,
      app_name: appName,
      actions_count: interactionCountRef.current,
      session_duration: sessionDuration,
    }
    if (modelType) props.model_type = modelType
    fireAll('AI_APP_ABANDONED', props)
  }, [appId, appName, modelType])

  return { trackViewed, trackStarted, trackInteraction, trackCompleted, trackAbandoned }
}
