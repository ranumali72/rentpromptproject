'use client'

import {
  ArrowLeft,
  File,
  Maximize,
  MessageCircleIcon,
  Minimize,
  Paperclip,
  Send,
  User as UserIcon,
  X,
  RefreshCw,
  Loader2,
  AlertCircle,
  Lock,
  XIcon,
  Download,
  CheckCircle,
  Flag,
  ShieldAlert,
} from 'lucide-react'
import React, { ReactNode, useState, useEffect, useRef, useCallback } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeRaw from 'rehype-raw'
import ApplicantProposalCard from './applicantPropsalCard'
import BountyReward from '@/components/bountysteps/bountyReward'
import axios from 'axios'
import { toast } from 'sonner'
import Image from 'next/image'
import { Button } from '../ui/button'
import ApplicantList from './appliCantlist'
import { useBountyTracking } from '@/hooks/useBountyTracking'
import { useRouter } from 'next/navigation'

interface BountyProps {
  bounty: any
  user: any | null
}

interface Message {
  id: string
  sender: string
  content: string
  timestamp: Date
  media?: { id: string; url: string; filename: string }
  file?: { id: string; url: string; filename: string }
}

interface Applicant {
  id: string
  userId: string
  userName: string
  userImage?: string
  approach: string
  applicantStatus: 'pending' | 'approved' | 'rejected'
  finalSubmissions?: Array<{
    file: any
    submittedAt: string
    notes?: string
    status?: string
    filename?: string
    url?: string
    rejectionReason?: string
  }>
  relatedFile?: string[]
}

const ApplicationTabs: React.FC<BountyProps> = ({ bounty, user }) => {
  const router = useRouter()
  const isValidId = (id: any): boolean => typeof id === 'string' && /^[0-9a-fA-F]{24}$/.test(id)
  const isOwner = user && isValidId(user.id) && bounty?.user?.id && user.id === bounty.user.id
  const isAdmin = !!(user && (user as any).role === 'admin')
  const { submissionDecision, bountyEscalated } = useBountyTracking()

  const [activeTab, setActiveTab] = useState<'description' | 'applicants'>('description')
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null)
  const [chatOpen, setChatOpen] = useState(false)
  const [viewChat, setViewChat] = useState(false)
  const [maximized, setMaximized] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [chatRoomId, setChatRoomId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const finalSubmissionInputRef = useRef<HTMLInputElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [filePreview, setFilePreview] = useState<{
    type: 'image' | 'file'
    url: string
    file: File
    filename: string
  } | null>(null)
  const [finalSubmissionPreview, setFinalSubmissionPreview] = useState<{
    status: any
    url: string
    file: File
    filename: string
    notes?: string
  } | null>(null)
  const [submissionNotes, setSubmissionNotes] = useState('')
  const [pagination, setPagination] = useState({ page: 1, limit: 20, totalPages: 1, hasMore: true })
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [loadingType, setLoadingType] = useState<null | 'accepted' | 'rejected'>(null)
  const [initialLoadComplete, setInitialLoadComplete] = useState(false)
  const [showFinalSubmission, setShowFinalSubmission] = useState(false)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [showRejectionPopup, setShowRejectionPopup] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [downloadingUrl, setDownloadingUrl] = useState<string | null>(null)
  const [chatPreview, setChatPreview] = useState<{
    messageCount: number   // unread from owner, for approved applicant view
    lastMessage: string | null
    lastMessageTime: Date | null
    roomId: string | null
  } | null>(null)

  // owner view: unread count per applicant userId
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({})

  // ── Escalation state ──────────────────────────────────────────────────────
  const [isEscalating, setIsEscalating] = useState(false)
  const [escalationMessage, setEscalationMessage] = useState('')
  const [escalationSubmitting, setEscalationSubmitting] = useState(false)
  const [escalationSubmitted, setEscalationSubmitted] = useState(false)
  // ─────────────────────────────────────────────────────────────────────────

  // ── Unread tracking helpers (localStorage) ────────────────────────────────
  const lastReadKey = (roomId: string) =>
    `chatLastRead_${roomId}_${user?.id ?? 'anon'}`

  const getLastRead = (roomId: string): Date => {
    try {
      const v = localStorage.getItem(lastReadKey(roomId))
      return v ? new Date(v) : new Date(0)
    } catch { return new Date(0) }
  }

  // Write to localStorage only (no React state update)
  const saveLastRead = (roomId: string) => {
    try { localStorage.setItem(lastReadKey(roomId), new Date().toISOString()) } catch {}
  }

  // Mark as read + clear badge in React state
  const markAsRead = (roomId: string, applicantUserId?: string) => {
    saveLastRead(roomId)
    if (applicantUserId) {
      setUnreadCounts(prev => ({ ...prev, [applicantUserId]: 0 }))
    } else {
      setChatPreview(prev => prev ? { ...prev, messageCount: 0 } : null)
    }
  }

  // ── Final-submission unread tracking ─────────────────────────────────────
  const submissionSeenKey = (applicantUserId: string) =>
    `subLastSeen_${bounty?.id}_${applicantUserId}_${user?.id ?? 'anon'}`

  const getSeenSubmissionCount = (applicantUserId: string): number => {
    try {
      const v = localStorage.getItem(submissionSeenKey(applicantUserId))
      return v ? parseInt(v, 10) : 0
    } catch { return 0 }
  }

  const markSubmissionsSeen = (applicantUserId: string, count: number) => {
    try { localStorage.setItem(submissionSeenKey(applicantUserId), String(count)) } catch {}
  }

  const getUnseenSubmissionCount = (applicant: Applicant): number =>
    Math.max(0, (applicant.finalSubmissions?.length ?? 0) - getSeenSubmissionCount(applicant.userId))
  // ─────────────────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!chatContainerRef.current) return
    chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight
    if (!initialLoadComplete && messages.length > 0) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight
      setInitialLoadComplete(true)
    } else if (messages.length > 0 && !isLoadingMore) {
      const container = chatContainerRef.current
      const isNearBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 100
      if (isNearBottom) container.scrollTop = container.scrollHeight
    }
  }, [messages, initialLoadComplete, isLoadingMore])

  useEffect(() => {
    const container = chatContainerRef.current
    if (!container || !chatRoomId || !pagination.hasMore) return
    const handleScroll = () => {
      if (container.scrollTop < 100 && !isLoadingMore && pagination.hasMore) loadMoreMessages()
    }
    container.addEventListener('scroll', handleScroll)
    return () => container.removeEventListener('scroll', handleScroll)
  }, [chatRoomId, isLoadingMore, pagination.hasMore])

  useEffect(() => {
    if (!selectedApplicant) return
    if (!user) { setError('User not authenticated'); return }
    if (!isValidId(selectedApplicant.userId)) { setError('Invalid applicant ID format'); return }

    const fetchChatRoom = async () => {
      try {
        setLoading(true)
        setError(null)
        setInitialLoadComplete(false)
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chat/room?bountyId=${bounty.id}&applicantId=${selectedApplicant.userId}`,
          { credentials: 'include' },
        )
        if (!response.ok) throw new Error('Failed to fetch chat room')
        const data = await response.json()
        if (data.success && data.chatRoom) {
          setChatRoomId(data.chatRoom.id)
          fetchMessages(data.chatRoom.id, 1, true)
        } else {
          setChatRoomId(null)
          setMessages([])
          setPagination({ page: 1, limit: 20, totalPages: 1, hasMore: false })
        }
      } catch (err) {
        console.error('Error fetching chat room:', err)
        setError('Failed to load chat room')
      } finally {
        setLoading(false)
      }
    }
    fetchChatRoom()
  }, [selectedApplicant, bounty.id, user])

  const fetchMessages = async (chatId: string, page: number, initialLoad = false) => {
    try {
      if (initialLoad) setLoading(true)
      else setIsLoadingMore(true)
      setError(null)

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chat/${chatId}/messages?page=${page}&limit=${pagination.limit}&depth=0`,
        { method: 'GET', credentials: 'include' },
      )
      if (!response.ok) throw new Error('Failed to fetch messages')
      const data = await response.json()

      const formattedMessages: Message[] = data.docs.map((msg: any) => ({
        id: msg.id,
        sender: typeof msg.sender === 'object' ? msg.sender.id : msg.sender,
        content: msg.text || '',
        timestamp: new Date(msg.createdAt),
        media: msg.media,
        file: msg.file,
      }))

      setPagination({ page: data.page, limit: data.limit, totalPages: data.totalPages, hasMore: data.hasNextPage })

      if (initialLoad) {
        setMessages(formattedMessages.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime()))
        // Chat is now open — mark all messages as read immediately
        saveLastRead(chatId)
        if (isOwner && selectedApplicant) {
          setUnreadCounts(prev => ({ ...prev, [selectedApplicant.userId]: 0 }))
        } else {
          setChatPreview(prev => prev ? { ...prev, messageCount: 0 } : null)
        }
      } else {
        const previousScrollHeight = chatContainerRef.current?.scrollHeight || 0
        setMessages((prev) => {
          const newMsgs = formattedMessages.filter((newMsg) => !prev.some((e) => e.id === newMsg.id))
          return [...newMsgs, ...prev].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())
        })
        requestAnimationFrame(() => {
          if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight - previousScrollHeight
          }
        })
      }
    } catch (err) {
      console.error('Error fetching messages:', err)
      setError('Failed to load messages')
    } finally {
      setLoading(false)
      setIsLoadingMore(false)
    }
  }

  const downloadFile = async (fileName: string, displayFileName: string) => {
    toast.loading('Downloading...')
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/downloadUploadedFile/${fileName}`,
        { credentials: 'include' },
      )
      if (!response.ok) throw new Error(`Download failed with status ${response.status}`)
      const blob = await response.blob()
      if (!blob || blob.size === 0) throw new Error('Downloaded file is empty.')
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = displayFileName
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
      toast.dismiss()
      toast.success('Download Successful')
    } catch (error: any) {
      toast.dismiss()
      toast.error(error.message || 'Download failed')
    }
  }

  const loadMoreMessages = useCallback(() => {
    if (!chatRoomId || isLoadingMore || !pagination.hasMore) return
    fetchMessages(chatRoomId, pagination.page + 1)
  }, [chatRoomId, isLoadingMore, pagination])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    const file = files[0]
    const isImage = file.type.startsWith('image/')
    if (isImage) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setFilePreview({ type: 'image', url: event.target?.result as string, file, filename: file.name })
      }
      reader.readAsDataURL(file)
    } else {
      setFilePreview({ type: 'file', url: URL.createObjectURL(file), file, filename: file.name })
    }
  }

  const handleFinalSubmissionSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    const file = files[0]
    setFinalSubmissionPreview({ url: URL.createObjectURL(file), file, filename: file.name, notes: submissionNotes, status: 'pending' })
  }

  const clearFilePreview = () => {
    setFilePreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const clearFinalSubmissionPreview = () => {
    setFinalSubmissionPreview(null)
    setSubmissionNotes('')
    if (finalSubmissionInputRef.current) finalSubmissionInputRef.current.value = ''
  }

  const handleFileUpload = async (textToSend?: string) => {
    if (!filePreview || !chatRoomId || !user || !isValidId(user.id)) {
      setError('Invalid user ID or chat room')
      return
    }
    let uploadData: { id: string }
    try {
      setIsUploading(true)
      setError(null)
      const { smartUpload } = await import('@/lib/utils/presignedUpload')
      const collection = filePreview.type === 'image' ? 'media' : 'product_files'
      uploadData = await smartUpload(filePreview.file, collection)
      const messagePayload: any = {
        senderId: user.id,
        ...(filePreview.type === 'image' && { mediaId: uploadData.id }),
        ...(filePreview.type === 'file' && { fileId: uploadData.id }),
      }
      if (textToSend && textToSend.trim()) messagePayload.text = textToSend
      const messageResponse = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/message/${chatRoomId}/send`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(messagePayload), credentials: 'include' },
      )
      if (!messageResponse.ok) throw new Error('Failed to send message')
      await fetchMessages(chatRoomId, 1, true)
      clearFilePreview()
      if (textToSend) setNewMessage('')
    } catch (err) {
      console.error('Error uploading file:', err)
      setError(err instanceof Error ? err.message : 'Failed to upload file')
    } finally {
      setIsUploading(false)
    }
  }

  function getFileId(fileReference: any): string {
    if (!fileReference) return ''
    if (typeof fileReference === 'string') return fileReference
    if (fileReference.id) return fileReference.id
    if (fileReference._id) return fileReference._id
    return ''
  }

  const handleSendFinalSubmission = async () => {
    // Hard guard against double-submit — React disabled state has a brief race window
    if (isUploading) return
    if (!finalSubmissionPreview || !selectedApplicant || !user || !isValidId(user.id)) {
      setError('Invalid user or applicant')
      return
    }
    try {
      setIsUploading(true)
      setError(null)

      // 1. Upload the file first
      const { smartUpload } = await import('@/lib/utils/presignedUpload')
      const uploadData = await smartUpload(finalSubmissionPreview.file, 'product_files')
      // uploadData.id is always the Payload doc ID — consistent across presigned & legacy paths
      const uploadedFileId = uploadData.id

      // 2. Submit via the secure custom endpoint — NEVER call PATCH /api/bounties/:id directly
      //    (the raw Payload endpoint has no per-applicant guards and would allow any authenticated
      //     user to overwrite any applicant's data, set their own status to approved, etc.)
      const submitResponse = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${bounty.id}/submit-final-work`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            fileId: uploadedFileId,
            notes: submissionNotes || '',
          }),
        },
      )
      const submitData = await submitResponse.json()
      if (!submitResponse.ok) throw new Error(submitData.message || 'Submission failed')

      // 3. Update local state optimistically
      setSelectedApplicant((prev) =>
        prev
          ? {
              ...prev,
              finalSubmissions: [
                ...(prev.finalSubmissions || []),
                {
                  file: uploadedFileId,
                  submittedAt: submitData.submission?.submittedAt || new Date().toISOString(),
                  notes: submissionNotes || '',
                  status: 'pending',
                  filename: finalSubmissionPreview.filename,
                  url: uploadData.url,
                },
              ],
            }
          : null,
      )
      clearFinalSubmissionPreview()
      toast.success('Final submission uploaded successfully.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit final work')
    } finally {
      setIsUploading(false)
    }
  }

  const handleSendMessage = async () => {
    if ((!newMessage.trim() && !filePreview) || !chatRoomId || !user || !isValidId(user.id)) {
      setError('Invalid message or user ID')
      return
    }
    setError(null)
    if (filePreview) {
      await handleFileUpload(newMessage.trim())
    } else {
      sendTextMessage(newMessage.trim())
    }
  }

  // Silently re-sync messages from server without any loading spinner.
  // Used after optimistic send to replace the temp message with the real one.
  const silentRefresh = async (chatId: string) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chat/${chatId}/messages?page=1&limit=${pagination.limit}&depth=0`,
        { method: 'GET', credentials: 'include' },
      )
      if (!response.ok) return
      const data = await response.json()
      const formatted: Message[] = data.docs.map((msg: any) => ({
        id: msg.id,
        sender: typeof msg.sender === 'object' ? msg.sender.id : msg.sender,
        content: msg.text || '',
        timestamp: new Date(msg.createdAt),
        media: msg.media,
        file: msg.file,
      }))
      setMessages(formatted.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime()))
      // Chat is open & messages loaded — mark everything as read
      if (chatRoomId) markAsRead(chatRoomId, isOwner && selectedApplicant ? selectedApplicant.userId : undefined)
    } catch {
      // fail silently — optimistic message is already showing
    }
  }

  const sendTextMessage = (text: string) => {
    if (!chatRoomId || !user || !isValidId(user.id)) { setError('Invalid user ID or chat room'); return }

    // 1. Show message instantly (optimistic)
    const tempId = `temp-${Date.now()}`
    const optimistic: Message = {
      id: tempId,
      sender: user.id,
      content: text,
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, optimistic])
    setNewMessage('')

    // 2. Fire API in the background — no await, no spinner
    fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/message/${chatRoomId}/send`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, senderId: user.id }), credentials: 'include' },
    )
      .then(res => {
        if (!res.ok) throw new Error('send failed')
        // Replace temp message with the real one silently
        silentRefresh(chatRoomId)
      })
      .catch(() => {
        // Revert optimistic message and restore input
        setMessages(prev => prev.filter(m => m.id !== tempId))
        setNewMessage(text)
        toast.error('Message failed to send. Please try again.')
      })
  }

  const refreshChat = async () => {
    if (!chatRoomId) return
    try {
      setLoading(true)
      await fetchMessages(chatRoomId, 1, true)
    } catch (err) {
      setError('Failed to refresh chat')
    } finally {
      setLoading(false)
    }
  }

  const goBack = () => {
    setSelectedApplicant(null)
    setChatOpen(false)
    setViewChat(false)
    setMessages([])
    setChatRoomId(null)
    setError(null)
    clearFilePreview()
    clearFinalSubmissionPreview()
    setInitialLoadComplete(false)
    setShowFinalSubmission(false)
  }

  const isApprovedApplicant = (bounty.applicants || []).some(
    (app: Applicant) => isValidId(app.userId) && app.userId === user?.id && app.applicantStatus === 'approved',
  )

  // ── Derived escalation data (depends on isApprovedApplicant) ─────────────
  const pendingEscalations = isAdmin ? (bounty.escalations || []).filter((e: any) => e.status === 'pending') : []
  const myApplicantData = isApprovedApplicant
    ? (bounty.applicants || []).find((a: Applicant) => a.userId === user?.id)
    : null
  const hasAcceptedSubmission = (myApplicantData?.finalSubmissions || []).some((s: any) => s.status === 'accepted')
  const gracePeriodPassed = bounty.completionDate
    ? new Date() > new Date(new Date(bounty.completionDate).getTime() + 7 * 24 * 60 * 60 * 1000)
    : false
  const canEscalate = isApprovedApplicant && hasAcceptedSubmission && !bounty.rewardReleased && gracePeriodPassed
  const alreadyEscalated = !!(bounty.myEscalation && bounty.myEscalation.status === 'pending')

  const handleEscalate = async () => {
    if (escalationSubmitting) return
    try {
      setEscalationSubmitting(true)
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${bounty.id}/escalate`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ message: escalationMessage }),
        },
      )
      const data = await response.json()
      if (data.success) {
        setEscalationSubmitted(true)
        setIsEscalating(false)
        setEscalationMessage('')
        bountyEscalated({
          bountyId: bounty.id,
          bountyTitle: bounty.title,
          bountyStatus: bounty.status,
        })
        toast.success('Escalation submitted. All admins have been notified.')
      } else {
        toast.error(data.message || 'Failed to submit escalation.')
      }
    } catch {
      toast.error('Failed to submit escalation.')
    } finally {
      setEscalationSubmitting(false)
    }
  }
  // ─────────────────────────────────────────────────────────────────────────

  // ── OWNER: fetch unread counts for every approved applicant in parallel ───
  useEffect(() => {
    if (!isOwner || !user?.id || !bounty?.id) return
    const approvedApplicants = (bounty.applicants || []).filter(
      (a: Applicant) => a.applicantStatus === 'approved' && isValidId(a.userId),
    )
    if (approvedApplicants.length === 0) return

    let cancelled = false
    const fetchOwnerUnread = async () => {
      await Promise.all(
        approvedApplicants.map(async (applicant: Applicant) => {
          try {
            const roomRes = await fetch(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chat/room?bountyId=${bounty.id}&applicantId=${applicant.userId}`,
              { credentials: 'include', signal: AbortSignal.timeout(10000) },
            )
            if (!roomRes.ok || cancelled) return
            const roomData = await roomRes.json()
            if (!roomData.success || !roomData.chatRoom || cancelled) return

            const msgRes = await fetch(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chat/${roomData.chatRoom.id}/messages?page=1&limit=50&depth=0`,
              { credentials: 'include', signal: AbortSignal.timeout(10000) },
            )
            if (!msgRes.ok || cancelled) return
            const msgData = await msgRes.json()
            const docs: any[] = msgData.docs || []

            // Count messages sent by the applicant (not the owner) that are unread
            const lastRead = getLastRead(roomData.chatRoom.id)
            const unread = docs.filter((msg: any) => {
              const senderId = typeof msg.sender === 'object' ? msg.sender.id : msg.sender
              return senderId !== user?.id && new Date(msg.createdAt) > lastRead
            }).length

            if (!cancelled) {
              setUnreadCounts(prev => ({ ...prev, [applicant.userId]: unread }))
            }
          } catch {
            // fail silently
          }
        }),
      )
    }
    fetchOwnerUnread()
    return () => { cancelled = true }
  }, [isOwner, user?.id, bounty?.id])
  // ─────────────────────────────────────────────────────────────────────────

  // ── APPLICANT: fetch preview (unread from owner) ──────────────────────────
  // Fetch message count + last message for the approved applicant so the Discussion tab
  // and conversation card show real activity info without the user needing to open the chat.
  useEffect(() => {
    if (!isApprovedApplicant || !user?.id || !bounty?.id) return
    const myApplicant = (bounty.applicants || []).find(
      (a: Applicant) => a.userId === user.id && a.applicantStatus === 'approved',
    )
    if (!myApplicant || !isValidId(myApplicant.userId)) return

    let cancelled = false
    const fetchPreview = async () => {
      try {
        const roomRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chat/room?bountyId=${bounty.id}&applicantId=${myApplicant.userId}`,
          { credentials: 'include', signal: AbortSignal.timeout(10000) },
        )
        if (!roomRes.ok || cancelled) return
        const roomData = await roomRes.json()
        if (!roomData.success || !roomData.chatRoom || cancelled) return

        const msgRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chat/${roomData.chatRoom.id}/messages?page=1&limit=20&depth=0`,
          { credentials: 'include', signal: AbortSignal.timeout(10000) },
        )
        if (!msgRes.ok || cancelled) return
        const msgData = await msgRes.json()
        const docs: any[] = msgData.docs || []
        const lastDoc = docs[docs.length - 1]
        const roomId = roomData.chatRoom.id

        // Count only owner's messages (not mine) that arrived after last read
        const lastRead = getLastRead(roomId)
        const unreadCount = docs.filter((msg: any) => {
          const senderId = typeof msg.sender === 'object' ? msg.sender.id : msg.sender
          return senderId !== user?.id && new Date(msg.createdAt) > lastRead
        }).length

        if (!cancelled) {
          setChatPreview({
            messageCount: unreadCount,
            lastMessage: lastDoc?.text || null,
            lastMessageTime: lastDoc?.createdAt ? new Date(lastDoc.createdAt) : null,
            roomId,
          })
        }
      } catch {
        // fail silently — preview is non-critical
      }
    }
    fetchPreview()
    return () => { cancelled = true }
  }, [isApprovedApplicant, user?.id, bounty?.id])

  const getChatHeaderName = () => {
    if (!selectedApplicant) return ''
    return (isOwner || isAdmin) ? selectedApplicant.userName : bounty.user?.user_name || 'Bounty Owner'
  }

  const closePreview = (e: React.MouseEvent) => {
    e.stopPropagation()
    setPreviewImage(null)
  }

  const renderFileContent = (message: Message) => {
    const handleDownload = async (e: React.MouseEvent, url: string, filename: string) => {
      e.stopPropagation()
      if (downloadingUrl === url) return // already in progress
      setDownloadingUrl(url)
      try {
        const proxyUrl = `/api/download-proxy?url=${encodeURIComponent(url)}`
        const res = await fetch(proxyUrl)
        if (!res.ok) throw new Error('Download failed')
        const blob = await res.blob()
        const blobUrl = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = blobUrl
        a.download = filename || 'image'
        document.body.appendChild(a)
        a.click()
        a.remove()
        URL.revokeObjectURL(blobUrl)
      } catch {
        toast.error('Failed to download image')
      } finally {
        setDownloadingUrl(null)
      }
    }

    if (message.media) {
      return (
        <div className="max-w-xs">
          {/* Clicking the image opens fullscreen */}
          <div
            className="relative group overflow-hidden rounded-md cursor-pointer"
            onClick={() => setPreviewImage(message.media!.url)}
          >
            <img
              src={message.media.url}
              alt={message.media.filename}
              className="block max-w-full h-auto rounded-md max-h-64 object-contain p-1 transition-transform group-hover:scale-[1.02]"
              loading="lazy"
              draggable={false}
            />
            {/* Overlay with download button — always visible while downloading, hover otherwise */}
            <div className={`absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end justify-end p-2 transition-opacity ${
              downloadingUrl === message.media!.url ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}>
              <button
                onClick={(e) => handleDownload(e, message.media!.url, message.media!.filename)}
                disabled={downloadingUrl === message.media!.url}
                className="inline-flex items-center justify-center rounded-md p-1.5 bg-black/40 hover:bg-black/60 transition-colors shadow-sm disabled:cursor-not-allowed"
                title={downloadingUrl === message.media!.url ? 'Downloading…' : 'Download image'}
              >
                {downloadingUrl === message.media!.url
                  ? <Loader2 size={15} className="text-white animate-spin" />
                  : <Download size={15} className="text-white" />
                }
              </button>
            </div>
          </div>
        </div>
      )
    } else if (message?.file) {
      return (
        <div className="flex items-center gap-2 p-2 mb-2 bg-primary/20 rounded-md shadow-sm border border-primary/30 hover:bg-primary/30 transition-colors">
          <File size={16} className="flex-shrink-0 text-primary" />
          <span
            onClick={() => downloadFile(message.file!.filename, message.file!.filename)}
            className="text-foreground text-sm hover:text-primary transition-colors truncate max-w-[180px] cursor-pointer"
          >
            {message.file.filename}
          </span>
          <button
            onClick={() => downloadFile(message.file!.filename, message.file!.filename)}
            className="ml-1 p-1 rounded hover:bg-primary/20 transition-colors"
            title="Download file"
          >
            <Download size={16} className="text-muted-foreground hover:text-foreground" />
          </button>
        </div>
      )
    }
    return null
  }

  const renderFinalSubmissions = () => {
    if (!selectedApplicant?.finalSubmissions?.length) {
      return <div className="p-4 text-center text-muted-foreground">No final submissions yet</div>
    }
    return (
      <div className="space-y-3 p-4">
        {selectedApplicant.finalSubmissions.map((submission, index) => (
          <React.Fragment key={`${submission.file}-${index}`}>
            <div className="flex items-start gap-3 p-4 bg-muted/30 border border-border/60 rounded-xl">
              {/* File icon */}
              <div className="mt-0.5 shrink-0 w-9 h-9 flex items-center justify-center rounded-lg bg-primary/15 border border-primary/20">
                <File size={16} className="text-primary" />
              </div>

              {/* File info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">
                  {submission.filename ? submission.filename : submission.file?.filename || `Submission ${index + 1}`}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Submitted on {new Date(submission.submittedAt).toLocaleString()}
                </p>
                {submission.notes && (
                  <p className="text-xs text-muted-foreground mt-1">Notes: {submission.notes}</p>
                )}
                <span
                  className={`inline-block mt-2 text-[11px] font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                    submission.status === 'accepted'
                      ? 'bg-status-success/15 text-status-success border border-status-success/30'
                      : submission.status === 'rejected'
                      ? 'bg-status-danger/15 text-status-danger border border-status-danger/30'
                      : 'bg-status-warning/15 text-status-warning border border-status-warning/30'
                  }`}
                >
                  {submission.status}
                </span>
              </div>

              {/* Download */}
              {submission.status !== 'rejected' && (
                <Button
                  onClick={() =>
                    downloadFile(
                      submission.filename || submission.file?.filename || `Submission ${index + 1}`,
                      submission.filename || submission.file?.filename || `Submission ${index + 1}`,
                    )
                  }
                  className="shrink-0 h-8 px-3 bg-primary/90 hover:bg-primary text-primary-foreground text-xs font-semibold rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm"
                >
                  Download
                </Button>
              )}
            </div>

            {submission.status === 'rejected' && submission?.rejectionReason && (
              <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-status-danger/8 border border-status-danger/20 text-sm">
                <span className="text-status-danger shrink-0 mt-0.5">✕</span>
                <p className="text-status-danger/90">
                  <span className="font-semibold text-status-danger">Rejection Reason: </span>
                  {submission.rejectionReason}
                </p>
              </div>
            )}
          </React.Fragment>
        ))}

        {isOwner && selectedApplicant.finalSubmissions?.find((sub) => sub.status === 'pending')?.status && (
          <div className="flex gap-2.5 justify-end pt-1">
            <button
              onClick={() => handleStatusChange('accepted')}
              className="h-8 px-4 flex items-center gap-1.5 bg-status-success hover:bg-status-success/90 text-status-success-fg text-sm font-semibold rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              disabled={loadingType === 'accepted' || loadingType === 'rejected'}
            >
              {loadingType === 'accepted' ? 'Accepting…' : 'Accept'}
            </button>
            <button
              onClick={() => setShowRejectionPopup(true)}
              className="h-8 px-4 flex items-center gap-1.5 bg-status-danger/15 hover:bg-status-danger border border-status-danger/40 hover:border-status-danger text-status-danger hover:text-status-danger-fg text-sm font-semibold rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              disabled={loadingType === 'accepted' || loadingType === 'rejected'}
            >
              {loadingType === 'rejected' ? 'Rejecting…' : 'Reject'}
            </button>
          </div>
        )}

        {showRejectionPopup && (
          <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
            <div className="bg-card border border-border rounded-2xl shadow-lg p-6 w-96 relative">
              <button
                onClick={closeModal}
                className="absolute top-3 right-3 text-muted-foreground hover:text-foreground rounded-lg"
              >
                <X />
              </button>
              <h2 className="text-lg font-semibold mb-4 text-foreground">Enter Rejection Reason</h2>
              <textarea
                className="w-full h-32 p-2 border border-border rounded-xl mb-4 resize-none bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-0 transition-all"
                placeholder="Please enter the rejection reason..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
              />
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => { setShowRejectionPopup(false); setRejectionReason('') }}
                  className="h-9 px-4 border border-border text-muted-foreground rounded-xl hover:bg-accent transition-all text-sm focus:outline-none"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmRejection}
                  className="h-9 px-4 bg-status-danger hover:bg-status-danger/90 text-status-danger-fg rounded-xl text-sm font-semibold transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none"
                  disabled={loading || !rejectionReason.trim()}
                >
                  {loadingType === 'rejected' ? 'Rejecting…' : 'Confirm Reject'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  const closeModal = () => {
    setShowRejectionPopup(false)
    setRejectionReason('')
  }

  const confirmRejection = async () => {
    try {
      setLoading(true)
      setShowRejectionPopup(false)
      await handleStatusChange('rejected', rejectionReason)
      closeModal()
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (status: 'accepted' | 'rejected', rejectionReason?: string) => {
    try {
      setLoadingType(status)
      setLoading(true)
      const response = await axios.patch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${bounty.id}/update-final-submission`,
        { userId: selectedApplicant?.userId, status, ...(rejectionReason && { rejectionReason }) },
        { withCredentials: true, headers: { 'Content-Type': 'application/json' } },
      )
      if (response.data.success) {
        submissionDecision({
          bountyId: bounty.id,
          decision: status === 'accepted' ? 'accepted' : 'rejected',
        })
        toast.success(`Final submission ${status} successfully!`)
        router.refresh()
      } else {
        throw new Error(response.data.message || 'Failed to update status')
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to update status.')
    } finally {
      setLoading(false)
      setLoadingType(null)
    }
  }

  useEffect(() => {
    if (maximized) document.body.classList.add('chat-fullscreen-active')
    else document.body.classList.remove('chat-fullscreen-active')
    return () => document.body.classList.remove('chat-fullscreen-active')
  }, [maximized])

  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase() ?? ''
    if (ext === 'pdf') return '📄'
    if (ext === 'doc' || ext === 'docx') return '📝'
    if (ext === 'txt') return '📃'
    if (ext === 'ppt' || ext === 'pptx') return '📊'
    if (ext === 'xls' || ext === 'xlsx') return '📈'
    return '📎'
  }

  return (
    <div
      className={`border border-border rounded-xl shadow-lg w-full ${
        maximized ? 'fixed inset-0 z-50 h-full w-full' : ''
      } flex flex-col overflow-hidden bg-card`}
    >
      {/* Tabs */}
      <div className="flex border-b border-border bg-card">
        <button
          onClick={() => { setActiveTab('description'); goBack() }}
          className={`flex-1 py-2.5 px-4 transition-colors duration-200 text-sm font-medium border-b-2 ${
            activeTab === 'description'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-accent/50'
          }`}
        >
          Description
        </button>
        <button
          onClick={() => { if (!user) return; setActiveTab('applicants'); goBack() }}
          className={`flex-1 py-2.5 px-4 flex items-center justify-center gap-2 transition-colors duration-200 text-sm font-medium border-b-2 ${
            activeTab === 'applicants'
              ? 'border-primary text-primary'
              : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-accent/50'
          } ${!user ? 'cursor-not-allowed opacity-70' : ''}`}
        >
          {(isOwner || isAdmin) ? (
            <>
              Applicants
              {!user && <Lock size={16} className="ml-1" />}
            </>
          ) : (
            <>
              Discussion
              {!user && <Lock size={16} className="ml-1" />}
            </>
          )}
          {(isOwner || isAdmin) && (() => {
            const totalUnread = Object.values(unreadCounts).reduce((s, n) => s + n, 0)
            return totalUnread > 0 ? (
              // unread messages exist → show red unread badge
              <span className="flex items-center justify-center text-xs bg-primary text-primary-foreground rounded-full h-5 min-w-5 px-1 font-bold">
                {totalUnread > 99 ? '99+' : totalUnread}
              </span>
            ) : (
              // no unread → show neutral applicant count
              <span className="flex items-center justify-center text-xs bg-primary/15 text-primary border border-primary/25 rounded-full h-5 w-5 font-semibold">
                {(bounty.applicants || []).length}
              </span>
            )
          })()}
          {!(isOwner || isAdmin) && isApprovedApplicant && chatPreview && chatPreview.messageCount > 0 && (
            <span className="flex items-center justify-center text-xs bg-primary text-primary-foreground rounded-full h-5 min-w-5 px-1 font-bold">
              {chatPreview.messageCount > 99 ? '99+' : chatPreview.messageCount}
            </span>
          )}
          {!(isOwner || isAdmin) && isApprovedApplicant && !chatPreview && (
            <span className="w-2 h-2 rounded-full bg-status-success animate-pulse" />
          )}
        </button>
      </div>

      {/* Tab Content */}
      <div className={`rounded-lg ${maximized ? 'h-[calc(100vh-100px)]' : 'h-[500px]'}`}>
        {activeTab === 'description' && (
          <div
            className={`relative overflow-y-auto overflow-x-hidden whitespace-normal no-scrollbar ${
              maximized ? 'h-[calc(100vh-100px)]' : 'h-[490px]'
            }`}
          >
            <div className="sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border py-2.5 md:px-4 text-foreground w-full flex justify-between items-center z-10">
              <h3 className="text-sm font-semibold text-foreground">Requirements</h3>
              <button
                className="p-1 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
                onClick={() => setMaximized(!maximized)}
              >
                {maximized ? <Minimize size={18} /> : <Maximize size={18} />}
              </button>
            </div>

            <div className="relative px-0 md:px-4">
              {(() => {
                const rawFiles = bounty?.product_files || bounty?.attachments
                if (!rawFiles) return null
                const files = Array.isArray(rawFiles) ? rawFiles : [rawFiles]
                const validFiles = files.filter((f: any) => f && typeof f === 'object' && f.filename)
                if (validFiles.length === 0) return null
                return (
                  <div className="mb-6 border-b border-border pb-4">
                    <h4 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                      <Paperclip size={18} className="text-primary" />
                      Attached Files
                    </h4>
                    <div className="space-y-2">
                      {validFiles.map((file: any, index: number) => (
                        <div
                          key={file.id || index}
                          className="flex items-center gap-3 p-3 bg-primary/10 rounded-lg hover:bg-primary/15 transition-colors"
                        >
                          <span className="text-xl flex-shrink-0">{getFileIcon(file.filename)}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">{file.filename}</p>
                            {file.filesize && (
                              <p className="text-xs text-muted-foreground">{(file.filesize / 1024).toFixed(1)} KB</p>
                            )}
                          </div>
                          <button
                            onClick={() => downloadFile(file.filename, file.filename)}
                            className="px-3 py-1.5 bg-primary text-primary-foreground text-sm rounded-lg hover:bg-primary/90 transition-colors flex items-center gap-1.5 flex-shrink-0"
                          >
                            <Download size={14} />
                            Download
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })()}

              <div className="text-foreground/90 pt-1 max-w-none" style={{ wordBreak: 'break-word', overflowWrap: 'break-word' }}>
                <ReactMarkdown
                  components={{
                    h1: ({ children }) => <h1 className="text-xl font-bold text-foreground mt-4 mb-2 leading-tight">{children}</h1>,
                    h2: ({ children }) => <h2 className="text-lg font-semibold text-foreground mt-4 mb-2 leading-tight">{children}</h2>,
                    h3: ({ children }) => <h3 className="text-base font-semibold text-primary mt-3 mb-1 leading-tight">{children}</h3>,
                    p: ({ children }) => <p className="text-sm text-foreground/90 leading-6 mb-2">{children}</p>,
                    ul: ({ children }) => <ul className="list-disc list-outside pl-5 mb-2 space-y-1">{children}</ul>,
                    ol: ({ children }) => <ol className="list-decimal list-outside pl-5 mb-2 space-y-1">{children}</ol>,
                    li: ({ children }) => <li className="text-sm text-foreground/90 leading-6">{children}</li>,
                    strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
                    a: ({ href, children }) => (
                      <a href={href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        {children as ReactNode}
                      </a>
                    ),
                  }}
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                >
                  {typeof bounty?.content === 'string' ? bounty.content : 'No content available'}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'applicants' && (
          <div className="relative h-full">
            <div className="sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border py-2.5 md:px-4 text-foreground w-full flex justify-between items-center z-10">
              <div>
                {selectedApplicant || viewChat || chatOpen ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={goBack}
                      className="p-1 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
                    >
                      <ArrowLeft size={18} />
                    </button>
                    <div className="w-7 h-7 flex items-center justify-center rounded-full bg-primary/15 text-primary border border-primary/20 font-semibold text-xs">
                      {(isOwner || isAdmin) ? (
                        selectedApplicant?.userImage ? (
                          <Image alt="User Avatar" width={28} height={28} src={selectedApplicant.userImage} className="rounded-full w-7 h-7 object-cover" />
                        ) : (
                          selectedApplicant?.userName?.charAt(0)
                        )
                      ) : bounty.user?.profileImage?.url ? (
                        <Image alt="User Avatar" width={40} height={40} src={bounty.user.profileImage.url} className="rounded-full w-7 h-7 object-cover" />
                      ) : (
                        bounty.user?.user_name?.charAt(0)
                      )}
                    </div>
                    <span className="text-sm font-semibold text-foreground">{getChatHeaderName()}</span>
                  </div>
                ) : (
                  <h3 className="text-sm font-semibold text-foreground">{(isOwner || isAdmin) ? 'Applicants' : 'Discussion'}</h3>
                )}
              </div>
              <div className="flex items-center gap-2">
                {viewChat && chatRoomId && (
                  <button
                    onClick={refreshChat}
                    className="p-1 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
                    disabled={loading}
                  >
                    <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                  </button>
                )}
                <button
                  className="p-1 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
                  onClick={() => setMaximized(!maximized)}
                >
                  {maximized ? <Minimize size={18} /> : <Maximize size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-4 text-destructive bg-destructive/10 rounded-lg mx-4 mt-2">{error}</div>
            )}

            {!selectedApplicant ? (
              <div className="h-[460px] overflow-y-auto">
                {(bounty.applicants || []).length === 0 ? (
                  <div className="p-6 text-center flex flex-col items-center justify-center h-full">
                    <UserIcon size={48} className="text-muted-foreground mb-4" />
                    <p className="text-foreground text-xl font-semibold mb-2">No applicants yet</p>
                    <p className="text-muted-foreground text-sm">Be the first to apply for this bounty!</p>
                  </div>
                ) : (isOwner || isAdmin) ? (
                  <div>
                    {/* Admin escalation alert banner */}
                    {isAdmin && pendingEscalations.length > 0 && (
                      <div className="mx-3 mt-3 p-3 rounded-xl bg-status-warning/10 border border-status-warning/30 flex items-start gap-3">
                        <ShieldAlert size={18} className="text-status-warning shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-status-warning">
                            {pendingEscalations.length} Pending Escalation{pendingEscalations.length !== 1 ? 's' : ''}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">
                            {pendingEscalations.length === 1
                              ? `${pendingEscalations[0].applicantUserName || 'An applicant'} reported unreleased rewards.`
                              : `Multiple applicants reported unreleased rewards.`}
                          </p>
                        </div>
                      </div>
                    )}
                    <ApplicantList
                      applicants={bounty.applicants || []}
                      isValidId={isValidId}
                      setError={setError}
                      setSelectedApplicant={setSelectedApplicant}
                      setViewChat={setViewChat}
                      setChatOpen={setChatOpen}
                      unreadCounts={unreadCounts}
                    />
                    <BountyReward bounty={bounty} isAdmin={isAdmin} />
                  </div>
                ) : isApprovedApplicant ? (
                  <div className="md:p-3 space-y-2">
                    {(bounty.applicants || [])
                      .filter((app: Applicant) => app.userId === user?.id)
                      .map((applicant: Applicant) => (
                        <button
                          key={applicant.userId}
                          className="w-full text-left rounded-xl border border-border/60 bg-card hover:bg-accent/40 transition-all duration-200 group overflow-hidden"
                          onClick={() => {
                            if (!isValidId(applicant.userId)) { setError('Invalid applicant user ID'); return }
                            // Mark all as read when opening the chat
                            if (chatPreview?.roomId) markAsRead(chatPreview.roomId)
                            setSelectedApplicant(applicant)
                            setViewChat(true)
                            setChatOpen(applicant.applicantStatus === 'approved')
                          }}
                        >
                          {/* Top row */}
                          <div className="flex items-center gap-3 md:px-4 pt-3 pb-2">
                            <div className="relative shrink-0">
                              <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-primary/30 flex items-center justify-center bg-primary/10 text-primary font-semibold text-base">
                                {bounty.user?.profileImage?.url ? (
                                  <Image alt="Owner" width={44} height={44} src={bounty.user.profileImage.url} className="w-11 h-11 object-cover" />
                                ) : (
                                  <span>{bounty.user?.user_name?.charAt(0)?.toUpperCase() || 'B'}</span>
                                )}
                              </div>
                              {/* Online/active dot */}
                              <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-status-success border-2 border-card" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-semibold text-sm text-foreground truncate">
                                  {bounty.user?.user_name || 'Bounty Owner'}
                                </p>
                                <span className="shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-status-success/15 text-status-success border border-status-success/25">
                                  Approved ✓
                                </span>
                              </div>
                              <p className="text-xs text-muted-foreground">Bounty Owner</p>
                            </div>
                            {/* Message count badge */}
                            <div className="shrink-0 flex flex-col items-end gap-1">
                              {chatPreview && chatPreview.messageCount > 0 ? (
                                <span className="flex items-center justify-center text-[11px] font-bold bg-primary text-primary-foreground rounded-full h-5 min-w-5 px-1.5">
                                  {chatPreview.messageCount > 99 ? '99+' : chatPreview.messageCount}
                                </span>
                              ) : (
                                <MessageCircleIcon size={18} className="text-primary" />
                              )}
                              {chatPreview?.lastMessageTime && (
                                <span className="text-[10px] text-muted-foreground/70">
                                  {chatPreview.lastMessageTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}
                                </span>
                              )}
                            </div>
                          </div>
                          {/* Last message preview */}
                          <div className="md:px-4 pb-3">
                            {chatPreview?.lastMessage ? (
                              <p className="text-xs text-muted-foreground truncate bg-muted/40 rounded-lg py-1.5">
                                {chatPreview.lastMessage}
                              </p>
                            ) : (
                              <p className="text-xs text-muted-foreground/60 italic px-1">
                                Tap to open chat with the bounty owner →
                              </p>
                            )}
                          </div>
                        </button>
                      ))}
                  </div>
                ) : (
                  <div className="p-6 text-center flex flex-col items-center justify-center h-full">
                    <UserIcon size={40} className="text-muted-foreground mb-4" />
                    <p className="text-foreground text-lg mb-2">
                      {(bounty.applicants || []).length > 0 ? 'Only users with Approved proposals can discuss' : 'No applicants yet'}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {(bounty.applicants || []).length > 0 ? 'Apply to join the discussion' : ''}
                    </p>
                  </div>
                )}

                {/* ── Escalation section for approved applicant (below chat list) ── */}
                {isApprovedApplicant && !selectedApplicant && (
                  <div className="px-3 pb-3">
                    {canEscalate && !alreadyEscalated && !escalationSubmitted && (
                      <button
                        onClick={() => setIsEscalating(true)}
                        className="w-full mt-2 p-3 rounded-xl border border-status-warning/30 bg-status-warning/5 hover:bg-status-warning/10 text-sm text-status-warning font-medium transition-colors flex items-center gap-2"
                      >
                        <Flag size={15} className="shrink-0" />
                        Owner hasn&apos;t released rewards? Report to admin
                      </button>
                    )}
                    {(alreadyEscalated || escalationSubmitted) && (
                      <div className="w-full mt-2 p-3 rounded-xl border border-status-success/30 bg-status-success/5 flex items-center gap-2">
                        <CheckCircle size={15} className="text-status-success shrink-0" />
                        <p className="text-sm text-status-success">Escalation submitted. Admins have been notified.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className={`relative ${maximized ? 'h-full' : 'h-[460px]'}`}>
                {loading && !isUploading && (
                  <div className="absolute inset-0 flex items-center justify-center z-10 bg-card/50">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                )}

                {(chatOpen || (selectedApplicant.applicantStatus === 'approved' && selectedApplicant.userId === user?.id)) && (
                  <div className="flex-1 rounded h-full">
                    <div className="flex border-b border-border/60 bg-card/80 backdrop-blur-sm sticky top-0 z-10">
                      <button
                        onClick={() => setShowFinalSubmission(false)}
                        className={`flex-1 py-2.5 text-center text-xs font-semibold tracking-wide uppercase transition-all duration-200 border-b-2 ${
                          !showFinalSubmission
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-accent/40'
                        }`}
                      >
                        Chat
                      </button>
                      <button
                        onClick={() => {
                          setShowFinalSubmission(true)
                          markSubmissionsSeen(
                            selectedApplicant.userId,
                            selectedApplicant.finalSubmissions?.length ?? 0,
                          )
                        }}
                        className={`flex-1 py-2.5 text-center text-xs font-semibold tracking-wide uppercase transition-all duration-200 border-b-2 ${
                          showFinalSubmission
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-accent/40'
                        }`}
                      >
                        Final Submission
                        {getUnseenSubmissionCount(selectedApplicant) > 0 ? (
                          <span className="ml-2 inline-flex items-center justify-center w-4 h-4 text-[10px] font-bold bg-primary text-primary-foreground rounded-full">
                            {getUnseenSubmissionCount(selectedApplicant)}
                          </span>
                        ) : null}
                      </button>
                    </div>

                    <div
                      ref={chatContainerRef}
                      className={`chat-container space-y-3 py-3 overflow-auto no-scrollbar ${
                        maximized ? 'h-[calc(100vh-160px)]' : 'h-[405px]'
                      } pb-7`}
                    >
                      {showFinalSubmission ? (
                        <div className="h-full flex flex-col">
                          <div className="flex-1 overflow-y-auto">{renderFinalSubmissions()}</div>

                          {!isOwner && (
                            <div className="absolute bottom-0 w-full px-3 pt-2 pb-4 bg-card/95 backdrop-blur-md">
                              {/* File preview chip */}
                              {finalSubmissionPreview && (
                                <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-2 rounded-xl mb-2">
                                  <button onClick={clearFinalSubmissionPreview} className="p-1 hover:bg-primary/20 rounded-full transition-colors shrink-0">
                                    <X size={14} className="text-muted-foreground" />
                                  </button>
                                  <File size={14} className="text-primary shrink-0" />
                                  <span className="text-xs text-foreground truncate">{finalSubmissionPreview.filename}</span>
                                </div>
                              )}
                              {/* Input row — same pill style as chat bar */}
                              <div className="flex items-center gap-2 bg-muted/60 border border-border/70 rounded-2xl px-2 py-1 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 transition-all duration-200">
                                {/* Attach */}
                                <button
                                  onClick={() => finalSubmissionInputRef.current?.click()}
                                  className="cursor-pointer p-1.5 rounded-xl transition-all duration-200 flex items-center justify-center hover:bg-accent disabled:opacity-40 shrink-0"
                                  disabled={loading || isUploading || (selectedApplicant?.finalSubmissions?.length || 0) >= 1 || bounty.status === 'completed'}
                                >
                                  <Paperclip size={18} className="text-muted-foreground" />
                                  <input
                                    id="final-submission-upload"
                                    type="file"
                                    className="hidden"
                                    onChange={handleFinalSubmissionSelect}
                                    ref={finalSubmissionInputRef}
                                    accept=".pdf,.txt,.doc,.docx,.zip"
                                    disabled={(selectedApplicant?.finalSubmissions?.length || 0) >= 1 || bounty.status === 'completed'}
                                  />
                                </button>
                                {/* Submission counter */}
                                <span className="flex-1 py-2 text-sm text-muted-foreground/60 select-none">
                                  {selectedApplicant.finalSubmissions?.length || 0}/1 submissions
                                  {(selectedApplicant.finalSubmissions?.length || 0) >= 1 && (
                                    <span className="ml-2 text-status-warning text-xs">(limit reached)</span>
                                  )}
                                </span>
                                {/* Submit button */}
                                <div className="relative group shrink-0">
                                  <button
                                    onClick={handleSendFinalSubmission}
                                    className="h-8 px-4 flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm"
                                    disabled={loading || isUploading || !finalSubmissionPreview || (selectedApplicant.finalSubmissions?.length || 0) >= 1}
                                  >
                                    {isUploading ? (
                                      <div className="flex space-x-0.5">
                                        {[0, 150, 300].map((delay) => (
                                          <div key={delay} className="w-1.5 h-1.5 bg-primary-foreground rounded-full animate-pulse" style={{ animationDelay: `${delay}ms` }} />
                                        ))}
                                      </div>
                                    ) : (
                                      <>
                                        Submit
                                        {(selectedApplicant.finalSubmissions?.length || 0) >= 1 && (
                                          <AlertCircle size={13} className="text-status-warning" />
                                        )}
                                      </>
                                    )}
                                  </button>
                                  {/* Tooltip */}
                                  <div className="absolute hidden group-hover:block bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs bg-popover text-popover-foreground border border-border rounded whitespace-nowrap pointer-events-none">
                                    1 submission allowed
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <>
                          <div className="flex-1 bg-transparent md:px-6 rounded h-full">
                            <div
                              ref={chatContainerRef}
                              className={`chat-container space-y-3 py-3 pb-16 ${
                                maximized ? 'h-[calc(100vh-160px)] pb-16' : 'h-[405px]'
                              } overflow-auto no-scrollbar`}
                            >
                              {isLoadingMore && (
                                <div className="flex justify-center py-2">
                                  <Loader2 className="animate-spin h-5 w-5 text-muted-foreground" />
                                </div>
                              )}

                              {messages.map((message) => {
                                const isOwnMessage = message.sender === user?.id
                                const timeStr = message.timestamp instanceof Date && !isNaN(message.timestamp.getTime())
                                  ? message.timestamp.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })
                                  : ''
                                const hasTextContent = (!message.media || !(message.content?.trim().startsWith('[media]') && message.content.trim().replace(/\s/g, '').toLowerCase().includes((message.media?.filename || '').replace(/\s/g, '').toLowerCase()))) && !!message.content
                                return (
                                  <div key={message.id} className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-1.5 px-1`}>
                                    <div
                                      className={`relative w-fit max-w-[72%] px-3 py-2 rounded-2xl text-sm shadow-sm ${
                                        isOwnMessage
                                          ? 'bg-primary text-primary-foreground rounded-br-sm'
                                          : 'bg-muted text-foreground rounded-bl-sm border border-border/50'
                                      }`}
                                    >
                                      {renderFileContent(message)}
                                      {/* Text + inline timestamp, WhatsApp-style */}
                                      {hasTextContent && (
                                        <span className="leading-relaxed break-words">
                                          {message.content}
                                          {/* invisible spacer — just wide enough for the timestamp */}
                                          <span className="inline-block w-[38px]" aria-hidden="true" />
                                        </span>
                                      )}
                                      {/* Timestamp pinned to bottom-right inside the bubble */}
                                      {timeStr && (
                                        <span
                                          className={`absolute bottom-1.5 right-2 text-[10px] leading-none select-none ${
                                            isOwnMessage ? 'text-primary-foreground/60' : 'text-muted-foreground/60'
                                          }`}
                                        >
                                          {timeStr}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                )
                              })}
                            </div>
                          </div>

                          <div className="absolute bottom-0 w-full md:px-3 pt-2 pb-4 bg-card/95 backdrop-blur-md">
                            {filePreview && (
                              <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-2 rounded-xl mb-2">
                                <button onClick={clearFilePreview} className="p-1 hover:bg-primary/20 rounded-full transition-colors shrink-0">
                                  <X size={14} className="text-muted-foreground" />
                                </button>
                                {filePreview.type === 'image' ? (
                                  <Image src={filePreview.url} alt="Preview" className="h-10 w-10 object-cover rounded-lg" width={40} height={40} />
                                ) : (
                                  <div className="flex items-center gap-2 min-w-0">
                                    <File size={14} className="text-primary shrink-0" />
                                    <span className="text-xs text-foreground truncate">{filePreview.filename}</span>
                                  </div>
                                )}
                              </div>
                            )}
                            <div className="flex items-center gap-2 bg-muted/60 border border-border/70 rounded-2xl px-2 py-1 focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20 transition-all duration-200">
                              {/* Attachment — only locked during actual file upload */}
                              <button
                                onClick={() => fileInputRef.current?.click()}
                                className="cursor-pointer p-1.5 rounded-xl transition-all duration-200 flex items-center justify-center hover:bg-accent disabled:opacity-40 shrink-0"
                                disabled={isUploading}
                              >
                                <Paperclip size={18} className="text-muted-foreground" />
                                <input id="file-upload" type="file" className="hidden" onChange={handleFileSelect} ref={fileInputRef} accept="image/*,.pdf,.txt,.doc,.docx" />
                              </button>
                              {/* Input — never blocked for text; locked only during file upload */}
                              <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Type your message..."
                                className="flex-1 py-2 bg-transparent text-sm text-foreground placeholder-muted-foreground/60 focus:outline-none"
                                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage() } }}
                                disabled={isUploading}
                              />
                              {/* Send — shows upload spinner only during file upload */}
                              <button
                                onClick={handleSendMessage}
                                className="shrink-0 w-8 h-8 flex items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm"
                                disabled={isUploading || (!newMessage.trim() && !filePreview)}
                              >
                                {isUploading ? (
                                  <div className="flex space-x-0.5">
                                    {[0, 150, 300].map((delay) => (
                                      <div key={delay} className="w-1.5 h-1.5 bg-primary-foreground rounded-full animate-pulse" style={{ animationDelay: `${delay}ms` }} />
                                    ))}
                                  </div>
                                ) : (
                                  <Send size={15} />
                                )}
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {!chatOpen && !(selectedApplicant.applicantStatus === 'approved' && selectedApplicant.userId === user?.id) && (
                  <ApplicantProposalCard isOwner={isOwner} selectedApplicant={selectedApplicant} bounty={bounty} />
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Escalation modal ────────────────────────────────────────────────── */}
      {isEscalating && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50 p-4">
          <div className="bg-card border border-border rounded-2xl shadow-xl w-full max-w-md p-5 sm:p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                <ShieldAlert size={18} className="text-status-warning" />
                Report Unreleased Reward
              </h2>
              <button
                onClick={() => { setIsEscalating(false); setEscalationMessage('') }}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            {/* Description */}
            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
              If the bounty owner hasn&apos;t released your reward after the deadline, you can escalate to our admin team. They will review your case and take action.
            </p>
            {/* Message textarea */}
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
              Message <span className="font-normal">(optional)</span>
            </label>
            <textarea
              className="w-full h-28 p-3 border border-border rounded-xl resize-none bg-background text-foreground text-sm placeholder-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
              placeholder="Describe your situation or any additional context..."
              value={escalationMessage}
              onChange={(e) => setEscalationMessage(e.target.value)}
              maxLength={500}
              disabled={escalationSubmitting}
            />
            <p className="text-xs text-muted-foreground text-right mt-1 mb-4">{escalationMessage.length}/500</p>
            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => { setIsEscalating(false); setEscalationMessage('') }}
                className="flex-1 h-10 border border-border text-muted-foreground rounded-xl hover:bg-accent transition-all text-sm disabled:opacity-50"
                disabled={escalationSubmitting}
              >
                Cancel
              </button>
              <button
                onClick={handleEscalate}
                className="flex-1 h-10 bg-status-warning/90 hover:bg-status-warning text-status-warning-fg rounded-xl text-sm font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                disabled={escalationSubmitting}
              >
                {escalationSubmitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Flag size={14} />
                    Submit Escalation
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {previewImage && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={closePreview}>
          <div className="relative max-w-full max-h-full" onClick={(e) => e.stopPropagation()}>
            <img src={previewImage} alt="Preview" className="max-w-[90vw] max-h-[90vh] object-contain" loading="lazy" />
            <button onClick={closePreview} className="absolute top-2 right-2 bg-destructive text-white rounded-full p-2 z-10 shadow-sm hover:bg-destructive/80 transition-colors">
              <XIcon size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ApplicationTabs
