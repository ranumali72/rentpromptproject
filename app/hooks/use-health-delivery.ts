import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { HEALTH_POLL_INTERVAL_MS } from '@/components/dashboard/analytics/health/healthRange'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

export type DeliveryRange = '24h' | '7d' | '30d'

export interface EmailDeliverySummary {
  attempted: number
  sent: number
  delivered: number
  opened: number
  bounced: number
  complained: number
  delayed: number
  failed: number
  deliveryRate: number
  openRate: number
  byCategory: Array<{ category: string; count: number }>
  sampled: boolean
  totalInRange: number
}

export interface HealthDeliveryResponse {
  range: string
  from: string
  to: string
  sampled: boolean
  totalInRange: number
  emailTrackingAvailable: boolean
  /** Whether RESEND_WEBHOOK_SECRET is set and the webhook is wired up — until then, `email.sent`/`email.failed` are real but delivered/opened/bounced/complained stay at 0 because no events have ever arrived, not because nothing happened. */
  emailWebhookConfigured: boolean
  scopeNote: string
  totalSent: number
  opened: number
  unopened: number
  openRate: number
  medianTimeToOpenMs?: number
  /** What triggered each notification, sorted by volume descending — same shape as email.byCategory. */
  byCategory: Array<{ category: string; count: number }>
  email: EmailDeliverySummary
}

/** Backs the Delivery tab — see GET /api/health-delivery. Covers in-app notifications (full coverage) and real outbound email (sent/failed always accurate; delivered/opened/bounced/complained once the Resend webhook is configured — see emailWebhookConfigured). */
export const useHealthDelivery = (range: DeliveryRange = '24h') => {
  return useQuery<HealthDeliveryResponse>({
    queryKey: ['health-delivery', range],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/health-delivery`, {
        params: { range },
        withCredentials: true,
      })
      return data
    },
    retry: false,
    refetchInterval: HEALTH_POLL_INTERVAL_MS,
  })
}

export type EmailStatus = 'sent' | 'delivered' | 'opened' | 'clicked' | 'bounced' | 'complained' | 'delayed' | 'failed'

export interface EmailLogRow {
  id: string
  to: string
  subject: string
  category: string
  status: EmailStatus
  /** 'app': logged by our own sendEmail() instrumentation. 'webhook': this row didn't exist until a Resend event arrived for an id we'd never seen — an uninstrumented send path (e.g. Payload-core's built-in forgotPassword email). */
  source: 'app' | 'webhook'
  errorMessage?: string
  createdAt: string
  sentAt?: string
  deliveredAt?: string
  openedAt?: string
  bouncedAt?: string
  complainedAt?: string
  /** Resend's own message id — cross-reference this in the Resend dashboard for delivery detail (SMTP response, spam signals) this app doesn't capture. Undefined for rows sent before this field started being tracked. */
  resendId?: string
  fromAddress?: string
  relatedUser?: string
}

export interface EmailLogResponse {
  range: string
  status: EmailStatus | null
  category: string | null
  truncated: boolean
  totalInRange: number
  emails: EmailLogRow[]
}

/**
 * The filterable "recent emails" list behind `useHealthDelivery`'s email
 * aggregate — see GET /api/health-email-log. Co-located here (same file,
 * same tab, same range type) since this is its only consumer.
 */
export const useHealthEmailLog = (
  range: DeliveryRange,
  filters: { status?: EmailStatus; category?: string },
  enabled = true,
) => {
  return useQuery<EmailLogResponse>({
    queryKey: ['health-email-log', range, filters.status, filters.category],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/health-email-log`, {
        params: { range, status: filters.status, category: filters.category },
        withCredentials: true,
      })
      return data
    },
    retry: false,
    enabled,
  })
}

export interface NotificationLogUser {
  id: string
  email?: string
  userName?: string
}

export interface NotificationLogRow {
  id: string
  message: string
  link?: string
  read: boolean
  createdAt: string
  /** `read`'s own last-mutation time, doubling as open time — no dedicated column exists, same convention as the aggregate summary uses. */
  readAt?: string
  recipient?: NotificationLogUser
  sender?: NotificationLogUser
  /** What triggered this notification (bounty-reward, blog-moderation, referral-signup, …) — "uncategorized" for rows created before this field existed. */
  category: string
}

export interface NotificationLogResponse {
  range: string
  read: boolean | null
  category: string | null
  truncated: boolean
  totalInRange: number
  notifications: NotificationLogRow[]
}

/**
 * The filterable "recent notifications" list behind `useHealthDelivery`'s
 * in-app aggregate — see GET /api/health-notification-log. Deliberately
 * thinner than useHealthEmailLog: no external provider, no multi-stage
 * pipeline, just who/what/when/read/category.
 */
export const useHealthNotificationLog = (
  range: DeliveryRange,
  filters: { read?: boolean; category?: string },
  enabled = true,
) => {
  return useQuery<NotificationLogResponse>({
    queryKey: ['health-notification-log', range, filters.read, filters.category],
    queryFn: async () => {
      const { data } = await axios.get(`${API_URL}/api/health-notification-log`, {
        params: { range, read: filters.read === undefined ? undefined : String(filters.read), category: filters.category },
        withCredentials: true,
      })
      return data
    },
    retry: false,
    enabled,
  })
}
