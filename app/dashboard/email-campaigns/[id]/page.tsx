import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getServerSideUser } from "@/lib/payload-utils";
import TopHeader from "@/components/ui/topheader";
import CampaignDetail from "@/components/dashboard/email-campaigns/CampaignDetail";

export const metadata = { title: "Email Campaign", robots: { index: false, follow: false } };

export default async function EmailCampaignDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const response = await getServerSideUser(await cookies());

  if (!response || !response.user) redirect("/sign-in");
  if (response.user.role !== "admin") redirect("/dashboard");

  const { id } = await params;
  return (
    <>
      <TopHeader user={response.user} title="Campaign" />
      <CampaignDetail id={id} />
    </>
  );
}
