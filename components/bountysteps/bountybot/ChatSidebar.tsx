'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Calendar, Bot, DollarSign, Loader2, Mic, MicOff, Paperclip, Send, Users, X, Square, Copy, Check, Plus, History, Search, Clock3, Pencil } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import Image from 'next/image'

import { Button } from '@/components/ui/button'
import { CustomDialogWithDash } from '@/components/bountysteps/CustomDialog'
import { computePhaseAmounts, grossToNet, computeChargeWithCommission } from '@/lib/utils/bountyPhaseAmounts'
import ConfirmationModal from '@/components/ui/dashboard/confirmdelete'

import { useUser } from '@/app/context/UserContext'
import { useAuthModal } from '@/components/Auth/AuthModal'
import { useTheme } from '@/hooks/useTheme'
import { useVoiceInput } from '@/hooks/useVoiceInput'
import { useEndChatSessionOnExit } from '@/hooks/useDeleteCookie'
import { submitBounty } from '@/services/bountySubmit'
import { smartUpload } from '@/lib/utils/presignedUpload'
import FilePreview from './FilePreview'
import { ARIAMessageRenderer /*, normalizeCategory */ } from './ARIAMessageRenderer'
import { BountyPackageModal } from './BountyPackageModal'
import GuestSignInModal from './GuestSignInModal'
import { ARIAResponse, ProgressStep } from '@/app/types/aria'
import { useBountyDraftStore } from '@/lib/store/bountyDraftStore'
import { getProfileImageUrl } from '@/lib/utils'
import { FeedbackModal } from '@/components/ui/FeedbackModal'

// ─── Lightweight markdown renderer (no external deps) ─────────────────────────
export function renderMarkdown(text: string, onPublish?: () => void, onModify?: () => void, onSaveDraft?: () => void, isPublishing: boolean = false, isSaving: boolean = false, skipActions: boolean = false): React.ReactElement {
  // Ensure emoji-label summary fields each start on their own line.
  // Matches: any non-newline char + spaces + emoji + optional text + word(s) + colon
  // Works with or without **bold** markers.
  let normalized = text.replace(
    /([^\n])\s{1,4}([^\u0000-\u007F]\S{0,6}\s+(?:\*\*)?[A-Z\u00C0-\u024F][^:\n]{0,40}(?:\*\*)?:)/g,
    '$1\n$2'
  )
  // Collapse any 3+ consecutive blank lines down to 2.
  normalized = normalized.replace(/\n{3,}/g, '\n\n')
  const lines = normalized.split('\n')
  const elements: React.ReactElement[] = []
  let key = 0
  const isStructuralLine = (value: string) => {
    return (
      /^#{1,3}\s+/.test(value) ||
      /^[-*•]\s+/.test(value) ||
      /^\d+\.\s+/.test(value) ||
      /^---/.test(value) ||
      /^\s*\|.*\|\s*$/.test(value) ||
      /^(?:[-*•]\s+)?(?:[\*_]*)(?:Title|Drafted Title)(?:[\*_\:]*)\s+.+/i.test(value) ||
      /^(?:[-*]\s+)?(?:[\*_]{2})?Category(?:[\*_]{2})?:\s*.+/i.test(value) ||
      /^(?:[-*]\s+)?(?:[\*_]{2})?Description(?:[\*_]{2})?:?\s*$/i.test(value) ||
      // Emoji-label summary lines: e.g. "🎯 Goal: ..." or "🎯 **Goal:** ..."
      /^[^\u0000-\u007F]\S{0,6}\s+(?:\*\*)?[A-Z][^:\n]{0,40}(?:\*\*)?:/.test(value)
    )
  }

  const renderParagraphBlock = (content: string) => {
    elements.push(
      <p
        key={key++}
        className="text-[15px] leading-7 text-gray-200/95 break-words whitespace-pre-wrap"
        dangerouslySetInnerHTML={{ __html: parseInline(content.trim()) }}
      />,
    )
  }

  const parseInline = (str: string) => {
    // SECURITY: escape any raw HTML in the input FIRST so attacker-controlled
    // text (e.g. echoed user requirements) can't inject <script>/<img onerror>.
    // The markdown→HTML replacements below add their own safe tags afterwards,
    // and the markdown delimiters (* _ ` [ ] ( )) are not affected by escaping.
    str = String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')

    // Bold **text** or __text__
    str = str.replace(/\*\*(.+?)\*\*|__(.+?)__/g, '<strong>$1$2</strong>')
    // Italic *text* or _text_
    str = str.replace(/\*(.+?)\*|_(.+?)_/g, '<em>$1$2</em>')
    // Inline code `code`
    str = str.replace(/`([^`]+)`/g, '<code class="bg-white/10 rounded px-1 text-xs font-mono">$1</code>')
    // Link [text](url) — only allow http/https to prevent javascript: XSS
    str = str.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, text, url) => {
      const safeUrl = /^(https?:\/\/|\/)/i.test(url.trim()) ? url.trim() : '#'
      return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="text-indigo-400 hover:text-indigo-300 underline underline-offset-2">${text}</a>`
    })
    
    // Joules with icon (matches "1,500.55 Joules" and formats it to 2 decimals max)
    str = str.replace(/(\d+(?:,\d+)*(?:\.\d+)?)\s*Joules/gi, (match, digits) => {
      const numValue = parseFloat(digits.replace(/,/g, ''))
      const formattedNum = !isNaN(numValue) 
        ? new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(numValue)
        : digits
      
      return `${formattedNum} <img src="${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp" alt="" class="inline-block w-[14px] h-[14px] -mt-0.5 -rotate-45" /> Joules`
    })
    
    return str
  }

  let i = 0
  while (i < lines.length) {
    const line = lines[i]

    // Headers
    const h3 = line.match(/^###\s+(.+)/)
    const h2 = line.match(/^##\s+(.+)/)
    const h1 = line.match(/^#\s+(.+)/)
    if (h1) { elements.push(<div key={key++} className="w-full mt-4 mb-2"><h1 className="text-xl font-semibold text-white" dangerouslySetInnerHTML={{ __html: parseInline(h1[1]) }} /></div>); i++; continue }
    if (h2) { elements.push(<div key={key++} className="w-full mt-4 mb-1"><h2 className="text-base font-semibold text-white" dangerouslySetInnerHTML={{ __html: parseInline(h2[1]) }} /></div>); i++; continue }
    if (h3) { elements.push(<h3 key={key++} className="text-[13px] font-semibold mt-3 mb-1 text-indigo-300 uppercase tracking-[0.14em]" dangerouslySetInnerHTML={{ __html: parseInline(h3[1]) }} />); i++; continue }

    // Main Document Attributes (Title, Category, Description)
    const titleMatch = line.match(/^(?:[-*•]\s+)?(?:[\*\_]*)(?:Title|Drafted Title)(?:[\*\_\:]*)\s+(.+)/i)
    if (titleMatch) {
      let cleanTitle = titleMatch[1].replace(/[\*\_]+/g, '').trim()
      elements.push(
        <div key={key++} className="mt-3 mb-4 border-l-2 border-indigo-400/60 pl-3">
          <div className="text-[10px] text-indigo-300 font-semibold tracking-[0.16em] uppercase mb-1">Title</div>
          <h1 className="text-xl font-semibold text-white leading-tight" dangerouslySetInnerHTML={{ __html: parseInline(cleanTitle) }} />
        </div>
      )
      i++; continue
    }
    
    const categoryMatch = line.match(/^(?:[-*]\s+)?(?:[\*\_]{2})?Category(?:[\*\_]{2})?:\s*(.+)/i)
    if (categoryMatch) {
      let cleanCategory = categoryMatch[1].replace(/[\*\_]+/g, '').trim()
      elements.push(
        <div key={key++} className="block my-2">
          <div className="inline-flex items-center gap-1.5 text-indigo-300 text-[11px] font-medium px-2.5 py-1 rounded-full border border-indigo-500/20 bg-indigo-500/5">
            <span dangerouslySetInnerHTML={{ __html: parseInline(cleanCategory) }} />
          </div>
        </div>
      )
      i++; continue
    }
    
    if (/^(?:[-*]\s+)?(?:[\*\_]{2})?Description(?:[\*\_]{2})?:?\s*$/i.test(line)) {
      elements.push(
        <div key={key++} className="mt-5 mb-2">
          <h2 className="text-base font-semibold text-white">Project Description</h2>
          <div className="h-[1px] w-full bg-white/10 mt-2 mb-2" />
        </div>
      )
      i++; continue
    }

    // Removed aggressive Key-Value Agent UI Widgets regex matching to prevent layout flash.
    // The actual BOUNTY_CARD handles interactive widgets once streaming finishes.

    // Emphasized lead label blocks like "Budget:" or "Applicants Limit:"
    const leadLabelMatch = line.match(/^\*{0,2}([A-Z][A-Za-z /&-]{2,40}):\*{0,2}\s*(.+)?$/)
    if (leadLabelMatch && !/^\d+\./.test(line) && !/^#{1,3}/.test(line)) {
      const label = leadLabelMatch[1].trim()
      const value = (leadLabelMatch[2] || '').trim()
      const collected: string[] = value ? [value] : []
      let nextIndex = i + 1
      while (nextIndex < lines.length) {
        const nextLine = lines[nextIndex].trim()
        if (!nextLine) break
        if (isStructuralLine(nextLine)) break
        collected.push(nextLine)
        nextIndex++
      }

      elements.push(
        <div key={key++} className="my-3 border-l border-indigo-400/40 pl-3">
          <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-300">{label}</div>
          {collected.length > 0 ? (
            <div
              className="text-[15px] leading-7 text-gray-200/95"
              dangerouslySetInnerHTML={{ __html: parseInline(collected.join(' ')) }}
            />
          ) : null}
        </div>,
      )

      i = nextIndex
      continue
    }

    // Bullet list: collect consecutive bullets (supports -, *, • prefixes)
    if (/^[-*•]\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^[-*•]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^[-*•]\s+/, ''))
        i++
      }
      elements.push(<ul key={key++} className="mt-1 mb-2 space-y-1 pl-2 text-sm text-gray-200">{items.map((it, j) => <li key={j} className="flex items-start gap-2 leading-6"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" /><span dangerouslySetInnerHTML={{ __html: parseInline(it) }} /></li>)}</ul>)
      continue
    }

    // Numbered list: collect consecutive numbers
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ''))
        i++
      }
      elements.push(<ul key={key++} className="my-2 space-y-1.5 pl-1 text-sm text-gray-200">{items.map((it, j) => <li key={j} className="flex items-start gap-2 leading-6"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" /><span dangerouslySetInnerHTML={{ __html: parseInline(it) }} /></li>)}</ul>)
      continue
    }

    // Horizontal Rule
    if (/^---/.test(line)) {
      elements.push(<div key={key++} className="w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent my-5" />)
      i++; continue
    }



    // Action Buttons Block
    if (!skipActions && /(would you like to proceed|please review the draft|proceed to publish|publish this bounty|publish the bounty|if everything looks good)/i.test(line)) {
      const isInsufficient = /insufficient/i.test(text)
      elements.push(
        <div key={key++} className="mt-4 p-5 bg-indigo-500/10 border border-indigo-500/50 rounded-2xl flex flex-col gap-4 w-full max-w-md">
          <p className="text-[14px] text-gray-200 font-medium leading-relaxed" dangerouslySetInnerHTML={{ __html: parseInline(line) }} />
          <div className="flex flex-col sm:flex-row gap-3 mt-1">
            <button
               onClick={(e) => {
                 e.preventDefault()
                 if (typeof onPublish === 'function') onPublish()
               }}
               disabled={isInsufficient || isPublishing || isSaving}
               className={`flex-1 py-2.5 text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 ${isInsufficient ? 'bg-indigo-500/50 cursor-not-allowed opacity-60' : 'bg-indigo-500 hover:bg-indigo-400'}`}
            >
              {isPublishing ? <Loader2 size={16} className="spin-animation" /> : <Send size={16} />}
              {isPublishing ? 'Publishing...' : 'Publish Bounty'}
            </button>
            <button
               onClick={(e) => {
                 e.preventDefault()
                 if (typeof onSaveDraft === 'function') onSaveDraft()
               }}
               disabled={isPublishing || isSaving}
               className="flex-1 py-2.5 bg-gray-700/50 hover:bg-gray-700 border border-gray-600 text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSaving ? <Loader2 size={16} className="spin-animation" /> : <Send size={16} />}
              {isSaving ? 'Saving...' : 'Save Draft'}
            </button>
            <button
               onClick={(e) => {
                 e.preventDefault()
                 if (typeof onModify === 'function') onModify()
               }}
               disabled={isPublishing || isSaving}
               className="px-5 py-2.5 bg-gray-700/50 hover:bg-gray-700 border border-gray-600 text-white text-sm font-medium rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ✏️ Modify
            </button>
          </div>
        </div>
      )
      i++; continue
    }

    // Blank line → spacer
    if (line.trim() === '') {
      elements.push(<div key={key++} className="h-3" />)
      i++; continue
    }

    // Markdown Tables
    if (/^\s*\|.*\|\s*$/.test(line)) {
      const tableLines: string[] = []
      // Collect all consecutive table lines
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) {
        tableLines.push(lines[i].trim())
        i++
      }
      
      const renderRow = (rowLine: string, isHeader: boolean, idx: number) => {
        // Splitting by | but ignoring escaped pipes (if any) and trimming ends
        const cells = rowLine.split('|').slice(1, -1)
        
        // Skip separator line completely `|---|---|`
        if (cells.every(cell => /^[-: ]+$/.test(cell))) return null 

        return (
          <tr key={idx} className={`${isHeader ? 'bg-indigo-500/10' : 'border-b border-indigo-500/10 last:border-0 hover:bg-white/5 transition-colors'}`}>
            {cells.map((cell, cIdx) => (
              isHeader 
                ? <th key={cIdx} className="px-4 py-3 text-left text-[11px] font-bold text-indigo-300 uppercase tracking-wider" dangerouslySetInnerHTML={{ __html: parseInline(cell.trim()) }} />
                : <td key={cIdx} className="px-4 py-3 text-sm text-gray-200" dangerouslySetInnerHTML={{ __html: parseInline(cell.trim()) }} />
            ))}
          </tr>
        )
      }

      elements.push(
        <div key={key++} className="w-full max-w-lg my-4 overflow-hidden rounded-xl border border-indigo-500/20 shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              {tableLines.length > 0 && renderRow(tableLines[0], true, 0)}
            </thead>
            <tbody className="divide-y divide-indigo-500/10 bg-gray-900/40">
              {tableLines.slice(1).map((line, idx) => {
                const row = renderRow(line, false, idx + 1)
                return row ? row : null
              })}
            </tbody>
          </table>
        </div>
      )
      continue
    }

    // Budget Rationale
    const rationaleMatch = line.match(/^\*\*(?:Budget )?Rationale\/?(?:[^:]*):\*\*\s*(.+)/i) || line.match(/^(?:[-*]\s*)?Budget Rationale:\s*(.+)/i)
    if (rationaleMatch) {
      elements.push(
        <div key={key++} className="mt-2 mb-5 border-l-2 border-indigo-400/60 pl-3 max-w-lg">
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/15 shrink-0 mt-0.5">
              <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="Joules" width={16} height={16} className="-rotate-45" />
            </div>
            <div>
              <div className="text-[10px] font-semibold text-indigo-300 uppercase tracking-[0.16em] mb-1">Budget Rationale</div>
              <p className="text-sm text-gray-300 leading-relaxed" dangerouslySetInnerHTML={{ __html: parseInline(rationaleMatch[1]) }}></p>
            </div>
          </div>
        </div>
      )
      i++; continue
    }

    // Emoji-label summary lines: "🎯 Goal: value" or "🎯 **Goal:** value"
    if (/^[^\u0000-\u007F]\S{0,6}\s+(?:\*\*)?[A-Z][^:\n]{0,40}(?:\*\*)?:/.test(line)) {
      // Strip all ** markers first, then split cleanly at the first colon
      const cleanLine = line.replace(/\*\*/g, '').replace(/\s{2,}/g, ' ').trim()
      const colonIdx = cleanLine.indexOf(':')
      const labelPart = cleanLine.slice(0, colonIdx + 1)
      const valuePart = cleanLine.slice(colonIdx + 1).trim()
      elements.push(
        <div key={key++} className="flex items-baseline gap-2 py-1.5 border-b border-white/[0.06] last:border-0">
          <span className="text-sm font-semibold text-white whitespace-nowrap shrink-0">{labelPart}</span>
          {valuePart && <span className="text-sm text-gray-300 leading-relaxed">{valuePart}</span>}
        </div>
      )
      i++; continue
    }

    // Paragraph block: collect consecutive plain lines into a clean paragraph
    const paragraphLines = [line]
    let nextIndex = i + 1
    while (nextIndex < lines.length) {
      const nextLine = lines[nextIndex]
      if (!nextLine.trim()) break
      if (isStructuralLine(nextLine.trim())) break
      paragraphLines.push(nextLine)
      nextIndex++
    }
    renderParagraphBlock(paragraphLines.join(' '))
    i = nextIndex
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1">{elements}</div>
    </div>
  )
}

function AgentThinkingBubble({
  activeTool,
  progress,
  mode,
}: {
  activeTool: ToolActivity | null
  progress?: ProgressStep[]
  mode: 'thinking' | 'drafting'
}) {
  const _activeProgress = (progress || []).filter((step) => step.status === 'ACTIVE').slice(-1)
  const _activeTool = activeTool
  const isDrafting = mode === 'drafting'

  return (
    <div className="inline-flex min-h-7 items-center gap-2 py-1 leading-none" aria-label="Agent is working">
      <div className="flex gap-[3px] shrink-0">
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className="dot-bounce"
            style={{
              animationDelay: `${index * 0.16}s`,
              width: 6,
              height: 6,
              borderRadius: '50%',
              backgroundColor: '#9ca3af',
              display: 'inline-block',
            }}
          />
        ))}
      </div>
      <span className="text-[13px] text-gray-400 font-normal select-none">
        {isDrafting ? 'Drafting' : 'Thinking'}
      </span>
    </div>
  )
}


// ─── Types ────────────────────────────────────────────────────────────────────

interface ChatMessage {
  id: number
  type: 'bot' | 'user'
  text: string
  file?: any
  isStreaming?: boolean
  ariaResponse?: ARIAResponse
  ariaProgress?: ProgressStep[]
  searchSources?: Array<{ title: string; url: string; snippet: string }>
  // Set when this user message was generated by answering a clarification bundle
  clarificationAnswers?: Array<{ question: string; answer: string }>
}

interface ToolActivity {
  name: string
  label: string
}

interface BountyPreview {
  title: string | null
  description: string | null
  category: string | null
  estimatedPrice: number | null
  applicantsLimit: number | null
  completionDate: string | null
  applyExpireDate: string | null
}

interface SessionHistoryItem {
  id: string
  sessionId: string
  title: string
  status: 'active' | 'paused' | 'completed' | 'expired'
  createdAt?: string
  lastActive?: string
  bountySlug?: string | null
}

interface ChatSidebarProps {
  formData: any
  setFormData: (data: any) => void
  onBack: () => void
  userData?: any
  isGuest?: boolean
  openHistory?: boolean
}

const GUEST_TOKEN_LIMIT = 75000

function inferGenerationMode(message: string): 'thinking' | 'drafting' {
  const text = (message || '').toLowerCase().trim()
  if (!text) return 'thinking'
  const draftingPattern = /(draft|build\s+(the\s+)?bounty|write\s+(the\s+)?bounty|make\s+(the\s+|a\s+)?bounty|create\s+(the\s+|a\s+)?bounty|full\s+bounty|final\s+bounty|complete\s+bounty|publish\s+it|save\s+draft)/i
  return draftingPattern.test(text) ? 'drafting' : 'thinking'
}

function inferModeFromEmission(label?: string | null): 'thinking' | 'drafting' {
  const text = (label || '').toLowerCase()
  if (!text) return 'thinking'
  if (/(draft|final brief|full bounty|bounty card|publish-ready|description writing)/i.test(text)) {
    return 'drafting'
  }
  return 'thinking'
}

// ─── Budget Constraint Detection ──────────────────────────────────────────────
const MIN_BOUNTY_BUDGET = 500 // Joules — platform-wide minimum

interface BudgetConstraint {
  qualifier: 'minimum' | 'maximum' | 'around'
  amount: number          // parsed numeric value
  directive: string       // human-readable label e.g. "minimum 500 Joules"
}

// Detects user-stated budget constraints from the message text.
function extractBudgetConstraint(text: string): BudgetConstraint | null {
  if (!text) return null

  // Patterns: "minimum budget 100 joules", "keep budget around 200", "max 500 joule", etc.
  const patterns = [
    /(?:minimum|min|at\s+least|keep.{0,20}(?:budget|price|cost).{0,10}around|not\s+less\s+than)\s+(\d[\d,.]*)(?:\s*joules?)?/i,
    /(?:maximum|max|at\s+most|up\s+to|no\s+more\s+than)\s+(\d[\d,.]*)(?:\s*joules?)?/i,
    /(?:budget|price|cost)\s+(?:of\s+)?(?:around|approximately|about|roughly)?\s*(\d[\d,.]*)(?:\s*joules?)?/i,
    /(\d[\d,.]*)\s*joules?\s+(?:budget|price|cost|minimum|max)/i,
  ]

  for (const pattern of patterns) {
    const match = text.match(pattern)
    if (match) {
      const rawAmount = parseFloat(match[1].replace(/,/g, ''))
      const isMin = /minimum|min|at\s+least|not\s+less/i.test(text)
      const isMax = /maximum|max|at\s+most|up\s+to|no\s+more/i.test(text)
      const qualifier: BudgetConstraint['qualifier'] = isMin ? 'minimum' : isMax ? 'maximum' : 'around'
      return { qualifier, amount: rawAmount, directive: `${qualifier} ${rawAmount} Joules` }
    }
  }
  return null
}

function buildBudgetDirective(constraint: BudgetConstraint): string {
  return `[BUDGET_CONSTRAINT] The user has explicitly requested a ${constraint.directive} budget. You MUST set estimatedPrice to respect this constraint. The platform minimum is ${MIN_BOUNTY_BUDGET} Joules — never go below that. Do NOT suggest a budget lower than the user's stated minimum or higher than their stated maximum. `
}

function stripInternalMessageDirectives(text: string): string {
  return (text || '')
    .replace(/\[CATEGORY_HINT:\s*"[^"]+"\]\s*Based on the task description, the most relevant category appears to be "[^"]+". Please assign this category unless the description clearly indicates a different one\.\s*/gi, '')
    .replace(/\[BUDGET_CONSTRAINT\]\s*The user has explicitly requested a .*? budget\. You MUST set estimatedPrice to respect this constraint\. The platform minimum is \d[\d,]* Joules — never go below that\. Do NOT suggest a budget lower than the user's stated minimum or higher than their stated maximum\.\s*/gi, '')
    .trim()
}

/**
 * Strip "[Uploaded: filename]" and "[Attached: filename]" from a user message's
 * display text. These labels are shown by the FilePreview chip — rendering them
 * again as raw text would be redundant and confusing.
 */
function stripFileChipFromText(text: string): string {
  return (text || '')
    .replace(/\n?\[Uploaded:[^\]]*\]/gi, '')
    .replace(/\n?\[Attached:[^\]]*\]/gi, '')
    .trim()
}

/**
 * Parse a message text that was generated by answering a clarification bundle.
 * Handles two stored formats:
 *   New: "Q: question\nA: answer\n\nQ: question2\nA: answer2"
 *   Legacy: "question text: answer\nquestion2 text: answer2"
 * Returns the structured pairs so the styled Q/A bubble renders on restore.
 */
function parseStoredClarificationAnswers(text: string): Array<{ question: string; answer: string }> | undefined {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean)
  if (lines.length === 0) return undefined

  const results: Array<{ question: string; answer: string }> = []

  // New format: "Q: question\nA: answer"
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('Q:') && lines[i + 1]?.startsWith('A:')) {
      results.push({ question: lines[i].slice(2).trim(), answer: lines[i + 1].slice(2).trim() })
      i++
    }
  }
  if (results.length > 0) return results

  // Legacy format: "Question text: answer" — question must be > 15 chars to avoid false positives
  // on normal user messages. Every line must match for the whole message to be treated as Q/A.
  const legacy = lines.map(line => {
    const colonIdx = line.indexOf(': ')
    if (colonIdx > 15) {
      return { question: line.slice(0, colonIdx).trim(), answer: line.slice(colonIdx + 2).trim() }
    }
    return null
  })
  if (legacy.length > 0 && legacy.every(p => p !== null)) {
    return legacy as Array<{ question: string; answer: string }>
  }

  return undefined
}

/**
 * Restore messages from the DB.  Clarification widgets are stripped from every
 * bot message except the very last one (which may still be awaiting an answer).
 * User messages with "Q: / A:" lines are parsed back into clarificationAnswers
 * so they render as the styled summary bubble instead of plain text.
 * User messages with a persisted `fileMeta` field get a `file` object so the
 * FilePreview chip renders correctly instead of the raw "[Attached: …]" text.
 */
function restoreMessages(
  msgs: any[],
  nextId: () => number,
): Array<{
  id: number
  type: 'user' | 'bot'
  text: string
  file?: { filename: string; url?: string; id?: string }
  ariaResponse?: ARIAResponse
  clarificationAnswers?: Array<{ question: string; answer: string }>
}> {
  return msgs.map((m: any, index: number) => {
    const isBot = m.role !== 'user'
    const isLastMessage = index === msgs.length - 1
    const rawText = isBot ? (m.content || '') : stripInternalMessageDirectives(m.content || '')

    let ariaResponse: ARIAResponse | undefined = m.parsedResponse || undefined
    // Strip clarification widgets from all non-last bot messages.
    // The Q/A answer bubble in the subsequent user message already records what was answered.
    if (ariaResponse && isBot && !isLastMessage && ariaResponse.clarification) {
      ariaResponse = { ...ariaResponse, clarification: undefined }
    }

    const clarificationAnswers = !isBot ? parseStoredClarificationAnswers(rawText) : undefined

    // Restore the file object from persisted fileMeta so FilePreview renders
    // the chip correctly without needing to show the raw "[Attached file: filename]" text.
    let fileObj: { filename: string; url?: string; id?: string } | undefined =
      !isBot && m.fileMeta?.filename ? { filename: m.fileMeta.filename, url: m.fileMeta.url, id: m.fileMeta.id } : undefined

    // Fallback for old sessions where fileMeta wasn't persisted: detect the
    // "[Attached file: filename]" or "[Attached: filename]" pattern in the stored content.
    if (!fileObj && !isBot) {
      const attachedMatch = rawText.match(/\[Attached(?:\s+file)?:\s*([^\]]+)\]/i)
      if (attachedMatch) {
        fileObj = { filename: attachedMatch[1].trim() }
      }
    }

    // Strip the file injection block from displayed text.
    // The backend appends "[Attached file: name]\n\n{extracted text}" to the message
    // for LLM context — none of that should render as chat text.
    // We cut everything from the first occurrence of "[Attached …]" onwards, keeping
    // only the user's original typed text before it.
    let displayText = rawText
    if (fileObj && !isBot) {
      // Remove from "[Attached file:" or "[Attached:" pattern to end of string
      displayText = rawText
        .replace(/\n*\[Attached(?:\s+file)?:[^\]]*\][\s\S]*/i, '')
        .replace(/\n?\[Uploaded:[^\]]*\]/gi, '')
        .trim()
    }

    return {
      id: nextId(),
      type: isBot ? 'bot' : 'user',
      text: displayText,
      ariaResponse,
      ...(fileObj ? { file: fileObj } : {}),
      ...(clarificationAnswers ? { clarificationAnswers } : {}),
    }
  })
}

// ─── Constants ────────────────────────────────────────────────────────────────

// ─── ChatSidebar Component ────────────────────────────────────────────────────

export default function ChatSidebar({ formData, setFormData, onBack, isGuest = false, openHistory = false }: ChatSidebarProps) {
  const { user, refreshUser } = useUser() || {}
  const { openModal } = useAuthModal()
  const { isIndigoTheme, getThemeValue } = useTheme()
  const router = useRouter()

  // ── Guest identity — session ID resolved from URL ?gsid param or server start ─
  const [isGuestSessionStarting, setIsGuestSessionStarting] = useState(false)
  const [guestSessionBlocked, setGuestSessionBlocked] = useState(false)
  // FingerprintJS visitor ID — loaded on mount for guest sessions only
  const fingerprintIdRef = useRef<string | null>(null)

  // ── State ───────────────────────────────────────────────────────────────────
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isMounted, setIsMounted] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const [isAgentThinking, setIsAgentThinking] = useState(false)
  const [generationMode, setGenerationMode] = useState<'thinking' | 'drafting'>('thinking')
  const [activeTool, setActiveTool] = useState<ToolActivity | null>(null)
  const [bountyPreview, setBountyPreview] = useState<BountyPreview | null>(null)
  const [previewMissingFields, setPreviewMissingFields] = useState<string[]>([])
  const [selectedFile, setSelectedFile] = useState<any>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [showExitConfirm, setShowExitConfirm] = useState(false)
  const [showPublishConfirm, setShowPublishConfirm] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const pendingAction = useBountyDraftStore((state) => state.pendingAction)
  const setPendingAction = useBountyDraftStore((state) => state.setPendingAction)
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const [tokensUsed, setTokensUsed] = useState<number>(0)
  // Guests are capped at 100k; authenticated users at 150k
  const MAX_SESSION_TOKENS = isGuest ? GUEST_TOKEN_LIMIT : 200000
  const isMemoryExhausted = tokensUsed >= MAX_SESSION_TOKENS
  // Guest sign-in modal state
  const [guestModalOpen, setGuestModalOpen] = useState(false)
  const [guestModalIntent, setGuestModalIntent] = useState<'publish' | 'draft' | 'session_ended'>('publish')
  const [sessionCreditsLeft, setSessionCreditsLeft] = useState<number | null>(null)
  const [isSessionPurchaseModalOpen, setIsSessionPurchaseModalOpen] = useState(false)
  const [sessionHistory, setSessionHistory] = useState<SessionHistoryItem[]>([])
  const [isHistoryLoading, setIsHistoryLoading] = useState(false)
  const [isHistoryLoadingMore, setIsHistoryLoadingMore] = useState(false)
  const [historyPage, setHistoryPage] = useState(1)
  const [historyHasMore, setHistoryHasMore] = useState(false)
  const [showHistoryDropdown, setShowHistoryDropdown] = useState(false)
  const [historyDropdownPos, setHistoryDropdownPos] = useState<{ top: number; right: number; left?: number }>({ top: 64, right: 16 })
  const [historySearch, setHistorySearch] = useState('')
  const [isReadOnlySession, setIsReadOnlySession] = useState(false)
  const [isCurrentSessionCharged, setIsCurrentSessionCharged] = useState(false)
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)
  const [currentSessionBountySlug, setCurrentSessionBountySlug] = useState<string | null>(null)
  const currentSessionIdRef = useRef<string | null>(null)
  const [expandedSourceRows, setExpandedSourceRows] = useState<Record<number, boolean>>({})
  const sessionConsumed = useRef(false)
  // Guests have no server-side session to deactivate on exit
  useEndChatSessionOnExit(isGuest ? null : currentSessionId)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // ── Load FingerprintJS for guest sessions (non-blocking) ──────────────────
  useEffect(() => {
    if (!isGuest) return
    import('@fingerprintjs/fingerprintjs')
      .then((FingerprintJS) => FingerprintJS.default.load())
      .then((fp) => fp.get())
      .then((result) => { fingerprintIdRef.current = result.visitorId })
      .catch(() => { /* non-fatal — identity resolution falls back to cookie + IP */ })
  }, [isGuest])

  // Keep ref in sync so sendToAgent always has the latest sessionId without closure staleness
  useEffect(() => {
    currentSessionIdRef.current = currentSessionId
  }, [currentSessionId])

  const handleCopy = (id: number, text: string) => {
    if (!text) return
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleEdit = (text: string) => {
    setInputValue(text)
    if (textareaRef.current) {
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto'
          textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px'
        }
      }, 0)
      textareaRef.current.focus()
    }
  }

  const handleInlineFieldUpdate = useCallback((messageId: number, field: string, rawValue: any) => {
    let value = rawValue
    if (field === 'estimatedPrice' || field === 'applicantsLimit') {
      value = Number(rawValue)
      if (!Number.isFinite(value) || value <= 0) {
        toast.error(`Invalid ${field === 'estimatedPrice' ? 'budget' : 'applicants'} value`)
        return
      }
      if (field === 'estimatedPrice' && value < MIN_BOUNTY_BUDGET) {
        toast.error(`Bounty budget cannot be less than ${MIN_BOUNTY_BUDGET} Joules`)
        return
      }
      if (field === 'applicantsLimit' && value > 50) {
        toast.error('Applicants limit cannot be more than 50')
        return
      }
    }

    setFormData((prev: any) => ({ ...prev, [field]: value }))

    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== messageId || !m.ariaResponse?.components) return m
        const nextComponents = m.ariaResponse.components.map((c: any) => {
          if (c.type !== 'BOUNTY_CARD' || !c.bounty) return c
          return {
            ...c,
            bounty: {
              ...c.bounty,
              [field]: value,
            },
          }
        })
        return {
          ...m,
          ariaResponse: {
            ...m.ariaResponse,
            components: nextComponents,
          },
        }
      }),
    )
  }, [setFormData])

  // ── Persist inline edits silently to backend ────────────────────────────────
  const handleSaveEdits = useCallback(async (updates: Record<string, any>) => {
    const sid = currentSessionIdRef.current
    if (!sid || isReadOnlySession) return
    try {
      await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bountyChatbot`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: sid,
          action: 'UPDATE_FORM_DATA',
          actionPayload: updates,
          message: '',
        }),
      })
    } catch {
      // non-fatal — React state already updated, DB sync is best-effort
    }
  }, [isReadOnlySession])

  // ── Refs ────────────────────────────────────────────────────────────────────
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const messagesContainerRef = useRef<HTMLDivElement | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)
  // true when the user has manually scrolled up during streaming
  const userScrolledUpRef = useRef(false)
  const [showScrollToBottom, setShowScrollToBottom] = useState(false)
  const hasLoadedSession = useRef(false)
  const hasSentInit = useRef(false)
  const messageIdRef = useRef(0)
  const streamingMessageRef = useRef<string>('')
  const abortControllerRef = useRef<AbortController | null>(null)
  const historyDropdownRef = useRef<HTMLDivElement | null>(null)
  const historySearchInputRef = useRef<HTMLInputElement | null>(null)
  const historyReqSeqRef = useRef(0)
  const latestHistoryReqRef = useRef(0)
  // Persists user-stated budget constraints across the session
  const userBudgetConstraintRef = useRef<BudgetConstraint | null>(null)

  const nextId = () => ++messageIdRef.current
  const HISTORY_DEBUG = false

  const fetchSessionCredits = useCallback(async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/agent-sessions/get-session?serviceType=bounty`, {
        credentials: 'include',
      })
      const data = await res.json()
      if (data?.session) {
        const total = (data.session.freeSessionsRemaining || 0) + (data.session.purchasedSessions || 0)
        setSessionCreditsLeft(total)
      }
    } catch {
      // noop
    }
  }, [])

  const fetchSessionHistory = useCallback(async (page = 1, append = false) => {
    const reqId = ++historyReqSeqRef.current
    latestHistoryReqRef.current = reqId
    if (HISTORY_DEBUG) {
      console.log('[History] fetch:start', {
        reqId,
        page,
        append,
        showHistoryDropdown,
        historySearch,
      })
    }
    if (append) {
      setIsHistoryLoadingMore(true)
    } else {
      setIsHistoryLoading(true)
    }
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chat-sessions/list?serviceType=bounty&page=${page}&limit=10&_ts=${Date.now()}`, {
        credentials: 'include',
        cache: 'no-store',
      })
      const data = await res.json()
      if (HISTORY_DEBUG) {
        console.log('[History] fetch:response', {
          reqId,
          status: res.status,
          ok: res.ok,
          sessionsLen: Array.isArray(data?.sessions) ? data.sessions.length : -1,
          pagination: data?.pagination || null,
        })
      }

      if (reqId !== latestHistoryReqRef.current) {
        if (HISTORY_DEBUG) {
          console.warn('[History] fetch:stale-response-ignored', {
            reqId,
            latest: latestHistoryReqRef.current,
          })
        }
        return
      }
      if (res.ok && data?.sessions) {
        const incoming = (Array.isArray(data.sessions) ? data.sessions : [])
          .filter((s: any) => Boolean(s && s.sessionId))
          .map((s: any) => ({
            id: s.id || s.sessionId,
            sessionId: s.sessionId,
            title: s.title || 'Untitled Session',
            status: s.status || 'paused',
            createdAt: s.createdAt,
            lastActive: s.lastActive,
            bountySlug: s.bountySlug || null,
          }))
        setSessionHistory((prev) => {
          if (HISTORY_DEBUG) {
            console.log('[History] state:before-set', {
              reqId,
              append,
              prevLen: prev.length,
              incomingLen: incoming.length,
              prevIds: prev.map((x) => x.sessionId).slice(0, 12),
              incomingIds: incoming.map((x) => x.sessionId).slice(0, 12),
            })
          }
          if (!append) {
            if (HISTORY_DEBUG) {
              console.log('[History] state:set-replace', {
                reqId,
                nextLen: incoming.length,
              })
            }
            return incoming
          }
          const seen = new Set(prev.map((s) => s.sessionId))
          const merged = [...prev]
          for (const session of incoming) {
            if (!seen.has(session.sessionId)) {
              merged.push(session)
            }
          }
          if (HISTORY_DEBUG) {
            console.log('[History] state:set-append', {
              reqId,
              nextLen: merged.length,
              mergedIds: merged.map((x) => x.sessionId).slice(0, 20),
            })
          }
          return merged
        })
        const currentPage = Number(data?.pagination?.page || page)
        const totalPages = Number(data?.pagination?.totalPages || currentPage)
        setHistoryPage(currentPage)
        setHistoryHasMore(currentPage < totalPages)
      }
    } catch {
      // noop
    } finally {
      if (append) {
        setIsHistoryLoadingMore(false)
      } else {
        setIsHistoryLoading(false)
      }
      if (HISTORY_DEBUG) {
        console.log('[History] fetch:done', { reqId, append })
      }
    }
  }, [HISTORY_DEBUG, historySearch, showHistoryDropdown])

  const handleLoadMoreHistory = useCallback(() => {
    if (isHistoryLoadingMore || !historyHasMore) return
    fetchSessionHistory(historyPage + 1, true)
  }, [fetchSessionHistory, historyHasMore, historyPage, isHistoryLoadingMore])

  const handleToggleHistoryDropdown = useCallback(() => {
    if (showHistoryDropdown) {
      setShowHistoryDropdown(false)
      return
    }
    // Capture button position so the fixed dropdown is anchored to it
    if (historyDropdownRef.current) {
      const rect = historyDropdownRef.current.getBoundingClientRect()
      const isMobile = window.innerWidth < 480
      // On mobile: stretch edge-to-edge (left+right) so it's never clipped
      // On desktop: anchor to the button's right edge
      setHistoryDropdownPos(
        isMobile
          ? { top: rect.bottom + 8, left: 8, right: 8 }
          : { top: rect.bottom + 8, right: Math.max(8, window.innerWidth - rect.right) },
      )
    }
    setHistorySearch('')
    setShowHistoryDropdown(true)
    if (HISTORY_DEBUG) {
      console.log('[History] dropdown:open', {
        currentSessionId,
        sessionHistoryLen: sessionHistory.length,
      })
    }
    if (!isHistoryLoading && !isHistoryLoadingMore) {
      fetchSessionHistory(1, false)
    }
  }, [
    HISTORY_DEBUG,
    currentSessionId,
    showHistoryDropdown,
    fetchSessionHistory,
    isHistoryLoading,
    isHistoryLoadingMore,
    sessionHistory.length,
  ])

  const handleNewChatSession = useCallback(async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chat-sessions/new`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceType: 'bounty' }),
      })
      const data = await res.json()
      if (!res.ok) {
        if (res.status === 402 || data?.code === 'INSUFFICIENT_SESSIONS') {
          setSessionCreditsLeft(0)
          if (isGuest) {
            setGuestModalIntent('session_ended')
            setGuestModalOpen(true)
          } else {
            setIsSessionPurchaseModalOpen(true)
          }
          return
        }
        throw new Error(data?.error || 'Failed to create new chat')
      }
      sessionConsumed.current = false
      setIsCurrentSessionCharged(false)
      // Navigate to a clean URL — strip history=1 so the dropdown doesn't auto-open after reload
      const nextUrl = new URL(window.location.href)
      nextUrl.searchParams.delete('history')
      if (data.sessionId) {
        nextUrl.searchParams.set('gsid', data.sessionId)
        sessionStorage.setItem('loadBountySession', data.sessionId)
      }
      window.location.href = nextUrl.toString()
    } catch (error: any) {
      toast.error(error?.message || 'Failed to create new chat')
    }
  }, [])

  const handleSessionPurchaseSuccess = useCallback(async (_addedSessions: number) => {
    setIsSessionPurchaseModalOpen(false)
    await fetchSessionCredits()
    if (_addedSessions > 0) {
      handleNewChatSession()
    }
  }, [fetchSessionCredits, handleNewChatSession])

  const handleOpenPastSession = useCallback(async (sessionId: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chat-sessions/switch`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || 'Could not switch session')
      }
      // Store the target sessionId so init() can fetch it directly after reload.
      // Strip history=1 so switching to a past session doesn't re-open the dropdown.
      const switchUrl = new URL(window.location.href)
      switchUrl.searchParams.delete('history')
      sessionStorage.setItem('loadBountySession', data.sessionId || sessionId)
      window.location.href = switchUrl.toString()
    } catch (error: any) {
      toast.error(error?.message || 'Could not switch session')
    }
  }, [])

  const getRelativeSessionTime = useCallback((isoDate?: string | null) => {
    if (!isoDate) return 'Unknown'
    const dt = new Date(isoDate)
    if (Number.isNaN(dt.getTime())) return 'Unknown'
    
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const sessionDate = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate())
    
    const diffMs = today.getTime() - sessionDate.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    
    if (diffDays <= 0) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 30) return `${diffDays}d ago`
    
    const diffMonths = Math.floor(diffDays / 30)
    if (diffMonths === 1) return '1mo ago'
    if (diffMonths < 12) return `${diffMonths}mo ago`
    
    const diffYears = Math.floor(diffMonths / 12)
    return diffYears === 1 ? '1y ago' : `${diffYears}y ago`
  }, [])

  const filteredSessionHistory = useMemo(() => {
    const getSessionTs = (s: SessionHistoryItem) => {
      const iso = s.createdAt
      if (!iso) return 0
      const ts = new Date(iso).getTime()
      return Number.isNaN(ts) ? 0 : ts
    }

    const query = historySearch.trim().toLowerCase()
    if (!query) {
      const sorted = [...sessionHistory].sort((a, b) => getSessionTs(b) - getSessionTs(a))
      if (HISTORY_DEBUG) {
        console.log('[History] filter:no-query', {
          query,
          sessionHistoryLen: sessionHistory.length,
          sortedLen: sorted.length,
          sortedIds: sorted.map((x) => x.sessionId).slice(0, 20),
        })
      }
      return sorted
    }

    const matched = sessionHistory.filter((s) => {
      const title = (s.title || 'Untitled Session').toLowerCase()
      const status = (s.status || '').toLowerCase()
      return title.includes(query) || status.includes(query)
    })

    const ranked = matched.sort((a, b) => {
      const aTitle = (a.title || 'Untitled Session').toLowerCase()
      const bTitle = (b.title || 'Untitled Session').toLowerCase()
      const aStarts = aTitle.startsWith(query) ? 1 : 0
      const bStarts = bTitle.startsWith(query) ? 1 : 0
      if (aStarts !== bStarts) return bStarts - aStarts
      const aPos = aTitle.indexOf(query)
      const bPos = bTitle.indexOf(query)
      if (aPos !== bPos) return aPos - bPos
      return getSessionTs(b) - getSessionTs(a)
    })
    if (HISTORY_DEBUG) {
      console.log('[History] filter:query', {
        query,
        sessionHistoryLen: sessionHistory.length,
        matchedLen: matched.length,
        rankedLen: ranked.length,
        rankedIds: ranked.map((x) => x.sessionId).slice(0, 20),
      })
    }
    return ranked
  }, [HISTORY_DEBUG, sessionHistory, historySearch])

  useEffect(() => {
    const onDocPointerDown = (event: MouseEvent) => {
      if (!showHistoryDropdown || !historyDropdownRef.current) return
      const path = typeof event.composedPath === 'function' ? event.composedPath() : []
      if (path.includes(historyDropdownRef.current)) return
      const target = event.target as Node
      if (!historyDropdownRef.current.contains(target)) {
        setShowHistoryDropdown(false)
      }
    }
    document.addEventListener('mousedown', onDocPointerDown, true)
    return () => document.removeEventListener('mousedown', onDocPointerDown, true)
  }, [showHistoryDropdown])

  useEffect(() => {
    if (!showHistoryDropdown) return
    requestAnimationFrame(() => historySearchInputRef.current?.focus())
  }, [showHistoryDropdown])

  useEffect(() => {
    const hasQuery = historySearch.trim().length > 0
    if (!showHistoryDropdown || hasQuery) return
    if (isHistoryLoading || isHistoryLoadingMore) return
    if (!historyHasMore) return
    if (sessionHistory.length >= 10) return
    fetchSessionHistory(historyPage + 1, true)
  }, [
    showHistoryDropdown,
    historySearch,
    sessionHistory.length,
    historyHasMore,
    historyPage,
    isHistoryLoading,
    isHistoryLoadingMore,
    fetchSessionHistory,
  ])

  useEffect(() => {
    const hasQuery = historySearch.trim().length > 0
    if (!showHistoryDropdown || !hasQuery) return
    if (isHistoryLoading || isHistoryLoadingMore) return
    if (filteredSessionHistory.length > 0) return
    if (!historyHasMore) return
    fetchSessionHistory(historyPage + 1, true)
  }, [
    showHistoryDropdown,
    historySearch,
    filteredSessionHistory.length,
    historyHasMore,
    historyPage,
    isHistoryLoading,
    isHistoryLoadingMore,
    fetchSessionHistory,
  ])

  useEffect(() => {
    if (!HISTORY_DEBUG || !showHistoryDropdown) return
    console.log('[History] render', {
      showHistoryDropdown,
      historySearch,
      sessionHistoryLen: sessionHistory.length,
      filteredLen: filteredSessionHistory.length,
      visibleIds: filteredSessionHistory.map((x) => x.sessionId).slice(0, 20),
    })
  }, [HISTORY_DEBUG, showHistoryDropdown, historySearch, sessionHistory.length, filteredSessionHistory.length])


  // ── Voice Input ─────────────────────────────────────────────────────────────
  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    clearTranscript,
    error: voiceError,
    isSupported: voiceSupported,
  } = useVoiceInput({
    silenceTimeoutSec: 4,
    onTranscript: (text) => setInputValue(text),
    onEnd: () => {
      // Auto-clear transcript from hook state after it's in textarea
    },
    onError: (err) => toast.error(err),
  })

  // Sync voice transcript → input field
  useEffect(() => {
    if (transcript) setInputValue(transcript)
  }, [transcript])

  // ── Scroll logic ─────────────────────────────────────────────────────────────
  // Scrolls to the bottom only when the user has not manually scrolled up.
  const scrollToBottom = useCallback((force = false) => {
    if (!force && userScrolledUpRef.current) return
    const container = messagesContainerRef.current
    if (container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' })
    } else {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  // Listen for manual scroll on the messages container.
  // If user scrolls up → pause auto-scroll and show the "↓" button.
  // If user scrolls to/near the bottom → resume auto-scroll and hide the button.
  useEffect(() => {
    const container = messagesContainerRef.current
    if (!container) return

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container
      // Consider "at bottom" when within 80px of the end
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 80
      if (isAtBottom) {
        userScrolledUpRef.current = false
        setShowScrollToBottom(false)
      } else {
        userScrolledUpRef.current = true
        setShowScrollToBottom(true)
      }
    }

    container.addEventListener('scroll', handleScroll, { passive: true })
    return () => container.removeEventListener('scroll', handleScroll)
  }, [])

  // Auto-scroll when new content arrives — but only if the user hasn't scrolled up.
  useEffect(() => {
    scrollToBottom()
  }, [messages, isAgentThinking, activeTool, scrollToBottom])

  // ── Handle Stop ─────────────────────────────────────────────────────────────
  const handleStop = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      setIsAgentThinking(false)
      setActiveTool(null)
      // Clear streaming flag and remove empty placeholders (no text = stuck "Thinking..." bubble)
      setMessages((prev) =>
        prev
          .map((m) => (m.type === 'bot' && m.isStreaming ? { ...m, isStreaming: false } : m))
          .filter((m) => !(m.type === 'bot' && !m.text && !m.ariaResponse && !m.isStreaming))
      )
    }
  }, [])

  // ── Auto-pop Guest Auth Modal on Exhaustion ─────────────────────────────────
  useEffect(() => {
    if (isGuest && isMemoryExhausted && hasLoadedSession.current) {
      const wait = setTimeout(() => {
        setGuestModalIntent('session_ended')
        setGuestModalOpen(true)
      }, 400)
      return () => clearTimeout(wait)
    }
  }, [isGuest, isMemoryExhausted])

  // ── Session restore / init ──────────────────────────────────────────────────
  useEffect(() => {
    if (hasLoadedSession.current) return
    hasLoadedSession.current = true

    const init = async () => {
      // ── Post-auth restore guard: skip regular init when ?restore=1&gsid=... ──
      // The restore effect (below) owns this path entirely — if we also run the
      // auth session fetch + __INIT__ here, it creates a duplicate greeting that
      // conflicts with the migrated guest messages.
      if (typeof window !== 'undefined') {
        const _p = new URLSearchParams(window.location.search)
        if (_p.get('restore') === '1' && _p.get('gsid')) return
      }

      // ── Guest fast-path: session ID from URL ?gsid or server start ──────────
      if (isGuest) {
        // Check URL for ?gsid (session ID written by CreateBountyLayout after EntryScreen)
        const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null
        const gsid = urlParams?.get('gsid') || null

        if (gsid) {
          // Clean gsid from URL without re-navigating
          const cleanParams = new URLSearchParams(window.location.search)
          cleanParams.delete('gsid')
          const cleanQuery = cleanParams.toString()
          window.history.replaceState(null, '', window.location.pathname + '?' + (cleanQuery || 'mode=bot'))

          currentSessionIdRef.current = gsid
          setCurrentSessionId(gsid)
          if (!hasSentInit.current) {
            hasSentInit.current = true
            sendToAgent('__INIT__', null, null, gsid)
          }
        } else {
          // No session in URL — auto-start one (botOnlyMode or direct navigation)
          setIsGuestSessionStarting(true)
          try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounty-guest/start`, {
              method: 'POST',
              credentials: 'include', // required: saves rp_guest_id cookie for cross-origin deployments
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ fingerprintId: fingerprintIdRef.current }),
            })
            const data = await res.json()

            if (res.status === 400) {
              // Authenticated user on guest-only page — session rejected by backend
              setGuestSessionBlocked(true)
              setMessages([{
                id: nextId(),
                type: 'bot' as const,
                text: "You're already signed in. Please [create your bounty from the dashboard](/dashboard/bounty/create?mode=bot) to use your full sessions.",
                isStreaming: false,
              }])
              return
            }

            if (res.status === 403 && data.code === 'GUEST_SESSION_EXHAUSTED') {
              setTokensUsed(MAX_SESSION_TOKENS)
              setSessionCreditsLeft(0)
              setGuestModalIntent('session_ended')
              setGuestModalOpen(true)
              setIsGuestSessionStarting(false)
              return
            }

            if (res.status === 429) {
              // Rate-limited — prompt sign-in so they can use full account sessions
              router.push(`/sign-in?callbackUrl=${encodeURIComponent('/dashboard/bounty/create?mode=bot')}`)
              return
            }

            if (data.success) {
              currentSessionIdRef.current = data.sessionId
              setCurrentSessionId(data.sessionId)
              hasSentInit.current = true
              sendToAgent('__INIT__', null, null, data.sessionId)
            } else {
              setGuestSessionBlocked(true)
              setMessages([{
                id: nextId(),
                type: 'bot' as const,
                text: data.error || 'Failed to start session. Please refresh and try again.',
                isStreaming: false,
              }])
            }
          } catch {
            // non-fatal — guest session start failed
          } finally {
            setIsGuestSessionStarting(false)
          }
        }
        return // do NOT fetchSessionCredits for guests
      }

      try {
        // If handleOpenPastSession stored a target sessionId (e.g. completed session), use it
        const targetSessionId = sessionStorage.getItem('loadBountySession')
        if (targetSessionId) sessionStorage.removeItem('loadBountySession')

        const getChatSessionUrl = targetSessionId
          ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chat-sessions/getChatSession?sessionId=${encodeURIComponent(targetSessionId)}`
          : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/chat-sessions/getChatSession`

        const res = await fetch(getChatSessionUrl, {
          method: 'GET',
          credentials: 'include',
        })
        // Always attempt to parse, even for non-200
        let data: any = null
        try { data = await res.json() } catch { /* ignore */ }

        if (data?.success && data.session) {
          const sid = data.session.sessionId || null
          currentSessionIdRef.current = sid
          setCurrentSessionId(sid)
          setIsReadOnlySession(data.session.status === 'completed')
          const bountyRef = data.session.bounty
          const bountyId = typeof bountyRef === 'string' && bountyRef
            ? bountyRef
            : (typeof bountyRef === 'object' && bountyRef ? bountyRef.id || null : null)
          setCurrentSessionBountySlug(bountyId)
          const msgs = data.session.messages || []

          if (msgs.length > 0) {
            // Restore full session history — clarification widgets stripped from non-last messages
            const restored = restoreMessages(msgs, nextId)

            // If the session has real formData but the last bot message lost its
            // parsedResponse (old sessions before schema fix), rebuild the BOUNTY_CARD
            const fd = data.session.formData
            const hasDraft = fd && fd.title && String(fd.title).trim().length > 0
            if (hasDraft) {
              const hasExistingBountyCard = restored.some((message) =>
                message.type === 'bot' &&
                Array.isArray(message.ariaResponse?.components) &&
                message.ariaResponse.components.some((component: any) => component?.type === 'BOUNTY_CARD')
              )

              const restoredDraftCard = {
                responseId: 'restored',
                sessionId: data.session.sessionId,
                timestamp: new Date().toISOString(),
                message: 'Your saved bounty draft is restored below.',
                components: [{
                  type: 'BOUNTY_CARD',
                  version: fd.version || 1,
                  bounty: {
                    title: fd.title,
                    description: fd.description,
                    estimatedPrice: fd.estimatedPrice,
                    applicantsLimit: fd.applicantsLimit,
                    applyExpireDate: fd.applyExpireDate,
                    completionDate: fd.completionDate,
                    category: fd.category,
                    status: fd.status || 'DRAFT',
                    attachmentFiles: fd.attachmentFiles,
                    product_files: fd.product_files,
                  },
                  editableFields: ['estimatedPrice', 'completionDate', 'applyExpireDate', 'applicantsLimit', 'title']
                }],
                actions: {
                  primary: [
                    { id: 'pub', label: 'Publish Now', icon: 'Rocket', action: { type: 'PUBLISH' }, variant: 'PRIMARY' as const, tokenCost: 'ZERO' as const },
                    { id: 'save', label: 'Save Draft', icon: 'Save', action: { type: 'SAVE_DRAFT' }, variant: 'SECONDARY' as const, tokenCost: 'ZERO' as const }
                  ],
                  secondary: [
                    { id: 'edit_bug', label: 'Change Budget', icon: 'Coins', action: { type: 'OPEN_INLINE_EDITOR', field: 'estimatedPrice' }, variant: 'SECONDARY' as const, tokenCost: 'ZERO' as const },
                    { id: 'edit_apply', label: 'Change Apply By', icon: 'Timer', action: { type: 'OPEN_INLINE_EDITOR', field: 'applyExpireDate' }, variant: 'SECONDARY' as const, tokenCost: 'ZERO' as const },
                    { id: 'edit_dead', label: 'Change Deadline', icon: 'Calendar', action: { type: 'OPEN_INLINE_EDITOR', field: 'completionDate' }, variant: 'SECONDARY' as const, tokenCost: 'ZERO' as const },
                    { id: 'edit_app', label: 'Change Applicants', icon: 'Users', action: { type: 'OPEN_INLINE_EDITOR', field: 'applicantsLimit' }, variant: 'SECONDARY' as const, tokenCost: 'ZERO' as const },
                    { id: 'edit_title', label: 'Edit Title', icon: 'Edit3', action: { type: 'OPEN_INLINE_EDITOR', field: 'title' }, variant: 'SECONDARY' as const, tokenCost: 'ZERO' as const }
                  ]
                }
              }

              if (!hasExistingBountyCard) {
                const lastBotIdx = [...restored].map((m, i) => ({ m, i }))
                  .reverse()
                  .find(({ m }) => m.type === 'bot' && !m.ariaResponse)?.i

                if (lastBotIdx !== undefined) {
                  restored[lastBotIdx].ariaResponse = restoredDraftCard as any
                } else {
                  restored.push({
                    id: nextId(),
                    type: 'bot',
                    text: restoredDraftCard.message,
                    ariaResponse: restoredDraftCard as any
                  })
                }
              } else {
                // BOUNTY_CARD exists in stored parsedResponse but may have stale values
                // if the user saved inline edits (formData is the source of truth).
                // Merge formData fields into the bounty so the card shows edited values.
                const editableFields = ['title', 'estimatedPrice', 'applyExpireDate', 'completionDate', 'applicantsLimit', 'description', 'attachmentFiles', 'product_files']
                for (const msg of restored) {
                  if (msg.type !== 'bot' || !Array.isArray(msg.ariaResponse?.components)) continue
                  for (const comp of msg.ariaResponse.components) {
                    if (comp?.type !== 'BOUNTY_CARD' || !comp.bounty) continue
                    const merged: Record<string, any> = { ...comp.bounty }
                    for (const field of editableFields) {
                      if (fd[field] !== undefined && fd[field] !== null) merged[field] = fd[field]
                    }
                    comp.bounty = merged as any
                  }
                }
              }
            }

            setMessages(restored)


            if (data.session.tokensUsed) {
              setTokensUsed(data.session.tokensUsed)
            }

            // Mark this session as already charged according to backend state.
            if (data.session.creditCharged) {
              sessionConsumed.current = true
              setIsCurrentSessionCharged(true)
            } else {
              setIsCurrentSessionCharged(false)
            }

            // Restore form data
            if (data.session.formData && Object.keys(data.session.formData).length > 0) {
              setFormData((prev: any) => ({ ...prev, ...data.session.formData }))
            }
            return // ← Session restored, do NOT call __INIT__
          }

          // Session exists but has no messages yet — send INIT with the known sessionId
          // (can't rely on currentSessionId state here because React hasn't re-rendered yet)
          if (!hasSentInit.current && sid) {
            hasSentInit.current = true
            sendToAgent('__INIT__', null, null, sid)
          }
          return
        }
      } catch {
        // Fall through — no session, don't send __INIT__ without a valid sessionId
      }
      // No active session found — user must start a new one via "New Chat"
    }

    init()

    if (!isGuest) fetchSessionCredits()
  }, [fetchSessionCredits]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Post-auth restore: run once when an authenticated user lands with ?restore=1&gsid=... ──
  useEffect(() => {
    if (isGuest) return
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    if (params.get('restore') !== '1') return

    const guestSessionId = params.get('gsid') || null
    const pendingIntent = params.get('intent') as 'publish' | 'draft' | null

    // Clean restore params from URL
    window.history.replaceState(null, '', window.location.pathname + '?mode=bot')

    if (!guestSessionId) return

    // Restore from server — data is already in GuestChatSessions, no localStorage needed
    fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounty-guest/migrate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ guestSessionId }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!data.success) return

        if (data.formData && Object.keys(data.formData).length > 0) {
          setFormData((prev: any) => ({ ...prev, ...data.formData }))
        }

        if (Array.isArray(data.messages) && data.messages.length > 0) {
          setMessages(restoreMessages(data.messages, nextId))
        }

        // Auto-trigger pending intent after state has settled
        if (pendingIntent === 'publish') {
          setTimeout(() => handleManualPublish(), 400)
        } else if (pendingIntent === 'draft') {
          setTimeout(() => handleManualSaveDraft(), 400)
        }
      })
      .catch(() => { /* Non-fatal — restore best-effort */ })
  }, [isGuest]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Auto-open history when navigated from entry screen "View past sessions" ──
  useEffect(() => {
    if (!openHistory || isGuest) return
    handleToggleHistoryDropdown()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Send to Agent ───────────────────────────────────────────────────────────
  const sendToAgent = useCallback(
    async (message: string, fileId: string | null, fileMeta?: { id?: string; filename?: string; url?: string } | null, sessionIdOverride?: string | null) => {
      if (message !== '__INIT__' && isMemoryExhausted) {
        if (isGuest) {
          setSessionCreditsLeft(0)
          setGuestModalIntent('session_ended')
          setGuestModalOpen(true)
        } else {
          toast.error('Agent memory is exhausted. Start a new chat to continue.')
        }
        return
      }

      abortControllerRef.current?.abort()
      const controller = new AbortController()
      abortControllerRef.current = controller

      setIsAgentThinking(true)
      setGenerationMode('thinking')
      setActiveTool(null)
      streamingMessageRef.current = ''

      // Add bot placeholder for streaming
      const botMsgId = nextId()
      setMessages((prev) => [
        ...prev,
        { id: botMsgId, type: 'bot', text: '', isStreaming: true },
      ])

      const effectiveSessionId = sessionIdOverride !== undefined ? sessionIdOverride : currentSessionIdRef.current

      // Guard: never fire a real request with no session — would always return 401
      if (!effectiveSessionId && message !== '__INIT__') {
        // Remove the streaming placeholder that was added above — no request is going out
        setMessages((prev) => prev.filter((m) => m.id !== botMsgId))
        setIsAgentThinking(false)
        if (isGuest) {
          // Guest has no session — prompt them to sign in
          setGuestModalIntent('session_ended')
          setGuestModalOpen(true)
        } else {
          setMessages((prev) => [
            ...prev,
            { id: nextId(), type: 'bot' as const, text: 'No active session. Please refresh the page to start a new session.', isStreaming: false },
          ])
        }
        return
      }

      try {
        const chatHeaders: Record<string, string> = { 'Content-Type': 'application/json' }
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bountyChatbot`, {
          method: 'POST',
          credentials: 'include',
          headers: chatHeaders,
          body: JSON.stringify({ sessionId: effectiveSessionId, message, fileId, fileMeta: fileMeta || null }),
          signal: controller.signal,
        })

        if (!res.ok) {
          let err: any = {}
          try {
            const errText = await res.text()
            err = errText ? JSON.parse(errText) : {}
          } catch (parseError) {
            // Ignore parse errors on empty body
          }

          // 402: No session credits — remove placeholder and show purchase prompt (or sign-in for guests)
          if (res.status === 402 || (res.status === 403 && err.code === 'GUEST_SESSION_EXHAUSTED') || err.code === 'INSUFFICIENT_SESSIONS' || err.code === 'GUEST_TOKEN_EXHAUSTED') {
            setMessages(prev => prev.filter(m => m.id !== botMsgId))
            setIsAgentThinking(false)
            setSessionCreditsLeft(0)
            setTokensUsed(MAX_SESSION_TOKENS) // sync memory badge to 0% on exhaustion
            if (isGuest) {
              setGuestModalIntent('session_ended')
              setGuestModalOpen(true)
            } else {
              setIsSessionPurchaseModalOpen(true)
            }
            return
          }
          if (res.status === 423 || err.code === 'SESSION_LOCKED') {
            setIsReadOnlySession(true)
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botMsgId
                  ? {
                      ...m,
                      text: err.error || 'This session is completed and read-only. Start a new chat to create another bounty.',
                      isStreaming: false,
                    }
                  : m,
              ),
            )
            toast.error('This session is completed. Start a new chat.')
            return
          }

          throw new Error(err.reply || err.error || `Server error ${res.status}`)
        }

        const isInit = message === '__INIT__'
        const contentType = res.headers.get('content-type') || ''

        if (!contentType.includes('text/event-stream')) {
          // FAST PATH: JSON RESPONSE
          let json: any = null
          try {
            const rawText = await res.text()
            json = rawText ? JSON.parse(rawText) : null
          } catch (e) {
            // Ignore parse errors on empty body
          }
          
          if (isInit && json?.restored) {
            setIsAgentThinking(false)
            if (json.session) {
              const msgs = json.session.messages || []
              if (msgs.length > 0) {
                const restored = restoreMessages(msgs, nextId)
                
                // Re-build draft card if needed (same logic as getChatSession)
                const fd = json.session.formData
                const hasDraft = fd && fd.title && String(fd.title).trim().length > 0
                if (hasDraft) {
                  const hasExistingBountyCard = restored.some((m) =>
                    m.type === 'bot' &&
                    Array.isArray(m.ariaResponse?.components) &&
                    m.ariaResponse.components.some((c: any) => c?.type === 'BOUNTY_CARD')
                  )
                  if (!hasExistingBountyCard) {
                    const restoredDraftCard = {
                      responseId: 'restored',
                      sessionId: json.session.sessionId,
                      timestamp: new Date().toISOString(),
                      message: 'Your saved bounty draft is restored below.',
                      components: [{
                        type: 'BOUNTY_CARD',
                        version: fd.version || 1,
                        bounty: {
                          title: fd.title,
                          description: fd.description,
                          estimatedPrice: fd.estimatedPrice,
                          applicantsLimit: fd.applicantsLimit,
                          applyExpireDate: fd.applyExpireDate,
                          completionDate: fd.completionDate,
                          category: fd.category,
                          status: fd.status || 'DRAFT',
                          attachmentFiles: fd.attachmentFiles,
                          product_files: fd.product_files,
                        },
                        editableFields: ['estimatedPrice', 'completionDate', 'applyExpireDate', 'applicantsLimit', 'title']
                      }],
                      actions: {
                        primary: [
                          { id: 'pub', label: 'Publish Now', icon: 'Rocket', action: { type: 'PUBLISH' }, variant: 'PRIMARY' as const, tokenCost: 'ZERO' as const },
                          { id: 'save', label: 'Save Draft', icon: 'Save', action: { type: 'SAVE_DRAFT' }, variant: 'SECONDARY' as const, tokenCost: 'ZERO' as const }
                        ],
                        secondary: [
                          { id: 'edit_bug', label: 'Change Budget', icon: 'Coins', action: { type: 'OPEN_INLINE_EDITOR', field: 'estimatedPrice' }, variant: 'SECONDARY' as const, tokenCost: 'ZERO' as const },
                          { id: 'edit_apply', label: 'Change Apply By', icon: 'Timer', action: { type: 'OPEN_INLINE_EDITOR', field: 'applyExpireDate' }, variant: 'SECONDARY' as const, tokenCost: 'ZERO' as const },
                          { id: 'edit_dead', label: 'Change Deadline', icon: 'Calendar', action: { type: 'OPEN_INLINE_EDITOR', field: 'completionDate' }, variant: 'SECONDARY' as const, tokenCost: 'ZERO' as const },
                          { id: 'edit_app', label: 'Change Applicants', icon: 'Users', action: { type: 'OPEN_INLINE_EDITOR', field: 'applicantsLimit' }, variant: 'SECONDARY' as const, tokenCost: 'ZERO' as const },
                          { id: 'edit_title', label: 'Edit Title', icon: 'Edit3', action: { type: 'OPEN_INLINE_EDITOR', field: 'title' }, variant: 'SECONDARY' as const, tokenCost: 'ZERO' as const }
                        ]
                      }
                    }
                    restored.push({
                      id: nextId(),
                      type: 'bot',
                      text: restoredDraftCard.message,
                      ariaResponse: restoredDraftCard as any
                    })
                  } else {
                    // Merge formData into existing BOUNTY_CARD bounty (source of truth for edits)
                    const editableFields = ['title', 'estimatedPrice', 'applyExpireDate', 'completionDate', 'applicantsLimit', 'description', 'attachmentFiles', 'product_files']
                    for (const msg of restored) {
                      if (msg.type !== 'bot' || !Array.isArray(msg.ariaResponse?.components)) continue
                      for (const comp of msg.ariaResponse.components) {
                        if (comp?.type !== 'BOUNTY_CARD' || !comp.bounty) continue
                        const merged: Record<string, any> = { ...comp.bounty }
                        for (const field of editableFields) {
                          if (fd[field] !== undefined && fd[field] !== null) merged[field] = fd[field]
                        }
                        comp.bounty = merged as any
                      }
                    }
                  }
                }
                setMessages((prev) => prev.filter(m => m.id !== botMsgId).concat(restored))
                // Restore form data
                if (fd && Object.keys(fd).length > 0) {
                  setFormData((prev: any) => ({ ...prev, ...fd }))
                }
                if (typeof json.session.tokensUsed === 'number') {
                  setTokensUsed(json.session.tokensUsed)
                }
              } else {
                setMessages((prev) => prev.filter(m => m.id !== botMsgId))
              }
            } else {
              setMessages((prev) => prev.filter(m => m.id !== botMsgId))
            }
            return
          }

          if (json && !isInit) {
            const replyText = typeof json.reply === 'string' ? json.reply : json.message || ''
            
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botMsgId ? { ...m, text: replyText, isStreaming: false } : m
              )
            )

            if (json.formUpdates) {
              const normalizedUpdates = Object.keys(json.formUpdates).reduce((acc: any, key: string) => {
                acc[key.charAt(0).toLowerCase() + key.slice(1)] = json.formUpdates[key]
                return acc
              }, {})
              setFormData((prev: any) => ({ ...prev, ...normalizedUpdates }))
            }
          }
          return
        }

        // Stream SSE events
        const reader = res.body?.getReader()
        if (!reader) throw new Error('No response body')

        const decoder = new TextDecoder()
        let buffer = ''
        let currentEventName = 'token'

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() ?? ''

          for (let i = 0; i < lines.length; i++) {
            const line = lines[i]
            if (line.startsWith('event: ')) {
              currentEventName = line.slice(7).trim()
            } else if (line.startsWith('data: ')) {
              const rawData = line.slice(6)
              if (!rawData.trim()) continue

              try {
                const data = JSON.parse(rawData)

                // Handle session_charged event: update credit counter
                if (currentEventName === 'session_charged') {
                  sessionConsumed.current = true
                  setIsCurrentSessionCharged(true)
                  setSessionCreditsLeft(prev => prev !== null ? Math.max(0, prev - 1) : null)
                } else if (currentEventName === 'guest_session_exhausted') {
                  // Guest hit token limit — sync memory badge to 0%, show sign-up modal
                  setTokensUsed(MAX_SESSION_TOKENS)
                  setGuestModalIntent('session_ended')
                  setGuestModalOpen(true)
                } else {
                  handleSSEEvent(currentEventName, data, botMsgId, fileMeta)
                }
              } catch {
                // Malformed JSON — skip
              }
            }
          }
        }
      } catch (err: any) {
        if (err.name === 'AbortError') return

        const errorText =
          err.message === 'Failed to fetch'
            ? 'Connection lost. Please check your internet connection.'
            : err.message || 'Something went wrong. Please try again.'

        setMessages((prev) =>
          prev.map((m) =>
            m.id === botMsgId
              ? { ...m, text: errorText, isStreaming: false }
              : m,
          ),
        )
        toast.error(errorText)
      } finally {
        setIsAgentThinking(false)
        setGenerationMode('thinking')
        setActiveTool(null)
        // Mark streaming done and drop empty placeholder (no text = stuck "Thinking..." bubble)
        setMessages((prev) =>
          prev
            .map((m) => (m.id === botMsgId ? { ...m, isStreaming: false } : m))
            .filter((m) => !(m.id === botMsgId && !m.text && !m.ariaResponse)),
        )
      }
    },
    [setFormData, isMemoryExhausted],
  )

  // ── Manual Publish / Draft from Preview Card ────────────────────────────────
  const runManualPublish = useCallback(() => {
    if (isReadOnlySession) {
      toast.error('This session is completed. Start a new chat.')
      return
    }
    // 1. Client-side balance check before hitting the API.
    // Publishing only charges milestone 1 plus its platform commission — not the whole
    // budget. Gating on the full gross total blocked creators who could legitimately afford
    // to start, contradicting the manual form (createform.tsx) and the publish modal's copy.
    // Discounted/non-withdrawable joules can't fund a bounty (they're for generation/listings/
    // etc.) — the backend enforces this atomically; this must check the same figure or a
    // creator whose raw balance looks sufficient gets a confusing backend rejection instead.
    const price = Number(formData.estimatedPrice || 0)
    const balance = Math.max(0, (user?.coinBalance || 0) - ((user as any)?.nonWithdrawableBalance || 0))
    const netReward = grossToNet(price)
    const milestoneOne = computePhaseAmounts(netReward)[0] ?? netReward
    const dueNow = computeChargeWithCommission(milestoneOne).total

    if (balance < dueNow) {
      const shortfall = Math.ceil(dueNow - balance)
      // Simulate the AI rejecting the publish so the shortfall shows up natively in the
      // chat stream instead of an isolated toast.
      const botMsgId = nextId()
      setMessages((prev) => [
        ...prev,
        {
          id: botMsgId,
          type: 'bot',
          text: `Publishing this bounty charges ${dueNow.toLocaleString()} joules up front — that's milestone 1 plus the platform commission — but you have only ${balance.toLocaleString()} withdrawable joules (discounted joules can't fund a bounty). Add the ${shortfall.toLocaleString()} joules you're short, or lower the budget.`,
          isStreaming: false,
        },
      ])
      // Plain toast — the chat message above already explains the shortfall and the two
      // ways to resolve it (top up via the normal recharge flow, or lower the budget); a
      // real Razorpay charge doesn't belong behind a toast action button.
      toast.error(`Short by ${shortfall.toLocaleString()} joules to publish.`)
      return
    }

    submitBounty({
      formData: { ...formData, agentCreated: true },
      id: formData?.id ?? null,
      user,
      needsApprovalValue: true,
      sessionCompleteReason: 'published',
      sessionId: currentSessionId,
      setIsLoading: setIsPublishing,
      refreshUser,
      router,
      getStepKey: () => 'bounty-step',
      getStorageKey: () => 'bounty-storage',
      toast,
    })
  }, [formData, user, refreshUser, router, isReadOnlySession])

  const handleManualPublish = useCallback(() => {
    if (isGuest) {
      setGuestModalIntent('publish')
      setGuestModalOpen(true)
      return
    }
    if (formData?.status === 'approved') {
      runManualPublish()
      return
    }
    setShowPublishConfirm(true)
  }, [isGuest, formData?.status, runManualPublish])

  const handleManualSaveDraft = useCallback(() => {
    if (isGuest) {
      setGuestModalIntent('draft')
      setGuestModalOpen(true)
      return
    }
    if (isReadOnlySession) {
      toast.error('This session is completed. Start a new chat.')
      return
    }
    submitBounty({
      formData: { ...formData, agentCreated: true },
      id: formData?.id ?? null,
      user,
      needsApprovalValue: false,
      sessionCompleteReason: 'saved',
      sessionId: currentSessionId,
      setIsLoading: setIsSaving,
      refreshUser,
      router,
      getStepKey: () => 'bounty-step',
      getStorageKey: () => 'bounty-storage',
      toast,
    })
  }, [formData, user, refreshUser, router, isReadOnlySession])

  // ── SSE Event Handler ───────────────────────────────────────────────────────
  const handleSSEEvent = useCallback(
    (event: string, data: any, botMsgId: number, pendingFileMeta?: { id?: string; filename?: string; url?: string } | null) => {
      switch (event) {
        // --- NEW PROTOCOL EVENTS ---
        case 'progress': {
          if (data?.step?.status === 'ACTIVE') {
            const nextMode = inferModeFromEmission(data?.step?.label)
            if (nextMode === 'drafting') setGenerationMode('drafting')
          }
          setMessages((prev) =>
            prev.map((m) => {
              if (m.id === botMsgId) {
                const existingSteps = m.ariaProgress || []
                // Replace if exists, else append
                const stepIdx = existingSteps.findIndex((s: any) => s.id === data.step.id)
                let newSteps = [...existingSteps]
                if (stepIdx >= 0) {
                  newSteps[stepIdx] = data.step
                } else {
                  newSteps.push(data.step)
                }
                return { ...m, ariaProgress: newSteps }
              }
              return m
            })
          )
          break
        }

        case 'response': {
          // If the request had a file attachment and the BOUNTY_CARD doesn't include it,
          // inject it automatically so the draft attachment section is populated.
          let processedData = data
          if (pendingFileMeta?.filename && data?.components) {
            const bountyCardIdx = (data.components as any[]).findIndex((c: any) => c.type === 'BOUNTY_CARD')
            if (bountyCardIdx >= 0) {
              const existingFiles: any[] = data.components[bountyCardIdx].bounty?.attachmentFiles || []
              const alreadyPresent = existingFiles.some((f: any) => f.id === pendingFileMeta.id)
              if (!alreadyPresent) {
                const injectedFile = { id: pendingFileMeta.id, filename: pendingFileMeta.filename, url: pendingFileMeta.url }
                processedData = {
                  ...data,
                  components: (data.components as any[]).map((c: any, i: number) =>
                    i === bountyCardIdx
                      ? {
                          ...c,
                          bounty: {
                            ...c.bounty,
                            attachmentFiles: [injectedFile],
                            product_files: pendingFileMeta.id || c.bounty?.product_files,
                          },
                        }
                      : c
                  ),
                }
              }
            }
          }

          setMessages((prev) =>
            prev.map((m) => {
              if (m.id === botMsgId) {
                return {
                  ...m,
                  ariaResponse: processedData,
                  ariaProgress: undefined,
                  isStreaming: false,
                  // Merge sources from ariaResponse if not already set via search_sources event
                  searchSources: m.searchSources?.length
                    ? m.searchSources
                    : processedData.searchSources || m.searchSources,
                }
              }
              return m
            })
          )

          // Apply to global store
          if (processedData?.components) {
            const bountyCard = (processedData.components as any[]).find((c: any) => c.type === 'BOUNTY_CARD')
            if (bountyCard && bountyCard.bounty) {
              const normalizedBounty = {
                ...bountyCard.bounty,
                // category normalization commented out — badge not displayed in UI
                // ...(bountyCard.bounty.category
                //   ? { category: normalizeCategory(bountyCard.bounty.category) }
                //   : {}),
              }
              setFormData((prev: any) => ({ ...prev, ...normalizedBounty }))
            }
          }
          
          if (data?.tokenMeta) {
            if (isGuest && data.tokenMeta.remaining !== undefined) {
              // For guests, use server-authoritative remaining to set tokensUsed.
              // This survives page refreshes — remaining is computed from the DB total,
              // not just the current browser session.
              setTokensUsed(Math.max(0, MAX_SESSION_TOKENS - data.tokenMeta.remaining))
              // If server says 0 remaining, show the banner immediately (no need to wait for a 402)
              if (data.tokenMeta.remaining === 0) {
                setSessionCreditsLeft(0)
              }
            } else if (data.tokenMeta.consumed !== undefined) {
              setTokensUsed((prev) => prev + data.tokenMeta.consumed)
            }
          }

          setIsAgentThinking(false)
           setGenerationMode('thinking')
          break
        }

        // --- LEGACY FALLBACKS / ACTION ROUTING ---
        case 'token': {
          const token = data.token ?? ''
          streamingMessageRef.current += token
          setActiveTool(null) // Aggressively clear tool UI if we start receiving text
          setMessages((prev) =>
            prev.map((m) =>
              m.id === botMsgId
                ? { ...m, text: streamingMessageRef.current, ariaProgress: undefined, isStreaming: true }
                : m,
            ),
          )
          break
        }

        case 'tool_start': {
          setActiveTool({ name: data.name, label: data.label })
          const nextMode = inferModeFromEmission(data?.label || data?.name)
          if (nextMode === 'drafting') setGenerationMode('drafting')
          break
        }

        case 'tool_done': {
          setActiveTool(null)
          break
        }

        case 'form_update': {
          if (data.fields && typeof data.fields === 'object') {
            setFormData((prev: any) => ({ ...prev, ...data.fields }))
          }
          break
        }

        case 'search_sources': {
          // Attach sources to the current bot message so they render below the response
          if (Array.isArray(data.sources) && data.sources.length > 0) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botMsgId
                  ? { ...m, searchSources: data.sources }
                  : m,
              ),
            )
          }
          break
        }

        case 'preview': {
          setBountyPreview(data.bounty)
          setPreviewMissingFields(data.missingFields || [])
          break
        }

        case 'action': {
          setPendingAction({ type: data.type, formData: data.formData } as any)
          break
        }

        case 'done': {
          setActiveTool(null)
          setIsAgentThinking(false)
          setGenerationMode('thinking')
          break
        }
        
        case 'usage': {
          if (data.tokensUsed !== undefined) {
             setTokensUsed(data.tokensUsed)
          }
          break
        }

        case 'error': {
          const errMsg = data.message || 'An error occurred.'
          setMessages((prev) =>
            prev.map((m) => {
              if (m.id !== botMsgId) return m
              // If content was already streamed, append the error note below it
              // instead of wiping what the user already saw.
              const existingText = m.text || ''
              const displayText = existingText.trim()
                ? `${existingText}\n\n_${errMsg}_`
                : errMsg
              return { ...m, text: displayText, isStreaming: false }
            }),
          )
          setGenerationMode('thinking')
          break
        }
      }
    },
    [setFormData],
  )

  // Execute pending action from agent
  useEffect(() => {
    if (!pendingAction) return
    const { type } = pendingAction as any
    setPendingAction(null)

    // PUBLISH actions must only be triggered by explicit user button click —
    // never automatically from an agent SSE event. Skip them here entirely.
    if (type === 'publish_bounty' || type === 'PUBLISH') {
      return
    }

    if (type === 'save_draft' || type === 'SAVE_DRAFT') {
       handleManualSaveDraft()
    } else if (type === 'EDIT') {
      setTimeout(() => {
        setInputValue('Edit the draft — ')
        if (textareaRef.current) {
          textareaRef.current.focus()
          // Move cursor to end so user can type directly after the prompt
          const len = textareaRef.current.value.length
          textareaRef.current.setSelectionRange(len, len)
        }
      }, 50)
    } else if (type === 'OPEN_INLINE_EDITOR') {
       const field = (pendingAction as any).field || 'field'
       setTimeout(() => {
         setInputValue(`Change the ${field.replace(/([A-Z])/g, ' $1').toLowerCase()} to: `)
         if (textareaRef.current) textareaRef.current.focus()
       }, 50)
    } else if (type === 'FIELD_UPDATE') {
      const action = pendingAction as any
      if (action.field) {
        setFormData((prev: any) => ({ ...prev, [action.field]: action.value }))
      }
    }

  }, [pendingAction, handleManualPublish, handleManualSaveDraft, setInputValue])

  // ── Handle Send ─────────────────────────────────────────────────────────────
  const handleSend = useCallback(async () => {
    if (isReadOnlySession) {
      toast.error('This session is completed. Start a new chat to continue.')
      return
    }
    if (isMemoryExhausted) {
      if (isGuest) {
        setSessionCreditsLeft(0)
        setGuestModalIntent('session_ended')
        setGuestModalOpen(true)
      } else {
        toast.error('Agent memory is exhausted. Start a new chat to continue.')
      }
      return
    }
    const text = inputValue.trim()
    if (!text && !selectedFile) return
    if (isAgentThinking) return

    // Stop voice if active
    if (isListening) {
      stopListening()
      clearTranscript()
    }

    // When user sends a message, always scroll to bottom regardless of prior scroll position
    userScrolledUpRef.current = false
    setShowScrollToBottom(false)

    // Add user message to chat
    const userMsg: ChatMessage = {
      id: nextId(),
      type: 'user',
      text: stripInternalMessageDirectives(text || (selectedFile ? `[Uploaded: ${selectedFile.filename}]` : '')),
      file: selectedFile,
    }
    setMessages((prev) => [...prev, userMsg])
    setInputValue('')
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    }, 0)
    clearTranscript()

    const fileId: string | null = selectedFile?.id ?? null
    const fileMeta = selectedFile ? { id: selectedFile.id, filename: selectedFile.filename, url: selectedFile.url } : null
    setSelectedFile(null)

    const rawText = text || ''

    // Detect and persist budget constraints; enforce platform minimum of 500 Joules
    const detectedBudget = extractBudgetConstraint(rawText)
    if (detectedBudget) {
      // Reject budgets below platform minimum for non-maximum constraints
      if (detectedBudget.qualifier !== 'maximum' && detectedBudget.amount < MIN_BOUNTY_BUDGET) {
        toast.error(`Bounty budget cannot be less than ${MIN_BOUNTY_BUDGET} Joules. Setting minimum to ${MIN_BOUNTY_BUDGET} Joules.`)
        // Override to platform minimum
        userBudgetConstraintRef.current = {
          qualifier: 'minimum',
          amount: MIN_BOUNTY_BUDGET,
          directive: `minimum ${MIN_BOUNTY_BUDGET} Joules`,
        }
      } else {
        userBudgetConstraintRef.current = detectedBudget
      }
    }
    const budgetDirective = userBudgetConstraintRef.current
      ? buildBudgetDirective(userBudgetConstraintRef.current)
      : ''

    const messageToSend = budgetDirective ? `${budgetDirective}${rawText}` : rawText

    await sendToAgent(messageToSend, fileId, fileMeta)
  }, [inputValue, selectedFile, isAgentThinking, isListening, stopListening, clearTranscript, sendToAgent, isReadOnlySession, isMemoryExhausted])

  // Supported file types for the chat attachment
  const CHAT_ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.txt', '.ppt', '.pptx', '.xls', '.xlsx']
  const CHAT_ALLOWED_MIME_TYPES = new Set([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ])

  // ── Handle File Upload ───────────────────────────────────────────────────────
  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (isReadOnlySession) {
        toast.error('Cannot upload files in a completed session.')
        return
      }
      const file = e.target.files?.[0]
      if (!file) return

      // Validate by extension (MIME types can be spoofed; extension is reliable enough here)
      const ext = '.' + file.name.split('.').pop()?.toLowerCase()
      const isValidExt = CHAT_ALLOWED_EXTENSIONS.includes(ext)
      const isValidMime = CHAT_ALLOWED_MIME_TYPES.has(file.type)

      if (!isValidExt && !isValidMime) {
        toast.error(`Unsupported file type. Allowed: ${CHAT_ALLOWED_EXTENSIONS.join(', ')}`)
        if (fileInputRef.current) fileInputRef.current.value = ''
        return
      }

      if (file.size > 10 * 1024 * 1024) {
        toast.error('File is too large. Maximum size is 10MB.')
        if (fileInputRef.current) fileInputRef.current.value = ''
        return
      }

      setIsUploading(true)
      try {
        const result = await smartUpload(file, 'product_files')
        const uploaded = { id: result.id, filename: result.filename, url: result.url }
        setSelectedFile(uploaded)
      } catch (err: any) {
        toast.error(err?.message || 'Upload failed. Please try again.')
      } finally {
        setIsUploading(false)
        if (fileInputRef.current) fileInputRef.current.value = ''
      }
    },
    [isReadOnlySession], // eslint-disable-line react-hooks/exhaustive-deps
  )

  // ── Key handler ─────────────────────────────────────────────────────────────
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // ── Theme values ─────────────────────────────────────────────────────────────
  const accentColor = getThemeValue('#6366f1', '#e5e7eb')
  const accentBg = getThemeValue('rgba(99,102,241,0.12)', 'rgba(229,231,235,0.08)')
  const accentBorder = getThemeValue('rgba(99,102,241,0.35)', 'rgba(229,231,235,0.2)')
  const safeAccentColor = isMounted ? accentColor : '#6366f1'
  const safeAccentBg = isMounted ? accentBg : 'rgba(99,102,241,0.12)'
  const safeAccentBorder = isMounted ? accentBorder : 'rgba(99,102,241,0.35)'

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Global SSE animation styles */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes micPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239,68,68,0.4); }
          50% { box-shadow: 0 0 0 8px rgba(239,68,68,0); }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; } 50% { opacity: 0; }
        }
        @keyframes pulseRing {
          0% { transform: scale(0.9); opacity: 0.55; }
          70% { transform: scale(1.12); opacity: 0; }
          100% { transform: scale(1.12); opacity: 0; }
        }
        .agent-msg-enter { animation: fadeSlideUp 0.25s ease-out forwards; }
        .cursor-blink::after {
          content: '▍';
          animation: blink 1.1s ease-in-out infinite;
          color: #9ca3af;
          font-weight: normal;
          margin-left: 1px;
          font-size: 14px;
          vertical-align: text-bottom;
        }
        .shimmer-bar {
          background: linear-gradient(90deg, transparent 0%, ${safeAccentColor}60 50%, transparent 100%);
          background-size: 200% 100%;
          animation: shimmer 1.6s linear infinite;
        }
        .mic-recording {
          animation: micPulse 1s ease-in-out infinite;
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(75, 85, 99, 0.6); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .dot-bounce {
          animation: dotBounce 1.4s ease-in-out infinite;
        }
        @keyframes dotBounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.35; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
      <div
        className="relative h-full w-full flex flex-col overflow-hidden bg-background"
      >

        {/* ── Header ──────────────────────────────────────────────────────── */}
        <div className="relative z-30 flex items-center justify-between px-3 sm:px-4 py-2.5 sm:py-3 border-b border-gray-800 shrink-0 gap-1 sm:gap-4">
          <button
            onClick={() => setShowExitConfirm(true)}
            className="flex items-center gap-1.5 text-sm font-medium transition-opacity hover:opacity-70 text-gray-400 hover:text-white shrink-0"
            aria-label="Go back"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">Back</span>
          </button>

          <div className="flex flex-1 items-center justify-center gap-1.5 sm:gap-3 min-w-0">
            <div className={`w-2 h-2 rounded-full hidden sm:block ${isAgentThinking ? 'bg-amber-500' : 'bg-green-500'} shrink-0`} />
            <span className="text-[13px] sm:text-sm font-semibold text-white flex flex-col sm:flex-row items-center gap-0.5 sm:gap-2 leading-tight truncate">
              <span className="truncate">Bounty Agent</span>
              {!isGuest && currentSessionId !== null && (
                <span className="bg-transparent border border-gray-700 text-gray-400 text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full font-medium tracking-wide whitespace-nowrap shrink-0" title="Session limit">
                  <span className="hidden sm:inline">Agent Memory: </span>
                  <span className="sm:hidden">Mem: </span>
                  <span suppressHydrationWarning>
                    {isMounted ? Math.max(0, Math.floor(((MAX_SESSION_TOKENS - tokensUsed) / MAX_SESSION_TOKENS) * 100)) : 100}%
                  </span>
                </span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {!isGuest && (
              <button
                onClick={handleNewChatSession}
                className="inline-flex items-center gap-1 text-xs px-1.5 py-1.5 sm:px-3 sm:py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors"
              >
                <Plus size={14} className='w-4 h-4' />
                <span className="hidden sm:inline">New Chat</span>
              </button>
            )}
            <div className="relative" ref={historyDropdownRef}>
              {!isGuest && (
              <button
                onClick={handleToggleHistoryDropdown}
                className="inline-flex items-center justify-center p-1.5 sm:p-2 rounded-lg bg-transparent border border-gray-700 text-gray-300 hover:text-white transition-colors"
                title="Session history"
              >
                <History size={16} className="w-4 h-4" />
              </button>
              )}

              {showHistoryDropdown && (
                <div
                  style={{
                    position: 'fixed',
                    top: historyDropdownPos.top,
                    right: historyDropdownPos.right,
                    ...(historyDropdownPos.left !== undefined && { left: historyDropdownPos.left }),
                    maxWidth: historyDropdownPos.left !== undefined ? 'none' : 'min(360px, calc(100vw - 32px))',
                    width: historyDropdownPos.left !== undefined ? 'auto' : '360px',
                  }}
                  className="z-[9999] rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl overflow-hidden"
                  onMouseDown={(e) => e.stopPropagation()}
                >
                  <div className="px-3 py-2 border-b border-border bg-popover">
                    <div className="text-xs font-semibold text-popover-foreground mb-2 flex items-center justify-between">
                      <span>Session History</span>
                      <span className="text-[10px] text-muted-foreground">{filteredSessionHistory.length}</span>
                    </div>
                    <div className="relative">
                      <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        ref={historySearchInputRef}
                        value={historySearch}
                        onChange={(e) => setHistorySearch(e.target.value)}
                        onMouseDown={(e) => e.stopPropagation()}
                        placeholder="Search sessions"
                        className="w-full h-8 pl-8 pr-2 rounded-md bg-background border border-border text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
                      />
                    </div>
                  </div>

                  <div
  className="overflow-y-auto overflow-x-hidden flex flex-col"
  style={{ maxHeight: 320 }}
>
  {isHistoryLoading ? (
    <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
      Loading sessions...
    </div>
  ) : filteredSessionHistory.length === 0 ? (
    <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
      No sessions found.
    </div>
  ) : (
    filteredSessionHistory.map((s, idx) => (
      <div
        key={`${s.sessionId || s.id}-${idx}`}
        className={`w-full text-left px-4 py-3 border-b border-border transition-colors last:border-b-0 ${
          currentSessionId === s.sessionId
            ? 'bg-accent'
            : 'bg-transparent hover:bg-accent/60'
        }`}
      >
        <button
          className="w-full text-left"
          onClick={() => {
            setShowHistoryDropdown(false)
            handleOpenPastSession(s.sessionId)
          }}
        >
          <div className="flex items-center justify-between gap-3 min-w-0">
            <div className="text-xs font-semibold text-foreground truncate min-w-0 leading-snug">
              {s.title || 'Untitled Session'}
            </div>
            <div className="inline-flex items-center gap-1 text-[10px] text-muted-foreground shrink-0 whitespace-nowrap">
              <Clock3 size={10} />
              {getRelativeSessionTime(s.createdAt)}
            </div>
          </div>
          <div className="mt-1.5">
            <span className={`inline-block text-[10px] font-medium uppercase tracking-wide px-1.5 py-0.5 rounded-md ${
              s.status === 'completed'
                ? 'bg-green-500/10 text-green-400'
                : s.status === 'paused'
                ? 'bg-amber-500/10 text-amber-400'
                : s.status === 'expired'
                ? 'bg-red-500/10 text-red-400'
                : 'bg-gray-500/10 text-gray-400'
            }`}>
              {s.status}
            </span>
          </div>
        </button>
        {s.status === 'completed' && s.bountySlug && (
          <a
            href={`/dashboard/bounty/create?Id=${s.bountySlug}&mode=manual`}
            onClick={(e) => { e.stopPropagation(); setShowHistoryDropdown(false) }}
            className="mt-2 inline-flex items-center gap-1 text-[10px] text-indigo-400 hover:text-indigo-300 border border-indigo-500/30 hover:border-indigo-400 px-2 py-0.5 rounded-md transition-colors"
          >
            <Pencil size={9} />
            Edit Bounty
          </a>
        )}
      </div>
    ))
  )}

  {!historySearch.trim() && historyHasMore && (
    <div className="p-3 border-t border-border">
      <button
        onClick={handleLoadMoreHistory}
        disabled={isHistoryLoadingMore}
        className="w-full h-8 rounded-lg border border-border text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isHistoryLoadingMore ? 'Loading...' : 'Load more'}
      </button>
    </div>
  )}
</div>
                </div>
              )}
            </div>
            {isReadOnlySession && !showHistoryDropdown && !isGuest && (
              <span className="hidden md:inline text-[11px] px-2 py-1 rounded-md border border-amber-500/40 bg-amber-500/10 text-amber-300">
                Read-only
              </span>
            )}
            {isGuest ? (
              <>
                <button
                  onClick={() => setFeedbackOpen(true)}
                  className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-lg border border-gray-700  transition-all  bg-transparent font-medium whitespace-nowrap"
                >
                  Share Feedback
                </button>
                <button
                  onClick={() => openModal()}
                  className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-lg font-semibold transition-all bg-indigo-600 hover:bg-indigo-500 text-white"
                >
                  {isMemoryExhausted || sessionCreditsLeft === 0 ? 'Sign in for Free Sessions' : 'Sign in'}
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleManualSaveDraft}
                  disabled={
                    isSaving ||
                    isPublishing ||
                    isReadOnlySession ||
                    !formData?.title
                  }
                  className="hidden sm:flex items-center gap-1.5 text-xs px-4 py-2 rounded-lg border border-gray-700 bg-transparent text-gray-300 transition-all  disabled:opacity-40 font-medium"
                >
                  {isSaving ? <Loader2 size={12} className="spin-animation" /> : null}
                  {isSaving ? 'Saving...' : 'Save Draft'}
                </button>
                <button
                  onClick={handleManualPublish}
                  disabled={
                    isSaving ||
                    isPublishing ||
                    isReadOnlySession ||
                    !formData?.title ||
                    !formData?.description ||
                    !formData?.estimatedPrice ||
                    !formData?.applicantsLimit ||
                    !formData?.completionDate ||
                    !formData?.applyExpireDate
                  }
                  className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-lg font-semibold transition-all hover:bg-indigo-500 disabled:opacity-40 min-w-[90px] justify-center bg-indigo-500 text-white"
                >
                  {isPublishing ? <Loader2 size={12} className="spin-animation" /> : null}
                  {isPublishing ? 'Publishing...' : 'Publish'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* ── No Credits Warning (Pinned to Top) ───────────────────────────── */}
        {((sessionCreditsLeft === 0 && !isCurrentSessionCharged && !isReadOnlySession) || (isGuest && isMemoryExhausted)) && (
          <div className="w-full flex justify-center py-2 px-3 sm:px-5 shrink-0 bg-background border-b border-white/[0.04]">
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/25 rounded-md px-3 py-2 text-[13px] text-red-200 w-full max-w-5xl">
              <span className="text-red-400 shrink-0">⛔</span>
              {isGuest ? (
                <span className="leading-snug">
                  You've used your free session. Please{' '}
                  <a
                    href="/sign-in"
                    className="font-bold underline hover:text-white transition-colors"
                  >
                     sign in
                  </a>{' '}
                  to get the more free sessions.
                </span>
              ) : (
                <span className="leading-snug">
                  You have <strong>no session tokens left</strong>.{' '}
                  <button 
                    onClick={() => setIsSessionPurchaseModalOpen(true)}
                    className="font-bold underline hover:text-white transition-colors"
                  >
                    Purchase more
                  </button>{' '}
                  to start a new chat session.
                </span>
              )}
            </div>
          </div>
        )}

        {/* ── Chat Messages ────────────────────────────────────────────────── */}
        <div
          ref={messagesContainerRef}
          className="relative z-0 flex-1 min-h-0 overflow-y-auto no-scrollbar px-3 sm:px-5 py-4 w-full flex justify-center"
        >
          <div className="w-full max-w-5xl space-y-4 pb-10">
            {(isHistoryLoading || isGuestSessionStarting) && messages.length === 0 && (
              <div className="flex flex-col gap-6 w-full animate-pulse pt-2">
                {/* Agent Greeting Skeleton */}
                <div className="flex justify-start items-start w-full gap-2">
                  <div className="w-7 h-7 rounded-full shrink-0 overflow-hidden bg-muted flex items-center justify-center border border-border"></div>
                  <div className="max-w-[85%] sm:max-w-[75%] w-full flex flex-col gap-2.5 pt-1.5">
                    <div className="h-3 bg-muted rounded w-3/4"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                </div>
                {/* User Response Skeleton */}
                <div className="flex justify-end items-start w-full gap-2 mt-4">
                  <div className="max-w-[85%] sm:max-w-[75%] shadow-sm rounded-2xl rounded-tr-sm bg-muted h-10 w-64 px-4 py-3 flex flex-col justify-center border border-border">
                    <div className="h-2.5 bg-primary/10 rounded w-full"></div>
                  </div>
                </div>
                {/* Agent Generating Skeleton */}
                <div className="flex justify-start items-start w-full gap-2 mt-2">
                  <div className="w-7 h-7 rounded-full shrink-0 overflow-hidden bg-muted flex items-center justify-center border border-border"></div>
                  <div className="max-w-[85%] sm:max-w-[75%] w-full flex flex-col gap-2.5 pt-1.5">
                    <div className="h-3 bg-muted rounded w-full"></div>
                    <div className="h-3 bg-muted rounded w-5/6"></div>
                    <div className="h-3 bg-muted rounded w-4/6"></div>
                  </div>
                </div>
                {/* Agent UI Card Skeleton */}
                <div className="flex justify-start items-start w-full gap-2 mt-2">
                  <div className="w-7 h-7 shrink-0 mr-2"></div>
                  <div className="w-full max-w-full xl:max-w-[96%] flex flex-col pt-1">
                    <div className="h-48 bg-muted/40 rounded-2xl w-full border border-border"></div>
                  </div>
                </div>
              </div>
            )}
            {(() => {
              // Compute the id of the last bot message once so each ARIAMessageRenderer
              // knows whether it is the "live" message or a historical one.
              // Historical bot messages have their action buttons and budget option cards
              // locked to prevent stale clicks from corrupting the agent's phase state.
              const lastBotMsgId = messages.reduceRight<number>(
                (found, m) => (found !== -1 ? found : m.type === 'bot' ? m.id : -1),
                -1,
              )
              return messages.map((msg) => (
              <div
                key={msg.id}
                className={`agent-msg-enter flex ${
                  msg.type === 'user' ? 'justify-end' : 'justify-start'
                } ${
                  msg.type === 'bot' && !msg.text && !msg.file && !msg.ariaResponse ? 'items-center pb-8' : 'items-start'
                } ${
                  !msg.text && !msg.file && msg.type === 'bot' && !msg.ariaResponse && !msg.isStreaming && (!msg.ariaProgress || msg.ariaProgress.length === 0) ? 'hidden' : ''
                } mb-4`}
              >
                {msg.type === 'bot' && (
                  <div className={`w-7 h-7 rounded-full shrink-0 mr-2 overflow-hidden border border-gray-700 bg-gray-800 flex items-center justify-center text-xs font-bold text-gray-300 ${
                    !msg.text && !msg.file && !msg.ariaResponse ? 'self-center' : 'mt-0.5'
                  }`}>
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}

              <div className={`group flex flex-col ${
                msg.type === 'bot' && !msg.text && !msg.file && !msg.ariaResponse
                  ? 'pb-0'
                  : 'pb-10'
              } ${
                msg.type === 'bot' && msg.ariaResponse
                  ? 'w-full max-w-full xl:max-w-[96%]'
                  : 'max-w-[85%] sm:max-w-[75%]'
              }`}>
                <div
                  className={`relative text-[15px] leading-relaxed break-words whitespace-pre-wrap transition-opacity duration-200 ${
                    msg.type === 'user'
                      ? 'shadow-sm rounded-2xl rounded-tr-sm bg-indigo-600 text-white px-3 py-1.5'
                      : 'text-gray-200 w-full px-3 pb-1.5'
                  }`}
                >
                  {msg.file && (
                    <div className="pt-2 mb-1">
                      <FilePreview file={msg.file} variant="message-user" />
                    </div>
                  )}
                  {msg.type === 'bot' && msg.ariaResponse ? (
                    <ARIAMessageRenderer
                      payload={msg.ariaResponse}
                      progress={msg.ariaProgress}
                      onInlineFieldUpdate={(field, value) => handleInlineFieldUpdate(msg.id, field, value)}
                      onSaveEdits={handleSaveEdits}
                      isReadOnlySession={isReadOnlySession}
                      isLatestMessage={msg.id === lastBotMsgId}
                      isPublishing={isPublishing}
                      isSaving={isSaving}
                      onPublish={handleManualPublish}
                      onClarificationAnswer={(answers) => {
                        // Collapse this bot message's clarification widget immediately
                        setMessages((prev) =>
                          prev.map((m) =>
                            m.id === msg.id && m.ariaResponse
                              ? { ...m, ariaResponse: { ...m.ariaResponse, clarification: undefined } }
                              : m,
                          ),
                        )
                        // Only add a Q/A bubble if at least one question was actually answered
                        if (answers.length > 0) {
                          const qaMsg: ChatMessage = {
                            id: nextId(),
                            type: 'user',
                            text: answers.map((a) => `${a.question}: ${a.answer}`).join('\n'),
                            clarificationAnswers: answers,
                          }
                          setMessages((prev) => [...prev, qaMsg])
                        }
                        userScrolledUpRef.current = false
                        setShowScrollToBottom(false)
                        scrollToBottom(true)
                        setTimeout(() => scrollToBottom(true), 150)
                      }}
                      sendMessage={(message) => {
                        userScrolledUpRef.current = false
                        setShowScrollToBottom(false)
                        sendToAgent(message, null, null)
                        scrollToBottom(true)
                        setTimeout(() => scrollToBottom(true), 150)
                      }}
                    />
                  ) : (msg.text || msg.file) ? (
                    msg.type === 'bot'
                      ? renderMarkdown(msg.text, handleManualPublish, () => setInputValue('I need to modify the following: '), handleManualSaveDraft, isPublishing, isSaving)
                      : msg.clarificationAnswers
                        ? (
                          // Clarification Q/A summary bubble — shows all answered Q+A pairs
                          <div className="space-y-4 py-0.5">
                            {msg.clarificationAnswers.map((qa, qIdx) => (
                              <div key={qIdx} className="flex flex-col gap-1">
                                <span className="font-normal text-white leading-snug">
                                  <span className="">Q:</span> {qa.question}
                                </span>
                                <span className="font-normal text-white/75 leading-snug">
                                  <span className="">A:</span> {qa.answer}
                                </span>
                              </div>
                            ))}
                          </div>
                        )
                        : (() => {
                            const cleanText = msg.file ? stripFileChipFromText(msg.text) : msg.text
                            return cleanText
                              ? <p className="text-[15px] whitespace-pre-wrap break-words">{cleanText}</p>
                              : null
                          })()
                  ) : (
                    <AgentThinkingBubble activeTool={activeTool} progress={msg.ariaProgress} mode={generationMode} />
                  )}
                </div>

                {/* Blinking cursor + Thinking/Drafting label while streaming text */}
                {msg.isStreaming && msg.text && !msg.ariaResponse && (
                  <div className="flex items-center gap-1 mt-0.5 px-1">
                    <span
                      className="text-gray-400 select-none"
                      style={{ animation: 'blink 1.1s ease-in-out infinite', fontSize: 14, lineHeight: 1 }}
                    >
                      ▍
                    </span>
                    <span className="text-[11px] text-gray-400 font-normal select-none">
                      {generationMode === 'drafting' ? 'Drafting…' : 'Thinking…'}
                    </span>
                  </div>
                )}

                {/* Search Sources Citation */}
                {!msg.isStreaming && msg.searchSources && msg.searchSources.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-700/50">
                    <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <span>🌐</span> Sources
                    </p>
                    <div className="flex flex-col gap-1.5">
                      {(expandedSourceRows[msg.id] ? msg.searchSources : msg.searchSources.slice(0, 2)).map((src, idx) => (
                        <a
                          key={idx}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center gap-2 px-2 py-1.5 min-h-[42px] rounded-lg border border-gray-700/40 hover:border-indigo-500/40 hover:bg-gray-800/80 transition-colors"
                        >
                          <span className="text-[10px] font-bold text-indigo-400/90 shrink-0 w-4 text-center leading-none">
                            {idx + 1}
                          </span>
                          <div className="flex flex-col min-w-0">
                            <span className="text-[12px] font-medium text-gray-200 group-hover:text-indigo-300 truncate transition-colors leading-tight">
                              {src.title}
                            </span>
                            <span className="text-[10px] text-gray-500 truncate leading-tight">
                              {src.url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}
                            </span>
                          </div>
                          <span className="shrink-0 ml-auto h-5 w-5 rounded-md border border-gray-700/70 bg-gray-900/60 text-gray-500 group-hover:text-indigo-300 group-hover:border-indigo-500/40 flex items-center justify-center text-[11px] leading-none transition-colors">
                            ›
                          </span>
                        </a>
                      ))}
                      {msg.searchSources.length > 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSourceRows((prev) => ({
                              ...prev,
                              [msg.id]: !prev[msg.id],
                            }))
                          }
                          className="w-fit pl-1 text-[10px] text-indigo-300 hover:text-indigo-200 transition-colors"
                        >
                          {expandedSourceRows[msg.id]
                            ? 'Show less'
                            : `+${msg.searchSources.length - 2} more sources`}
                        </button>
                      )}
                    </div>
                  </div>
                )}
                {!msg.isStreaming && (msg.text || msg.ariaResponse?.message) && (
                  <div className={`flex items-center gap-2 mt-1.5 text-gray-400/80 transition-opacity ${msg.type === 'user' ? 'justify-end mr-1' : 'justify-start ml-1'}`}>
                    {msg.type === 'user' && msg.text && (
                      <button onClick={() => handleEdit(msg.text)} className="hover:text-indigo-400 transition-colors p-0.5" title="Edit message">
                        <Pencil size={14} />
                      </button>
                    )}
                    <button onClick={() => handleCopy(msg.id, msg.text || msg.ariaResponse?.message || '')} className="hover:text-indigo-400 transition-colors p-0.5" title="Copy text">
                      {copiedId === msg.id ? <Check size={14} className="text-green-400" /> : <Copy size={14} />} 
                    </button>
                  </div>
                )}
              </div>

              {msg.type === 'user' && (
                <div className="w-7 h-7 rounded-full shrink-0 ml-2 mt-0.5 overflow-hidden border border-indigo-500 bg-indigo-700 flex items-center justify-center text-xs font-bold text-white shadow-sm">
                    <Image
                      src={getProfileImageUrl(user?.profileImage)}
                      alt="User Avatar"
                      width={28}
                      height={28}
                      className="w-full h-full object-cover"
                    />
                </div>
              )}
            </div>
          ))
            })()}

          {/* Agent thinking dots & tool activity */}
          {/* Loading dots now live inside the bot message bubble — see Change 2 above */}

          {/* ── Inline Bounty Preview Card ──────────────────────────────── */}
          {bountyPreview && (
            <div
              className="agent-msg-enter mx-auto w-full max-w-lg rounded-2xl overflow-hidden shadow-lg border"
              style={{
                background: 'rgba(15,15,26,0.9)',
                borderColor: safeAccentBorder,
                backdropFilter: 'blur(16px)',
              }}
            >
              <div
                className="px-4 py-2.5 flex items-center justify-between"
                style={{ background: safeAccentBg, borderBottom: `1px solid ${safeAccentBorder}` }}
              >
                <span className="text-sm font-semibold" style={{ color: safeAccentColor }}>
                  📋 Bounty Preview
                </span>
                <button
                  onClick={() => setBountyPreview(null)}
                  className="opacity-60 hover:opacity-100 transition-opacity"
                  style={{ color: safeAccentColor }}
                  aria-label="Close preview"
                >
                  <X size={14} />
                </button>
              </div>

              <div className="p-4 space-y-3">
                {bountyPreview.title && (
                  <div>
                    <p className="text-xs opacity-50 mb-0.5" style={{ color: 'var(--foreground, #e5e7eb)' }}>Title</p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--foreground, #fff)' }}>
                      {bountyPreview.title}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  {/* Category display commented out — not shown in UI
                  {bountyPreview.category && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs opacity-50 shrink-0" style={{ color: 'var(--foreground)' }}>Category</span>
                      <span className="text-xs font-medium truncate" style={{ color: safeAccentColor }}>
                        {bountyPreview.category}
                      </span>
                    </div>
                  )}
                  */}
                  {bountyPreview.estimatedPrice != null && (
                    <div className="flex items-center gap-1.5">
                      <DollarSign size={12} style={{ color: safeAccentColor }} />
                      <span className="text-xs font-semibold" style={{ color: 'var(--foreground, #fff)' }}>
                        {bountyPreview.estimatedPrice} Joules
                      </span>
                    </div>
                  )}
                  {bountyPreview.applicantsLimit != null && (
                    <div className="flex items-center gap-1.5">
                      <Users size={12} style={{ color: safeAccentColor }} />
                      <span className="text-xs" style={{ color: 'var(--foreground)' }}>
                        Max {bountyPreview.applicantsLimit} applicants
                      </span>
                    </div>
                  )}
                  {bountyPreview.completionDate && (
                    <div className="flex items-center gap-1.5">
                      <Calendar size={12} style={{ color: safeAccentColor }} />
                      <span className="text-xs" style={{ color: 'var(--foreground)' }}>
                        Due {new Date(bountyPreview.completionDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                {bountyPreview.description && (
                  <div>
                    <p className="text-xs opacity-50 mb-0.5" style={{ color: 'var(--foreground)' }}>Description</p>
                    <p
                      className="text-xs leading-relaxed opacity-80 line-clamp-3"
                      style={{ color: 'var(--foreground, #e5e7eb)' }}
                    >
                      {bountyPreview.description}
                    </p>
                  </div>
                )}

                {previewMissingFields.length > 0 && (
                  <div
                    className="rounded-lg px-3 py-2 text-xs"
                    style={{ background: 'rgba(239,68,68,0.1)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.3)' }}
                  >
                    Still needed: {previewMissingFields.join(', ')}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <button
                    onClick={handleManualSaveDraft}
                    disabled={isSaving || isPublishing || isReadOnlySession}
                    className="flex-1 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition-all hover:opacity-80 disabled:opacity-40"
                    style={{ borderColor: safeAccentBorder, color: safeAccentColor }}
                  >
                    {isSaving ? 'Saving...' : '📝 Save Draft'}
                  </button>
                  <button
                    onClick={handleManualPublish}
                    disabled={isSaving || isPublishing || previewMissingFields.length > 0 || isReadOnlySession}
                    className="flex-1 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-40"
                    style={{ background: safeAccentColor, color: '#fff' }}
                    title={previewMissingFields.length > 0 ? 'Complete all required fields first' : ''}
                  >
                    {isPublishing ? 'Publishing...' : '🚀 Publish'}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

        {/* ── Scroll to Bottom Button ──────────────────────────────────────── */}
        {showScrollToBottom && (
          <div className="w-full flex justify-center pointer-events-none absolute bottom-[80px] left-0 z-30">
            <button
              onClick={() => {
                userScrolledUpRef.current = false
                setShowScrollToBottom(false)
                scrollToBottom(true)
              }}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-800 border border-gray-600 text-gray-300 hover:bg-gray-700 hover:text-white text-xs font-medium shadow-lg transition-all"
              aria-label="Scroll to bottom"
            >
              ↓ Latest message
            </button>
          </div>
        )}

        {/* ── Selected File Preview Above Input ───────────────────────────── */}
        {selectedFile && (
          <div className="w-full flex justify-center mb-2">
            <div className="relative z-10 shrink-0 w-full max-w-3xl flex items-center gap-2 py-2 text-xs ">
              <FilePreview file={selectedFile} variant="input" onRemove={() => setSelectedFile(null)} />
            </div>
          </div>
        )}

        {/* ── Session Credit Warning Chip ──────────────────────────────────── */}

        {/* ── Input Area ───────────────────────────────────────────────────── */}

        {isReadOnlySession ? (
          <div className="w-full flex justify-center px-4 pb-4 pt-2">
            <div className="max-w-3xl w-full flex flex-col items-center gap-3">
              <div className="flex items-center gap-1.5 text-xs text-amber-300/70">
                <span>🔒</span>
                <span>This session is completed and read-only.</span>
              </div>
              <div className="flex w-full gap-3">
                <button
                  onClick={handleNewChatSession}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-white/[0.09]"
                >
                  <Plus size={15} />
                  New Chat
                </button>
                {currentSessionBountySlug && (
                  <a
                    href={`/dashboard/bounty/create?Id=${currentSessionBountySlug}&mode=manual`}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-500"
                  >
                    <Pencil size={15} />
                    Edit Bounty
                  </a>
                )}
              </div>
            </div>
          </div>
        ) : (
        <div className="shrink-0 px-2 sm:px-4 z-20 bg-transparent pb-4 sm:pb-5 pt-2 flex justify-center w-full">
          <div className="max-w-3xl w-full flex items-end gap-2 rounded-[24px] sm:rounded-2xl px-3 sm:px-4 py-2 sm:py-3 bg-card border border-border/60 shadow-lg">
            {/* File Upload */}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || isAgentThinking || isReadOnlySession || isGuestSessionStarting || guestSessionBlocked || (isGuest && isMemoryExhausted)}
              className={`shrink-0 p-2 mb-0.5 rounded-xl transition-all hover:opacity-80 disabled:opacity-40 ${isUploading ? 'text-indigo-400' : 'text-muted-foreground hover:text-foreground'}`}
              aria-label="Attach file"
              title="Attach a file (PDF, DOC, DOCX, TXT, PPT, XLS, XLSX — max 10MB)"
            >
              {isUploading ? (
                <Loader2 size={18} className="spin-animation" />
              ) : (
                <Paperclip size={18} />
              )}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.xls,.xlsx"
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Text Input */}
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                isListening
                  ? '🎤 Listening... speak now'
                  : isGuestSessionStarting
                  ? 'Starting your session...'
                  : (isGuest && isMemoryExhausted)
                  ? 'Agent memory session exhausted. Please sign in.'
                  : guestSessionBlocked
                  ? 'Session unavailable — see message above.'
                  : isAgentThinking
                  ? 'Please wait...'
                  : (typeof window !== 'undefined' && window.innerWidth < 768)
                  ? 'Describe your bounty…'
                  : 'Describe your project, or attach a file.'
              }
              rows={1}
              disabled={isAgentThinking || isReadOnlySession || isGuestSessionStarting || guestSessionBlocked || (isGuest && isMemoryExhausted)}
              className="flex-1 resize-none bg-transparent text-sm outline-none leading-relaxed py-[8px] max-h-[160px] overflow-y-auto disabled:opacity-60 placeholder:text-muted-foreground custom-scrollbar"
              style={{
                color: 'var(--foreground, #e5e7eb)',
                caretColor: safeAccentColor,
              }}
              onInput={(e) => {
                const el = e.currentTarget
                el.style.height = 'auto'
                el.style.height = `${Math.min(el.scrollHeight, 160)}px`
              }}
            />

            {/* Voice Button */}
            {voiceSupported && (
              <button
                onClick={isListening ? stopListening : startListening}
                disabled={isAgentThinking || isReadOnlySession || isGuestSessionStarting || guestSessionBlocked || (isGuest && isMemoryExhausted)}
                className={`shrink-0 p-2 mb-0.5 rounded-xl transition-all hover:opacity-80 disabled:opacity-40 ${
                  isListening ? 'mic-recording text-red-500 bg-red-500/10' : 'text-muted-foreground hover:text-foreground'
                }`}
                aria-label={isListening ? 'Stop recording' : 'Start voice input'}
                title="Voice input"
              >
                {isListening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
            )}

            {/* Send / Stop Button */}
            {isAgentThinking ? (
              <button
                onClick={handleStop}
                className="shrink-0 p-2 mb-0.5 rounded-xl transition-all bg-red-600/20 text-red-500 hover:bg-red-600/40 hover:text-red-400"
                aria-label="Stop generation"
                title="Stop generation"
              >
                <Square fill="currentColor" size={16} />
              </button>
            ) : (
              <button
                onClick={handleSend}
                disabled={isReadOnlySession || isGuestSessionStarting || guestSessionBlocked || (isGuest && isMemoryExhausted) || (!inputValue.trim() && !selectedFile)}
                className={`shrink-0 p-2 mb-0.5 rounded-xl transition-all disabled:cursor-default ${
                  isReadOnlySession || (!inputValue.trim() && !selectedFile)
                    ? 'bg-foreground/10 text-muted-foreground'
                    : 'bg-indigo-600 text-white hover:bg-indigo-500'
                }`}
                aria-label="Send message"
              >
                <Send size={16} />
              </button>
            )}
          </div>
        </div>
        )}

        {/* ── Exit Confirm Modal ────────────────────────────────────────────── */}
        <ConfirmationModal
          isOpen={showExitConfirm}
          onCancel={() => setShowExitConfirm(false)}
          onConfirm={() => { setShowExitConfirm(false); onBack() }}
          title="Leave session?"
          message={isGuest ? 'Your progress will be lost. Sign in to save your bounty before leaving.' : 'Your progress is automatically saved. You can return anytime to continue.'}
        />

        {/* ── Guest Sign-In Modal ───────────────────────────────────────────── */}
        <GuestSignInModal
          isOpen={guestModalOpen}
          onClose={() => setGuestModalOpen(false)}
          intent={guestModalIntent}
          sessionId={currentSessionId}
          bountyTitle={formData?.title || undefined}
        />

        <CustomDialogWithDash
          isOpen={showPublishConfirm}
          isPublish={true}
          // CustomDialog's props are NET; estimatedPrice is GROSS. Passing it raw double-counted
          // the commission (~17.6% high) and could show the wrong milestone tier.
          joules={grossToNet(Number(formData?.estimatedPrice) || 0)}
          phaseAmounts={computePhaseAmounts(grossToNet(Number(formData?.estimatedPrice) || 0))}
          onClose={() => setShowPublishConfirm(false)}
          onConfirm={() => {
            setShowPublishConfirm(false)
            runManualPublish()
          }}
        />

        <BountyPackageModal
          isOpen={isSessionPurchaseModalOpen}
          onClose={() => setIsSessionPurchaseModalOpen(false)}
          onPurchaseSuccess={handleSessionPurchaseSuccess}
        />

        <FeedbackModal
          isOpen={feedbackOpen}
          onClose={() => setFeedbackOpen(false)}
          source={isGuest ? 'guest-bounty-session' : 'bounty-session'}
          sourceLabel={isGuest ? 'Guest Bounty Agent' : 'Bounty Agent'}
          sourceId={currentSessionId ? String(currentSessionId) : undefined}
        />
      </div>
    </>
  )
}
