'use client'

import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { CheckCircle, Clock, Loader2, XCircle } from 'lucide-react'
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

const ApplyBounty: React.FC<PageProps> = ({ bounty, isApplicantsLimitReached }) => {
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

  useEffect(() => {
    if (bounty && Array.isArray(bounty.applicants) && user) {
      if (bounty.applicants.some((applicant: any) => applicant.userId === user.id)) {
        setIsApplied(true)
      }
    }
  }, [bounty, user])

  const message = async () => {
    if (isApplicantsLimitReached) return

    const currentDate = new Date()
    const bountyDate = new Date(bounty.completionDate)
    const completionDateTime = new Date(bountyDate).setHours(0, 0, 0, 0)
    const currentDateTime = currentDate.setHours(0, 0, 0, 0)

    if (!user || !user.id) {
      setDialogOpen(false)
      openModal()
      return
    }

    if (isApplied) {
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
      } catch {
        toast.error('Failed to upload file.')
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

  const currentDate = new Date()
  const getDateOnly = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const completionDate = new Date(bounty.completionDate as string)
  const applyExpireDate = new Date(bounty.applyExpireDate as string)
  const today = getDateOnly(currentDate)
  const applyExpireDay = getDateOnly(applyExpireDate)
  const completionDay = getDateOnly(completionDate)
  const isApplyExpired = today > applyExpireDay
  const isCompleted = bounty.status === 'completed' && today > completionDay
  const isExpired = today > completionDay
  const closeModal = () => setISDialogOpen(false)

  const myApplicantStatus = isApplied
    ? bounty?.applicants?.find((a: any) => a.userId === user?.id)?.applicantStatus
    : null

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
          <div className="flex gap-1">
            <Link href={`/dashboard/bounty/create?Id=${bounty?.id}&mode=manual`}>
              <Button variant="outline" className="flex p-2">
                Edit
              </Button>
            </Link>
            {(bounty?.status === 'pending' || bounty?.status === 'denied') && (
              <Dialog open={isDialogOpen} onOpenChange={setISDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="p-2">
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
              <div className="flex flex-row items-start">
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <div className="relative flex items-center w-full group">
                    <DialogTrigger asChild>
                      <Button
                        onClick={message}
                        variant="default"
                        className={`relative font-semibold py-2 px-4 rounded-xl text-xs sm:text-sm w-full transition-all duration-200 shadow-sm group ${
                          isApplied
                            ? appliedButtonClass
                            : 'bg-primary hover:bg-primary/90 text-primary-foreground hover:scale-105 active:scale-95'
                        }`}
                        disabled={loading || isApplied || isApplicantsLimitReached}
                      >
                        {isApplied ? (
                          myApplicantStatus === 'approved' ? 'Accepted'
                          : myApplicantStatus === 'rejected' ? 'Rejected'
                          : 'Pending'
                        ) : (
                          'Apply'
                        )}
                      </Button>
                    </DialogTrigger>

                      {isApplicantsLimitReached && !isApplied && (
                        <div className="absolute hidden group-hover:block right-0 md:left-1/3 transform md:-translate-x-1/2 z-30 top-8">
                          <div className="inline-block bg-popover border border-border p-3 mt-2 text-xs text-destructive text-center whitespace-pre-wrap md:whitespace-nowrap rounded-lg shadow-lg">
                            Applicant limit reached — you can&apos;t apply for this bounty.
                          </div>
                        </div>
                      )}

                      {isApplied &&
                        bounty?.applicants?.map((applicant: any) => {
                          if (applicant.userId !== user?.id) return null

                          let icon = <Clock className="text-status-warning" size={16} />
                          let label = 'Pending'
                          let statusMessage = applicant.message || 'Your proposal is currently under review.'

                          if (applicant.applicantStatus === 'approved') {
                            icon = <CheckCircle className="text-status-success" size={16} />
                            label = 'Accepted'
                            statusMessage = 'Your proposal has been accepted!'
                          } else if (applicant.applicantStatus === 'rejected') {
                            icon = <XCircle className="text-status-danger" size={16} />
                            label = 'Rejected'
                            statusMessage = 'Your proposal has been rejected.'
                          }

                          return (
                            <div
                              key={applicant.id}
                              className="absolute top-full right-0 md:left-1/3 transform md:-translate-x-1/2 mt-2 z-50 hidden group-hover:block w-72 bg-popover border border-border text-foreground text-sm p-3 rounded-lg shadow-xl transition-all duration-200"
                            >
                              <div className="font-medium mb-2 flex items-center gap-2">
                                {icon}
                                <span>{label}</span>
                              </div>
                              <p className="text-sm leading-snug text-muted-foreground">{statusMessage}</p>
                              {applicant.applicantStatus === 'rejected' && applicant.rejectionReason && (
                                <div className="mt-2 p-2 bg-destructive/10 text-destructive text-xs rounded">
                                  <strong>Reason:</strong> {applicant.rejectionReason}
                                </div>
                              )}
                            </div>
                          )
                        })}
                    </div>

                  <DialogContent className="sm:max-w-[425px] text-center justify-between font-bold shadow-md">
                    <DialogHeader>
                      <DialogTitle className="text-center">Enter details to apply</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="max-w-md mx-auto py-4 md:p-4 rounded-lg">
                      <div className="mb-4 flex flex-wrap">
                        <label htmlFor="number" className="block font-normal mb-1">
                          Phone Number : <sup className="text-destructive font-bold">*</sup>
                        </label>
                        <input
                          type="text"
                          id="number"
                          value={phone}
                          onChange={(e) => setNumber(e.target.value)}
                          className="flex shadow appearance-none font-normal bg-background border border-border rounded w-full py-2 px-3 text-foreground leading-tight focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        {phoneError && <p className="text-destructive text-sm">{phoneError}</p>}
                      </div>

                      <div className="mb-4 flex flex-wrap">
                        <label htmlFor="linkedInId" className="block font-normal mb-1">
                          LinkedIn ID : <sup className="text-destructive font-bold">*</sup>
                        </label>
                        <input
                          type="text"
                          id="linkedInId"
                          value={linkedin}
                          onChange={(e) => setLinkedInId(e.target.value)}
                          className="flex shadow appearance-none font-normal border border-border rounded w-full py-2 px-3 bg-background text-foreground leading-tight focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        {linkedinError && <p className="text-destructive text-sm">{linkedinError}</p>}
                      </div>

                      <div className="mb-4 flex flex-wrap">
                        <label htmlFor="approach" className="block font-normal mb-1">
                          Approach for the solution : <sup className="text-destructive font-bold">*</sup>
                        </label>
                        <textarea
                          id="approach"
                          value={approach}
                          onChange={(e) => setApproach(e.target.value)}
                          className="flex shadow appearance-none font-normal resize-none border border-border rounded w-full py-2 px-3 bg-background text-foreground leading-tight focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        {approachError && <p className="text-destructive text-sm">{approachError}</p>}
                      </div>

                      <div className="mb-4 flex flex-wrap">
                        <label htmlFor="relatedFile" className="block font-normal mb-1">
                          Related Files :
                        </label>
                        <input
                          type="file"
                          id="relatedFile"
                          onChange={(e) => setFile(e.target.files?.[0] || null)}
                          className="border border-border px-1 py-1 font-normal w-full bg-background text-foreground outline-none rounded"
                        />
                      </div>

                      <div className="py-2">
                        <label htmlFor="termsAccepted" className="flex items-center gap-1 font-normal">
                          <input
                            type="checkbox"
                            id="termsAccepted"
                            checked={termsAccepted}
                            onChange={(e) => setTermsAccepted(e.target.checked)}
                            className="h-4 w-4"
                          />
                          <Link href="/bountytandc" className="hover:text-primary" target="_blank">
                            Accept Terms and Conditions
                          </Link>
                        </label>
                        {termsError && <p className="text-destructive text-sm text-start">{termsError}</p>}
                      </div>

                      <div className="items-center justify-between pt-4">
                        <button
                          type="submit"
                          className="bg-primary text-primary-foreground rounded hover:bg-primary/90 font-bold py-2 px-4 focus:outline-none transition-all duration-200 disabled:opacity-50"
                          disabled={loading}
                        >
                          {loading ? (
                            <span className="flex items-center">
                              Apply <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                            </span>
                          ) : (
                            'Apply'
                          )}
                        </button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            ) : (
              <div className={`font-semibold py-2 px-4 rounded-xl text-xs sm:text-sm w-full text-center border ${
                isCompleted
                  ? 'bg-status-success/10 border-status-success/30 text-status-success'
                  : 'bg-muted/50 border-border text-muted-foreground'
              }`}>
                {isCompleted ? 'Completed' : 'Expired'}
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}

export default ApplyBounty
