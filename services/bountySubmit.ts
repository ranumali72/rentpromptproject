import { sanitizePhasesForSubmit } from '@/lib/utils/bountyPhaseAmounts'

export const submitBounty = async ({
  formData,
  id,
  user,
  needsApprovalValue,
  sessionCompleteReason,
  sessionId,
  setIsLoading,
  setUser,
  router,
  getStepKey,
  getStorageKey,
  toast,
}: {
  formData: any
  id?: string | null
  user: any
  needsApprovalValue: boolean
  sessionCompleteReason?: string | null
  sessionId?: string | null
  setIsLoading: (v: boolean) => void
  setUser: (u: any) => void
  router: any
  getStepKey: () => string
  getStorageKey: () => string
  toast: any
}) => {
  try {
    setIsLoading(true)

    const today = new Date()
    const completionDate = new Date(formData?.completionDate)
    const applyExpireDate = new Date(formData?.applyExpireDate)

    today.setHours(0, 0, 0, 0)
    completionDate.setHours(0, 0, 0, 0)
    applyExpireDate.setHours(0, 0, 0, 0)

    if (!id || formData?.status === 'denied') {
      if (completionDate < today) {
        toast.error('Bounty completion date cannot be in the past.')
        return
      }
      if (applyExpireDate < today) {
        toast.error('Bounty expire date cannot be in the past.')
        return
      }
    }

    const rawStatus = (formData?.status || '').toLowerCase()
    const BountyStatus =
      rawStatus === 'denied' || rawStatus === 'active' || rawStatus === 'published' ? 'pending' :
      rawStatus === 'pending' ? 'pending' :
      'pending'

    const updatedEstimatedPriceStatus =
      formData?.updatedEstimatedPrice === null || formData?.updatedEstimatedPrice === undefined
        ? '0'
        : formData?.updatedEstimatedPrice

    let singleFileId: string | null = null
    if (Array.isArray(formData?.attachmentFiles) && formData.attachmentFiles.length > 0) {
      const f = formData.attachmentFiles[0]
      singleFileId = typeof f === 'string' ? f : (f?.id || null)
    }
    if (!singleFileId) {
      const pf = formData?.product_files
      if (typeof pf === 'string' && pf) singleFileId = pf
      else if (Array.isArray(pf) && pf.length > 0) {
        const f = pf[0]
        singleFileId = typeof f === 'string' ? f : ((f as any)?.id || null)
      } else if (pf && typeof pf === 'object' && (pf as any).id) {
        singleFileId = (pf as any).id
      }
    }

    const bountyData = {
      title: formData.title,
      content: formData.description,
      completionDate: formData.completionDate ? new Date(formData.completionDate).toISOString() : null,
      applyExpireDate: formData.applyExpireDate ? new Date(formData.applyExpireDate).toISOString() : null,
      applicantsLimit: Number(formData.applicantsLimit) || null,
      estimatedPrice: Number(formData.estimatedPrice) || null,
      updatedEstimatedPrice: Number(updatedEstimatedPriceStatus) || 0,
      bountyType: formData.bountyType || null,
      useCases: formData?.useCases || null,
      user: user?.id || null,
      status: BountyStatus,
      termsAccepted: Boolean(formData.termsAccepted),
      needsApproval: Boolean(needsApprovalValue),
      product_files: singleFileId || null,
      tags: formData.tags?.length ? formData.tags : null,
      agentCreated: Boolean(formData.agentCreated),
      chatSessionId: sessionId || null,
      // No amount — the chat flow has no per-milestone editor, so a stale value would fail validation instead of self-healing.
      phases: Array.isArray(formData.phases)
        ? sanitizePhasesForSubmit(formData.phases).map(({ amount, ...rest }) => rest)
        : undefined,
    }

    let bountyResponse

    if (id) {
      bountyResponse = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${id}?depth=0`,
        {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bountyData),
        },
      )
    } else {
      bountyResponse = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties?depth=0`,
        {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(bountyData),
        },
      )
    }

    if (!bountyResponse.ok) {
      const error = await bountyResponse.json()
      toast.error(error.message || 'Failed to create bounty.')
      return
    }

    const result = await bountyResponse.json()
    const bountyslug = result?.doc?.slug
    const bountyId = result?.doc?.id

    toast.success(id ? 'Bounty Updated!' : 'Bounty Created!')

    if (formData.agentCreated && bountyId && sessionCompleteReason) {
      try {
        await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chat-sessions/complete`,
          {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              bountyId,
              bountySlug: bountyslug,
              reason: sessionCompleteReason,
              sessionId,
              formData,
            }),
          },
        )
      } catch (sessionError) {
        console.error('Failed to complete chat session:', sessionError)
      }
    }

    localStorage.removeItem(getStepKey())
    localStorage.removeItem(getStorageKey())

    if (bountyslug) {
      router.push(`/dashboard/bounty/result?slug=${bountyslug}`)
    } else {
      console.error('No slug found, cannot redirect')
      toast.error('Error: Could not redirect to result page.')
    }

    // Refresh user balance
    const userRes = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, {
      credentials: 'include',
    })

    if (userRes.ok) {
      const data = await userRes.json()
      setUser(data.data || data)
    }
  } catch (error) {
    console.error(error)
    toast.error('Something went wrong!')
  } finally {
    setIsLoading(false)
  }
}
