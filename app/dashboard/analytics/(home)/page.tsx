import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";
import { redirect } from "next/navigation";
import AnalyticsView from "@/components/dashboard/analytics/AnalyticsView";

export default async function AnalyticsPage() {
  const nextCookies = await cookies();
  const response = await getServerSideUser(nextCookies);

  if (!response || !response.user) redirect("/sign-in");

  return <AnalyticsView user={response.user} />;
}
