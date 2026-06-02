import { cookies } from 'next/headers'
import { getServerSideUser } from '@/lib/payload-utils'
import { Metadata } from 'next'
import CreateBountyLayout from '@/components/bountysteps/CreateBountyLayout'

export const metadata: Metadata = {
  title: 'Create Bounty — AI Agent | RentPrompts',
  description: 'Use the AI Bounty Agent to create your bounty — no account required to start.',
  robots: { index: false, follow: false },
}

/**
 * Public bounty creation page — bot opens directly, no entry selection screen.
 * Guests get 1 free AI session via fingerprint-based identity.
 * Logged-in users get their full session credits.
 */
export default async function PublicBountyCreatePage() {
  const nextCookies = cookies()
  const response = await getServerSideUser(nextCookies)
  const user = (response as any)?.user ?? null

  return (
    <div className="w-full h-full">
      <CreateBountyLayout
        user={user}
        isGuest={!user}
        botOnlyMode={true}
      />
    </div>
  )
}
