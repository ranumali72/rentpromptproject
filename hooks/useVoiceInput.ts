'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

interface UseVoiceInputOptions {
  lang?: string
  silenceTimeoutSec?: number
  onTranscript?: (text: string) => void
  onEnd?: () => void
  onError?: (error: string) => void
}

interface UseVoiceInputReturn {
  isListening: boolean
  transcript: string
  startListening: () => void
  stopListening: () => void
  clearTranscript: () => void
  error: string | null
  isSupported: boolean
}

declare global {
  interface Window {
    SpeechRecognition: any
    webkitSpeechRecognition: any
  }
}

export function useVoiceInput(options: UseVoiceInputOptions = {}): UseVoiceInputReturn {
  const { lang, silenceTimeoutSec, onTranscript, onEnd, onError } = options

  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSupported, setIsSupported] = useState(false)

  const recognitionRef = useRef<any>(null)
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null)
  const accumulatedRef = useRef('')
  const manualStopRef = useRef(false)
  const fatalErrorRef = useRef(false)

  useEffect(() => {
    const supported = typeof window !== 'undefined' && (!!window.SpeechRecognition || !!window.webkitSpeechRecognition)
    setIsSupported(supported)
  }, [])

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
  }, [])

  const resetSilenceTimer = useCallback(() => {
    clearSilenceTimer()
    if (!silenceTimeoutSec) return
    silenceTimerRef.current = setTimeout(() => {
      recognitionRef.current?.stop()
    }, silenceTimeoutSec * 1000)
  }, [clearSilenceTimer, silenceTimeoutSec])

  const stopListening = useCallback(() => {
    manualStopRef.current = true
    clearSilenceTimer()
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
    setIsListening(false)
  }, [clearSilenceTimer])

  const startListening = useCallback(() => {
    if (!isSupported) return

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()

    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = lang || navigator.language || 'en-US'
    recognition.maxAlternatives = 1

    manualStopRef.current = false
    fatalErrorRef.current = false
    accumulatedRef.current = ''

    recognition.onstart = () => {
      setIsListening(true)
      setError(null)
      resetSilenceTimer()
    }

    recognition.onresult = (event: any) => {
      resetSilenceTimer()

      let interimTranscript = ''
      let finalTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        if (result.isFinal) {
          finalTranscript += result[0].transcript
        } else {
          interimTranscript += result[0].transcript
        }
      }

      if (finalTranscript) {
        accumulatedRef.current += (accumulatedRef.current ? ' ' : '') + finalTranscript.trim()
      }

      const currentText = accumulatedRef.current + (interimTranscript ? ' ' + interimTranscript : '')
      setTranscript(currentText)
      onTranscript?.(currentText)
    }

    recognition.onerror = (event: any) => {
      // 'no-speech' just means the browser got impatient during a pause -
      // let onend below silently restart it instead of surfacing an error
      // and killing the session mid-thought.
      if (event.error === 'no-speech' || event.error === 'aborted') return

      fatalErrorRef.current = true
      clearSilenceTimer()
      setIsListening(false)

      const errorMessages: Record<string, string> = {
        'audio-capture': 'Microphone not found or access denied.',
        'not-allowed': 'Microphone permission denied. Please allow microphone access in your browser settings.',
        'network': 'Network error during speech recognition.',
      }

      const message = errorMessages[event.error] ?? `Speech error: ${event.error}`
      setError(message)
      onError?.(message)
    }

    recognition.onend = () => {
      // Chrome ends the session after a silent pause even with continuous=true.
      // Keep listening until the user explicitly stops it or a fatal error hit.
      if (!manualStopRef.current && !fatalErrorRef.current) {
        try {
          recognition.start()
          return
        } catch {
          setTimeout(() => {
            try {
              recognition.start()
            } catch {
              clearSilenceTimer()
              setIsListening(false)
              onEnd?.()
            }
          }, 250)
          return
        }
      }
      clearSilenceTimer()
      setIsListening(false)
      onEnd?.()
    }

    recognitionRef.current = recognition

    try {
      recognition.start()
    } catch {
      setError('Could not start voice recognition. Please try again.')
      setIsListening(false)
    }
  }, [isSupported, lang, clearSilenceTimer, resetSilenceTimer, onTranscript, onEnd, onError])

  useEffect(() => {
    return () => {
      manualStopRef.current = true
      clearSilenceTimer()
      recognitionRef.current?.abort()
    }
  }, [clearSilenceTimer])

  const clearTranscript = useCallback(() => {
    setTranscript('')
    accumulatedRef.current = ''
  }, [])

  return {
    isListening,
    transcript,
    startListening,
    stopListening,
    clearTranscript,
    error,
    isSupported,
  }
}
