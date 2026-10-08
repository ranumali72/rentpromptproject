import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getServerSideUser } from "@/lib/payload-utils";
import TopHeader from "@/components/ui/topheader";
import EmailCampaignsDashboard from "@/components/dashboard/email-campaigns/EmailCampaignsDashboard";

export const metadata = { title: "Email Campaigns", robots: { index: false, follow: false } };

export default async function EmailCampaignsPage() {
  const response = await getServerSideUser(await cookies());

  if (!response || !response.user) redirect("/sign-in");
  // The backend enforces admin on every endpoint too; this only avoids rendering a dead page.
  if (response.user.role !== "admin") redirect("/dashboard");

  return (
    <>
      <TopHeader user={response.user} title="Email campaigns" />
      <EmailCampaignsDashboard />
    </>
  );
}
