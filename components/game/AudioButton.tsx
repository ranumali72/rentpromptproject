import React, { useState, useEffect } from 'react'
import { Volume2, Square } from 'lucide-react'

interface AudioButtonProps {
  text: string
  className?: string
}

export default function AudioButton({ text, className = "" }: AudioButtonProps) {
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    // We don't cancel on unmount globally because they might navigate away while it's talking,
    // but typically we do cancel on unmount.
    return () => {
      if ('speechSynthesis' in window && isPlaying) {
        window.speechSynthesis.cancel()
      }
    }
  }, [isPlaying])

  const toggleAudio = () => {
    if (!('speechSynthesis' in window)) {
      alert("Text-to-speech is not supported in your browser.")
      return
    }

    if (isPlaying) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
      return
    }

    // Cancel any other currently playing speech
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    
    const voices = window.speechSynthesis.getVoices()
    const preferredVoice = voices.find(v => v.lang.includes('en-US') && (v.name.includes('Female') || v.name.includes('Google')))
    if (preferredVoice) utterance.voice = preferredVoice

    utterance.onend = () => setIsPlaying(false)
    utterance.onerror = () => setIsPlaying(false)

    window.speechSynthesis.speak(utterance)
    setIsPlaying(true)
  }

  return (
    <button
      onClick={toggleAudio}
      className={`p-1 rounded-full transition-all flex items-center justify-center ${
        isPlaying 
          ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30' 
          : 'bg-violet-500/20 text-violet-400 hover:bg-violet-500/30'
      } ${className}`}
      title={isPlaying ? "Stop Audio" : "Listen"}
    >
      {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
    </button>
  )
}
