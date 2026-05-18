'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Mail, CheckCircle2, Sparkles, X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog'

interface EmailVerificationModalProps {
  isOpen: boolean
  email: string
  onClose: () => void
}

type ModalState = 'idle' | 'sending' | 'sent' | 'error'

export default function EmailVerificationModal({
  isOpen,
  email,
  onClose,
}: EmailVerificationModalProps) {
  const [state, setState] = useState<ModalState>('idle')

  const handleSend = async () => {
    setState('sending')
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/verify-email-resend`,
        { method: 'POST', credentials: 'include' }
      )
      const data = await res.json()
      setState(data.success ? 'sent' : 'error')
    } catch {
      setState('error')
    }
  }

  const handleClose = () => {
    setState('idle')
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md mx-auto p-0 overflow-hidden bg-[#0f1117]/90 backdrop-blur-2xl border border-white/10 shadow-[0_0_50px_-12px_rgba(99,102,241,0.3)] rounded-2xl">
        {/* Background ambient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[120%] h-48 bg-indigo-600/20 blur-[80px] rounded-full pointer-events-none" />
        

        <div className="relative p-8 flex flex-col items-center text-center">
          {state === 'sent' ? (
            <div className="animate-in fade-in zoom-in duration-500 w-full flex flex-col items-center">
              <div className="relative mb-6">
                <div className="absolute inset-0 bg-green-500/20 blur-xl rounded-full" />
                <div className="w-20 h-20 bg-gradient-to-tr from-green-500/20 to-emerald-400/10 border border-green-500/30 rounded-2xl flex items-center justify-center relative shadow-[0_0_30px_rgba(34,197,94,0.3)]">
                  <CheckCircle2 size={36} className="text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.8)]" />
                </div>
              </div>

              <DialogTitle className="text-2xl font-bold text-white mb-3 tracking-tight">
                Check your inbox!
              </DialogTitle>

              <p className="text-sm text-gray-300/90 leading-relaxed mb-8">
                We've sent a link to <br/>
                <span className="text-white font-medium bg-white/5 px-2 py-1 rounded-md border border-white/10 inline-block mt-2">{email}</span>
              </p>

              <button
                onClick={handleClose}
                className="w-full py-3.5 bg-white text-black font-semibold rounded-xl text-sm transition-all hover:bg-gray-100 hover:scale-[1.02] shadow-[0_0_20px_rgba(255,255,255,0.2)]"
              >
                Awesome, got it
              </button>
            </div>
          ) : (
            <div className="w-full flex flex-col items-center animate-in fade-in duration-300">
              
              {/* Coin Hero Banner */}
              <div className="relative w-full mb-6 mt-1">
                {/* Reward card */}
                <div className="relative flex items-center justify-center gap-4 rounded-2xl px-5 py-5">

                  {/* Coin */}
                  <div className="relative shrink-0 transition-transform duration-500 hover:scale-110 hover:-rotate-6">
                    <div className="absolute inset-0 bg-yellow-400/30 blur-xl rounded-full scale-125" />
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="Joule Coin"
                      width={72}
                      height={72}
                      className="relative drop-shadow-[0_0_18px_rgba(234,179,8,0.7)] object-contain"
                    />
                  </div>

                  {/* Reward text block */}
                  <div className="flex flex-col items-start gap-0.5">
                    <p className="text-xs font-semibold uppercase tracking-widest text-yellow-400/70">
                      Unlock Reward
                    </p>
                    <div className="flex items-end gap-1.5 leading-none">
                      <span className="text-5xl font-black text-white drop-shadow-[0_0_20px_rgba(250,204,21,0.5)]">
                        10
                      </span>
                      <span className="text-lg font-bold text-yellow-400 mb-1">
                        Joules
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 mt-0.5 flex items-center gap-1">
                      <Sparkles size={10} className="text-yellow-500/70" />
                      Free on email verification
                    </p>
                  </div>
                </div>
              </div>

              <DialogTitle className="text-2xl font-bold text-white mb-2 tracking-tight">
                Verify your email
              </DialogTitle>

              <p className="text-[14px] text-gray-400 leading-relaxed mb-6">
                Confirm your email to secure your account and collect your <span className="text-yellow-400 font-semibold">10 free Joules</span> instantly.
              </p>

              <div className="flex items-center justify-center gap-2.5 bg-black/40 border border-white/5 rounded-xl px-4 py-3 mb-6 w-full max-w-[90%] backdrop-blur-sm">
                <Mail size={16} className="text-indigo-400/80 shrink-0" />
                <span className="text-sm text-gray-200 truncate font-medium">{email}</span>
              </div>

              {state === 'error' && (
                <div className="w-full bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-2.5 rounded-lg mb-4 text-left flex items-center gap-2">
                  <X size={16} /> Failed to send. Please try again.
                </div>
              )}

              <div className="w-full flex flex-col gap-3">
                <button
                  onClick={handleSend}
                  disabled={state === 'sending'}
                  className="group relative w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-70 disabled:cursor-not-allowed text-white font-semibold rounded-xl text-sm transition-all overflow-hidden shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_30px_rgba(99,102,241,0.5)] hover:scale-[1.02]"
                >
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                  <span className="relative flex items-center justify-center gap-2">
                    {state === 'sending' ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Sending...
                      </>
                    ) : state === 'error' ? (
                      'Try Again'
                    ) : (
                      'Send Verification Email'
                    )}
                  </span>
                </button>

                <button
                  onClick={handleClose}
                  className="w-full py-3 text-sm font-medium text-gray-400 hover:text-white transition-colors hover:bg-white/5 rounded-xl"
                >
                  Maybe later
                </button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
