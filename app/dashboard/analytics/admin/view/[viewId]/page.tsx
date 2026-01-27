import { AdminAnalyticsDetailView } from "@/components/dashboard/analytics/AdminAnalyticsDetailView"
import { getServerSideUser } from "@/lib/payload-utils"
import { cookies } from "next/headers"

export default async function AdminAnalyticsDetail({ params }: { params: { viewId: string } }) {
    const nextCookies = cookies()
    const { user } = await getServerSideUser(nextCookies);
    return <AdminAnalyticsDetailView viewId={params.viewId} user={user} />
}
