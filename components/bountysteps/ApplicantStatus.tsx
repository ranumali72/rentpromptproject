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
      toast.success("🎉 Congratulations!", {
        description: `Your final submission has been Approved. Your account is credited with ${applicant.rewardJoules} joules for winning this bounty.`,
        duration: 10000,
      })
    } else if (applicant.applicantStatus === "rejected") {
      const reason = applicant.rejectionReason?.trim() || "No reason provided."
      toast.error("Proposal Rejected.", {
        description: `Reason: ${reason}`,
        duration: 10000,
      })
    } else if (applicant.applicantStatus === "approved") {
      toast.success("🎉 Congratulations!", {
        description: "Your proposal has been Approved. Click on the Discussion tab to communicate with the bounty owner.",
        duration: 10000,
      })
    }

    localStorage.setItem(toastKey, 'true')
  }, [applicant])

  return null
}

export default ApplicationStatusMessage
