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
  Calendar,
  FileText,
  FileSpreadsheet,
  Presentation,
  FileArchive,
} from 'lucide-react'
import React, { useState, useEffect, useRef, useCallback } from 'react'
import { getProfileImageUrl } from '@/lib/utils'
import BountyRichText from '@/components/bountysteps/BountyRichText'
import ApplicantProposalCard from './applicantPropsalCard'
import BountyMilestones from '@/components/bountysteps/BountyMilestones'
import BountyReward from '@/components/bountysteps/bountyReward'
import axios from 'axios'
import { toast } from 'sonner'
import Image from 'next/image'
import { Button } from '../ui/button'
import ApplicantList from './appliCantlist'
import { useBountyTracking } from '@/hooks/useBountyTracking'
import { useRouter } from 'next/navigation'
import type { UploadResult } from '@/lib/utils/presignedUpload'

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
  // No 'withdrawn' status — withdrawing is only offered while pending, and it deletes the
  // applicant entry outright (see withdrawApplication.ts), so this view never has to
  // distinguish a withdrawn applicant from one who never applied.
  applicantStatus: 'pending' | 'approved' | 'rejected'
  finalSubmissions?: Array<{
    file: any
    submittedAt: string
    notes?: string
    status?: string
    phaseNumber?: number
    acceptedAt?: string
    filename?: string
    url?: string
    rejectionReason?: string
  }>
  relatedFile?: string[]
}

type FinalSubmission = NonNullable<Applicant['finalSubmissions']>[number]

// Chat images display at a few hundred px; anything larger is bytes the viewer never sees.
const CHAT_IMAGE_MAX_DIMENSION = 1600

// Fixed alternating widths/alignments/heights so the loading state reads as chat
// bubbles rather than a generic block — mirrors the real message bubble shape below.
// Bottom-anchored in the render (justify-end) since that's where real messages land.
const CHAT_SKELETON_ROWS: Array<{ align: 'start' | 'end'; width: string; lines?: 2 }> = [
  { align: 'start', width: 'w-1/3' },
  { align: 'end', width: 'w-2/5' },
  { align: 'start', width: 'w-3/5', lines: 2 },
  { align: 'start', width: 'w-1/4' },
  { align: 'end', width: 'w-1/2' },
  { align: 'start', width: 'w-2/5' },
  { align: 'end', width: 'w-3/5', lines: 2 },
  { align: 'start', width: 'w-1/2' },
  { align: 'end', width: 'w-1/3' },
  { align: 'start', width: 'w-2/5' },
]

const isSameCalendarDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()

// WhatsApp-style separator: "Today" / "Yesterday" / weekday name within the last week,
// otherwise a plain date — so a long-running thread stays scannable at a glance.
function formatDateSeparator(date: Date): string {
  const today = new Date()
  const diffDays = Math.round(
    (new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() -
      new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()) /
      86400000,
  )
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays > 1 && diffDays < 7) return date.toLocaleDateString([], { weekday: 'long' })
  return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
}

const ApplicationTabs: React.FC<BountyProps> = ({ bounty, user }) => {
  const router = useRouter()
  const isValidId = (id: any): boolean => typeof id === 'string' && /^[0-9a-fA-F]{24}$/.test(id)
  const isOwner = user && isValidId(user.id) && bounty?.user?.id && user.id === bounty.user.id
  const isAdmin = !!(user && (user as any).role === 'admin')
  const { submissionDecision, bountyEscalated, submissionCreated } = useBountyTracking()

  const [activeTab, setActiveTab] = useState<'description' | 'milestones' | 'attachments' | 'applicants'>('description')
  const tabBarRef = useRef<HTMLDivElement>(null)
  const isFirstTabRender = useRef(true)
  // Switching from a long Description to a short tab shrinks the page and strands the
  // reader far below the tabs — bring the tab bar back into view when it's off-screen.
  useEffect(() => {
    if (isFirstTabRender.current) { isFirstTabRender.current = false; return }
    const el = tabBarRef.current
    if (!el) return
    const top = el.getBoundingClientRect().top
    if (top < 80 || top > window.innerHeight) el.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [activeTab])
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
  const [uploadProgress, setUploadProgress] = useState(0)
  const [filePreview, setFilePreview] = useState<{
    type: 'image' | 'file'
    url: string
    file: File
    filename: string
    uploadedId?: string
    uploadError?: boolean
  } | null>(null)
  // Holds the in-flight background upload so Send can await the same request
  // instead of kicking off a duplicate one if it's clicked before upload finishes.
  const backgroundUploadRef = useRef<Promise<UploadResult> | null>(null)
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
  // Which submission that loadingType actually applies to — with per-milestone Accept/Reject
  // buttons now able to appear on screen simultaneously, a bare loadingType alone made EVERY
  // button across every milestone show "Accepting…" the moment any one of them was clicked.
  const [loadingSubmission, setLoadingSubmission] = useState<FinalSubmission | null>(null)
  const [initialLoadComplete, setInitialLoadComplete] = useState(false)
  const [showFinalSubmission, setShowFinalSubmission] = useState(false)
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [showRejectionPopup, setShowRejectionPopup] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  // Which submission Accept/Reject actually targets — a multi-milestone applicant can have
  // more than one 'pending' submission at once (e.g. Milestone 1's revision still undecided
  // when Milestone 2's work already came in), so "whichever's pending" is ambiguous. Set
  // explicitly by whichever milestone section's buttons were clicked.
  const [rejectionTarget, setRejectionTarget] = useState<FinalSubmission | null>(null)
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

  // ── Report-inactive-applicant state (creator's side of the dispute system) ─
  const [isReportingInactive, setIsReportingInactive] = useState(false)
  const [reportInactiveMessage, setReportInactiveMessage] = useState('')
  const [reportInactiveSubmitting, setReportInactiveSubmitting] = useState(false)
  const [reportInactiveSubmitted, setReportInactiveSubmitted] = useState(false)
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
          // Must await — otherwise this function's `finally` flips `loading` off
          // immediately, before the message list itself has actually loaded.
          await fetchMessages(data.chatRoom.id, 1, true)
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

  const downloadFile = async (fileName: string, displayFileName: string, fileUrl?: string) => {
    toast.loading('Downloading...')
    try {
      // Presigned uploads store `filename` as the raw R2 object key, which contains
      // slashes and 404s against /api/downloadUploadedFile/<name> (it expects a single
      // path segment). Route through the same proxy image downloads already use whenever
      // a URL is available — it's slash-safe because the URL is a query param, not a path
      // segment. Only fall back to the legacy path for older records with no stored URL.
      const response = fileUrl
        ? await fetch(`/api/download-proxy?url=${encodeURIComponent(fileUrl)}`)
        : await fetch(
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

  // Shared by the file-picker input and clipboard paste — both just hand off a File.
  const stageFileForChat = (file: File) => {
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
    // Upload right away, like ChatGPT/WhatsApp — by the time the user hits Send the
    // file is (usually) already sitting in the media collection, so sending is instant
    // instead of waiting for the upload to even start.
    startBackgroundUpload(file, isImage)
  }

  const startBackgroundUpload = (file: File, isImage: boolean) => {
    setIsUploading(true)
    setUploadProgress(0)
    const uploadPromise = (async () => {
      const { smartUpload } = await import('@/lib/utils/presignedUpload')
      const collection = isImage ? 'media' : 'product_files'
      // Chat images render a few hundred px wide, so a full-resolution phone photo is
      // orders of magnitude more data than the UI can ever show — and re-encoding it at
      // full size blocks the main thread before the upload even starts.
      const uploadData = await smartUpload(file, collection, setUploadProgress, isImage ? CHAT_IMAGE_MAX_DIMENSION : undefined)
      // Guard against the attachment having been swapped/cleared while this was in flight.
      setFilePreview((prev) => (prev && prev.file === file ? { ...prev, uploadedId: uploadData.id } : prev))
      return uploadData
    })()
    backgroundUploadRef.current = uploadPromise
    uploadPromise
      .catch(() => {
        setFilePreview((prev) => (prev && prev.file === file ? { ...prev, uploadError: true } : prev))
      })
      .finally(() => {
        setIsUploading(false)
        setUploadProgress(0)
        if (backgroundUploadRef.current === uploadPromise) backgroundUploadRef.current = null
      })
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    stageFileForChat(files[0])
  }

  // Pasting a copied image (e.g. a screenshot) into the message box should behave exactly
  // like picking it via the paperclip — same preview, same upload path.
  const handleMessageInputPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const items = e.clipboardData?.items
    if (!items) return
    for (let i = 0; i < items.length; i++) {
      const item = items[i]
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile()
        if (file) {
          e.preventDefault()
          stageFileForChat(file)
        }
        break
      }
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
    // Drop the reference so a stale/late-resolving upload isn't reused for whatever
    // gets attached next — it may still finish in the background, that's fine.
    backgroundUploadRef.current = null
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
    setError(null)

    // Capture before clearing the composer — clearFilePreview() nulls both.
    const stagedFile = filePreview
    const stagedBackgroundUpload = backgroundUploadRef.current

    // 1. Show it instantly, same as text messages — the local preview URL (data:
    // URL for images, object URL for files) renders immediately, no round trip.
    const tempId = `temp-${Date.now()}`
    const optimisticMessage: Message = {
      id: tempId,
      sender: user.id,
      content: textToSend?.trim() || '',
      timestamp: new Date(),
      ...(stagedFile.type === 'image'
        ? { media: { id: tempId, url: stagedFile.url, filename: stagedFile.filename } }
        : { file: { id: tempId, url: stagedFile.url, filename: stagedFile.filename } }),
    }
    setMessages(prev => [...prev, optimisticMessage])
    clearFilePreview()
    if (textToSend) setNewMessage('')

    // 2. Resolve the upload and send in the background — no loading spinner.
    try {
      let uploadedId: string
      if (stagedFile.uploadedId) {
        // Already finished uploading in the background while the user was still
        // typing/looking at the preview — send is instant, no upload UI at all.
        uploadedId = stagedFile.uploadedId
      } else if (stagedBackgroundUpload && !stagedFile.uploadError) {
        // Still in flight — piggyback on it instead of starting a duplicate upload.
        uploadedId = (await stagedBackgroundUpload).id
      } else {
        // No background upload running (or it failed) — upload now.
        setIsUploading(true)
        setUploadProgress(0)
        const { smartUpload } = await import('@/lib/utils/presignedUpload')
        const collection = stagedFile.type === 'image' ? 'media' : 'product_files'
        // Chat images render a few hundred px wide, so a full-resolution phone photo is
        // orders of magnitude more data than the UI can ever show — and re-encoding it at
        // full size blocks the main thread before the upload even starts.
        const uploadData = await smartUpload(
          stagedFile.file,
          collection,
          setUploadProgress,
          stagedFile.type === 'image' ? CHAT_IMAGE_MAX_DIMENSION : undefined,
        )
        uploadedId = uploadData.id
      }
      const messagePayload: any = {
        senderId: user.id,
        ...(stagedFile.type === 'image' && { mediaId: uploadedId }),
        ...(stagedFile.type === 'file' && { fileId: uploadedId }),
      }
      if (textToSend && textToSend.trim()) messagePayload.text = textToSend
      const messageResponse = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/message/${chatRoomId}/send`,
        { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(messagePayload), credentials: 'include' },
      )
      if (!messageResponse.ok) throw new Error('Failed to send message')
      // Replace the temp bubble with the real one — silent, no spinner (unlike
      // fetchMessages(..., true), which flips `loading` and spins the refresh icon).
      await silentRefresh(chatRoomId)
    } catch (err) {
      console.error('Error uploading file:', err)
      setError(err instanceof Error ? err.message : 'Failed to upload file')
      // Revert the optimistic bubble and restore the attachment so the user can retry.
      setMessages(prev => prev.filter(m => m.id !== tempId))
      setFilePreview(stagedFile)
      if (textToSend) setNewMessage(textToSend)
      toast.error('Message failed to send. Please try again.')
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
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
                  phaseNumber: activePhase,
                  filename: finalSubmissionPreview.filename,
                  url: uploadData.url,
                },
              ],
            }
          : null,
      )
      clearFinalSubmissionPreview()
      submissionCreated({
        bountyId: bounty.id,
        bountyTitle: bounty.title,
        submissionIndex: phaseSubmissionsUsed + 1,
      })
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
  // A withdrawal is only offered while pending and deletes the applicant entry outright
  // (withdrawApplication.ts), so there's no separate withdrawn-but-still-visible case to
  // account for here — approved is the only state with a chat room to view.
  const canViewOwnApplicantView = isApprovedApplicant

  // Shown in the report modal so the dispute is unambiguous, and used below to scope
  // escalation eligibility to the specific phase in dispute — moved ahead of the
  // escalation block since that block now needs disputedPhase.
  const sortedPhases = (Array.isArray(bounty.phases) ? [...bounty.phases] : []).sort(
    (a: any, b: any) => a.phaseNumber - b.phaseNumber,
  )
  const totalPhases = sortedPhases.length
  const disputedPhase = sortedPhases.find(
    (p: any) => p.status !== 'released' && p.status !== 'refunded',
  )
  // The phase work is currently delivered against — mirrors currentPhaseNumber() server-side.
  const activePhaseObj = disputedPhase ?? sortedPhases[totalPhases - 1]
  const activePhase = activePhaseObj?.phaseNumber ?? 1

  // ── Derived escalation data ─────────────────────────────────────────────────
  const pendingEscalations = isAdmin ? (bounty.escalations || []).filter((e: any) => e.status === 'pending') : []
  const myApplicantData = canViewOwnApplicantView
    ? (bounty.applicants || []).find((a: Applicant) => a.userId === user?.id)
    : null
  const allSubmissions = (myApplicantData?.finalSubmissions || []) as any[]
  const acceptedSubmissions = allSubmissions.filter((s: any) => s.status === 'accepted')
  const pendingSubmissions = allSubmissions.filter(
    (s: any) => s.status !== 'accepted' && s.status !== 'rejected',
  )
  // Mirrors escalateBounty.ts's 3 eligibility routes, each scoped to the disputed phase
  // exactly like the server (an early phase can sit unpaid long before the deadline, and
  // using the earliest-ever acceptance would let a later phase escalate immediately).
  const GRACE_MS = 7 * 24 * 60 * 60 * 1000
  const REVIEW_GRACE_MS = 14 * 24 * 60 * 60 * 1000
  const relevantAccepted = disputedPhase
    ? acceptedSubmissions.filter((s: any) => (s.phaseNumber ?? 1) === disputedPhase.phaseNumber)
    : acceptedSubmissions
  const relevantPending = disputedPhase
    ? pendingSubmissions.filter((s: any) => (s.phaseNumber ?? 1) === disputedPhase.phaseNumber)
    : pendingSubmissions
  const acceptedAtTimes = relevantAccepted
    .map((s: any) => (s.acceptedAt ? new Date(s.acceptedAt).getTime() : NaN))
    .filter((t: number) => Number.isFinite(t))
  const pendingAtTimes = relevantPending
    .map((s: any) => (s.submittedAt ? new Date(s.submittedAt).getTime() : NaN))
    .filter((t: number) => Number.isFinite(t))
  const acceptanceGracePassed =
    acceptedAtTimes.length > 0 && Date.now() - Math.min(...acceptedAtTimes) >= GRACE_MS
  const reviewGracePassed =
    pendingAtTimes.length > 0 && Date.now() - Math.min(...pendingAtTimes) >= REVIEW_GRACE_MS
  const deadlineGracePassed = bounty.completionDate
    ? Date.now() >= new Date(bounty.completionDate).getTime() + GRACE_MS
    : false
  // Fourth route, mirroring escalateBounty.ts: never-funded milestone, keyed off its own due date.
  const unfundedGracePassed = Boolean(
    disputedPhase?.status === 'pending' &&
      disputedPhase?.dueDate &&
      Date.now() >= new Date(disputedPhase.dueDate).getTime() + GRACE_MS,
  )
  const gracePeriodPassed =
    acceptanceGracePassed || reviewGracePassed || deadlineGracePassed || unfundedGracePassed

  // Mirrors resolveRevisionLimit() in bountyPhaseGuards.ts (backend) — the creator sets
  // this per phase (1-3, default 3), so it must be read from the phase, not hardcoded.
  // After the limit, the last submission is final — the creator reviews and releases.
  const SUBMISSIONS_PER_PHASE = (() => {
    const raw = Number(activePhaseObj?.revisionLimit)
    if (activePhaseObj?.revisionLimit == null || !Number.isFinite(raw)) return 3
    return Math.min(3, Math.max(1, Math.round(raw)))
  })()
  const phaseSubmissionCount = (a: Applicant | null) =>
    (a?.finalSubmissions || []).filter((s: any) => (s.phaseNumber ?? 1) === activePhase).length
  const phaseSubmissionsUsed = phaseSubmissionCount(selectedApplicant)
  // Progressive escrow: a milestone's joules are only locked when its turn comes. Mirrors
  // submitFinalWork.ts's server guard so nobody uploads work that isn't funded yet.
  // Keyed on disputedPhase, NOT activePhaseObj — once every phase is released/refunded,
  // disputedPhase is undefined but activePhaseObj still falls back to the last phase (for
  // its phaseNumber label only). That phase's status is 'released', not 'escrowed', which
  // made this read "not funded" forever on a fully-paid-out bounty.
  const phaseNotFunded = Boolean(disputedPhase && disputedPhase.status !== 'escrowed')
  const phaseSubmitLocked = phaseSubmissionsUsed >= SUBMISSIONS_PER_PHASE || phaseNotFunded

  // Mirrors escalateBounty.ts's own gates: withdrawn applicants are eligible too;
  // "must have submitted something" (not necessarily accepted — the reviewGracePassed
  // route covers a submission the creator never responded to); and "not already fully
  // paid out" checked per-phase when phased, or via rewardReleased for a legacy bounty.
  const allSettledOrPaid = totalPhases > 0 ? !disputedPhase : bounty.rewardReleased
  const canEscalate =
    canViewOwnApplicantView && allSubmissions.length > 0 && !allSettledOrPaid && gracePeriodPassed
  // Server blocks a second report only while one is still open.
  const alreadyEscalated = !!(
    bounty.myEscalation &&
    (bounty.myEscalation.status === 'pending' || bounty.myEscalation.status === 'in_review')
  )

  // ── Report-inactive-applicant eligibility (creator's side) — mirrors reportInactiveApplicant.ts ──
  const activePhaseFundedOrLegacy = totalPhases > 0 ? disputedPhase?.status === 'escrowed' : !bounty.rewardReleased
  const selectedApplicantHasLiveSubmission = (selectedApplicant?.finalSubmissions || []).some(
    (s: any) =>
      (totalPhases === 0 || (s.phaseNumber ?? 1) === activePhase) &&
      (s.status === 'pending' || s.status === 'accepted' || !s.status),
  )
  const inactiveDeadlineSource = totalPhases > 0 ? disputedPhase?.dueDate || bounty.completionDate : bounty.completionDate
  const inactiveGracePassed = Boolean(
    inactiveDeadlineSource && Date.now() >= new Date(inactiveDeadlineSource).getTime() + GRACE_MS,
  )
  const canReportInactive = Boolean(
    isOwner &&
      selectedApplicant &&
      selectedApplicant.applicantStatus === 'approved' &&
      activePhaseFundedOrLegacy &&
      !selectedApplicantHasLiveSubmission &&
      inactiveGracePassed,
  )
  const alreadyReportedInactive = !!(bounty.escalations || []).some(
    (e: any) =>
      (e.reporterRole || 'applicant') === 'creator' &&
      e.applicantUserId === selectedApplicant?.userId &&
      (e.phaseNumber ?? null) === (totalPhases > 0 ? activePhase : null) &&
      (e.status === 'pending' || e.status === 'in_review'),
  )

  // Scoped to a specific applicant, unlike escalation's single "my own dispute" state.
  useEffect(() => {
    setReportInactiveSubmitted(false)
    setReportInactiveMessage('')
  }, [selectedApplicant?.userId])

  const handleReportInactive = async () => {
    if (reportInactiveSubmitting || !selectedApplicant) return
    try {
      setReportInactiveSubmitting(true)
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${bounty.id}/report-inactive-applicant`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ applicantId: selectedApplicant.userId, message: reportInactiveMessage }),
        },
      )
      const data = await response.json()
      if (data.success) {
        setReportInactiveSubmitted(true)
        setIsReportingInactive(false)
        setReportInactiveMessage('')
        toast.success('Report submitted. Admins will review and respond.')
      } else {
        toast.error(data.message || 'Failed to submit report.')
      }
    } catch {
      toast.error('Failed to submit report.')
    } finally {
      setReportInactiveSubmitting(false)
    }
  }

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
          phaseNumber: disputedPhase?.phaseNumber,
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

  // Withdrawal is applied from ApplyBounty.tsx, not here — it's only offered while pending,
  // before this chat/approved view is ever reachable (createChatRoomOnAccept only fires on
  // approval, and withdrawApplication.ts only allows withdrawing a still-pending application).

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
    if (!canViewOwnApplicantView || !user?.id || !bounty?.id) return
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
  }, [canViewOwnApplicantView, user?.id, bounty?.id])

  const getChatHeaderName = () => {
    if (!selectedApplicant) return ''
    return (isOwner || isAdmin) ? selectedApplicant.userName : bounty.user?.user_name || 'Bounty Owner'
  }

  const closePreview = (e: React.MouseEvent) => {
    e.stopPropagation()
    setPreviewImage(null)
  }

  // ChatGPT-style: attachments render on their own, no colored bubble wrapped around
  // them — only text gets a bubble. So this now carries its own background/timestamp
  // instead of inheriting it from a parent bubble div.
  const renderFileContent = (message: Message, isOwnMessage: boolean, timeStr: string) => {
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
        toast.error('Failed to download attachment')
      } finally {
        setDownloadingUrl(null)
      }
    }

    if (message.media) {
      return (
        <div className="max-w-[280px] sm:max-w-xs">
          {/* Clicking the image opens fullscreen */}
          <div
            className="relative group overflow-hidden rounded-2xl cursor-pointer shadow-sm"
            onClick={() => setPreviewImage(message.media!.url)}
          >
            <img
              src={message.media.url}
              alt={message.media.filename}
              className="block w-full h-auto max-h-80 object-cover transition-transform group-hover:scale-[1.02]"
              loading="lazy"
              draggable={false}
            />
            {/* Bottom gradient carries the timestamp + (on hover) the download button */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent flex items-end justify-between p-2">
              {timeStr && (
                <span className="text-[10px] leading-none text-white/85 select-none">{timeStr}</span>
              )}
              <button
                onClick={(e) => handleDownload(e, message.media!.url, message.media!.filename)}
                disabled={downloadingUrl === message.media!.url}
                className={`ml-auto inline-flex items-center justify-center rounded-md p-1.5 bg-black/40 hover:bg-black/60 transition-colors shadow-sm disabled:cursor-not-allowed opacity-0 group-hover:opacity-100 ${
                  downloadingUrl === message.media!.url ? 'opacity-100' : ''
                }`}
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
      // Presigned uploads store `filename` as the R2 object key, which contains slashes and
      // breaks /api/downloadUploadedFile/<name> with a 404. Go through the same proxy the
      // images already use, keyed on the public URL.
      const rawName = message.file.filename || 'file'
      const displayName = rawName.split('/').pop() || rawName
      const isDownloading = downloadingUrl === message.file.url
      return (
        <div
          onClick={(e) => !isDownloading && handleDownload(e, message.file!.url, displayName)}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-2xl border cursor-pointer max-w-[280px] sm:max-w-xs shadow-sm transition-colors ${
            isOwnMessage
              ? 'bg-secondary text-secondary-foreground border-transparent hover:bg-secondary/80'
              : 'bg-accent text-foreground border-border/50 hover:bg-accent/80'
          }`}
          title={displayName}
        >
          <File size={16} className="flex-shrink-0 opacity-80" />
          <span className="text-sm truncate max-w-[160px]">{displayName}</span>
          <span className="ml-auto p-1 rounded shrink-0" aria-hidden="true">
            {isDownloading
              ? <Loader2 size={15} className="animate-spin opacity-90" />
              : <Download size={15} className="opacity-80" />}
          </span>
          {timeStr && (
            <span className={`text-[10px] leading-none select-none shrink-0 ${isOwnMessage ? 'text-secondary-foreground/60' : 'text-muted-foreground/60'}`}>
              {timeStr}
            </span>
          )}
        </div>
      )
    }
    return null
  }

  const renderChatSkeleton = () => (
    // Bottom-anchored (justify-end) and h-full so it fills the same space real
    // messages will occupy, instead of a handful of bubbles floating at the top
    // of a tall fullscreen panel with empty space below.
    <div className="flex h-full flex-col justify-end gap-3 px-1 py-1 animate-pulse">
      {CHAT_SKELETON_ROWS.map((row, i) => (
        <div key={i} className={`flex ${row.align === 'end' ? 'justify-end' : 'justify-start'}`}>
          <div
            // bg-muted resolves to the same color as this overlay's bg-card in the
            // current theme, so it was invisible — use foreground at low opacity instead.
            className={`${row.lines === 2 ? 'h-14' : 'h-9'} ${row.width} max-w-[72%] rounded-2xl bg-foreground/10 ${
              row.align === 'end' ? 'rounded-br-sm' : 'rounded-bl-sm'
            }`}
          />
        </div>
      ))}
    </div>
  )

  const renderFinalSubmissions = () => {
    if (!selectedApplicant?.finalSubmissions?.length) {
      return (
        <div className="p-2.5 sm:p-4 text-center">
          <p className="text-muted-foreground">No final submissions yet</p>
          {canReportInactive && !alreadyReportedInactive && !reportInactiveSubmitted && (
            <button
              onClick={() => setIsReportingInactive(true)}
              className="mt-3 inline-flex items-center gap-1.5 h-8 px-4 bg-status-danger/15 hover:bg-status-danger border border-status-danger/40 hover:border-status-danger text-status-danger hover:text-status-danger-fg text-sm font-semibold rounded-xl transition-all duration-200"
            >
              <Flag size={14} />
              Report Inactive Applicant
            </button>
          )}
          {(alreadyReportedInactive || reportInactiveSubmitted) && (
            <p className="mt-3 text-xs text-muted-foreground">Report filed — admins will review and respond.</p>
          )}
        </div>
      )
    }
    // A submission card, unchanged from before — just factored out so it can be rendered
    // either flat (single-milestone bounty) or grouped under a milestone section header
    // (multi-milestone), instead of duplicating this markup for both cases.
    const renderSubmissionCard = (submission: typeof selectedApplicant.finalSubmissions[number], index: number) => (
      <React.Fragment key={`${submission.file}-${index}`}>
        <div className="flex items-start gap-2.5 sm:gap-3 p-2.5 sm:p-4 bg-muted/30 border border-border/60 rounded-xl">
          {/* File icon */}
          <div className="mt-0.5 shrink-0 w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg bg-primary/15 border border-primary/20">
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
                  submission.url || submission.file?.url,
                )
              }
              className="shrink-0 h-8 px-2.5 sm:px-3 bg-primary/90 hover:bg-primary text-primary-foreground text-xs font-semibold rounded-lg transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm"
            >
              Download
            </Button>
          )}
        </div>

        {submission.status === 'rejected' && submission?.rejectionReason && (
          <div className="flex items-start gap-2 px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl bg-status-danger/8 border border-status-danger/20 text-sm">
            <span className="text-status-danger shrink-0 mt-0.5">✕</span>
            <p className="text-status-danger/90">
              <span className="font-semibold text-status-danger">Rejection Reason: </span>
              {submission.rejectionReason}
            </p>
          </div>
        )}
      </React.Fragment>
    )

    // Accept/Reject for ONE specific submission, passed explicitly — never re-derived via a
    // blind "whichever's pending" search, which broke the moment an applicant had more than
    // one milestone's work pending review at once (a same-owner double-check earlier caught
    // the cross-applicant version of this same class of bug; this is the same fix applied to
    // the cross-milestone case within a single applicant).
    const renderDecisionButtons = (target: FinalSubmission) => {
      // Scoped to THIS button pair only — a different milestone's action in flight must
      // never grey out or relabel a card it has nothing to do with.
      const isThisTarget = loadingSubmission === target
      const busy = isThisTarget && (loadingType === 'accepted' || loadingType === 'rejected')
      return (
        <div className="flex gap-2.5 justify-end pt-1">
          <button
            onClick={() => handleStatusChange('accepted', target)}
            className="h-8 px-4 flex items-center gap-1.5 bg-status-success hover:bg-status-success/90 text-status-success-fg text-sm font-semibold rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            disabled={busy}
          >
            {isThisTarget && loadingType === 'accepted' ? 'Accepting…' : 'Accept'}
          </button>
          <button
            onClick={() => { setRejectionTarget(target); setShowRejectionPopup(true) }}
            className="h-8 px-4 flex items-center gap-1.5 bg-status-danger/15 hover:bg-status-danger border border-status-danger/40 hover:border-status-danger text-status-danger hover:text-status-danger-fg text-sm font-semibold rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            disabled={busy}
          >
            {isThisTarget && loadingType === 'rejected' ? 'Rejecting…' : 'Reject'}
          </button>
        </div>
      )
    }

    // Grouped by milestone so a multi-phase bounty never mixes work from different
    // milestones in one unlabelled scroll — same data, same cards, just sectioned. A
    // single-milestone bounty has nothing to disambiguate, so it stays a flat list.
    let submissionsBody: React.ReactNode
    if (totalPhases > 1) {
      const groups = new Map<number, Array<{ submission: FinalSubmission; index: number }>>()
      selectedApplicant.finalSubmissions.forEach((submission, index) => {
        const phase = submission.phaseNumber ?? 1
        if (!groups.has(phase)) groups.set(phase, [])
        groups.get(phase)!.push({ submission, index })
      })
      const sortedGroups = Array.from(groups.entries()).sort(([a], [b]) => a - b)
      submissionsBody = (
        <div className="space-y-4 sm:space-y-5">
          {sortedGroups.map(([phaseNumber, items]) => {
            // Buttons live inside THIS milestone's own section, targeting only the pending
            // submission that actually belongs to it — not whatever's pending elsewhere.
            const pendingInGroup = isOwner
              ? items.find(({ submission }) => submission.status === 'pending')?.submission
              : undefined
            return (
              <div key={phaseNumber}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="inline-flex items-center px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-xs font-bold bg-primary text-primary-foreground flex-shrink-0">
                    Milestone {phaseNumber}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {items.length} submission{items.length !== 1 ? 's' : ''}
                  </span>
                  <span className="flex-1 border-t border-border/50" />
                </div>
                <div className="space-y-2.5 sm:space-y-3">
                  {items.map(({ submission, index }) => renderSubmissionCard(submission, index))}
                </div>
                {pendingInGroup && renderDecisionButtons(pendingInGroup)}
              </div>
            )
          })}
        </div>
      )
    } else {
      const flatPending = isOwner
        ? selectedApplicant.finalSubmissions.find((sub) => sub.status === 'pending')
        : undefined
      submissionsBody = (
        <div className="space-y-2.5 sm:space-y-3">
          {selectedApplicant.finalSubmissions.map((submission, index) => renderSubmissionCard(submission, index))}
          {flatPending && renderDecisionButtons(flatPending)}
        </div>
      )
    }

    return (
      <div className="space-y-2.5 sm:space-y-3 p-2.5 sm:p-4">
        {submissionsBody}

        {canReportInactive && !alreadyReportedInactive && !reportInactiveSubmitted && (
          <div className="flex justify-end pt-1">
            <button
              onClick={() => setIsReportingInactive(true)}
              className="h-8 px-4 flex items-center gap-1.5 bg-status-danger/15 hover:bg-status-danger border border-status-danger/40 hover:border-status-danger text-status-danger hover:text-status-danger-fg text-sm font-semibold rounded-xl transition-all duration-200"
            >
              <Flag size={14} />
              Report Inactive Applicant
            </button>
          </div>
        )}
        {(alreadyReportedInactive || reportInactiveSubmitted) && (
          <p className="text-xs text-muted-foreground text-right pt-1">Report filed — admins will review and respond.</p>
        )}

        {showRejectionPopup && (
          // z-[150] matches the tier the maximized chat panel and image-preview overlay
          // already use — z-50 loses to the site header, which jumps to z-[100] while its
          // search bar is focused, making this popup unreachable behind it in that state.
          <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-[150]">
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
                  onClick={closeModal}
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
    setRejectionTarget(null)
  }

  const confirmRejection = async () => {
    try {
      setLoading(true)
      setShowRejectionPopup(false)
      if (rejectionTarget) await handleStatusChange('rejected', rejectionTarget, rejectionReason)
      closeModal()
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (
    status: 'accepted' | 'rejected',
    targetSubmission: FinalSubmission,
    rejectionReason?: string,
  ) => {
    try {
      setLoadingType(status)
      setLoadingSubmission(targetSubmission)
      setLoading(true)
      // The exact submission whose buttons were clicked, passed in by the caller — never
      // re-derived via "whichever's pending," which silently grabbed a DIFFERENT milestone's
      // (or a different applicant's) pending submission once more than one was in flight.
      const response = await axios.patch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${bounty.id}/update-final-submission`,
        {
          userId: selectedApplicant?.userId,
          status,
          ...(rejectionReason && { rejectionReason }),
          ...(typeof targetSubmission?.phaseNumber === 'number' && { phaseNumber: targetSubmission.phaseNumber }),
        },
        { withCredentials: true, headers: { 'Content-Type': 'application/json' } },
      )
      if (response.data.success) {
        submissionDecision({
          bountyId: bounty.id,
          decision: status === 'accepted' ? 'accepted' : 'rejected',
        })
        toast.success(`Final submission ${status} successfully!`)
        // router.refresh() only re-renders server components — selectedApplicant is client
        // state and would keep its stale 'pending' submission, leaving the creator staring
        // at the Accept/Reject buttons after a successful decision (same fix as the
        // applicant-proposal card's onDecision above). Matched by reference to the exact
        // submission just decided, not "whichever's pending" — precise now that a request
        // can target a specific phase's submission rather than always the first pending one.
        setSelectedApplicant((prev) =>
          prev
            ? {
                ...prev,
                finalSubmissions: prev.finalSubmissions?.map((sub) =>
                  sub === targetSubmission
                    ? {
                        ...sub,
                        status,
                        ...(status === 'rejected' ? { rejectionReason } : {}),
                      }
                    : sub,
                ),
              }
            : prev,
        )
        router.refresh()
      } else {
        throw new Error(response.data.message || 'Failed to update status')
      }
    } catch (err: any) {
      // axios throws on 4xx/5xx — the backend's real reason lives in the response body,
      // not err.message (which is just axios's generic "Request failed with status code X").
      toast.error(err?.response?.data?.message || err.message || 'Failed to update status.')
    } finally {
      setLoading(false)
      setLoadingType(null)
      setLoadingSubmission(null)
    }
  }

  // Lock the page behind the fullscreen panel so the background doesn't scroll under it.
  // (This replaced a `chat-fullscreen-active` body class that no stylesheet ever defined.)
  useEffect(() => {
    if (!maximized) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [maximized])

  // Escape closes the fullscreen panel — expected of anything that covers the screen.
  useEffect(() => {
    if (!maximized) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMaximized(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [maximized])

  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase() ?? ''
    const cls = 'text-muted-foreground'
    if (ext === 'ppt' || ext === 'pptx') return <Presentation size={20} className={cls} />
    if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') return <FileSpreadsheet size={20} className={cls} />
    if (ext === 'zip' || ext === 'rar' || ext === '7z') return <FileArchive size={20} className={cls} />
    if (['pdf', 'doc', 'docx', 'txt'].includes(ext)) return <FileText size={20} className={cls} />
    return <File size={20} className={cls} />
  }

  // Attachments get their own tab in the nav so they're reachable without scrolling
  // past a long requirements section.
  const attachmentFiles: any[] = (() => {
    const rawFiles = bounty?.product_files || bounty?.attachments
    if (!rawFiles) return []
    const files = Array.isArray(rawFiles) ? rawFiles : [rawFiles]
    return files.filter((f: any) => f && typeof f === 'object' && f.filename)
  })()
  const hasAttachmentTab = attachmentFiles.length > 0

  // The schedule only exists for multi-milestone bounties (BountyMilestones renders nothing for <2).
  const milestonePhases = Array.isArray(bounty.phases) ? (bounty.phases as any[]) : []
  const hasMilestoneTab = milestonePhases.length > 1

  return (
    <div
      className={`w-full flex flex-col ${
        // Above the fixed site header (z-50, or z-[100] with search open) but below
        // dialogs (z-[199]/z-[200]) so a modal opened from in here still layers on top.
        // Inline it's flat page content — no card chrome; only the fullscreen view gets a surface.
        maximized ? 'fixed inset-0 z-[150] h-full rounded-none overflow-hidden bg-[hsl(var(--card))]' : ''
      }`}
    >
      {/* Tabs — underline nav, left aligned like the rest of the content column */}
      <div ref={tabBarRef} role="tablist" className={`scroll-mt-24 flex gap-6 border-b border-border ${maximized ? 'px-4 bg-[hsl(var(--card))]' : ''}`}>
        <button
          role="tab"
          aria-selected={activeTab === 'description'}
          onClick={() => { setActiveTab('description'); goBack() }}
          className={`-mb-px py-3 transition-colors duration-200 text-sm font-medium border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-t ${
            // text-primary reads as low-contrast murky purple on this dark background —
            // keep the indigo as the underline accent, but the label itself needs a color
            // that's actually legible, not the same faint one causing that.
            activeTab === 'description'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          Description
        </button>
        {hasMilestoneTab && (
          <button
            role="tab"
            aria-selected={activeTab === 'milestones'}
            onClick={() => { setActiveTab('milestones'); goBack() }}
            className={`-mb-px py-3 flex items-center gap-2 transition-colors duration-200 text-sm font-medium border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-t ${
              activeTab === 'milestones'
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Milestones
            <span className="flex items-center justify-center text-xs bg-primary/15 text-primary border border-primary/25 rounded-full h-5 min-w-5 px-1 font-semibold">
              {milestonePhases.length}
            </span>
          </button>
        )}
        {hasAttachmentTab && (
          <button
            role="tab"
            aria-selected={activeTab === 'attachments'}
            onClick={() => { setActiveTab('attachments'); goBack() }}
            className={`-mb-px py-3 flex items-center gap-2 transition-colors duration-200 text-sm font-medium border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-t ${
              activeTab === 'attachments'
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Paperclip size={14} />
            Attachments
            <span className="flex items-center justify-center text-xs bg-primary/15 text-primary border border-primary/25 rounded-full h-5 min-w-5 px-1 font-semibold">
              {attachmentFiles.length}
            </span>
          </button>
        )}
        <button
          role="tab"
          aria-selected={activeTab === 'applicants'}
          aria-disabled={!user}
          title={!user ? 'Sign in to view' : undefined}
          onClick={() => { if (!user) return; setActiveTab('applicants'); goBack() }}
          className={`-mb-px py-3 flex items-center gap-2 transition-colors duration-200 text-sm font-medium border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-t ${
            activeTab === 'applicants'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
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

      {/* Tab Content — fills the remaining space when maximized, so the panel never
          overflows the viewport regardless of the tab bar's height. */}
      <div className={maximized ? 'flex-1 min-h-0' : activeTab === 'description' ? '' : activeTab === 'attachments' ? 'mt-5' : 'mt-5 h-[508px] rounded-xl border border-border bg-[hsl(var(--card))] overflow-hidden'}>
        {activeTab === 'description' && (
          <div
            className={`relative overflow-x-hidden whitespace-normal no-scrollbar ${
              maximized ? 'h-full overflow-y-auto' : ''
            }`}
          >
            <div className={`w-full flex justify-between items-center gap-3 ${maximized ? 'sticky top-0 z-10 bg-card/95 backdrop-blur-sm border-b border-border py-2.5 px-4' : 'pt-6 pb-1'}`}>
              <div role="heading" aria-level={2} className="text-base font-semibold text-foreground">Requirements</div>
              <button
                className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => setMaximized(!maximized)}
                aria-label={maximized ? 'Exit full screen' : 'View description full screen'}
                title={maximized ? 'Exit full screen' : 'Full screen'}
              >
                {maximized ? <Minimize size={18} /> : <Maximize size={16} />}
              </button>
            </div>

            <div className={`relative pb-6 ${maximized ? 'px-4 pt-4 mx-auto max-w-[56rem]' : 'pt-2'}`}>
              {/* Shared renderer — identical output to the create form's live preview. */}
              <BountyRichText
                content={typeof bounty?.content === 'string' ? bounty.content : 'No content available'}
                className="text-foreground/90 pt-1 max-w-none"
              />

            </div>
          </div>
        )}

        {activeTab === 'attachments' && hasAttachmentTab && (
          <div className={`overflow-y-auto overscroll-contain no-scrollbar ${maximized ? 'h-full px-4 py-4 md:px-6' : 'max-h-[508px]'}`}>
            <ul className={`divide-y divide-border rounded-xl border border-border ${maximized ? 'mx-auto max-w-[56rem]' : ''}`}>
              {attachmentFiles.map((file: any, index: number) => (
                <li key={file.id || index} className="flex items-center gap-3 px-3.5 py-2.5">
                  <span className="flex-shrink-0" aria-hidden="true">{getFileIcon(file.filename)}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate" title={file.filename}>{file.filename}</p>
                    {file.filesize && (
                      <p className="text-xs text-muted-foreground">{(file.filesize / 1024).toFixed(1)} KB</p>
                    )}
                  </div>
                  <button
                    onClick={() => downloadFile(file.filename, file.filename, file.url)}
                    aria-label={`Download ${file.filename}`}
                    className="h-8 px-3 text-sm font-medium text-foreground rounded-lg border border-border hover:bg-accent transition-colors flex items-center gap-1.5 flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Download size={14} />
                    <span className="hidden sm:inline">Download</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === 'milestones' && hasMilestoneTab && (
          <div className={`h-full overflow-y-auto overscroll-contain no-scrollbar px-4 py-4 ${maximized ? 'md:px-6' : ''}`}>
            <div className={maximized ? 'mx-auto max-w-[56rem]' : ''}>
            <BountyMilestones
              bare
              maximized={maximized}
              onToggleMaximize={() => setMaximized(!maximized)}
              phases={milestonePhases}
              estimatedPrice={bounty.estimatedPrice as number}
              bountyTitle={bounty.title as string}
            />
            </div>
          </div>
        )}

        {activeTab === 'applicants' && (
          <div className={`relative h-full ${maximized ? 'flex flex-col min-h-0' : ''}`}>
            <div className={`sticky top-0 bg-card/95 backdrop-blur-sm border-b border-border py-2.5 px-3 md:px-4 text-foreground w-full flex justify-between items-center z-10 ${maximized ? 'shrink-0' : ''}`}>
              <div>
                {selectedApplicant || viewChat || chatOpen ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={goBack}
                      className="p-1 text-muted-foreground hover:text-foreground hover:bg-accent rounded-md transition-colors"
                    >
                      <ArrowLeft size={18} />
                    </button>
                    <div className="w-7 h-7 flex items-center justify-center overflow-hidden rounded-full bg-primary/15 text-primary border border-primary/20 font-semibold text-xs">
                      {(isOwner || isAdmin) ? (
                        <Image alt={selectedApplicant?.userName || 'User Avatar'} width={28} height={28} src={getProfileImageUrl(selectedApplicant?.userImage)} className="rounded-full w-7 h-7 object-cover" />
                      ) : (
                        <Image alt="User Avatar" width={40} height={40} src={getProfileImageUrl(bounty.user?.profileImage)} className="rounded-full w-7 h-7 object-cover" />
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
              <div className={`overflow-y-auto ${maximized ? 'flex-1 min-h-0' : 'h-[460px]'}`}>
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
                              ? `${pendingEscalations[0].applicantUserName || 'An applicant'} reported unreleased rewards${pendingEscalations[0].phaseNumber ? ` for Milestone ${pendingEscalations[0].phaseNumber}` : ''}.`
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
                ) : canViewOwnApplicantView ? (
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
                                  <Image alt="Owner" width={44} height={44} src={getProfileImageUrl(bounty.user?.profileImage)} className="w-11 h-11 object-cover" />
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

                {canViewOwnApplicantView && !selectedApplicant && (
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
              // Maximized uses a real flex column instead of hard-coded heights plus an
              // absolutely-positioned composer — the calc() and the actual available space
              // disagreed, pushing the input off the bottom of the screen.
              <div className={`relative ${maximized ? 'flex-1 min-h-0 flex flex-col' : 'h-[460px]'}`}>
                {(chatOpen || (selectedApplicant.applicantStatus === 'approved' && selectedApplicant.userId === user?.id)) && (
                  <div className={`flex-1 rounded h-full ${maximized ? 'flex flex-col min-h-0' : ''}`}>
                    <div className={`flex border-b border-border/60 bg-card/80 backdrop-blur-sm sticky top-0 z-10 ${maximized ? 'shrink-0' : ''}`}>
                      <button
                        onClick={() => setShowFinalSubmission(false)}
                        className={`flex-1 py-2.5 text-center text-xs font-semibold tracking-wide uppercase transition-all duration-200 border-b-2 ${
                          // Same fix as the Description/Applicants tabs above: text-primary is
                          // too low-contrast for small bold uppercase text on this background.
                          !showFinalSubmission
                            ? 'border-primary text-foreground'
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
                            ? 'border-primary text-foreground'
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

                    {/* Compact — the full explanation already sits in the page-level banner
                        right above this panel; repeating it here in full was redundant. */}
                    {!isOwner && phaseNotFunded && totalPhases > 1 && (
                      <div className={`mx-3 mt-2 px-3 py-2 rounded-lg bg-status-warning/15 border border-status-warning/40 flex items-center gap-2 ${maximized ? 'shrink-0' : ''}`}>
                        <ShieldAlert size={14} className="text-status-warning flex-shrink-0" />
                        <p className="text-xs font-semibold text-foreground min-w-0 truncate">
                          Milestone {activePhase} isn&apos;t funded yet — don&apos;t start work.
                        </p>
                      </div>
                    )}

                    <div
                      className={`chat-container space-y-3 ${
                        maximized
                          ? 'flex-1 min-h-0 flex flex-col overflow-hidden'
                          : 'py-3 overflow-auto no-scrollbar h-[405px] pb-7'
                      }`}
                    >
                      {showFinalSubmission ? (
                        <div className="h-full flex flex-col">
                          {/* pb-28 on the applicant side only — clears the absolutely-positioned
                              submit composer below (due-date row + input row, taller still with
                              a file staged), which otherwise sat on top of the last card and hid
                              its status pill. The owner has no composer here, so no extra room
                              is needed. */}
                          <div className={`flex-1 overflow-y-auto ${!isOwner ? 'pb-24 sm:pb-28' : ''}`}>{renderFinalSubmissions()}</div>

                          {!isOwner && (
                            <div className="absolute bottom-0 w-full px-2.5 pt-1.5 pb-2.5 sm:px-3 sm:pt-2 sm:pb-4 bg-card/95 backdrop-blur-md">
                              {/* Status line — always visible, not buried inside a row that also
                                  has to double as the upload trigger. Split from the input below
                                  so "why can't I submit" is never just a greyed-out row with a
                                  hover-only tooltip (unreachable on touch, easy to miss). */}
                              <div className="flex items-center justify-between gap-2 mb-1.5 sm:mb-2 text-[11px]">
                                <span className="text-muted-foreground">
                                  {totalPhases > 1 && (
                                    <span className="text-primary font-medium">Milestone {activePhase} · </span>
                                  )}
                                  {phaseSubmissionsUsed}/{SUBMISSIONS_PER_PHASE} submissions used
                                </span>
                                {totalPhases > 1 && activePhaseObj?.dueDate && !phaseSubmitLocked && (
                                  <span className="flex items-center gap-1 text-muted-foreground">
                                    <Calendar size={12} className="flex-shrink-0" />
                                    Due {new Date(activePhaseObj.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                  </span>
                                )}
                              </div>

                              {phaseSubmitLocked && (
                                <div className="flex items-start gap-2 mb-1.5 sm:mb-2 px-2.5 py-2 sm:px-3 rounded-xl bg-status-warning/15 border border-status-warning/40">
                                  <AlertCircle size={14} className="text-status-warning flex-shrink-0 mt-0.5" />
                                  <p className="text-xs text-status-warning">
                                    {phaseNotFunded
                                      ? `Milestone ${activePhase} isn't funded yet — the bounty owner needs to fund it before you can submit.`
                                      : `You've used all ${SUBMISSIONS_PER_PHASE} submissions for this milestone — your latest is awaiting review.`}
                                  </p>
                                </div>
                              )}

                              <input
                                id="final-submission-upload"
                                type="file"
                                className="hidden"
                                onChange={handleFinalSubmissionSelect}
                                ref={finalSubmissionInputRef}
                                accept=".pdf,.txt,.doc,.docx,.zip"
                                disabled={phaseSubmitLocked || bounty.status === 'completed'}
                              />

                              {!finalSubmissionPreview ? (
                                // Empty state — a small paperclip icon buried in a grey pill read as
                                // decorative/disabled, not "click here to upload." A full-width,
                                // explicitly-labelled dashed dropzone makes the action unmissable.
                                !phaseSubmitLocked && bounty.status !== 'completed' && (
                                  <button
                                    type="button"
                                    onClick={() => finalSubmissionInputRef.current?.click()}
                                    disabled={loading || isUploading}
                                    className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-border/70 hover:border-primary/50 rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-primary/5 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
                                  >
                                    <Paperclip size={16} className="flex-shrink-0" />
                                    Click to attach your submission file
                                  </button>
                                )
                              ) : (
                                <>
                                  {/* File preview chip */}
                                  <div className="flex items-center gap-2 bg-primary/10 border border-primary/20 px-3 py-2 rounded-xl mb-2">
                                    <button onClick={clearFinalSubmissionPreview} className="p-1 hover:bg-primary/20 rounded-full transition-colors shrink-0">
                                      <X size={14} className="text-muted-foreground" />
                                    </button>
                                    <File size={14} className="text-primary shrink-0" />
                                    <span className="text-xs text-foreground truncate">{finalSubmissionPreview.filename}</span>
                                  </div>
                                  {/* Note for the reviewer — submissionNotes state already existed and
                                      was already sent with every submission, but with no input bound
                                      to it every submission silently went out with notes:'' regardless
                                      of what the applicant might have wanted to say. */}
                                  <textarea
                                    value={submissionNotes}
                                    onChange={(e) => setSubmissionNotes(e.target.value)}
                                    placeholder="Add a note for the reviewer (optional)"
                                    maxLength={1000}
                                    rows={2}
                                    className="w-full resize-none bg-muted/40 border border-border/70 rounded-xl px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/30 focus:border-primary/50 transition-all mb-2"
                                  />
                                  <Button
                                    onClick={handleSendFinalSubmission}
                                    disabled={loading || isUploading || phaseSubmitLocked}
                                    className="w-full h-10 flex items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 shadow-sm"
                                  >
                                    {isUploading ? (
                                      <div className="flex space-x-0.5">
                                        {[0, 150, 300].map((delay) => (
                                          <div key={delay} className="w-1.5 h-1.5 bg-primary-foreground rounded-full animate-pulse" style={{ animationDelay: `${delay}ms` }} />
                                        ))}
                                      </div>
                                    ) : (
                                      'Submit for review'
                                    )}
                                  </Button>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      ) : (
                        <>
                          <div className={`bg-transparent md:px-6 rounded overflow-hidden ${maximized ? 'flex-1 min-h-0' : 'flex-1 h-full'}`}>
                            <div
                              ref={chatContainerRef}
                              className={`chat-container space-y-3 py-3 ${
                                // Maximized: fill the flex track. Windowed keeps its fixed
                                // height and the bottom padding that clears the absolute composer.
                                maximized ? 'h-full' : 'h-[405px] pb-16'
                              } overflow-auto no-scrollbar`}
                            >
                              {loading && messages.length === 0 ? renderChatSkeleton() : (
                                <>
                                  {isLoadingMore && (
                                    <div className="flex justify-center py-2">
                                      <Loader2 className="animate-spin h-5 w-5 text-muted-foreground" />
                                    </div>
                                  )}

                                  {messages.map((message, index) => {
                                    const isOwnMessage = message.sender === user?.id
                                    const hasValidTimestamp = message.timestamp instanceof Date && !isNaN(message.timestamp.getTime())
                                    const timeStr = hasValidTimestamp
                                      ? message.timestamp.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })
                                      : ''
                                    const hasAttachment = !!(message.media || message.file)
                                    const hasTextContent = (!message.media || !(message.content?.trim().startsWith('[media]') && message.content.trim().replace(/\s/g, '').toLowerCase().includes((message.media?.filename || '').replace(/\s/g, '').toLowerCase()))) && !!message.content
                                    const prevMessage = messages[index - 1]
                                    const showDateSeparator = hasValidTimestamp &&
                                      (!prevMessage || !(prevMessage.timestamp instanceof Date) || isNaN(prevMessage.timestamp.getTime()) ||
                                        !isSameCalendarDay(prevMessage.timestamp, message.timestamp))
                                    return (
                                      // ChatGPT-style: an attachment sits on its own (no bubble around it),
                                      // a caption/text gets its own bubble underneath — not one box wrapping both.
                                      <React.Fragment key={message.id}>
                                        {showDateSeparator && (
                                          <div className="flex justify-center py-2 first:pt-0">
                                            <span className="text-[11px] font-medium text-muted-foreground bg-muted/70 border border-border/50 rounded-full px-3 py-1">
                                              {formatDateSeparator(message.timestamp)}
                                            </span>
                                          </div>
                                        )}
                                      <div className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'} gap-1 mb-1.5 px-1`}>
                                        {hasAttachment && renderFileContent(message, isOwnMessage, hasTextContent ? '' : timeStr)}
                                        {hasTextContent && (
                                          <div
                                            className={`relative w-fit max-w-[72%] px-3 py-2 rounded-2xl text-sm shadow-sm ${
                                              isOwnMessage
                                                ? 'bg-secondary text-secondary-foreground rounded-br-sm'
                                                : 'bg-accent text-foreground rounded-bl-sm border border-border/50'
                                            }`}
                                          >
                                            <span className="leading-relaxed break-words">
                                              {message.content}
                                              {/* invisible spacer — just wide enough for the timestamp */}
                                              <span className="inline-block w-[38px]" aria-hidden="true" />
                                            </span>
                                            {/* Timestamp pinned to bottom-right inside the bubble */}
                                            {timeStr && (
                                              <span
                                                className={`absolute bottom-1.5 right-2 text-[10px] leading-none select-none ${
                                                  isOwnMessage ? 'text-secondary-foreground/60' : 'text-muted-foreground/60'
                                                }`}
                                              >
                                                {timeStr}
                                              </span>
                                            )}
                                          </div>
                                        )}
                                      </div>
                                      </React.Fragment>
                                    )
                                  })}
                                </>
                              )}
                            </div>
                          </div>

                          <div className={
                            // In the flex column it's a normal shrink-0 row that can never be
                            // pushed off-screen; windowed keeps the original overlay behaviour.
                            maximized
                              ? 'shrink-0 w-full flex justify-center px-3 pt-2 pb-6 bg-card/95 backdrop-blur-md'
                              : 'absolute bottom-0 w-full md:px-3 pt-2 pb-4 bg-card/95 backdrop-blur-md'
                          }>
                            {/* Fullscreen composer width scales with viewport: full-bleed on
                                mobile, 75% on tablet, 60% on desktop. */}
                            <div className={maximized ? 'w-full md:w-[75%] lg:w-[60%]' : 'w-full'}>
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
                                  {/* A bare spinner gives no sense of whether anything is happening —
                                      a moving bar is the difference between "slow" and "stuck". */}
                                  {isUploading && (
                                    <div className="flex-1 min-w-0 ml-1">
                                      <div className="h-1.5 w-full rounded-full bg-primary/15 overflow-hidden">
                                        <div
                                          className="h-full bg-primary rounded-full transition-[width] duration-300 ease-out"
                                          style={{ width: `${Math.max(5, uploadProgress)}%` }}
                                        />
                                      </div>
                                      <p className="text-[10px] text-muted-foreground mt-1 tabular-nums">
                                        {uploadProgress >= 80 ? 'Finishing up…' : `Uploading ${uploadProgress}%`}
                                      </p>
                                    </div>
                                  )}
                                  {/* Background upload (started the moment the file was staged)
                                      finished before Send was clicked — sending will be instant. */}
                                  {!isUploading && filePreview.uploadedId && (
                                    <div className="flex items-center gap-1 text-status-success text-[11px] font-medium ml-auto shrink-0">
                                      <CheckCircle size={13} />
                                      Ready
                                    </div>
                                  )}
                                  {!isUploading && filePreview.uploadError && (
                                    <div className="flex items-center gap-1 text-status-danger text-[11px] font-medium ml-auto shrink-0">
                                      <AlertCircle size={13} />
                                      Upload failed — will retry on send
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
                                  onPaste={handleMessageInputPaste}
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
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {!chatOpen && !(selectedApplicant.applicantStatus === 'approved' && selectedApplicant.userId === user?.id) && (
                  <ApplicantProposalCard
                    isOwner={isOwner}
                    selectedApplicant={selectedApplicant}
                    bounty={bounty}
                    // router.refresh() only re-renders server components — selectedApplicant
                    // is client state and would keep its stale 'pending' status, leaving the
                    // creator staring at the proposal card after a successful approval.
                    onDecision={(status) => {
                      setSelectedApplicant((prev) =>
                        prev ? { ...prev, applicantStatus: status } : prev,
                      )
                      if (status === 'approved') setChatOpen(true)
                    }}
                  />
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Escalation modal ────────────────────────────────────────────────── */}
      {isEscalating && (
        // z-[150]: same stacking-layer fix as the rejection-reason popup above — z-50
        // loses to the site header at z-[100], which would make this unclickable in the
        // non-maximized view right when an eligible applicant most needs to reach it.
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-[150] p-4">
          <div className="bg-card border border-border rounded-2xl shadow-xl w-full max-w-md p-5 sm:p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                <ShieldAlert size={18} className="text-status-warning" />
                {disputedPhase?.status === 'pending' ? 'Report Unfunded Milestone' : 'Report Unreleased Reward'}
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
              {disputedPhase?.status === 'pending'
                ? "This milestone has passed its due date without ever being funded, so there's nothing for you to submit work against yet. Escalate to our admin team and they'll follow up with the bounty owner."
                : "If the bounty owner hasn't released your reward for accepted work, you can escalate to our admin team. They will review your submissions and the discussion, then take action."}
            </p>
            {disputedPhase && (
              <div className="mb-4 p-3 rounded-xl bg-muted border border-border">
                <p className="text-xs text-muted-foreground">Reporting non-payment for</p>
                <p className="text-sm font-semibold text-foreground mt-0.5">
                  Milestone {disputedPhase.phaseNumber} —{' '}
                  <span className="tabular-nums">{Number(disputedPhase.amount || 0).toLocaleString()} J</span>
                </p>
                {disputedPhase.description && (
                  <p className="text-xs text-muted-foreground mt-1 break-words">{disputedPhase.description}</p>
                )}
              </div>
            )}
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

      {/* ── Report Inactive Applicant modal (creator's side) ─────────────────── */}
      {isReportingInactive && selectedApplicant && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-[150] p-4">
          <div className="bg-card border border-border rounded-2xl shadow-xl w-full max-w-md p-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                <ShieldAlert size={18} className="text-status-danger" />
                Report Inactive Applicant
              </h2>
              <button
                onClick={() => { setIsReportingInactive(false); setReportInactiveMessage('') }}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
              {selectedApplicant.userName || 'This applicant'} hasn&apos;t submitted anything for{' '}
              {totalPhases > 1 ? `Milestone ${activePhase}` : 'this bounty'} since its due date. Filing this
              sends it to our admin team for review — if approved, the escrowed joules are refunded to you.
            </p>
            <div className="mb-4 p-3 rounded-xl bg-muted border border-border">
              <p className="text-xs text-muted-foreground">Reporting</p>
              <p className="text-sm font-semibold text-foreground mt-0.5">{selectedApplicant.userName || 'Applicant'}</p>
            </div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5">
              Message <span className="font-normal">(optional)</span>
            </label>
            <textarea
              className="w-full h-28 p-3 border border-border rounded-xl resize-none bg-background text-foreground text-sm placeholder-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all"
              placeholder="Any additional context for the admin team..."
              value={reportInactiveMessage}
              onChange={(e) => setReportInactiveMessage(e.target.value)}
              maxLength={500}
              disabled={reportInactiveSubmitting}
            />
            <p className="text-xs text-muted-foreground text-right mt-1 mb-4">{reportInactiveMessage.length}/500</p>
            <div className="flex gap-3">
              <button
                onClick={() => { setIsReportingInactive(false); setReportInactiveMessage('') }}
                className="flex-1 h-10 border border-border text-muted-foreground rounded-xl hover:bg-accent transition-all text-sm disabled:opacity-50"
                disabled={reportInactiveSubmitting}
              >
                Cancel
              </button>
              <button
                onClick={handleReportInactive}
                className="flex-1 h-10 bg-status-danger/90 hover:bg-status-danger text-status-danger-fg rounded-xl text-sm font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                disabled={reportInactiveSubmitting}
              >
                {reportInactiveSubmitting ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Flag size={14} />
                    Submit Report
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {previewImage && (
        // z-50 used to lose to the site header, which jumps to z-[100] while its search
        // bar is focused — the preview rendered visually behind/under the navbar. z-[150]
        // matches the tier the maximized chat panel itself uses to stay above the header.
        <div className="fixed inset-0 bg-black/80 z-[150] flex items-center justify-center p-4" onClick={closePreview}>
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
