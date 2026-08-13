'use client'

import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle, Clock, CheckCircle2, ExternalLink, ShieldAlert, Loader2, FileText, CalendarClock, Undo2, CircleSlash } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'
const CF = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || ''

const JouleIcon = () => (
  <img src={`${CF}/coin-png.webp`} className="w-3.5 h-3.5 flex-shrink-0" alt="J" />
)

type Dispute = {
  bountyId: string
  bountyTitle: string
  bountySlug: string
  bountyStatus: string
  completionDate: string | null
  escrowedTotal: number
  reporterRole: 'applicant' | 'creator'
  applicantUserId: string
  applicantUserName: string | null
  applicantStatus: string | null
  message: string | null
  escalationStatus: string
  createdAt: string | null
  phaseNumber: number | null
  phaseAmount: number | null
  phaseStatus: string | null
  phaseDescription: string | null
  totalPhases: number | null
  submissions: Array<{
    submittedAt: string | null
    acceptedAt: string | null
    status: string | null
    notes: string | null
    rejectionReason: string | null
  }>
}

function fmt(date: string | null): string {
  if (!date) return '—'
  try {
    return new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  } catch {
    return '—'
  }
}

function daysOpen(createdAt: string | null): number | null {
  if (!createdAt) return null
  const t = new Date(createdAt).getTime()
  if (!Number.isFinite(t)) return null
  return Math.floor((Date.now() - t) / (1000 * 60 * 60 * 24))
}

// Admin queue for applicant non-payment reports. Pairs with GET /api/bounties/disputes.
export const BountyDisputeQueue = () => {
  const [disputes, setDisputes] = useState<Dispute[]>([])
  const [totalOpen, setTotalOpen] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'open' | 'resolved'>('open')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [truncated, setTruncated] = useState(false)
  const [actionKey, setActionKey] = useState<string | null>(null)
  const [extendingKey, setExtendingKey] = useState<string | null>(null)
  const [newDueDate, setNewDueDate] = useState('')

  const load = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      const res = await fetch(`${BACKEND_URL}/api/bounties/disputes?status=${filter}`, {
        credentials: 'include',
      })
      if (!res.ok) {
        setError(res.status === 403 ? 'Admins only.' : 'Could not load disputes.')
        setDisputes([])
        return
      }
      const json = await res.json()
      setDisputes(json?.data?.disputes || [])
      setTotalOpen(json?.data?.totalOpen || 0)
      setTruncated(Boolean(json?.data?.truncated))
    } catch {
      setError('Could not load disputes.')
    } finally {
      setIsLoading(false)
    }
  }, [filter])

  const postAction = useCallback(async (bountyId: string, path: string, body: Record<string, unknown>) => {
    const res = await fetch(`${BACKEND_URL}/api/bounties/${path}/${bountyId}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const json = await res.json().catch(() => null)
    if (!res.ok || json?.success === false) {
      throw new Error(json?.message || 'Action failed.')
    }
    return json
  }, [])

  const handleRefund = useCallback(async (d: Dispute, key: string) => {
    if (!window.confirm(`Refund Milestone ${d.phaseNumber ?? 1} back to the bounty owner? This cannot be undone.`)) return
    setActionKey(key)
    try {
      await postAction(d.bountyId, 'refund-phase', { phaseNumber: d.phaseNumber })
      toast.success('Milestone refunded.')
      load()
    } catch (err: any) {
      toast.error(err?.message || 'Could not refund this milestone.')
    } finally {
      setActionKey(null)
    }
  }, [postAction, load])

  const handleExtend = useCallback(async (d: Dispute, key: string) => {
    if (!newDueDate) return
    setActionKey(key)
    try {
      await postAction(d.bountyId, 'extend-phase-due-date', { phaseNumber: d.phaseNumber ?? 1, newDueDate })
      toast.success('Due date extended — applicant and owner notified.')
      setExtendingKey(null)
      setNewDueDate('')
      load()
    } catch (err: any) {
      toast.error(err?.message || 'Could not extend the due date.')
    } finally {
      setActionKey(null)
    }
  }, [postAction, load, newDueDate])

  const handleResolveNoAction = useCallback(async (d: Dispute, key: string) => {
    if (!window.confirm('Resolve this report with no refund? The applicant keeps the milestone as-is.')) return
    setActionKey(key)
    try {
      await postAction(d.bountyId, 'resolve-escalation', {
        applicantUserId: d.applicantUserId, phaseNumber: d.phaseNumber ?? undefined, reporterRole: d.reporterRole,
      })
      toast.success('Escalation resolved.')
      load()
    } catch (err: any) {
      toast.error(err?.message || 'Could not resolve this escalation.')
    } finally {
      setActionKey(null)
    }
  }, [postAction, load])

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="bg-card border border-border rounded-xl p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldAlert className="h-4 w-4 text-status-warning flex-shrink-0" />
          <h3 className="text-sm font-semibold text-foreground">Payment Disputes</h3>
          {totalOpen > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-status-warning/15 text-status-warning border border-status-warning/25">
              {totalOpen} open
            </span>
          )}
        </div>
        <div className="flex gap-1 bg-muted rounded-lg p-0.5">
          {(['open', 'resolved'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-md text-xs font-medium capitalize transition-colors ${
                filter === f
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-10 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : error ? (
        <p className="text-sm text-status-danger py-6 text-center">{error}</p>
      ) : disputes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <CheckCircle2 className="h-8 w-8 text-status-success mb-2" />
          <p className="text-sm text-muted-foreground">
            {filter === 'open' ? 'No open disputes.' : 'No resolved disputes yet.'}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {truncated && (
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-status-warning/10 border border-status-warning/25">
              <AlertTriangle className="h-3.5 w-3.5 text-status-warning flex-shrink-0 mt-0.5" />
              <p className="text-xs text-status-warning min-w-0 break-words">
                Showing a partial scan — some older disputes may not be listed.
              </p>
            </div>
          )}
          {disputes.map((d, i) => {
            const key = `${d.bountyId}-${d.applicantUserId}-${i}`
            const open = expanded === key
            const age = daysOpen(d.createdAt)
            const accepted = d.submissions.filter((s) => s.status === 'accepted')

            return (
              <div key={key} className="border border-border rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpanded(open ? null : key)}
                  className="w-full text-left p-3 hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {d.bountyTitle}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {d.reporterRole === 'creator'
                          ? `Owner reported ${d.applicantUserName || d.applicantUserId} inactive`
                          : `${d.applicantUserName || d.applicantUserId} reported non-payment`}
                        {d.phaseNumber ? ` for Phase ${d.phaseNumber}` : ''}
                        {d.totalPhases ? ` of ${d.totalPhases}` : ''}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      {d.phaseAmount !== null ? (
                        <span className="inline-flex items-center gap-1 text-sm font-bold text-foreground tabular-nums">
                          <JouleIcon />
                          {d.phaseAmount.toLocaleString()}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-sm font-bold text-foreground tabular-nums">
                          <JouleIcon />
                          {d.escrowedTotal.toLocaleString()}
                        </span>
                      )}
                      {age !== null && (
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold ${
                            age >= 7 ? 'text-status-danger' : 'text-muted-foreground'
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          {age}d open
                        </span>
                      )}
                    </div>
                  </div>
                </button>

                {open && (
                  <div className="border-t border-border p-3 bg-muted/30 space-y-3">
                    {d.phaseDescription && (
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                          What this phase should deliver
                        </p>
                        <p className="text-xs text-foreground/80 break-words">{d.phaseDescription}</p>
                      </div>
                    )}

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                        Applicant&apos;s message
                      </p>
                      <p className="text-xs text-foreground/80 break-words">
                        {d.message || 'No message provided.'}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mb-1">
                        Submissions ({accepted.length} accepted of {d.submissions.length})
                      </p>
                      {d.submissions.length === 0 ? (
                        <p className="text-xs text-muted-foreground">No submissions.</p>
                      ) : (
                        <div className="flex flex-col gap-1.5">
                          {d.submissions.map((s, si) => (
                            <div key={si} className="flex flex-wrap items-center gap-2 text-xs">
                              <FileText className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                              <span className="capitalize font-medium text-foreground">
                                {s.status || 'pending'}
                              </span>
                              <span className="text-muted-foreground">
                                submitted {fmt(s.submittedAt)}
                              </span>
                              {s.acceptedAt && (
                                <span className="text-status-success">
                                  accepted {fmt(s.acceptedAt)}
                                </span>
                              )}
                              {s.rejectionReason && (
                                <span className="text-status-danger break-words">
                                  — {s.rejectionReason}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span>Deadline {fmt(d.completionDate)}</span>
                      <span>Reported {fmt(d.createdAt)}</span>
                      <span className="capitalize">Bounty: {d.bountyStatus}</span>
                      {d.phaseStatus && <span className="capitalize">Phase: {d.phaseStatus}</span>}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <Link
                        href={`/bounties/${d.bountySlug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:bg-primary/90 transition-colors"
                      >
                        Review &amp; release
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                      {d.escalationStatus !== 'resolved' && (
                        <>
                          {(!d.phaseStatus || d.phaseStatus === 'escrowed') && (
                            <button
                              onClick={() => handleRefund(d, key)}
                              disabled={actionKey === key}
                              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-status-danger/10 text-status-danger text-xs font-semibold border border-status-danger/25 hover:bg-status-danger/15 transition-colors disabled:opacity-50"
                            >
                              <Undo2 className="h-3 w-3" />
                              Refund
                            </button>
                          )}
                          <button
                            onClick={() => setExtendingKey(extendingKey === key ? null : key)}
                            disabled={actionKey === key}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-status-warning/10 text-status-warning text-xs font-semibold border border-status-warning/25 hover:bg-status-warning/15 transition-colors disabled:opacity-50"
                          >
                            <CalendarClock className="h-3 w-3" />
                            Extend due date
                          </button>
                          <button
                            onClick={() => handleResolveNoAction(d, key)}
                            disabled={actionKey === key}
                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-muted text-muted-foreground text-xs font-semibold border border-border hover:bg-accent transition-colors disabled:opacity-50"
                          >
                            <CircleSlash className="h-3 w-3" />
                            Resolve — no refund
                          </button>
                        </>
                      )}
                      {age !== null && age >= 7 && (
                        <span className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-status-danger/10 text-status-danger text-xs font-medium border border-status-danger/25">
                          <AlertTriangle className="h-3 w-3" />
                          Waiting over a week
                        </span>
                      )}
                    </div>

                    {extendingKey === key && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          type="date"
                          value={newDueDate}
                          onChange={(e) => setNewDueDate(e.target.value)}
                          className="h-8 px-2 rounded-lg border border-border bg-background text-xs"
                        />
                        <button
                          onClick={() => handleExtend(d, key)}
                          disabled={!newDueDate || actionKey === key}
                          className="inline-flex items-center h-8 px-3 rounded-lg bg-status-warning text-status-warning-fg text-xs font-semibold hover:bg-status-warning/90 transition-colors disabled:opacity-50"
                        >
                          Confirm
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default BountyDisputeQueue
