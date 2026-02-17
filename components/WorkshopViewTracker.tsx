'use client'

import { useTrackView } from "@/app/hooks/use-track-view"

export const WorkshopViewTracker = ({ workshopId }: { workshopId: string }) => {
    useTrackView({
        targetId: workshopId,
        type: 'workshops',
        enabled: !!workshopId
    })

    return null
}
