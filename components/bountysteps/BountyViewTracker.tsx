'use client'

import { useEffect } from 'react'
import { useBountyTracking } from '@/hooks/useBountyTracking'
import { useTrackView } from '@/app/hooks/use-track-view'

interface Props {
  bountyId: string
  bountySlug?: string
  bountyTitle?: string
  bountyStatus?: string
  estimatedPrice?: number
  isOwner?: boolean
}

export default function BountyViewTracker({
  bountyId,
  bountySlug,
  bountyTitle,
  bountyStatus,
  estimatedPrice,
  isOwner,
}: Props) {
  const { bountyViewed } = useBountyTracking()
  
  useTrackView({
      targetId: bountyId,
      type: 'bounties',
      enabled: !!bountyId && !isOwner
  })

  useEffect(() => {
    bountyViewed({
      bountyId,
      bountySlug,
      bountyTitle,
      bountyStatus,
      estimatedPrice,
      isOwner,
      source: 'detail_page',
    })
    // fire once on mount only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bountyId])

  return null
}
