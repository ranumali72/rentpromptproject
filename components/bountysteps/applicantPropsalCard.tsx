import React, { useState } from 'react'
import axios from 'axios'
import { toast } from 'sonner'
import Link from 'next/link'
import Image from 'next/image'
import { X, Linkedin, CheckCircle2, XCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useBountyTracking } from '@/hooks/useBountyTracking'

interface ProposalCardProps {
  isOwner: boolean
  bounty: {
    id: string
    applicantsLimit: number
    applicants: any[]
    slug: string
  }
  selectedApplicant?: any
  /** Lets the parent sync its own client-side copy of the applicant and open the chat —
   * router.refresh() alone can't do that, since it only re-renders server components. */
  onDecision?: (status: 'approved' | 'rejected') => void
}

const ApplicantProposalCard: React.FC<ProposalCardProps> = ({ isOwner, bounty, selectedApplicant, onDecision }) => {
  const router = useRouter()
  const { applicantDecision } = useBountyTracking()
  const [rejectionReason, setRejectionReason] = useState('')
  const [allowReapply, setAllowReapply] = useState(true)
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [loadingType, setLoadingType] = useState<null | 'approved' | 'reject'>(null)

  const handleStatusChange = async (status: 'approved' | 'rejected', reason?: string, canReapply?: boolean) => {
    try {
      setLoadingType(status === 'approved' ? 'approved' : 'reject')
      setLoading(true)

      await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${bounty?.id}/updateApplicant`,
        { applicantId: selectedApplicant?.userId, status, rejectionReason: reason, canReapply },
        { withCredentials: true, headers: { 'Content-Type': 'application/json' } },
      )

      // Analytics must never be able to make a succeeded decision look failed — it used to
      // sit inside the same try, so one throw here left the button on "Processing…" forever
      // and showed an error toast for an approval that had actually gone through.
      try {
        applicantDecision({
          bountyId: bounty?.id,
          applicantUserId: selectedApplicant?.userId,
          decision: status === 'approved' ? 'approved' : 'rejected',
        })
      } catch {
        /* non-fatal */
      }

      toast.success(status === 'approved' ? 'Applicant accepted!' : 'Applicant rejected.')
      // Hand control back to the parent first so the chat opens immediately, then refresh
      // server data in the background.
      onDecision?.(status)
      router.refresh()
    } catch (err: any) {
      const message =
        err?.response?.data?.message || 'Failed to update status. Please try again.'
      toast.error(message)
    } finally {
      // Always clears, whatever happened above — otherwise the button sticks on "Processing…".
      setLoadingType(null)
      setLoading(false)
    }
  }

  const openModal = () => setIsModalOpen(true)
  const closeModal = () => {
    setIsModalOpen(false)
    setRejectionReason('')
    setAllowReapply(true)
  }

  const confirmRejection = async () => {
    try {
      setIsModalOpen(false)
      setLoading(true)
      await handleStatusChange('rejected', rejectionReason, allowReapply)
      closeModal()
    } finally {
      setLoading(false)
    }
  }

  const downloadFile = async (fileName: string, displayFileName: string, fileUrl?: string) => {
    toast.loading('Downloading...')
    try {
      // Presigned uploads store `filename` as the raw R2 object key, which contains
      // slashes and 404s against /api/downloadUploadedFile/<name> (a single path segment).
      // Route through the proxy on the actual stored URL whenever one is available.
      const response = fileUrl
        ? await fetch(`/api/download-proxy?url=${encodeURIComponent(fileUrl)}`)
        : await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/downloadUploadedFile/${fileName}`,
            { credentials: 'include' },
          )

      if (!response.ok) {
        throw new Error(`Download failed with status ${response.status}`)
      }

      const blob = await response.blob()
      if (!blob || blob.size === 0) throw new Error('Downloaded file is empty.')

      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = displayFileName
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)

      toast.dismiss()
      toast.success('Download Successful')
    } catch (error: any) {
      toast.dismiss()
      toast.error(error.message || 'Download failed')
    }
  }

  const approvedCount = bounty?.applicants?.filter((app: any) => app.applicantStatus === 'approved').length
  const hasLimit =
    bounty?.applicantsLimit !== null &&
    bounty?.applicantsLimit !== undefined &&
    bounty?.applicantsLimit !== 0
  const canAcceptMore = hasLimit && approvedCount < bounty.applicantsLimit

  return (
    <div className="px-6 py-4 flex flex-col relative max-h-full overflow-y-auto scrollbar-hide">
      {/* Approach — the main pitch, given the most visual weight */}
      {selectedApplicant?.approach && (
        <div className="bg-muted/30 border border-border/50 rounded-xl p-4 mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            Approach
          </h3>
          <p className="text-sm text-foreground/90 leading-relaxed break-words whitespace-pre-wrap">
            {selectedApplicant.approach}
          </p>
        </div>
      )}

      {/* Profile link. Phone is deliberately absent — it's admin-only (see the field access
          on Bounties.applicants.phone); handing creators a direct number is how a bounty
          leaves the platform. Everything else happens in the bounty discussion. */}
      {selectedApplicant?.linkedin && (
        <div className="bg-muted/30 border border-border/50 rounded-xl p-4 mb-3 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Profile
          </h3>
          <div className="flex items-center gap-2.5 text-sm min-w-0">
            <Linkedin className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
            <Link
              href={selectedApplicant.linkedin.startsWith('http') ? selectedApplicant.linkedin : `https://${selectedApplicant.linkedin}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground hover:text-primary transition-colors truncate"
            >
              {selectedApplicant.linkedin}
            </Link>
          </div>
        </div>
      )}

      {/* Related file card */}
      {selectedApplicant?.relatedFile?.[0]?.url && (
        <div className="bg-muted/30 border border-border/50 rounded-xl p-4 mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            Portfolio / Work Sample
          </h3>
          <div
            className="flex gap-3 items-center cursor-pointer group"
            onClick={() =>
              downloadFile(
                selectedApplicant?.relatedFile?.[0]?.filename,
                selectedApplicant?.relatedFile?.[0]?.filename,
                selectedApplicant?.relatedFile?.[0]?.url,
              )
            }
          >
            <Image
              alt="file"
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/PDF-icon.svg.webp`}
              width={30}
              height={40}
              className="flex-shrink-0"
            />
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-sm text-foreground group-hover:text-primary transition-colors truncate">{selectedApplicant?.relatedFile?.[0]?.filename}</span>
              <span className="text-xs text-muted-foreground">Click to download</span>
            </div>
          </div>
        </div>
      )}

      {/* Rejection reason */}
      {selectedApplicant?.applicantStatus === 'rejected' && (
        <div className="bg-status-danger/8 border border-status-danger/20 rounded-xl p-4 mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-status-danger mb-2">
            Rejection Reason
          </h3>
          <p className="text-sm text-foreground/80 break-words whitespace-pre-wrap">
            {selectedApplicant?.rejectionReason}
          </p>
        </div>
      )}

      {/* Accept / Reject action buttons */}
      {isOwner && (selectedApplicant as any)?.applicantStatus === 'pending' && (
        <div className="mt-auto flex flex-row justify-end items-end gap-2.5 pt-2">
          {canAcceptMore && (
            <button
              className="h-9 px-5 flex items-center gap-1.5 bg-status-success hover:bg-status-success/90 text-status-success-fg text-sm font-semibold rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              onClick={() => handleStatusChange('approved')}
              disabled={loading}
            >
              <CheckCircle2 className="w-4 h-4" />
              {loadingType === 'approved' ? 'Processing…' : 'Accept'}
            </button>
          )}
          {selectedApplicant?.applicantStatus !== 'rejected' && (
            <button
              className="h-9 px-5 flex items-center gap-1.5 bg-status-danger/15 hover:bg-status-danger border border-status-danger/40 hover:border-status-danger text-status-danger hover:text-status-danger-fg text-sm font-semibold rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              onClick={openModal}
              disabled={loading}
            >
              <XCircle className="w-4 h-4" />
              {loadingType === 'reject' ? 'Submitting…' : 'Reject'}
            </button>
          )}
        </div>
      )}

      {/* Rejection reason modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-card border border-border rounded-2xl shadow-xl p-6 w-full max-w-sm mx-4 relative">
            <button
              onClick={closeModal}
              className="absolute top-3 right-3 text-muted-foreground hover:text-foreground rounded-lg p-1 transition-colors"
            >
              <X size={18} />
            </button>
            <h2 className="text-base font-semibold mb-1 text-foreground">Reject Applicant</h2>
            <p className="text-xs text-muted-foreground mb-4">This will notify the applicant with your reason.</p>
            <textarea
              className="w-full h-28 p-3 border border-border rounded-xl mb-4 resize-none bg-background text-foreground text-sm placeholder-muted-foreground focus:outline-none focus:ring-0 transition-all"
              placeholder="Enter rejection reason…"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
            <label className="flex items-center gap-2 mb-4 text-xs text-muted-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={allowReapply}
                onChange={(e) => setAllowReapply(e.target.checked)}
                className="rounded border-border"
              />
              Allow this applicant to re-apply later
            </label>
            <div className="flex justify-end gap-2.5">
              <button
                onClick={() => { setIsModalOpen(false); setRejectionReason('') }}
                className="h-9 px-4 border border-border text-muted-foreground rounded-xl hover:bg-accent text-sm transition-all focus:outline-none"
              >
                Cancel
              </button>
              <button
                onClick={confirmRejection}
                className="h-9 px-4 bg-status-danger hover:bg-status-danger/90 text-status-danger-fg rounded-xl text-sm font-semibold transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 focus:outline-none"
                disabled={loading || !rejectionReason.trim()}
              >
                {loadingType === 'reject' ? 'Rejecting…' : 'Confirm Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ApplicantProposalCard
