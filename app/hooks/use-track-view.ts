import { useEffect, useRef } from 'react'
import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

export const useTrackView = ({ 
    targetId, 
    type, 
    enabled = true 
}: { 
    targetId?: string
    type: 'products' | 'rapps' | 'bounties' | 'blogs' | 'users' | 'courses' | 'workshops'
    enabled?: boolean
}) => {
    const hasTracked = useRef(false)

    useEffect(() => {
        if (!enabled || !targetId || hasTracked.current) return

        const timer = setTimeout(async () => {
            try {
                // 1. Check Cookie (24h Persistance)
                const cookieName = `view_${type}_${targetId}`
                const hasCookie = document.cookie.split('; ').find(row => row.startsWith(cookieName))
                
                if (hasCookie) {
                    return // Already tracked in last 24h
                }

                // 2. Track
                const response = await axios.post(`${API_URL}/api/analytics/track-view`, {
                    targetId,
                    type,
                    source: document.referrer || 'direct'
                }, {
                    withCredentials: true
                })

                // 3. Set Cookie (24h)
                document.cookie = `${cookieName}=true; max-age=86400; path=/; SameSite=Lax`
                
                // Fallback / Session Mark
                hasTracked.current = true

            } catch (error) {
                // Silently fail
                console.error('View Tracking Error:', error)
            }
        }, 6000) // 6 Seconds Delay (Bounce Filter)

        return () => clearTimeout(timer) // Cleanup on unmount (user left early = no view)
    }, [targetId, type, enabled])
}
