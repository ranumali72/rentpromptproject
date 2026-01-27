'use client'

import { useTrackView } from "@/app/hooks/use-track-view"

export const CourseViewTracker = ({ courseId }: { courseId: string }) => {
    useTrackView({
        targetId: courseId,
        type: 'courses',
        enabled: !!courseId
    })

    return null
}
