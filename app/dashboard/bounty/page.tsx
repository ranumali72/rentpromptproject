import dynamic from 'next/dynamic'
import { cookies } from 'next/headers'
import { getServerSideUser } from '@/lib/payload-utils'
import { redirect } from 'next/navigation'
import TopHeader from '@/components/ui/topheader'

const BountyList = dynamic(() => import('@/components/bountysteps/bountylist'), {
  ssr: false,
  loading: () => (
    <div className="space-y-4 mt-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-dash-foreground rounded-lg h-32 animate-pulse" />
      ))}
    </div>
  ),
})

async function fetchInitialBounties(userId: string, token: string, limit: number) {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/my-bounties?limit=${limit}&page=1&depth=0`,
      {
        method: 'GET',
        credentials: 'include',
        headers: { Authorization: `JWT ${token}` },
        cache: 'no-store',
      },
    )
    if (!res.ok) return { docs: [], totalDocs: 0 }
    const data = await res.json()
    return { docs: data.docs || [], totalDocs: data.totalDocs || 0 }
  } catch {
    return { docs: [], totalDocs: 0 }
  }
}

export default async function BountyDashboardPage() {
  const nextCookies = cookies()
  const response = await getServerSideUser(nextCookies)
  if (!response?.user) redirect('/sign-in')

  const user = response.user as any

  if (user.role === 'entUser') {
    return (
      <div className="px-4 md:px-6 text-center mt-10">
        <TopHeader title="Bounties" user={user} />
        <h2 className="text-2xl font-semibold mt-10">Access Denied</h2>
        <p>You don&apos;t have permission to manage bounties.</p>
      </div>
    )
  }

  // Server-side only. Never forwarded to <BountyList> — a token prop on a client component
  // serialises the session JWT into the page HTML. The client uses credentials:'include'.
  const token = nextCookies.get('payload-token')?.value || ''
  const limit = 10
  const { docs, totalDocs } = await fetchInitialBounties(user.id, token, limit)

  return (
    <div className="w-full max-w-full overflow-x-hidden">
      <TopHeader title="Bounties" user={user} />
      <div className="px-4 md:px-6 pt-4 pb-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">My Bounties</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage and track all your posted bounties in one place.
          </p>
        </div>
        <BountyList
          initialBounty={docs}
          totalDocs={totalDocs}
          userId={user.id}
          limit={limit}
        />
      </div>
    </div>
  )
}
