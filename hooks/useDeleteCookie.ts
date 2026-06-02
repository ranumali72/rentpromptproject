'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

export function useEndChatSessionOnExit(sessionId: string | null) {
  const pathname = usePathname()

  const isFirstEffect = useRef(true)
  const lastPath = useRef<string | null>(null)
  const sessionIdRef = useRef<string | null>(sessionId)

  useEffect(() => {
    sessionIdRef.current = sessionId
  }, [sessionId])

  const sendDeactivate = () => {
    const id = sessionIdRef.current
    if (!id) return
    navigator.sendBeacon(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chat-sessions/deactivateChatSession`,
      new Blob([JSON.stringify({ sessionId: id })], { type: 'application/json' }),
    )
  }

  useEffect(() => {
    lastPath.current = pathname

    return () => {
      if (isFirstEffect.current) {
        isFirstEffect.current = false
        return
      }
      sendDeactivate()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!lastPath.current) {
      lastPath.current = pathname
      return
    }

    if (lastPath.current !== pathname) {
      sendDeactivate()
    }

    lastPath.current = pathname
  }, [pathname]) // eslint-disable-line react-hooks/exhaustive-deps
}
