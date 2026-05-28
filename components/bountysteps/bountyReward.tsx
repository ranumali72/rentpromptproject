import React, { useEffect, useState } from 'react'
import { SpaceModal } from '@/components/SpaceModal'
import { Button } from '../ui/button'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { CheckCircle, Award, AlertCircle, ArrowRight, Sparkles, Loader2, ShieldAlert } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useBountyTracking } from '@/hooks/useBountyTracking'

interface BountyRewardProps {
  bounty: any
  isAdmin?: boolean
}

interface Applicant {
  id: string
  userId: string
  userName: string
  approach: string
  applicantStatus: 'pending' | 'approved' | 'rejected'
  finalSubmissions?: Array<{
    file: string
    submittedAt: string
    notes?: string
    status?: string
    filename?: string
    url?: string
  }>
  rewardJoules: number
  relatedFile?: string[]
}

const BountyReward = ({ bounty, isAdmin = false }: BountyRewardProps) => {
  const router = useRouter()
  const { rewardDistributed } = useBountyTracking()
  const [isLoading, setIsLoading] = useState(false)
  const [acceptedSubmissionUsers, setAcceptedSubmissionUsers] = useState<Applicant[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [selectedAmounts, setSelectedAmounts] = useState<{ id: string; amount: number }[]>([])
  const [totalAmount, setTotalAmount] = useState(0)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    const total = selectedAmounts.reduce((sum, entry) => sum + (entry.amount || 0), 0)
    setTotalAmount(total)
  }, [selectedAmounts])

  const getSubmissionUsers = () => {
    try {
      setIsLoading(true)
      const acceptSubmissionUsers = (bounty.applicants || []).filter((applicant: Applicant) =>
        applicant.finalSubmissions?.some((submission) => submission.status === 'accepted'),
      )
      setAcceptedSubmissionUsers(acceptSubmissionUsers)
    } catch (err) {
      console.error('Error getting submission applicants:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAmountChange = (id: string, amount: number) => {
    if (amount < 0) return
    setSelectedAmounts((prev) => {
      const existing = prev.find((entry) => entry.id === id)
      if (existing) {
        return prev.map((entry) => (entry.id === id ? { ...entry, amount } : entry))
      } else {
        return [...prev, { id, amount }]
      }
    })
  }

  const isValidTotal = totalAmount === bounty.estimatedPrice

  const handleReleaseJoules = () => {
    if (!isValidTotal) return
    setIsLoading(true)

    const releaseJoules = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/bounty-reward/${bounty.id}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ winners: selectedAmounts }),
          },
        )

        if (response.ok) {
          setIsLoading(false)
          rewardDistributed({
            bountyId: bounty.id,
            bountyTitle: bounty.title,
            winnerCount: selectedAmounts.filter((a) => a.amount > 0).length,
            totalJoules: totalAmount,
            releasedBy: isAdmin ? 'admin' : 'owner',
          })
          toast.success('Released rewards successfully.')
          setIsModalOpen(false)
          router.refresh()
        } else {
          toast.error('Failed to release joules.')
        }
      } catch {
        toast.error('Error releasing joules.')
      }
    }

    releaseJoules()
  }

  const currentDate = new Date()
  const getDateOnly = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const today = getDateOnly(currentDate)
  const completionDate = new Date(bounty.completionDate as string)
  const completionDay = getDateOnly(completionDate)
  const isCompleted = bounty.status === 'completed' || today > completionDay

  return (
    <div>
      {!bounty.rewardReleased && isCompleted && (
        <Button
          onClick={() => {
            getSubmissionUsers()
            setIsModalOpen(true)
          }}
          className="absolute bottom-2 right-2 rounded-lg px-4 py-2 bg-primary text-primary-foreground shadow-lg flex items-center gap-2 hover:bg-primary/90 transition-all duration-300 hover:shadow-xl"
        >
          <Award className="h-5 w-5" />
          {isAdmin ? 'Release Joules (Admin)' : 'Release Joules'}
        </Button>
      )}
      {bounty.rewardReleased && (
        <div className="absolute bottom-2 right-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-status-success/15 border border-status-success/30 text-status-success text-xs font-semibold">
          <CheckCircle className="h-3.5 w-3.5" />
          Rewards Released{bounty.rewardReleasedBy === 'admin' ? ' by Admin' : ''}
        </div>
      )}

      <SpaceModal
        title="Release Bounty Rewards"
        description="Distribute joules to accepted submissions"
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <div className="space-y-6 py-4 max-h-[70vh] overflow-y-auto no-scrollbar">
          <div className="bg-primary/8 p-3 sm:p-4 rounded-xl mb-6 border border-primary/20">
            <h3 className="text-xl font-semibold mb-2 text-foreground flex items-center">
              <Sparkles className="h-5 w-5 mr-2 text-primary" />
              Reward Distribution{isAdmin && <span className="ml-2 text-xs font-normal px-2 py-0.5 rounded-full bg-status-warning/15 text-status-warning border border-status-warning/30">Admin Release</span>}
            </h3>
            <p className="text-sm text-muted-foreground">
              Allocate the total bounty amount of{' '}
              <span className="font-bold text-primary">{bounty.estimatedPrice} joules</span> among accepted submissions.
            </p>
          </div>

          {acceptedSubmissionUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-12 text-center bg-muted rounded-xl border border-border">
              <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No accepted submissions found</p>
            </div>
          ) : (
            <div className="grid gap-5">
              {acceptedSubmissionUsers.map((user) => (
                <motion.div
                  key={user.userId}
                  className="border border-border bg-card p-6 rounded-xl shadow-lg overflow-hidden relative"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div
                    className="cursor-pointer flex items-center gap-4 mb-3"
                    onClick={() => setSelected(selected === user.userId ? null : user.userId)}
                  >
                    <div className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg shadow-md">
                      {user?.userName?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{user?.userName}</h3>
                      <p className="text-xs text-muted-foreground">{user.finalSubmissions?.length || 0} accepted submission(s)</p>
                    </div>
                    <div className="ml-auto">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSelected(selected === user.userId ? null : user.userId)
                        }}
                      >
                        {selected === user.userId ? 'Hide' : 'Allocate'}
                      </Button>
                    </div>
                  </div>

                  {selected === user.userId && (
                    <motion.div
                      className="mt-5 border-t border-border pt-5"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      transition={{ duration: 0.3 }}
                    >
                      <label className="block text-sm font-medium mb-2 text-muted-foreground">
                        Reward Amount (in joules)
                      </label>
                      <div className="flex gap-3">
                        <input
                          type="number"
                          className="border border-border bg-background px-4 py-2 rounded-lg w-full text-foreground focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                          placeholder="Enter amount"
                          value={selectedAmounts.find((entry) => entry.id === user.userId)?.amount?.toString() || ''}
                          onChange={(e) => handleAmountChange(user.userId, parseFloat(e.target.value))}
                        />
                        <Button
                          variant="outline"
                          onClick={() => handleAmountChange(user.userId, bounty.estimatedPrice)}
                        >
                          Max
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          )}

          <div className="sticky bottom-0 backdrop-blur-md p-2 sm:p-5 rounded-xl border border-border mt-6 shadow-lg bg-card">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm text-muted-foreground">Total Allocation:</span>
              <div className="flex items-center gap-2">
                <span className={`text-lg font-bold ${isValidTotal ? 'text-status-success' : 'text-status-warning'}`}>
                  {totalAmount}
                </span>
                <span className="text-muted-foreground">/ {bounty.estimatedPrice}</span>
                {isValidTotal && <CheckCircle className="h-5 w-5 text-status-success" />}
              </div>
            </div>

            {!isValidTotal && (
              <p className="text-status-warning text-sm mb-4 flex items-center gap-2 bg-status-warning/10 p-2 rounded-lg">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>Total must equal {bounty.estimatedPrice} joules</span>
              </p>
            )}

            <Button
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 py-3 rounded-xl"
              onClick={handleReleaseJoules}
              disabled={!isValidTotal || isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" /> Releasing
                </span>
              ) : (
                <>
                  Release Rewards <ArrowRight className="h-5 w-5 ml-1" />
                </>
              )}
            </Button>
          </div>
        </div>
      </SpaceModal>
    </div>
  )
}

export default BountyReward
