'use client'
import { useState, useCallback } from 'react'

interface UseStreamHandlerOptions {
  onStart?: () => void
  onProgress?: (content: string) => void
  onComplete?: (finalContent: string) => void
  onError?: (error: string) => void
}

const useStreamHandler = (options: UseStreamHandlerOptions = {}) => {
  const [streamOutput, setStreamOutput] = useState('')
  const [isStreaming,  setIsStreaming]  = useState(false)
  const [error,        setError]        = useState<string | null>(null)

  const handleStreamResponse = useCallback(async (response: Response) => {
    if (!response.ok) { await response.json(); return }

    const isEventStream = response.headers.get('content-type')?.includes('text/event-stream')
    if (!isEventStream) {
      const data = await response.json()
      if (data.error) throw new Error(data.error)
      return data
    }

    const reader  = response.body?.getReader()
    const decoder = new TextDecoder()
    let buffer    = ''
    let complete  = ''
    let finalUsage: Record<string, any> = {}

    setIsStreaming(true); setStreamOutput(''); options.onStart?.()

    try {
      while (reader) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (!line.trim() || !line.startsWith('data: ')) continue
          try {
            const d = JSON.parse(line.slice(5).trim())
            if (d.error) throw new Error(d.error)

            // Accumulate streaming text content
            if (d.content) {
              complete += d.content
              setStreamOutput(complete)
              options.onProgress?.(complete)
            }

            // Capture usage from any SSE event that carries it
            // (matches MultiGenChatbot: data.done carries { inputTokens, outputTokens })
            if (d.usage) {
              finalUsage = d.usage
            }

          } catch (e) { console.warn('SSE parse error', e) }
        }
      }

      options.onComplete?.(complete)
      // Return both text output AND usage so callers can bill accurately
      return { success: true, data: complete, usage: finalUsage }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error'
      setError(msg); options.onError?.(msg); throw err
    } finally { setIsStreaming(false) }
  }, [options])

  const makeRequest = useCallback(async (url: string, init: RequestInit) => {
    try { return await handleStreamResponse(await fetch(url, init)) }
    catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error'
      setError(msg); options.onError?.(msg); throw err
    }
  }, [handleStreamResponse, options])

  // Clears stale output from a previous run — call this right when a new run starts,
  // so the UI doesn't briefly show the last response while waiting for the stream to begin.
  const reset = useCallback(() => {
    setStreamOutput('')
    setIsStreaming(false)
    setError(null)
  }, [])

  return { streamOutput, isStreaming, error, makeRequest, reset }
}

export default useStreamHandler
