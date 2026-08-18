import { redirect } from 'next/navigation'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Create Bounty | RentPrompts',
  robots: { index: false, follow: false },
}

// AI chat bounty creation is hidden — send everyone through the manual dashboard
// flow instead. Unauthenticated users are bounced to sign-in by middleware on
// /dashboard/*, so no auth check is needed here.
export default function PublicBountyCreatePage() {
  redirect('/dashboard/bounty/create?mode=manual')
}
