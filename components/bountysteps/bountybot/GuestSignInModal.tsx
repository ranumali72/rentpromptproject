'use client'

import { useRouter } from 'next/navigation'
import { Sparkles, FileText } from 'lucide-react'
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogTitle,
  DialogClose,
} from '@radix-ui/react-dialog'
import { Cross1Icon } from '@radix-ui/react-icons'

interface GuestSignInModalProps {
  isOpen: boolean
  onClose: () => void
  intent: 'publish' | 'draft' | 'session_ended'
  sessionId?: string | null
  bountyTitle?: string
}

export default function GuestSignInModal({ isOpen, onClose, intent, sessionId, bountyTitle }: GuestSignInModalProps) {
  const router = useRouter()

  const handleSignIn = () => {
    const callbackParams = new URLSearchParams()
    callbackParams.set('mode', 'bot')
    callbackParams.set('restore', '1')
    if (sessionId) callbackParams.set('gsid', sessionId)
    if (intent === 'publish' || intent === 'draft') callbackParams.set('intent', intent)

    const callbackUrl = `/dashboard/bounty/create?${callbackParams.toString()}`
    router.push(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`)
  }

  const headingMap = {
    publish: 'Almost there — sign in to publish',
    draft: 'Save your bounty — sign in to continue',
    session_ended: "You've used your free session",
  }

  const subMap = {
    publish: 'Your bounty is ready to go live. Create a free account or sign in to publish it.',
    draft: 'Sign in to save this as a draft and come back to it anytime.',
    session_ended: 'Sign in or create a account to get 3 free new sessions and continue building your bounty.',
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[1000]" />
        <DialogContent className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-popover border border-border rounded-2xl p-6 shadow-2xl focus:outline-none z-[1001] animate-in fade-in zoom-in-95 duration-200">
          <DialogClose asChild>
            <button className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors focus:outline-none">
              <Cross1Icon className="h-4 w-4" />
            </button>
          </DialogClose>

          <div className="w-12 h-12 bg-primary/10 border border-primary/20 rounded-xl flex items-center justify-center mb-5">
            <Sparkles size={22} className="text-primary" />
          </div>

          <DialogTitle className="text-xl font-bold text-foreground mb-2">
            {headingMap[intent]}
          </DialogTitle>

          <p className="text-sm text-muted-foreground leading-relaxed mb-5">
            {subMap[intent]}
          </p>

          {bountyTitle && (
            <div className="flex items-center gap-2 bg-accent border border-border rounded-xl px-3 py-2.5 mb-5">
              <FileText size={14} className="text-primary shrink-0" />
              <span className="text-sm text-foreground truncate">{bountyTitle}</span>
            </div>
          )}

          <ul className="space-y-1.5 mb-6">
            {[
              '3 full AI sessions after signing up',
              'Publish your bounty or save as draft',
              'Manage all your bounties in one place',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                {item}
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-3">
            <button
              onClick={handleSignIn}
              className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl text-sm transition-colors"
            >
              {intent === 'session_ended' ? 'Create Free Account' : 'Sign in to continue'}
            </button>
            <button
              onClick={onClose}
              className="w-full py-2.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {intent === 'session_ended' ? 'Maybe later' : 'Keep chatting first'}
            </button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}
