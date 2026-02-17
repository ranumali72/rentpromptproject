import { AnalyticsDetailView } from "@/components/dashboard/analytics/AnalyticsDetailView";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";

export default async function AnalyticsViewPage({ params }: { params: { viewId: string } }) {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  return <AnalyticsDetailView viewId={params.viewId} user={user} />;
}
