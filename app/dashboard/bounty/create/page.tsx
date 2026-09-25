import { cookies } from 'next/headers'
import { getServerSideUser } from '@/lib/payload-utils'
import CreateBountyLayout from '@/components/bountysteps/CreateBountyLayout'
import TopHeader from '@/components/ui/topheader'

const CreateBounty = async () => {
  const nextCookies = await cookies()
  const response = await getServerSideUser(nextCookies)
  const user = response?.user as any

  if (user?.role === 'entUser') {
    return (
      <div>
        <TopHeader title="Create Bounty" user={user} />
        <div className="px-4 md:px-6 text-center mt-10">
          <h2 className="text-2xl font-semibold">Access Denied</h2>
          <p>You don&apos;t have permission to create a bounty.</p>
        </div>
      </div>
    )
  }

  const isGuest = !user

  return (
    <div className="flex-1 h-full flex flex-col overflow-hidden">
      <TopHeader title="Create Bounty" user={user} />
      <CreateBountyLayout user={user} isGuest={isGuest} />
    </div>
  )
}

export default CreateBounty
