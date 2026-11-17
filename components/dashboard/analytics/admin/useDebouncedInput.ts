import { useEffect, useRef, useState } from 'react'

/**
 * Text box state that commits to `onCommit` (the URL) after `delay` ms of silence.
 * `committed` is the value currently in the URL. clear() commits immediately. If the URL changes
 * from somewhere else (back button, "clear filters") the box follows it; echoes of our own commits
 * are ignored so typing is never overwritten by a slower router update.
 */
export function useDebouncedInput(committed: string, onCommit: (v: string) => void, delay = 400) {
  const [text, setText] = useState(committed)
  const [sent, setSent] = useState(committed)
  const [seen, setSeen] = useState(committed)
  const commitRef = useRef(onCommit)
  useEffect(() => {
    commitRef.current = onCommit
  })

  useEffect(() => {
    const next = text.trim()
    if (next === sent) return
    const t = setTimeout(() => {
      setSent(next)
      commitRef.current(next)
    }, delay)
    return () => clearTimeout(t)
  }, [text, sent, delay])

  if (committed !== seen) {
    setSeen(committed)
    if (committed !== sent) {
      setSent(committed)
      setText(committed)
    }
  }

  const clear = () => {
    setText('')
    setSent('')
    commitRef.current('')
  }

  return { text, setText, clear }
}
