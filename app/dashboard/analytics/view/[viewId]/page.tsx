import { AnalyticsDetailView } from "@/components/dashboard/analytics/AnalyticsDetailView";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export default async function AnalyticsViewPage({ params, searchParams }: { params: { viewId: string }, searchParams: { [key: string]: string | string[] | undefined } }) {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  
  if (!user) redirect("/sign-in");
  
  const range = (searchParams?.range as string) || 'all';

  return <AnalyticsDetailView viewId={params.viewId} user={user} initialRange={range} />;
}
