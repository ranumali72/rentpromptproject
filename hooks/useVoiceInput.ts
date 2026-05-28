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
  const { lang, silenceTimeoutSec = 4, onTranscript, onEnd, onError } = options

  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSupported, setIsSupported] = useState(false)

  const recognitionRef = useRef<any>(null)
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null)
  const accumulatedRef = useRef('')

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
    silenceTimerRef.current = setTimeout(() => {
      recognitionRef.current?.stop()
    }, silenceTimeoutSec * 1000)
  }, [clearSilenceTimer, silenceTimeoutSec])

  const stopListening = useCallback(() => {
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
      clearSilenceTimer()
      setIsListening(false)

      const errorMessages: Record<string, string> = {
        'no-speech': 'No speech detected. Please try again.',
        'audio-capture': 'Microphone not found or access denied.',
        'not-allowed': 'Microphone permission denied. Please allow microphone access in your browser settings.',
        'network': 'Network error during speech recognition.',
        'aborted': '',
      }

      const message = errorMessages[event.error] ?? `Speech error: ${event.error}`
      if (message) {
        setError(message)
        onError?.(message)
      }
    }

    recognition.onend = () => {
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
