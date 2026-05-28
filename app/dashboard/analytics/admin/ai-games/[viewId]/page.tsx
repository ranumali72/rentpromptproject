import { AiGamesAnalyticsDetailView } from '@/components/dashboard/analytics/AiGamesAnalyticsDetailView'

export default function AdminAiGamesDetailPage({ params }: { params: { viewId: string } }) {
  return <AiGamesAnalyticsDetailView viewId={params.viewId} />
}
