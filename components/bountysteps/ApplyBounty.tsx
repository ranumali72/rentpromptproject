'use client'

import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { CheckCircle, Clock, Loader2, XCircle, Info, Upload } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import axios from 'axios'
import Link from 'next/link'
import ConfirmationModal from '../ui/dashboard/confirmdelete'
import { useRouter } from 'next/navigation'
import { useUser } from '@/app/context/UserContext'
import { useBountyTracking } from '@/hooks/useBountyTracking'
import { useAuthModal } from '@/components/Auth/AuthModal'

interface PageProps {
  bounty: any
  index: number
  user: any
  bountyStatus: string
  isApplicantsLimitReached: boolean
}

const ApplyBounty: React.FC<PageProps> = ({ bounty, bountyStatus, isApplicantsLimitReached }) => {
  const router = useRouter()
  // All hooks must be called unconditionally before any early return (React rules of hooks)
  const userContext = useUser()
  const { bountyApplied } = useBountyTracking()
  const { openModal } = useAuthModal()

  if (!userContext) return null
  const { user } = userContext

  const deleteBounty = async (bounty: any) => {
    if (bounty.status === 'approved' || bounty.status === 'expired') {
      toast.error('Cannot delete an approved bounty')
      return
    }
    setLoading(true)
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${bounty.id}?depth=0`,
        {
          method: 'DELETE',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
        },
      )
      const data = await res.json()
      if (res.ok) {
        setLoading(false)
        toast.success('Bounty deleted Successfully')
        setISDialogOpen(false)
        router.push('/dashboard/bounty')
      } else {
        toast.error(data.errors?.[0]?.message || 'Failed to delete bounty')
        setLoading(false)
      }
    } catch (err) {
      console.error(err)
      setLoading(false)
    } finally {
      setLoading(false)
    }
  }

  const [isApplied, setIsApplied] = useState<boolean>(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [isDialogOpen, setISDialogOpen] = useState(false)
  const [withdrawing, setWithdrawing] = useState(false)

  useEffect(() => {
    if (bounty && Array.isArray(bounty.applicants) && user) {
      // Must also reset to false — a withdrawal deletes the applicant entry outright, and
      // this effect previously only ever flipped true, so the button stayed stuck on
      // "Pending" after a successful withdrawal until a full page reload.
      setIsApplied(bounty.applicants.some((applicant: any) => applicant.userId === user.id))
    }
  }, [bounty, user])

  // Inside a Radix DialogTrigger — preventDefault() stops it from also opening the Apply dialog.
  const message = async (e?: React.MouseEvent) => {
    // A reapply resets an existing slot in place, so the limit check must not block it.
    if ((isApplicantsLimitReached && !canReapplyNow) || (applicationsClosed && !isApplied)) return

    const currentDate = new Date()
    const bountyDate = new Date(bounty.completionDate)
    const completionDateTime = new Date(bountyDate).setHours(0, 0, 0, 0)
    const currentDateTime = currentDate.setHours(0, 0, 0, 0)

    if (!user || !user.id) {
      e?.preventDefault()
      setDialogOpen(false)
      openModal()
      return
    }

    if (isApplied && !canReapplyNow) {
      toast.error('Already Applied')
      setDialogOpen(false)
      return
    }

    if (completionDateTime >= currentDateTime) {
      setDialogOpen(true)
      return
    }

    if (currentDate > bountyDate) {
      toast.error('Bounty has expired')
      setDialogOpen(false)
      return
    }

    setDialogOpen(true)
  }

  const [phone, setNumber] = useState('')
  const [linkedin, setLinkedInId] = useState('')
  const [approach, setApproach] = useState('')
  const [phoneError, setPhoneError] = useState('')
  const [linkedinError, setLinkedInError] = useState('')
  const [approachError, setApproachError] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [termsError, setTermsError] = useState('')

  const validateForm = () => {
    const phoneRegex = /^[0-9]{10}$/
    const linkedinRegex = /^(https?:\/\/)?(www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+(\/)?$/

    if (!phoneRegex.test(phone)) {
      setPhoneError('Please enter a valid 10-digit phone number.')
      return false
    } else {
      setPhoneError('')
    }

    if (!linkedinRegex.test(linkedin)) {
      setLinkedInError('Please enter a valid LinkedIn URL.')
      return false
    } else {
      setLinkedInError('')
    }

    if (!approach.trim()) {
      setApproachError('Please provide your approach for the solution.')
      return false
    } else {
      setApproachError('')
    }

    if (!termsAccepted) {
      setTermsError('You must accept the terms and conditions.')
      return false
    } else {
      setTermsError('')
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!validateForm()) return

    let uploadedFileId
    setLoading(true)

    if (file) {
      try {
        const { smartUpload } = await import('@/lib/utils/presignedUpload')
        const uploadResult = await smartUpload(file, 'product_files')
        uploadedFileId = uploadResult.id
      } catch (err) {
        // Surface the server's actual reason (e.g. "Unsupported content type") instead of
        // a generic message — the applicant otherwise has no way to tell a rejected file
        // type apart from a transient network/upload failure.
        toast.error(err instanceof Error ? err.message : 'Failed to upload file.')
        setLoading(false)
        return
      }
    }

    const newApplicant = {
      userId: user?.id,
      phone,
      linkedin,
      approach,
      relatedFile: uploadedFileId ?? null,
    }

    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/apply/${bounty.id}`,
        { applicant: newApplicant },
        { withCredentials: true },
      )
      if (response.status === 200) {
        toast.success('Applied successfully!')
        setIsApplied(true)
        setDialogOpen(false)
        bountyApplied({
          bountyId: bounty.id,
          bountySlug: bounty.slug,
          bountyTitle: bounty.title,
          estimatedPrice: bounty.estimatedPrice,
        })
        router.refresh()
      } else {
        throw new Error(response.data.message || 'Failed to apply for bounty')
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || 'Failed to apply for bounty'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleWithdrawPending = async () => {
    if (withdrawing) return
    setWithdrawing(true)
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${bounty.id}/withdraw`,
        {},
        { withCredentials: true },
      )
      if (response.data?.success) {
        toast.success('Application withdrawn.')
        router.refresh()
      } else {
        throw new Error(response.data?.message || 'Failed to withdraw application')
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || error.message || 'Failed to withdraw application'
      toast.error(msg)
    } finally {
      setWithdrawing(false)
    }
  }

  const currentDate = new Date()
  const getDateOnly = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const completionDate = new Date(bounty.completionDate as string)
  const applyExpireDate = new Date(bounty.applyExpireDate as string)
  const today = getDateOnly(currentDate)
  const applyExpireDay = getDateOnly(applyExpireDate)
  const completionDay = getDateOnly(completionDate)
  const isApplyExpired = today > applyExpireDay
  // Released = a team is already locked in; refunded = progress halted — either closes
  // applications. Computed before isCompleted/isExpired below so their bountyStatus fallback
  // can defer to this more specific reason instead of collapsing a halted bounty to a bare
  // "Expired" label.
  const hasReleasedPhase =
    Array.isArray(bounty.phases) && bounty.phases.some((p: any) => p.status === 'released')
  const isHalted =
    Array.isArray(bounty.phases) && bounty.phases.some((p: any) => p.status === 'refunded')
  const applicationsClosed = hasReleasedPhase || isHalted
  // bountyStatus carries the page's corrected effectiveState.lifecycleStage
  // (bountyEffectiveState.ts) — bounty.status alone only advances lazily, as a side effect of
  // some OTHER write touching the document, so a bounty whose apply window closed with nobody
  // ever hired can sit showing a stale 'approved' status indefinitely. Without this fallback,
  // the page's own status badge (driven by the same effectiveState) could show "Expired" or
  // "Completed" right next to an Apply button that stayed fully live. isExpired excludes the
  // halted case (!isHalted) — that's already caught below with a more specific "halted at a
  // refunded milestone" message than the generic "Expired" this fallback would otherwise show.
  const isCompleted = bounty.status === 'completed' || bountyStatus === 'completed'
  const isExpired = today > completionDay || (bountyStatus === 'closed_no_hire' && !isHalted)
  const closeModal = () => setISDialogOpen(false)

  const myApplicant = isApplied ? bounty?.applicants?.find((a: any) => a.userId === user?.id) : null
  const myApplicantStatus = myApplicant?.applicantStatus ?? null
  // Defaults true, matching the backend schema default.
  const canReapplyNow = myApplicantStatus === 'rejected' && myApplicant?.canReapply !== false

  const appliedButtonClass =
    myApplicantStatus === 'approved'
      ? 'bg-status-success/15 border border-status-success/40 text-status-success cursor-default'
      : myApplicantStatus === 'rejected'
      ? 'bg-status-danger/15 border border-status-danger/40 text-status-danger cursor-default'
      : 'bg-status-warning/15 border border-status-warning/40 text-status-warning cursor-default'

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {user && user.id === bounty?.user?.id && bounty?.status !== 'completed' ? (
          <div className="flex gap-2 w-full">
            <Link href={`/dashboard/bounty/create?Id=${bounty?.id}&mode=manual`} className="flex-1">
              <Button variant="default" className="flex w-full h-11 rounded-xl text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90">
                Edit bounty
              </Button>
            </Link>
            {(bounty?.status === 'pending' || bounty?.status === 'denied') && (
              <Dialog open={isDialogOpen} onOpenChange={setISDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="h-11 px-4 rounded-xl text-sm border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive">
                    Delete
                  </Button>
                </DialogTrigger>
                <div>
                  <ConfirmationModal
                    component="bountyForm"
                    loading={loading}
                    isOpen={isDialogOpen}
                    onConfirm={() => deleteBounty(bounty)}
                    onCancel={closeModal}
                    title="Confirm Delete"
                    message="Are you sure want to delete?"
                  />
                </div>
              </Dialog>
            )}
          </div>
        ) : (
          <>
            {!isCompleted && !isExpired && !isApplyExpired ? (
              <div className="flex flex-col items-start w-full gap-1.5">
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <div className="w-full">
                    <DialogTrigger asChild>
                      <Button
                        onClick={(e) => message(e)}
                        variant="default"
                        className={`font-semibold h-11 px-4 rounded-xl text-sm w-full transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                          isApplied && !canReapplyNow
                            ? appliedButtonClass
                            : 'bg-primary hover:bg-primary/90 text-primary-foreground'
                        }`}
                        disabled={loading || (isApplied && !canReapplyNow) || (isApplicantsLimitReached && !canReapplyNow) || applicationsClosed}
                      >
                        {isApplied && !canReapplyNow ? (
                          myApplicantStatus === 'approved' ? 'Accepted'
                          : myApplicantStatus === 'rejected' ? 'Rejected'
                          : 'Pending'
                        ) : canReapplyNow ? 'Reapply' : (
                          'Apply'
                        )}
                      </Button>
                    </DialogTrigger>
                  </div>

                  {/* Status/limit info shown inline (not hover-only) so it's visible on mobile too */}
                  {isApplicantsLimitReached && !isApplied && (
                    <p className="text-xs text-destructive leading-snug">
                      Applicant limit reached — you can&apos;t apply for this bounty.
                    </p>
                  )}

                  {applicationsClosed && !isApplied && !isApplicantsLimitReached && (
                    <p className="text-xs text-status-warning leading-snug">
                      {isHalted
                        ? 'This bounty is closed to new applications.'
                        : 'This bounty already has a team working on it — applications are closed.'}
                    </p>
                  )}

                  {isApplied &&
                    bounty?.applicants?.map((applicant: any) => {
                      if (applicant.userId !== user?.id) return null

                      let icon = <Clock className="text-status-warning flex-shrink-0" size={14} />
                      let statusMessage = applicant.message || 'Your proposal is currently under review.'

                      if (applicant.applicantStatus === 'approved') {
                        icon = <CheckCircle className="text-status-success flex-shrink-0" size={14} />
                        statusMessage = 'Your proposal has been accepted!'
                      } else if (applicant.applicantStatus === 'rejected') {
                        icon = <XCircle className="text-status-danger flex-shrink-0" size={14} />
                        statusMessage = 'Your proposal has been rejected.'
                      }

                      return (
                        <div key={applicant.id} className="w-full">
                          <div className="flex items-start gap-1.5 text-xs text-muted-foreground leading-snug">
                            {icon}
                            <span className="break-words">{statusMessage}</span>
                          </div>
                          {applicant.applicantStatus === 'rejected' && applicant.rejectionReason && (
                            <div className="mt-1 ml-[20px] p-2 bg-destructive/10 text-destructive text-xs rounded-md break-words">
                              <strong>Reason:</strong> {applicant.rejectionReason}
                            </div>
                          )}
                          {applicant.applicantStatus === 'pending' && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault()
                                e.stopPropagation()
                                handleWithdrawPending()
                              }}
                              disabled={withdrawing}
                              className="mt-1 ml-[20px] text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground disabled:opacity-50"
                            >
                              {withdrawing ? 'Withdrawing…' : 'Withdraw application'}
                            </button>
                          )}
                        </div>
                      )
                    })}

                  <DialogContent className="sm:max-w-[440px] max-h-[90vh] flex flex-col overflow-hidden shadow-md">
                    <DialogHeader className="flex-shrink-0">
                      <DialogTitle>Apply for this bounty</DialogTitle>
                      <DialogDescription>
                        Share a few quick details — the creator will review your application.
                      </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="w-full space-y-4 flex-1 min-h-0 overflow-y-auto overscroll-contain">
                      <div className="space-y-1.5">
                        <Label htmlFor="number">
                          Phone Number <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          type="tel"
                          id="number"
                          value={phone}
                          onChange={(e) => setNumber(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="h-10 bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                        />
                        {phoneError && <p className="text-xs text-destructive">{phoneError}</p>}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="linkedInId">
                          LinkedIn Profile <span className="text-destructive">*</span>
                        </Label>
                        <Input
                          type="text"
                          id="linkedInId"
                          value={linkedin}
                          onChange={(e) => setLinkedInId(e.target.value)}
                          placeholder="https://linkedin.com/in/your-name"
                          className="h-10 bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                        />
                        {linkedinError && <p className="text-xs text-destructive">{linkedinError}</p>}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="approach" className="flex items-center gap-1.5">
                          Your Approach <span className="text-destructive">*</span>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button type="button" className="text-muted-foreground/60 hover:text-muted-foreground transition-colors" aria-label="What to write in Your Approach">
                                <Info className="w-3.5 h-3.5" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="z-[210] max-w-[260px] text-xs">
                              This is what the creator reviews to pick who to approve — explain how you'd tackle this specific bounty (and each milestone, if it has more than one), plus any experience that makes you a good fit.
                            </TooltipContent>
                          </Tooltip>
                        </Label>
                        <Textarea
                          id="approach"
                          value={approach}
                          onChange={(e) => setApproach(e.target.value)}
                          placeholder="e.g. For milestone 1 I'd start by... I've built similar landing pages with Next.js before, including..."
                          className="bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50 resize-none min-h-[96px]"
                        />
                        {approachError && <p className="text-xs text-destructive">{approachError}</p>}
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="relatedFile" className="flex items-center gap-1.5">
                          Portfolio or Work Sample <span className="text-muted-foreground font-normal">(optional)</span>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button type="button" className="text-muted-foreground/60 hover:text-muted-foreground transition-colors" aria-label="What to attach here">
                                <Info className="w-3.5 h-3.5" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent side="top" className="z-[210] max-w-[260px] text-xs">
                              Share something relevant to this bounty — a past project, a design mockup, a code sample. Not a resume/CV — your profile already covers that.
                            </TooltipContent>
                          </Tooltip>
                        </Label>
                        <input
                          ref={fileInputRef}
                          type="file"
                          id="relatedFile"
                          onChange={(e) => {
                            const selected = e.target.files?.[0] || null
                            // Mirrors getPresignedUrl.ts's BLOCKED_CONTENT_TYPES — the upload
                            // server rejects these outright (stored-XSS risk on the public R2
                            // domain), so catch it here instead of making the applicant fill
                            // out the whole form only to have submit fail on it.
                            if (selected && /^(text\/html|application\/xhtml\+xml|image\/svg\+xml|application\/xml|text\/xml)/i.test(selected.type)) {
                              toast.error('HTML/SVG/XML files can\'t be uploaded as a work sample. Try a PDF, image, zip, or doc file instead.')
                              e.target.value = ''
                              setFile(null)
                              return
                            }
                            setFile(selected)
                          }}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border hover:border-primary/50 bg-background text-xs text-white transition-all"
                        >
                          <Upload className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{file ? file.name : 'Upload a file'}</span>
                        </button>
                      </div>

                      <div>
                        <label htmlFor="termsAccepted" className="flex items-start gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            id="termsAccepted"
                            checked={termsAccepted}
                            onChange={(e) => setTermsAccepted(e.target.checked)}
                            className="h-4 w-4 mt-0.5 accent-primary flex-shrink-0"
                          />
                          <span className="text-sm text-muted-foreground">
                            I accept the{' '}
                            <Link href="/bountytandc" className="text-primary hover:underline" target="_blank">
                              Bounty Program Terms &amp; Conditions
                            </Link>
                          </span>
                        </label>
                        {termsError && <p className="text-xs text-destructive text-start mt-1">{termsError}</p>}
                      </div>

                      <button
                        type="submit"
                        className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 font-semibold py-2.5 px-4 focus:outline-none transition-all duration-200 disabled:opacity-50"
                        disabled={loading}
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" /> Submitting…
                          </>
                        ) : (
                          'Submit Application'
                        )}
                      </button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            ) : (
              <div className={`font-semibold h-11 px-4 flex items-center justify-center rounded-xl text-sm w-full text-center border ${
                isCompleted
                  ? 'bg-status-success/10 border-status-success/30 text-status-success'
                  : 'bg-muted/50 border-border text-muted-foreground'
              }`}>
                {isCompleted ? 'Completed' : isExpired ? 'Expired' : 'Applications Closed'}
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}

export default ApplyBounty
