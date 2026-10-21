import { useQuery } from '@tanstack/react-query'
import { HEALTH_POLL_INTERVAL_MS } from '@/components/dashboard/analytics/health/healthRange'
import { healthGet } from '@/components/dashboard/analytics/health/healthApi'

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
  /** Every email category ever recorded — for the filter dropdown (byCategory is the window only). Additive. */
  categoryOptions?: string[]
}

export interface HealthDeliveryResponse {
  range: string
  from: string
  to: string
  sampled: boolean
  totalInRange: number
  emailTrackingAvailable: boolean
  /** Whether RESEND_WEBHOOK_SECRET is set — until then delivered/opened/bounced/complained stay at 0 because no events arrive. */
  emailWebhookConfigured: boolean
  scopeNote: string
  totalSent: number
  opened: number
  unopened: number
  openRate: number
  medianTimeToOpenMs?: number
  /** How many opened notifications the median was computed over (newest 2,000 in the window). */
  medianTimeToOpenSample?: number
  byCategory: Array<{ category: string; count: number }>
  /** Every notification category ever recorded — for the filter dropdown. Additive. */
  categoryOptions?: string[]
  email: EmailDeliverySummary
}

/** Backs the Delivery tab — see GET /api/health-delivery. */
export const useHealthDelivery = (range: DeliveryRange = '24h') => {
  return useQuery<HealthDeliveryResponse>({
    queryKey: ['health-delivery', range],
    queryFn: () => healthGet<HealthDeliveryResponse>('/api/health-delivery', { range }),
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
  /** 'app': logged by our own sendEmail() instrumentation. 'webhook': created by a Resend event for an id we'd never seen. */
  source: 'app' | 'webhook'
  errorMessage?: string
  createdAt: string
  sentAt?: string
  deliveredAt?: string
  openedAt?: string
  bouncedAt?: string
  complainedAt?: string
  resendId?: string
  fromAddress?: string
  relatedUser?: string
}

export interface EmailLogResponse {
  range: string
  status: EmailStatus | null
  category: string | null
  recipient?: string | null
  truncated: boolean
  totalInRange: number
  emails: EmailLogRow[]
}

/** The filterable "recent emails" list — GET /api/health-email-log. `recipient` is a substring (≥ 3 chars; shorter is not sent). */
export const useHealthEmailLog = (
  range: DeliveryRange,
  filters: { status?: EmailStatus; category?: string; recipient?: string },
  enabled = true,
) => {
  const recipient = filters.recipient && filters.recipient.trim().length >= 3 ? filters.recipient.trim() : undefined
  return useQuery<EmailLogResponse>({
    queryKey: ['health-email-log', range, filters.status, filters.category, recipient],
    queryFn: () =>
      healthGet<EmailLogResponse>('/api/health-email-log', {
        range,
        status: filters.status,
        category: filters.category,
        recipient,
      }),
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
  /** `read`'s own last-mutation time, doubling as open time. */
  readAt?: string
  recipient?: NotificationLogUser
  sender?: NotificationLogUser
  category: string
}

export interface NotificationLogResponse {
  range: string
  read: boolean | null
  category: string | null
  user?: string | null
  truncated: boolean
  totalInRange: number
  notifications: NotificationLogRow[]
}

/** A 24-hex user id — the only shape the notification-log `user` filter accepts. */
export function isUserId(value: string | undefined): value is string {
  return Boolean(value && /^[0-9a-f]{24}$/i.test(value.trim()))
}

/** The filterable "recent notifications" list — GET /api/health-notification-log. `user` must be a user id or it isn't sent. */
export const useHealthNotificationLog = (
  range: DeliveryRange,
  filters: { read?: boolean; category?: string; user?: string },
  enabled = true,
) => {
  const user = isUserId(filters.user) ? filters.user.trim() : undefined
  return useQuery<NotificationLogResponse>({
    queryKey: ['health-notification-log', range, filters.read, filters.category, user],
    queryFn: () =>
      healthGet<NotificationLogResponse>('/api/health-notification-log', {
        range,
        read: filters.read === undefined ? undefined : String(filters.read),
        category: filters.category,
        user,
      }),
    retry: false,
    enabled,
  })
}
