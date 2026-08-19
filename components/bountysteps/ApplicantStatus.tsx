'use client'

import React, { useEffect } from 'react'
import { toast } from 'sonner'

interface ApplicationStatusMessageProps {
  applicant?: any
}

const ApplicationStatusMessage: React.FC<ApplicationStatusMessageProps> = ({ applicant }) => {
  useEffect(() => {
    if (!applicant) return

    // Keyed on totalRewardJoules (cumulative, strictly increasing per release), not
    // rewardJoules (the per-release amount) — two phases paying the same amount would
    // otherwise produce an identical key and silently suppress the second toast.
    const toastKey = `toast-${applicant.id}-${applicant.applicantStatus}-${applicant.totalRewardJoules ?? applicant.rewardJoules}`
    if (localStorage.getItem(toastKey)) return

    if (applicant.winner) {
      toast(
        <div className="flex flex-col gap-1">
          <p className="font-medium text-status-success">🎉 Congratulations!</p>
          <p className="mt-1 text-foreground/80">
            Your final submission has been Approved. Your account is credited with{' '}
            <span className="font-semibold underline">{applicant.rewardJoules} joules</span> for winning this bounty.
          </p>
        </div>,
        {
          duration: 10000,
          id: `approval-${Date.now()}`,
          className: 'bg-card border border-status-success/30 text-foreground rounded-xl shadow-xl',
        },
      )
    } else if (applicant.applicantStatus === 'rejected') {
      const reason = applicant.rejectionReason?.trim() || 'No reason provided.'
      toast(
        <div className="flex flex-col gap-1">
          <p className="font-medium text-status-danger">Proposal Rejected.</p>
          <p className="mt-1 whitespace-pre-line text-foreground/80">
            <span className="font-semibold">Reason:</span> {reason}
          </p>
        </div>,
        {
          duration: 10000,
          id: `rejection-${Date.now()}`,
          className: 'bg-card border border-status-danger/30 text-foreground rounded-xl shadow-xl',
        },
      )
    } else if (applicant.applicantStatus === 'approved') {
      toast(
        <div className="flex flex-col gap-1">
          <p className="font-medium text-status-success">🎉 Congratulations!</p>
          <p className="mt-1 text-foreground/80">
            Your proposal has been Approved. Click on the{' '}
            <span className="font-semibold underline">Discussion</span> tab to communicate with the bounty owner.
          </p>
        </div>,
        {
          duration: 10000,
          id: `approval-${Date.now()}`,
          className: 'bg-card border border-status-success/30 text-foreground rounded-xl shadow-xl',
        },
      )
    }

    localStorage.setItem(toastKey, 'true')
  }, [applicant])

  return null
}

export default ApplicationStatusMessage
