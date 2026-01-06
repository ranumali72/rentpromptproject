'use client'

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Info, X } from "lucide-react"
import { useState, useEffect } from "react"
import { AnimatePresence, motion } from "framer-motion"

export const AnalyticsSystemNotice = ({ isAdmin = false }: { isAdmin?: boolean }) => {
    const [isVisible, setIsVisible] = useState(true)

    // Optional: Persist dismissal to local storage so it doesn't annoy users every refresh
    useEffect(() => {
        const dismissed = localStorage.getItem('analytics-notice-dismissed')
        if (dismissed && !isAdmin) { // Admins always see it or maybe see a different version
            setIsVisible(false)
        }
    }, [isAdmin])

    const handleDismiss = () => {
        setIsVisible(false)
        if (!isAdmin) {
            localStorage.setItem('analytics-notice-dismissed', 'true')
        }
    }

    if (!isVisible && !isAdmin) return null

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                    animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    className="overflow-hidden"
                >
                    <Alert className={`${isAdmin ? 'border-yellow-500/50 bg-yellow-500/10' : 'border-blue-500/50 bg-blue-500/10'} relative`}>
                        <Info className={`h-4 w-4 ${isAdmin ? 'text-yellow-600 dark:text-yellow-400' : 'text-blue-600 dark:text-blue-400'}`} />
                        <AlertTitle className={`${isAdmin ? 'text-yellow-600 dark:text-yellow-400' : 'text-blue-600 dark:text-blue-400'} font-semibold mb-1`}>
                            {isAdmin ? 'System Migration Notice' : 'System Upgrade Update'}
                        </AlertTitle>
                        <AlertDescription className="text-muted-foreground text-xs md:text-sm pr-6">
                            {isAdmin 
                                ? "⚠️ VIEWING POST-MIGRATION DATA ONLY. Metrics reflect activity starting Jan 1, 2026. Do not use for historical audits before this date."
                                : "We upgraded our analytics tracking system. Detailed trends and charts reflect activity from Jan 1, 2026 onward. Your wallet balance is always accurate."
                            }
                        </AlertDescription>
                        
                        {!isAdmin && (
                            <button 
                                onClick={handleDismiss}
                                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </Alert>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
