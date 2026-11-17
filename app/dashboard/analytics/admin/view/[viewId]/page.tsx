import { AdminAnalyticsDetailView } from "@/components/dashboard/analytics/AdminAnalyticsDetailView"
import { getServerSideUser } from "@/lib/payload-utils"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
export default async function AdminAnalyticsDetail(props: { params: Promise<{ viewId: string }> }) {
    const params = await props.params;
    const nextCookies = await cookies()
    const { user } = await getServerSideUser(nextCookies);
    if (!user) redirect("/sign-in");
    return <AdminAnalyticsDetailView viewId={params.viewId} user={user} />
}
