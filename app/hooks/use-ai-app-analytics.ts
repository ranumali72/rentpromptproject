'use client'

import { useCallback, useRef } from 'react'
import { track as fireAll } from '@/lib/analytics'

export interface AiAppTrackers {
  trackViewed(): void
  trackStarted(runType?: 'creator_run' | 'user_purchase'): void
  trackInteraction(): void
  trackCompleted(sessionDuration?: number): void
  trackAbandoned(): void
}

/**
 * Client-side analytics for AI app pages.
 *
 * Only AI_APP_ABANDONED is emitted — it's the one signal the server cannot see.
 * App views and runs are tracked authoritatively on the BACKEND already
 * (AI_APP_PAGE_VIEWED + AI_APP_RUN_STARTED/COMPLETED/FAILED with real joules/cost),
 * so firing client AI_APP_VIEWED/STARTED/INTERACTION/COMPLETED here would just be
 * redundant noise. The view/start/interaction refs are kept only to give the
 * abandonment event accurate duration + actions_count.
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
    // No event — server fires AI_APP_PAGE_VIEWED. Ref only resets the timer.
  }, [])

  const trackStarted = useCallback((_runType?: 'creator_run' | 'user_purchase') => {
    interactionCountRef.current++
    // No event — server fires AI_APP_RUN_STARTED with authoritative joules/run_type.
  }, [])

  const trackInteraction = useCallback(() => {
    interactionCountRef.current++
    // No event — per-step interactions are noise; ref feeds actions_count below.
  }, [])

  const trackCompleted = useCallback((_sessionDuration?: number) => {
    completedRef.current = true
    // No event — server fires AI_APP_RUN_COMPLETED. Ref suppresses the abandon event.
  }, [])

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
