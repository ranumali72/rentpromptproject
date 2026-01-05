'use client'

import { useTrackView } from "@/app/hooks/use-track-view"

export const BlogViewTracker = ({ blogId }: { blogId: string }) => {
    useTrackView({
        targetId: blogId,
        type: 'blogs',
        enabled: !!blogId
    })

    return null // Invisible component
}
