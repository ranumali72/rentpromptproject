'use client'

import { useState, useRef, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { Loader2, Zap, X } from "lucide-react"
import axios from 'axios'

interface BulkRewardModalProps {
    isOpen: boolean
    onClose: () => void
    referrerId: string
    referrerName: string
    mode: 'bulk' | 'single'
    singleRefereeId?: string // Only for single mode
    singleRefereeName?: string // Only for single mode
}

export const BulkRewardModal = ({ isOpen, onClose, referrerId, referrerName, mode, singleRefereeId, singleRefereeName }: BulkRewardModalProps) => {
    const [amount, setAmount] = useState<string>('200') // Default to 200 as per request
    const [description, setDescription] = useState('')
    const [campaignTag, setCampaignTag] = useState('')
    // Rewards are minted from the platform wallet, so the server requires a current code from the admin's own
    // authenticator (enroll at /admin/2fa/enroll). Never persisted: cleared after every attempt, since a code is single-use.
    const [totpCode, setTotpCode] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [stats, setStats] = useState<any>(null)
    // We use a ref to track if component is mounted to avoid state updates on unmount
    const isMounted = useRef(false)
    useEffect(() => {
        isMounted.current = true
        return () => { isMounted.current = false }
    }, [])

    const handleSubmit = async () => {
        if (!amount || !description || !campaignTag) {
            toast.error("Please fill all fields")
            return
        }
        if (!/^\d{6}$/.test(totpCode.trim())) {
            toast.error("Enter the 6-digit code from your authenticator app")
            return
        }

        setIsLoading(true)
        const toastId = toast.loading("Processing rewards... (Do not refresh page)")

        try {
            // We allow the modal to be closed, so we don't await strictly in the UI sense, 
            // but we await to show the final toast.
            const response = await axios.post(
                `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/admin-bulk-reward`,
                {
                    referrerId,
                    amount: Number(amount),
                    description,
                    campaignTag: campaignTag.trim(),
                    mode,
                    singleRefereeId,
                    totpCode: totpCode.trim(),
                },
                { withCredentials: true }
            )

            toast.dismiss(toastId)

            if (response.data.success) {
                if (mode === 'bulk') {
                    const s = response.data.stats
                    const msg = `Done! Total: ${s.total}, Paid: ${s.paid}, Skipped: ${s.skipped}`
                    toast.success(msg, { duration: 5000 })
                    
                    // Only update UI if still open
                    if (isMounted.current) {
                        setStats(response.data.stats)
                    }
                } else {
                    const stats = response.data.stats
                    if (stats && stats.paid > 0) {
                        toast.success("Reward sent successfully!")
                        if (isMounted.current) onClose()
                    } else if (stats && stats.skipped > 0) {
                        toast.warning("Reward already sent to this user with this Campaign Tag.")
                    } else {
                        toast.error("Failed to send reward.")
                    }
                }
            } else {
                toast.error(response.data.error || "Operation failed")
            }
        } catch (error: any) {
            toast.dismiss(toastId)
            toast.error(error.response?.data?.error || "Failed to process reward")
        } finally {
            if (isMounted.current) {
                // A code is single-use whatever the outcome — never leave a spent one sitting in the field.
                setTotpCode('')
                setIsLoading(false)
            }
        }
    }

    const reset = () => {
        setStats(null)
        setAmount('200')
        setDescription('')
        setCampaignTag('')
        setTotpCode('')
        onClose()
    }

    return (
        <Dialog open={isOpen} onOpenChange={reset}>
            <DialogContent className="sm:max-w-[500px]">
                <button 
                    onClick={reset}
                    className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
                >
                    <X className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                </button>
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Zap className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                        {mode === 'bulk' ? 'Smart Bulk Reward' : 'Individual Reward'}
                    </DialogTitle>
                    <DialogDescription>
                        {mode === 'bulk' 
                            ? `Distribute rewards to ${referrerName}'s network.` 
                            : `Send a reward to referee ${singleRefereeName}.`}
                    </DialogDescription>
                </DialogHeader>

                {!stats ? (
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="campaignTag">Campaign Tag (Unique ID)</Label>
                            <Input 
                                id="campaignTag" 
                                placeholder="e.g. hackathon_2024_winner" 
                                value={campaignTag} 
                                onChange={(e) => setCampaignTag(e.target.value)}
                            />
                            <p className="text-[0.8rem] text-muted-foreground">
                                {mode === 'bulk' 
                                    ? "Prevents double-paying! Users who already received a reward with this tag will be skipped." 
                                    : "Used to track this specific reward reason."}
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="amount">Amount (Joules)</Label>
                                <Input 
                                    id="amount" 
                                    type="number" 
                                    value={amount} 
                                    onChange={(e) => setAmount(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="totpCode">Authenticator code</Label>
                            <Input
                                id="totpCode"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                pattern="[0-9]*"
                                maxLength={6}
                                placeholder="6-digit code"
                                value={totpCode}
                                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            />
                            <p className="text-xs text-muted-foreground">
                                Required to send Joules from the platform wallet. Each code works once.
                            </p>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="description">Message to User</Label>
                            <Textarea 
                                id="description" 
                                placeholder="e.g. Congratulations on winning the Hackathon!" 
                                value={description} 
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>
                    </div>
                ) : (
                    <div className="py-6 space-y-4">
                        <div className="p-4 rounded-lg bg-muted/50 border space-y-3">
                            <h4 className="font-medium text-center">Processing Summary</h4>
                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div>
                                    <div className="text-2xl font-bold">{stats.total}</div>
                                    <div className="text-xs text-muted-foreground">Total Users</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-green-500">{stats.paid}</div>
                                    <div className="text-xs text-muted-foreground">Newly Paid</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-bold text-amber-500">{stats.skipped}</div>
                                    <div className="text-xs text-muted-foreground">Skipped (Paid)</div>
                                </div>
                            </div>
                        </div>
                        <p className="text-center text-sm text-muted-foreground">
                            {stats.failed > 0 && <span className="text-red-500">Failed: {stats.failed} users. Check console.</span>}
                        </p>
                    </div>
                )}

                <DialogFooter>
                    {!stats ? (
                        <Button onClick={handleSubmit} disabled={isLoading} className="w-full sm:w-auto">
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {mode === 'bulk' ? 'Process Bulk Reward' : 'Send Reward'}
                        </Button>
                    ) : (
                        <Button onClick={reset} className="w-full">Close</Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
