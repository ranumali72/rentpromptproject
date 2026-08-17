'use client'

import { useState } from 'react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import CreateBountyForm from './createform'
import EntryScreen from './bountybot/EntryScreen'
import ChatSidebar from './bountybot/ChatSidebar'
import { useAuthModal } from '@/components/Auth/AuthModal'

export default function CreateBountyLayout({ user, isGuest = false, botOnlyMode = false }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { openModal } = useAuthModal()

  // AI chat bounty creation is hidden — every path resolves to the manual form.
  // Revert this line to restore the entry chooser / bot mode (left intact below).
  const mode: 'entry' | 'manual' | 'bot' = 'manual'
  const openHistory = searchParams?.get('history') === '1'

  const setMode = (newMode: 'entry' | 'manual' | 'bot') => {
    const params = new URLSearchParams(searchParams?.toString() ?? '')
    params.set('mode', newMode)
    router.push(`${pathname}?${params.toString()}`)
  }

  const handleBotBack = botOnlyMode ? () => router.push('/bounties') : () => setMode('entry')

  const [formData, setFormData] = useState({
    title: '',
    useCases: '',
    description: '',
    completionDate: '',
    applyExpireDate: '',
    estimatedPrice: '',
    applicantsLimit: '',
    termsAccepted: '',
    product_files: null,
    summary: false,
  })

  return (
    <div className={`w-full h-full flex flex-col ${mode === 'bot' ? 'p-0 my-0' : 'my-2'}`}>
      {mode === 'entry' && (
        <div className="h-full">
          <EntryScreen
            isGuest={isGuest}
            onStartManual={() => setMode('manual')}
            onStartBot={(sessionId?: string) => {
              const params = new URLSearchParams(searchParams?.toString() ?? '')
              params.set('mode', 'bot')
              if (sessionId) params.set('gsid', sessionId)
              router.push(`${pathname}?${params.toString()}`)
            }}
          />
        </div>
      )}

      {mode === 'manual' && (
        <div className="h-full">
          {isGuest ? (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-4">
              <h2 className="text-2xl font-bold text-foreground">
                Sign in to create a bounty manually
              </h2>
              <p className="text-muted-foreground text-sm max-w-sm">
                The manual form requires an account. Sign in to get started — it only takes a
                moment.
              </p>
              <button
                type="button"
                onClick={openModal}
                className="px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-xl transition-colors"
              >
                Sign in
              </button>
            </div>
          ) : (
            <CreateBountyForm />
          )}
        </div>
      )}

      {mode === 'bot' && (
        <div className="fixed inset-0 z-[200] bg-dash flex flex-col overflow-hidden">
          <ChatSidebar
            isGuest={isGuest}
            userData={user}
            formData={formData}
            setFormData={setFormData}
            onBack={handleBotBack}
            openHistory={openHistory}
          />
        </div>
      )}
    </div>
  )
}
