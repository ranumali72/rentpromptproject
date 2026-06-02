"use client"
import { useState } from 'react'
import { X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface FeedbackModalProps {
  isOpen: boolean
  onClose: () => void
  source?: string
  sourceId?: string
  sourceLabel?: string
}

export function FeedbackModal({ isOpen, onClose, source, sourceId, sourceLabel }: FeedbackModalProps) {
  const [feedback, setFeedback] = useState('')
  const [rating, setRating] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async () => {
    if (!feedback.trim() && !rating) return
    setLoading(true)
    try {
      await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/feedback`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback, rating, source, sourceId, sourceLabel }),
      })
      toast.success('Feedback submitted. Thank you!')
      onClose()
      setFeedback('')
      setRating(null)
    } catch {
      toast.error('Failed to submit feedback.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div className="bg-card border rounded-xl p-6 w-full max-w-md shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">Give Feedback</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1 rounded">
            <X size={18} />
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setRating(star)}
              className={`text-2xl transition-colors ${rating && rating >= star ? 'text-yellow-400' : 'text-muted-foreground'}`}
            >
              ★
            </button>
          ))}
        </div>

        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Share your experience..."
          className="w-full h-28 p-3 border rounded-lg bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary"
        />

        <div className="flex justify-end gap-3 mt-4">
          <button onClick={onClose} className="px-4 py-2 text-sm border rounded-lg hover:bg-accent">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || (!feedback.trim() && !rating)}
            className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            Submit
          </button>
        </div>
      </div>
    </div>
  )
}
