import { BountyAgentAnalyticsDetailView } from '@/components/dashboard/analytics/BountyAgentAnalyticsDetailView'

export default function BountyAnalyticsDetailPage({ params }: { params: { viewId: string } }) {
  return <BountyAgentAnalyticsDetailView viewId={params.viewId} />
}
