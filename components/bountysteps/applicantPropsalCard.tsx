import React, { useState } from 'react'
import axios from 'axios'
import { toast } from 'sonner'
import Link from 'next/link'
import Image from 'next/image'
import { X } from 'lucide-react'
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
}

const ApplicantProposalCard: React.FC<ProposalCardProps> = ({ isOwner, bounty, selectedApplicant }) => {
  const router = useRouter()
  const { applicantDecision } = useBountyTracking()
  const [rejectionReason, setRejectionReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [loadingType, setLoadingType] = useState<null | 'approved' | 'reject'>(null)

  const handleStatusChange = async (status: 'approved' | 'rejected', reason?: string) => {
    try {
      setLoadingType(status === 'approved' ? 'approved' : 'reject')
      setLoading(true)

      await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${bounty?.id}/updateApplicant`,
        { applicantId: selectedApplicant?.userId, status, rejectionReason: reason },
        { withCredentials: true, headers: { 'Content-Type': 'application/json' } },
      )

      applicantDecision({
        bountyId: bounty?.id,
        applicantUserId: selectedApplicant?.userId,
        decision: status === 'approved' ? 'approved' : 'rejected',
      })

      toast.success(`Applicant ${status} successfully!`)
      setLoadingType(null)
      router.refresh()
    } catch {
      toast.error('Failed to update status.')
    } finally {
      setLoading(false)
    }
  }

  const openModal = () => setIsModalOpen(true)
  const closeModal = () => {
    setIsModalOpen(false)
    setRejectionReason('')
  }

  const confirmRejection = async () => {
    try {
      setIsModalOpen(false)
      setLoading(true)
      await handleStatusChange('rejected', rejectionReason)
      closeModal()
    } finally {
      setLoading(false)
    }
  }

  const downloadFile = async (fileName: string, displayFileName: string) => {
    toast.loading('Downloading...')
    try {
      const response = await fetch(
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
      {/* Proposal card */}
      <div className="bg-muted/30 border border-border/50 rounded-xl p-4 mb-4 overflow-y-auto">
        <h3 className="font-semibold text-base mb-3 text-foreground">{selectedApplicant?.userName}&apos;s Proposal</h3>
        {selectedApplicant?.linkedin && (
          <p className="text-muted-foreground border-l-2 border-primary/60 pl-3 italic text-sm mb-2">
            <Link
              href={selectedApplicant?.linkedin.startsWith('http') ? selectedApplicant?.linkedin : `https://${selectedApplicant?.linkedin}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors"
            >
              {selectedApplicant?.linkedin}
            </Link>
          </p>
        )}
        {selectedApplicant?.approach && (
          <p className="text-muted-foreground border-l-2 border-primary/60 pl-3 italic text-sm break-words whitespace-normal">
            &apos;{selectedApplicant?.approach}&apos;
          </p>
        )}
      </div>

      {/* Related file card */}
      {selectedApplicant?.relatedFile?.[0]?.url && (
        <div className="bg-muted/30 border border-border/50 rounded-xl p-4 mb-4">
          <h3 className="font-semibold text-base mb-3 text-foreground">Related file</h3>
          <div
            className="flex gap-3 items-center cursor-pointer border-l-2 border-primary/60 pl-3 group"
            onClick={() =>
              downloadFile(
                selectedApplicant?.relatedFile?.[0]?.filename,
                selectedApplicant?.relatedFile?.[0]?.filename,
              )
            }
          >
            <Image
              alt="pdf"
              src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/PDF-icon.svg.webp`}
              width={30}
              height={40}
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm text-foreground group-hover:text-primary transition-colors">{selectedApplicant?.relatedFile?.[0]?.filename}</span>
              <span className="text-xs text-muted-foreground">Click here to download the proposal PDF.</span>
            </div>
          </div>
        </div>
      )}

      {/* Rejection reason */}
      {selectedApplicant?.applicantStatus === 'rejected' && (
        <div className="bg-status-danger/8 border border-status-danger/20 rounded-xl p-4 mb-4 max-w-[85%]">
          <h3 className="font-semibold text-sm mb-2 text-status-danger">Rejection Reason</h3>
          <p className="pl-3 italic border-l-2 border-status-danger/40 text-sm text-foreground/80">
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
              {loadingType === 'approved' ? 'Processing…' : 'Accept'}
            </button>
          )}
          {selectedApplicant?.applicantStatus !== 'rejected' && (
            <button
              className="h-9 px-5 flex items-center gap-1.5 bg-status-danger/15 hover:bg-status-danger border border-status-danger/40 hover:border-status-danger text-status-danger hover:text-status-danger-fg text-sm font-semibold rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              onClick={openModal}
              disabled={loading}
            >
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
