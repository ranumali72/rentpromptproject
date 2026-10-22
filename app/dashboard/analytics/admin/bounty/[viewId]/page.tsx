import { BountyAgentAnalyticsDetailView } from '@/components/dashboard/analytics/BountyAgentAnalyticsDetailView'

export default async function BountyAnalyticsDetailPage(props: { params: Promise<{ viewId: string }> }) {
  const params = await props.params;
  return <BountyAgentAnalyticsDetailView viewId={params.viewId} />
}
