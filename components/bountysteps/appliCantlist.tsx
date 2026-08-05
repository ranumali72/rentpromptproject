'use client'

import Link from 'next/link'
import Image from 'next/image'
import { List } from 'lucide-react'
import { getProfileImageUrl } from '@/lib/utils'

export interface Applicant {
  userId: string
  userName: string
  userImage?: string
  // No 'withdrawn' status — withdrawing is only offered while pending, and it deletes the
  // applicant entry outright, so a withdrawn applicant simply never appears in this list.
  applicantStatus: 'pending' | 'approved' | 'rejected'
  approach?: string
}

interface ApplicantListProps {
  applicants: Applicant[]
  isValidId: (id: string) => boolean
  setError: (msg: string) => void
  setSelectedApplicant: React.Dispatch<React.SetStateAction<Applicant | null>>
  setViewChat: (val: boolean) => void
  setChatOpen: (val: boolean) => void
  unreadCounts?: Record<string, number>
}

export default function ApplicantList({
  applicants,
  isValidId,
  setError,
  setSelectedApplicant,
  setViewChat,
  setChatOpen,
  unreadCounts = {},
}: ApplicantListProps) {
  return (
    <ul className="divide-y divide-border">
      {(applicants || []).map((applicant) => {
        const unread = unreadCounts[applicant.userId] ?? 0
        const hasChatRoom = applicant.applicantStatus === 'approved'
        return (
          <li
            key={applicant.userId}
            className="p-3 hover:bg-accent cursor-pointer flex items-center gap-3 transition-colors"
            onClick={() => {
              if (!isValidId(applicant.userId)) {
                setError('Invalid applicant user ID')
                return
              }
              setSelectedApplicant(applicant)
              setViewChat(true)
              setChatOpen(hasChatRoom)
            }}
          >
            {/* Avatar with unread dot */}
            <div className="relative shrink-0">
              <div className="w-10 h-10 flex items-center justify-center overflow-hidden rounded-full bg-primary text-primary-foreground font-medium">
                <Image
                  alt={applicant?.userName || 'User Avatar'}
                  width={40}
                  height={40}
                  src={getProfileImageUrl(applicant.userImage)}
                  className="rounded-full w-10 h-10 object-cover"
                />
              </div>
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold bg-primary text-primary-foreground rounded-full border-2 border-card">
                  {unread > 99 ? '99+' : unread}
                </span>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className={`font-medium truncate ${unread > 0 ? 'text-foreground' : 'text-foreground/80'}`}>
                  {applicant?.userName}
                </p>
              </div>
              <p className={`text-sm truncate ${unread > 0 ? 'text-foreground/70 font-medium' : 'text-muted-foreground'}`}>
                {applicant.approach && applicant.approach.length > 80
                  ? `${applicant.approach.slice(0, 80)}...`
                  : applicant.approach}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {hasChatRoom && (
                <span className="bg-muted text-muted-foreground hover:text-foreground p-1 rounded h-7">
                  <List
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedApplicant(applicant)
                      setViewChat(false)
                      setChatOpen(false)
                    }}
                    className="cursor-pointer h-full"
                    size={14}
                  />
                </span>
              )}
              <span
                className={`text-xs px-2.5 py-1 rounded-full font-semibold capitalize ${
                  applicant.applicantStatus === 'approved'
                    ? 'bg-status-success/15 text-status-success border border-status-success/30'
                    : applicant.applicantStatus === 'rejected'
                    ? 'bg-status-danger/15 text-status-danger border border-status-danger/30'
                    : 'bg-status-warning/15 text-status-warning border border-status-warning/30'
                }`}
              >
                {applicant.applicantStatus}
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
