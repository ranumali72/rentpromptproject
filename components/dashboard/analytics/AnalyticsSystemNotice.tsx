'use client'

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Info, X } from "lucide-react"
import { useState, useEffect } from "react"
import { AnimatePresence, motion } from "framer-motion"

// Analytics tracking start date - update when releasing
const ANALYTICS_START_DATE = "Jan 15, 2026"

export const AnalyticsSystemNotice = ({ isAdmin = false }: { isAdmin?: boolean }) => {
    const [isVisible, setIsVisible] = useState(true)

    // Check if user has dismissed the notice permanently
    useEffect(() => {
        const dismissed = localStorage.getItem('analytics-notice-dismissed')
        if (dismissed && !isAdmin) {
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
                        <Info className={`h-4 w-4 ${isAdmin ? 'text-yellow-600 dark:text-yellow-400' : 'text-secondary-foreground dark:text-blue-400'}`} />
                        <AlertTitle className={`${isAdmin ? 'text-yellow-600 dark:text-yellow-400' : 'text-secondary-foreground dark:text-blue-400'} font-semibold mb-1`}>
                            {isAdmin ? 'System Migration Notice' : 'System Update'}
                        </AlertTitle>
                        <AlertDescription className="text-muted-foreground text-xs md:text-sm pr-6 whitespace-normal break-words">
                            {isAdmin 
                                ? `⚠️ VIEWING POST-MIGRATION DATA ONLY. Metrics reflect activity starting ${ANALYTICS_START_DATE}. Do not use for historical audits before this date.`
                                : `We upgraded our analytics tracking system. Detailed trends and charts reflect activity from ${ANALYTICS_START_DATE} onward. Your wallet balance is always accurate.`
                            }
                        </AlertDescription>
                        
                        {!isAdmin && (
                            <button 
                                onClick={handleDismiss}
                                className="absolute top-0 right-1 md:top-4 md:right-4 text-muted-foreground hover:text-foreground transition-colors"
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
