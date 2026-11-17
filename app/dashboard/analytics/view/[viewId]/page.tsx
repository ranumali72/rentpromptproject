import { AnalyticsDetailView } from "@/components/dashboard/analytics/AnalyticsDetailView";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export default async function AnalyticsViewPage(
  props: { params: Promise<{ viewId: string }>, searchParams: Promise<{ [key: string]: string | string[] | undefined }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const nextCookies = await cookies();
  const { user } = await getServerSideUser(nextCookies);

  if (!user) redirect("/sign-in");

  const str = (v: string | string[] | undefined) => (typeof v === 'string' && v ? v : undefined);
  // The overview's "See All" links carry its window (range + zone, and from/to for custom ranges).
  const range = str(searchParams?.range) || 'all';

  return (
    <AnalyticsDetailView
      viewId={params.viewId}
      user={user}
      initialRange={range}
      initialTz={str(searchParams?.tz)}
      initialFrom={str(searchParams?.from)}
      initialTo={str(searchParams?.to)}
    />
  );
}
