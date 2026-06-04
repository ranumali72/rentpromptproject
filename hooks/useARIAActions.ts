import { useBountyDraftStore } from '@/lib/store/bountyDraftStore'
import { BountyAction } from '@/app/types/aria'
import { useCallback } from 'react'
import { useRouter } from 'next/navigation'

export function useARIAActions(sendMessage?: (message: string) => void) {
  const { setPendingAction } = useBountyDraftStore()
  const router = useRouter()

  const handleAction = useCallback((action: BountyAction) => {
    if (!action || !action.type) {
      console.error('Invalid action received:', action)
      return
    }

    switch (action.type) {
      case 'PUBLISH':
        setPendingAction({ type: 'PUBLISH' })
        break
      case 'SAVE_DRAFT':
        setPendingAction({ type: 'SAVE_DRAFT' })
        break
      case 'NAVIGATE':
        if (action.url) {
          router.push(action.url)
        }
        break
      case 'OPEN_INLINE_EDITOR':
        setPendingAction(action)
        break
      case 'FIELD_UPDATE':
        setPendingAction(action)
        break
      case 'CONFIRM_FLAG':
        setPendingAction(action)
        break
      case 'CONFIRM_SCOPE':
        if (sendMessage) {
          sendMessage('__ACTION__:CONFIRM_SCOPE')
        }
        break
      case 'SELECT_BUDGET':
        if (sendMessage && action.optionId) {
          sendMessage(`__ACTION__:SELECT_BUDGET:${action.optionId}`)
        }
        break
      case 'ACCEPT_BUDGET':
        if (sendMessage && action.amount) {
          sendMessage(`__ACTION__:ACCEPT_BUDGET:${action.amount}`)
        }
        break
      case 'CHANGE_BUDGET':
        if (sendMessage) {
          sendMessage('__ACTION__:CHANGE_BUDGET')
        }
        break
      case 'CHANGE_SCOPE':
        if (sendMessage) {
          sendMessage('__ACTION__:CHANGE_SCOPE')
        }
        break
      case 'SEND_MESSAGE':
        if (sendMessage && action.message) {
          sendMessage(action.message)
        }
        break
      case 'GENERATE_DRAFT':
        if (sendMessage) {
          sendMessage('__ACTION__:GENERATE_DRAFT')
        }
        break
      case 'EDIT':
        setPendingAction({ type: 'EDIT' })
        break
      default:
        console.warn('Unknown ARIA action:', action)
    }
  }, [setPendingAction, router, sendMessage])

  return { handleAction }
}
