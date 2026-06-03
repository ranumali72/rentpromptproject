import { useState } from 'react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from '@radix-ui/react-dialog'
import { Cross1Icon } from '@radix-ui/react-icons'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import { Loader2 } from 'lucide-react'
import { useUser } from '@/app/context/UserContext'

export const BountyPackageModal = ({
  isOpen,
  onClose,
  onPurchaseSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  onPurchaseSuccess: (addedSessions: number) => void
}) => {
  const [selectedOption, setSelectedOption] = useState<3 | 5 | 10>(3)
  const [isPurchasing, setIsPurchasing] = useState(false)

  const userContext = useUser()
  if (!userContext) return null
  const { user, setUser } = userContext

  const purchaseOptions = [
    { sessions: 3, cost: 50 },
    { sessions: 5, cost: 75 },
    { sessions: 10, cost: 100 },
  ]

  const handlePurchase = async () => {
    setIsPurchasing(true)
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/purchase-bounty-package`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ sessionsToBuy: selectedOption, serviceType: 'bounty' }),
        },
      )

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Purchase failed')
      }

      const data = await response.json()
      const selectedPurchase = purchaseOptions.find((opt) => opt.sessions === selectedOption)!

      onPurchaseSuccess(data.added)
      toast.success(`Successfully purchased ${selectedOption} Bounty Sessions!`)
      onClose()

      if (user) {
        setUser({
          ...user,
          coinBalance: user.coinBalance - selectedPurchase.cost,
        })
      }
    } catch (error: any) {
      toast.error(error.message || 'Purchase failed')
    } finally {
      setIsPurchasing(false)
    }
  }

  if (!isOpen) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogPortal>
        <DialogOverlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[1000]" />
        <DialogContent className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-popover border border-border rounded-2xl p-6 shadow-2xl focus:outline-none z-[1001]">
          <div className="flex justify-between items-center mb-4">
            <DialogTitle className="text-xl font-bold text-foreground">
              Purchase Bounty Agent Sessions
            </DialogTitle>
            <DialogClose asChild>
              <button className="text-muted-foreground hover:text-foreground transition-colors focus:outline-none bg-muted p-1.5 rounded-full border border-border hover:border-primary/40">
                <Cross1Icon className="h-4 w-4" />
              </button>
            </DialogClose>
          </div>

          <DialogDescription className="mb-6 text-sm text-muted-foreground leading-relaxed">
            You&apos;ve run out of AI bounty agent sessions. Purchase a package using Joules to continue having the Bounty Agent draft your projects automatically!
          </DialogDescription>

          <div className="space-y-3 mb-8">
            {purchaseOptions.map((option) => (
              <div
                key={option.sessions}
                className={`p-4 border rounded-xl cursor-pointer transition-colors ${
                  selectedOption === option.sessions
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-card hover:bg-accent'
                }`}
                onClick={() => setSelectedOption(option.sessions as 3 | 5 | 10)}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                        selectedOption === option.sessions
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {option.sessions}x
                    </div>
                    <span className="font-semibold text-foreground">{option.sessions} Sessions</span>
                  </div>
                  <span className="flex items-center font-bold text-lg text-yellow-400">
                    {option.cost}
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="coin"
                      width={16}
                      height={16}
                      className="ml-1 -rotate-12"
                    />
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end space-x-3">
            <DialogClose asChild>
              <Button variant="outline" className="min-w-[100px] h-11" disabled={isPurchasing}>
                Cancel
              </Button>
            </DialogClose>
            <Button
              onClick={handlePurchase}
              className="min-w-[120px] h-11"
              disabled={isPurchasing}
            >
              {isPurchasing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  <span>Processing</span>
                </>
              ) : (
                'Purchase Now'
              )}
            </Button>
          </div>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}
