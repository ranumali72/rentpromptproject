'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import Link from 'next/link'
import Image from 'next/image'
import {
  Loader2, FileText, Tag, Users, Calendar, Clock,
  CalendarCheck, CheckCircle2, AlertCircle, ChevronDown, X, UploadCloud,
} from 'lucide-react'
import { Input } from '../ui/input'
import { track } from '@/lib/analytics'
import { Textarea } from '../ui/textarea'
import TooltipWrapper from '@/components/bountysteps/tooltipWrapper'
import { handleUploadFile, handleRemoveFile } from '@/app/utils/fileuploadhelper'
import ConfirmationModal from '@/components/ui/dashboard/confirmdelete'
import { CustomDialogWithDash } from '@/components/bountysteps/CustomDialog'
import { useUser } from '@/app/context/UserContext'
import { joulesAsUSD } from '@/lib/utils/joulesAsUSD'
import { useAuthModal } from '@/components/Auth/AuthModal'

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatDate(dateStr: string) {
  if (!dateStr) return null
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function stripMarkdown(text: string) {
  if (!text) return ''
  return text
    .replace(/#{1,6}\s+/g, '').replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1').replace(/`{1,3}(.*?)`{1,3}/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[-*+]\s/g, '').trim()
}

function calcDaysLeft(dateStr: string) {
  if (!dateStr) return null
  return Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000)
}

// ── Live Preview ──────────────────────────────────────────────────────────────
function BountyPreview({ formData }: { formData: any }) {
  const usd = joulesAsUSD(Number(formData.estimatedPrice) || 0)
  const preview = stripMarkdown(formData.content || '')
  const descPreview = preview
  const dl = calcDaysLeft(formData.completionDate)
  const isEmpty = !formData.title && !formData.content && !formData.estimatedPrice
  const hasPrice = formData.estimatedPrice && Number(formData.estimatedPrice) > 0

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[260px] gap-4 rounded-2xl border border-dashed border-border bg-secondary/10 p-8 text-center">
        <div className="rounded-2xl border border-border bg-secondary/60 p-4">
          <FileText className="w-8 h-8 text-muted-foreground" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground mb-1">Preview will appear here</p>
          <p className="text-xs text-muted-foreground">Start filling the form to see your bounty card</p>
        </div>
      </div>
    )
  }

  const checks = [
    Boolean(formData.title?.trim()),
    Boolean(formData.content?.trim()),
    Boolean(formData.bountyType),
    Boolean(formData.estimatedPrice),
    Boolean(formData.applicantsLimit),
    Boolean(formData.completionDate),
    Boolean(formData.applyExpireDate),
    Boolean(formData.termsAccepted),
  ]
  const done = checks.filter(Boolean).length
  const pct = Math.round((done / checks.length) * 100)

  return (
    <div className="space-y-4 mb-10 md:mb-0">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Live Preview</span>
        <div className="flex-1 h-px bg-border/60" />
        <span className="text-[10px] text-muted-foreground/60 font-medium">Draft</span>
      </div>

      {/* Progress bar */}
      <div className="rounded-xl border border-border bg-secondary/10 px-4 py-3 space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Completeness</p>
          <span className={`text-xs font-bold tabular-nums ${pct === 100 ? 'text-primary' : 'text-muted-foreground'}`}>{pct}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-border overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${pct}%`, background: pct === 100 ? 'var(--gradient-primary, hsl(var(--primary)))' : 'hsl(var(--primary) / 0.7)' }}
          />
        </div>
        {pct === 100 && (
          <p className="text-[11px] text-primary flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 flex-shrink-0" />
            All fields complete — ready to publish!
          </p>
        )}
      </div>

      {/* Card */}
      <div className="relative rounded-2xl border border-border bg-card overflow-hidden shadow-md">
        <div className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-2xl bg-muted-foreground/25" />

        <div className="pl-5 pr-5 pt-4 pb-0">
          <div className="flex items-center justify-between gap-2 mb-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-muted/80 text-muted-foreground border-border">
                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30 flex-shrink-0" />
                Draft
              </span>
              {formData.bountyType && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-secondary text-secondary-foreground border border-border">
                  <Tag className="w-3 h-3 flex-shrink-0" />
                  {formData.bountyType}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-shrink-0">
              {formData.applicantsLimit && (
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 flex-shrink-0" />
                  {formData.applicantsLimit} slots
                </span>
              )}
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                Just now
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-3">
            {hasPrice ? (
              <>
                <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-xl px-3.5 py-2 flex-shrink-0">
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Joules" width={18} height={18} className="w-4 h-4 flex-shrink-0"
                  />
                  <span className="text-xl font-extrabold text-white tabular-nums leading-none">
                    {Number(formData.estimatedPrice).toLocaleString()}
                  </span>
                </div>
                {usd && <span className="text-sm text-muted-foreground">≈ {usd}</span>}
              </>
            ) : (
              <div className="h-9 w-36 bg-muted/40 rounded-xl border border-dashed border-border flex items-center justify-center">
                <span className="text-xs text-muted-foreground">Set reward</span>
              </div>
            )}
          </div>

          {formData.title ? (
            <h3 
              className="text-base font-bold text-foreground leading-snug mb-2 capitalize"
              style={{ wordBreak: 'break-all', whiteSpace: 'normal', overflowWrap: 'anywhere' }}
            >
              {formData.title}
            </h3>
          ) : (
            <div className="h-5 w-4/5 bg-muted/40 rounded-lg mb-2 animate-pulse" />
          )}

          {descPreview ? (
            <p 
              className="text-sm text-muted-foreground leading-relaxed pb-4"
              style={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
            >
              {descPreview}
            </p>
          ) : (
            <div className="space-y-1.5 pb-4">
              <div className="h-3.5 w-full bg-muted/30 rounded animate-pulse" />
              <div className="h-3.5 w-5/6 bg-muted/30 rounded animate-pulse" />
            </div>
          )}
        </div>

        {formData.completionDate && dl !== null && dl > 0 && (
          <>
            <div className="mx-5 border-t border-border/50" />
            <div className="px-5 py-2.5 text-xs">
              {dl <= 3
                ? <span className="text-destructive font-semibold">{dl}d left — closing soon</span>
                : <span className="text-muted-foreground">{dl} days left</span>
              }
            </div>
          </>
        )}
      </div>

      {/* Key details */}
      {(hasPrice || formData.applicantsLimit || formData.completionDate || formData.applyExpireDate) && (
        <div className="rounded-xl border border-border bg-secondary/10 overflow-hidden">
          <div className="px-4 pt-3 pb-2 border-b border-border/50">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Key Details</p>
          </div>
          <div className="grid grid-cols-2 divide-x divide-border/50">
            <div className="divide-y divide-border/50">
              <div className="px-4 py-3">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Reward</p>
                {hasPrice ? (
                  <div className="flex items-center gap-1.5">
                    <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={14} height={14} className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="text-sm font-bold text-white tabular-nums">{Number(formData.estimatedPrice).toLocaleString()} Joules</span>
                  </div>
                ) : <span className="text-xs text-muted-foreground/60 italic">Not set</span>}
              </div>
              <div className="px-4 py-3">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Deadline</p>
                {formData.completionDate ? (
                  <div className="flex items-center gap-1 text-xs font-medium text-foreground">
                    <Calendar className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                    {formatDate(formData.completionDate)}
                  </div>
                ) : <span className="text-xs text-muted-foreground/60 italic">Not set</span>}
              </div>
            </div>
            <div className="divide-y divide-border/50">
              <div className="px-4 py-3">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Applicants</p>
                {formData.applicantsLimit ? (
                  <div className="flex items-center gap-1 text-xs font-medium text-foreground">
                    <Users className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                    {formData.applicantsLimit} slots
                  </div>
                ) : <span className="text-xs text-muted-foreground/60 italic">Not set</span>}
              </div>
              <div className="px-4 py-3">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Apply by</p>
                {formData.applyExpireDate ? (
                  <div className="flex items-center gap-1 text-xs font-medium text-foreground">
                    <CalendarCheck className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                    {formatDate(formData.applyExpireDate)}
                  </div>
                ) : <span className="text-xs text-muted-foreground/60 italic">Not set</span>}
              </div>
            </div>
          </div>
        </div>
      )}


    </div>
  )
}

// ── Field wrapper ─────────────────────────────────────────────────────────────
const Field = ({ label, required, hint, error, children }: {
  label: string; required?: boolean; hint?: string; error?: string; children: React.ReactNode
}) => (
  <div className="flex flex-col gap-1 w-full min-w-0">
    <label className="text-sm font-medium text-foreground break-words">
      {label} {required && <span className="text-destructive">*</span>}
    </label>
    {children}
    {hint && !error && <p className="text-xs text-muted-foreground break-words">{hint}</p>}
    {error && <p className="text-xs text-destructive flex items-center gap-1 break-words"><AlertCircle className="w-3 h-3 flex-shrink-0" />{error}</p>}
  </div>
)

// ── Date input with calendar icon ─────────────────────────────────────────────
const DateInput = ({ className = '', ...props }: React.InputHTMLAttributes<HTMLInputElement>) => (
  <div className="relative">
    <input
      type="date"
      {...props}
      className={`w-full h-10 rounded-md border border-border bg-background px-3 pr-9 text-sm text-foreground
        focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all
        [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute
        [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full
        [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer
        ${className}`}
    />
    <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
  </div>
)

const AUTOSAVE_ELIGIBLE_STATUSES = new Set(['', 'pending', 'denied'])


const AUTOSAVE_BACKSTOP_MS = 25000

// ── Main Component ────────────────────────────────────────────────────────────
export default function CreateBountyForm() {
  const userContext = useUser()
  // Hoist with safe defaults so every hook below has stable references on every render
  // The actual guard (return null) comes AFTER all hooks to satisfy React's rules of hooks
  const user = userContext?.user ?? null
  const setUser = userContext?.setUser
  const isLoadingUser = userContext?.isLoadingUser ?? true // true = still loading → prevents premature openModal

  const router = useRouter()
  const searchParams = useSearchParams()
  const id = searchParams?.get('Id')
  const { openModal } = useAuthModal()

  // Bounty creation funnel — top: creator opened the create form (not editing).
  useEffect(() => {
    if (!id) track('BOUNTY_CREATE_STARTED', { source_page: '/bounties/create' })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [submitConfirmModal, setSubmitConfirmModal] = useState(false)
  const [clickedButton, setClickedButton] = useState<string | null>(null)
  const [tagOptions, setTagOptions] = useState<any[]>([])
  const [isUseCasesLoading, setIsUseCasesLoading] = useState(false)
  const [lowBalanceWarning, setLowBalanceWarning] = useState('')
  const [updatePriceMessage, setUpdatePriceMessage] = useState(false)
  const originalApprovedPriceRef = useRef<number | null>(null)
  const draftIdRef = useRef<string | null>(id || null)
  const hasHydratedRef = useRef(false)
  const autosaveAbortRef = useRef<AbortController | null>(null)
  // Set only while the *first* save for this bounty (the create POST) is in flight.
  // Publish awaits this so it never races the create call into making a duplicate row.
  const creatingPromiseRef = useRef<Promise<void> | null>(null)
  const lastSavedSnapshotRef = useRef<string | null>(null)
  const saveDraftRef = useRef<() => void>(() => {})
  const [saveStatus, setSaveStatus] = useState<'idle' | 'dirty' | 'saving' | 'saved' | 'error'>('idle')
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null)
  const [fileLoading, setFileLoading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [initialCompletionDate] = useState('')
  const [initialApplyExpireDate] = useState('')

  const [catOpen, setCatOpen] = useState(false)
  const catDropdownRef = useRef<HTMLDivElement>(null)

  const [formData, setFormData] = useState({
    title: '', content: '', user: '',
    completionDate: '', applyExpireDate: '',
    applicantsLimit: '', estimatedPrice: '', updatedEstimatedPrice: '',
    product_files: null as any, termsAccepted: false as any,
    needsApproval: '', tags: [] as any[], slug: '',
    useCases: [] as any[], bountyType: '', status: '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({
    title: '', content: '', bountyType: '', estimatedPrice: '',
    updatedEstimatedPrice: '', completionDate: '', applyExpireDate: '',
    applicantsLimit: '', useCases: '', product_files: '',
  })

  const today = new Date().toISOString().split('T')[0]

  // Hide dashboard footer while this form is mounted (only if a separate
  // footer element actually exists as a sibling — otherwise lastElementChild
  // is the page content itself and hiding it blanks the whole form)
  useEffect(() => {
    const container = document.getElementById('dashboard-scroll-container')
    const footer = container && container.children.length > 1
      ? (container.lastElementChild as HTMLElement | null)
      : null
    if (footer) footer.style.display = 'none'
    return () => { if (footer) footer.style.display = '' }
  }, [])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (catDropdownRef.current && !catDropdownRef.current.contains(e.target as Node)) setCatOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    if (isLoadingUser) return
    if (!user?.id) { openModal() }
  }, [user, isLoadingUser])

  useEffect(() => {
    const fetchUseCases = async () => {
      setIsUseCasesLoading(true)
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/useCases?depth=0`)
        const data = await res.json()
        if (data?.docs) {
          setTagOptions(data.docs.map((item: any) => ({
            id: item.id, value: item.value || item.id,
            label: item.label, description: item.description || '',
            price: item.price || 0,
          })))
        }
      } catch { /* noop */ } finally { setIsUseCasesLoading(false) }
    }
    fetchUseCases()
  }, [])

  useEffect(() => {
    if (id) {
      fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/bounty-detail/${id}`, {
        method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
      }).then(r => r.json()).then(({ data: b }) => {
        if (!b) return
        draftIdRef.current = id
        setFormData({
          title: b.title || '', content: b.content || '', user: b.product_files?.user || '',
          completionDate: b.completionDate ? new Date(b.completionDate).toISOString().split('T')[0] : '',
          applyExpireDate: b.applyExpireDate ? new Date(b.applyExpireDate).toISOString().split('T')[0] : '',
          applicantsLimit: b.applicantsLimit ?? '', estimatedPrice: b.estimatedPrice ?? '',
          updatedEstimatedPrice: b.updatedEstimatedPrice ?? '', product_files: b.product_files || '',
          termsAccepted: b.termsAccepted || false, slug: b.slug || '',
          needsApproval: b.needsApproval || '', tags: b.tags || [],
          status: b.status || '', bountyType: b.bountyType || '',
          useCases: b.useCases?.map((u: any) => u.id) || [],
        })
      }).catch(console.error).finally(() => { hasHydratedRef.current = true })
    } else {
      hasHydratedRef.current = true
    }
  }, [id])

  useEffect(() => {
    if (['approved','pending','expired'].includes(formData.status) && originalApprovedPriceRef.current === null && formData.estimatedPrice) {
      originalApprovedPriceRef.current = parseFloat(formData.estimatedPrice)
    }
  }, [formData.status, formData.estimatedPrice])

  // All hooks have been called — safe to bail out now
  if (!userContext) return null

  const handleInput = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    // Clamp applicantsLimit to 1–50 on every keystroke so the user can never
    // commit a value outside the allowed range, even via direct keyboard input.
    let sanitized = value
    if (name === 'applicantsLimit' && value !== '') {
      const n = Math.min(50, Math.max(1, Number(value)))
      sanitized = String(n)
    }
    setFormData(p => ({ ...p, [name]: sanitized }))
    if (sanitized) setErrors(p => ({ ...p, [name]: '' }))
  }

  const handleUseCaseSelect = (useCase: any) => {
    if (formData.useCases[0] === useCase.id) {
      setFormData(p => ({ ...p, useCases: [], bountyType: '', estimatedPrice: id ? p.estimatedPrice : '' }))
    } else {
      setFormData(p => ({
        ...p, bountyType: useCase.value, useCases: [useCase.id],
        estimatedPrice: id ? p.estimatedPrice : useCase.price.toString(),
      }))
    }
    setErrors(p => ({ ...p, useCases: '', bountyType: '' }))
    setCatOpen(false)
  }

  const handlePriceChange = (value: string) => {
    if (value === '') {
      setFormData(p => ({ ...p, estimatedPrice: '' }))
      setErrors(p => ({ ...p, estimatedPrice: 'Please enter bounty price.' }))
      setUpdatePriceMessage(false); return
    }
    const newPrice = parseFloat(value)
    if (isNaN(newPrice)) return
    const originalPrice = originalApprovedPriceRef.current ?? 0

    if (['approved','pending','expired'].includes(formData.status)) {
      const diff = newPrice - originalPrice
      if (newPrice < originalPrice) {
        setFormData(p => ({ ...p, estimatedPrice: value }))
        setErrors(p => ({ ...p, estimatedPrice: `Can't decrease price once status is ${formData.status}.` })); return
      }
      if (diff > (user?.coinBalance ?? 0)) {
        setFormData(p => ({ ...p, estimatedPrice: value }))
        setLowBalanceWarning('Insufficient balance to increase price.'); return
      }
      if (newPrice === originalPrice) {
        setFormData(p => ({ ...p, estimatedPrice: value, updatedEstimatedPrice: '0' }))
        setUpdatePriceMessage(false); setLowBalanceWarning(''); setErrors(p => ({ ...p, estimatedPrice: '' })); return
      }
      setFormData(p => ({ ...p, estimatedPrice: value, updatedEstimatedPrice: diff.toString() }))
      setUpdatePriceMessage(true); setLowBalanceWarning(''); setErrors(p => ({ ...p, estimatedPrice: '' }))
    } else {
      if (newPrice > (user?.coinBalance ?? 0)) {
        setFormData(p => ({ ...p, estimatedPrice: value }))
        setLowBalanceWarning('Insufficient balance to publish. You can save as draft.')
        setErrors(p => ({ ...p, estimatedPrice: '' }))
      } else {
        setFormData(p => ({ ...p, estimatedPrice: value }))
        setLowBalanceWarning(''); setUpdatePriceMessage(false); setErrors(p => ({ ...p, estimatedPrice: '' }))
      }
    }
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!formData.title?.trim())    e.title = 'Bounty Title is required'
    if (!formData.content?.trim())  e.content = 'Bounty Description is required'
    if (!formData.estimatedPrice)   e.estimatedPrice = 'Estimated Price is required'
    if (!formData.completionDate)   e.completionDate = 'Completion date is required'
    if (!formData.applyExpireDate)  e.applyExpireDate = 'Apply-by date is required'
    // Cross-field: apply-by date must not be after the completion deadline
    if (formData.completionDate && formData.applyExpireDate) {
      if (new Date(formData.applyExpireDate) > new Date(formData.completionDate)) {
        e.applyExpireDate = 'Apply-by date cannot be after the completion deadline.'
        e.completionDate  = 'Completion deadline must be on or after the apply-by date.'
      }
    }
    if (!formData.applicantsLimit)        e.applicantsLimit = 'Applicants limit is required'
    else if (Number(formData.applicantsLimit) < 1)   e.applicantsLimit = 'Minimum 1 applicant required'
    else if (Number(formData.applicantsLimit) > 50)  e.applicantsLimit = 'Applicants limit cannot exceed 50'
    setErrors(p => ({ ...p, ...e }))
    return Object.keys(e).length === 0
  }

  const handleFormSubmit = async (needsApproval: boolean) => {
    setIsLoading(true)
    try {
      // Autosave may already be creating this bounty's first row — wait for it so this
      // submit PATCHes that row instead of racing it into a duplicate POST.
      if (creatingPromiseRef.current) await creatingPromiseRef.current
      // A stale in-flight autosave PATCH could otherwise resolve after this submit and
      // overwrite it — this request is always the freshest, user-confirmed data.
      autosaveAbortRef.current?.abort()
      const targetId = draftIdRef.current
      const bountyData = {
        title: formData.title, content: formData.content,
        completionDate: new Date(formData.completionDate).toISOString(),
        applyExpireDate: new Date(formData.applyExpireDate).toISOString(),
        applicantsLimit: Number(formData.applicantsLimit),
        estimatedPrice: Number(formData.estimatedPrice),
        updatedEstimatedPrice: Number(formData.updatedEstimatedPrice) || 0,
        bountyType: formData.bountyType, useCases: formData.useCases,
        user: user?.id, status: formData.status === 'denied' ? 'pending' : formData.status || 'pending',
        termsAccepted: Boolean(formData.termsAccepted), needsApproval,
        product_files: (() => {
          const pf = formData.product_files as any
          if (typeof pf === 'string' && pf) return pf
          if (Array.isArray(pf) && pf.length > 0) { const f = pf[0]; return typeof f === 'string' ? f : f?.id || null }
          if (pf?.id) return pf.id
          return null
        })(),
        tags: formData.tags,
      }
      const url = targetId
        ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${targetId}?depth=0`
        : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties?depth=0`
      const res = await fetch(url, {
        method: targetId ? 'PATCH' : 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(bountyData),
      })
      if (res.ok) {
        const result = await res.json()
        track(needsApproval ? 'BOUNTY_PUBLISHED' : 'BOUNTY_DRAFT_SAVED', {
          bounty_id: result?.doc?.id,
          is_update: !!targetId,
          estimated_price: Number(formData.estimatedPrice) || 0,
        })
        toast.success(id ? 'Bounty Updated!' : 'Bounty Created!')
        router.push(`/dashboard/bounty/result?slug=${result?.doc?.slug}`)
      } else {
        const err = await res.json()
        toast.error(err.message || 'Failed. Please try again.')
      }
      try {
        const userRes = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, { credentials: 'include' })
        if (userRes.ok) { const d = await userRes.json(); setUser(d.data ?? d) }
      } catch {}
    } catch { toast.error('An error occurred. Please try again.') } finally { setIsLoading(false) }
  }

  const handleSubmitWrapper = (buttonType: string | null) => {
    setClickedButton(buttonType)
    if (!buttonType || !validate()) {
      if (!validate()) toast.error('Please fill all required fields.')
      return
    }
    if (buttonType === 'publish') {
      let required = Number(formData.estimatedPrice || 0)
      if (id && ['approved','pending','expired'].includes(formData.status)) required = Number(formData.updatedEstimatedPrice || 0)
      if ((user?.coinBalance || 0) < required) {
        toast.error(`Insufficient balance. Need ${required} J, have ${user?.coinBalance || 0} J.`)
        setClickedButton(null); return
      }
    }
    setIsLoading(true)
    handleFormSubmit(buttonType === 'publish').finally(() => { setIsLoading(false); setClickedButton(null) })
  }

  const saveDraft = async () => {
    if (!user?.id) return
    if (!hasHydratedRef.current) return
    if (!AUTOSAVE_ELIGIBLE_STATUSES.has(formData.status)) return
    if (!formData.title?.trim()) return
    // A create for this bounty is already in flight — don't fire a second POST (that
    // would produce two rows). The next trigger PATCHes correctly once draftIdRef is set.
    if (!draftIdRef.current && creatingPromiseRef.current) return
    const bountyData = {
      title: formData.title,
      content: formData.content,
      completionDate: formData.completionDate ? new Date(formData.completionDate).toISOString() : undefined,
      applyExpireDate: formData.applyExpireDate ? new Date(formData.applyExpireDate).toISOString() : undefined,
      applicantsLimit: formData.applicantsLimit ? Number(formData.applicantsLimit) : undefined,
      estimatedPrice: formData.estimatedPrice ? Number(formData.estimatedPrice) : undefined,
      updatedEstimatedPrice: Number(formData.updatedEstimatedPrice) || 0,
      bountyType: formData.bountyType, useCases: formData.useCases,
      user: user.id, termsAccepted: Boolean(formData.termsAccepted), needsApproval: false,
      product_files: (() => {
        const pf = formData.product_files as any
        if (typeof pf === 'string' && pf) return pf
        if (Array.isArray(pf) && pf.length > 0) { const f = pf[0]; return typeof f === 'string' ? f : f?.id || null }
        if (pf?.id) return pf.id
        return null
      })(),
      tags: formData.tags,
    }

    // Skip the network call if nothing changed since the last successful save.
    const snapshot = JSON.stringify(bountyData)
    if (snapshot === lastSavedSnapshotRef.current) return

    autosaveAbortRef.current?.abort()
    const ctrl = new AbortController()
    autosaveAbortRef.current = ctrl
    setSaveStatus('saving')
    setSaveErrorMessage(null)
    // Recorded only on success (below) — a failed attempt must not be remembered as
    // "already saved," or the next trigger's unchanged-snapshot guard would silently
    // skip retrying it forever.
    const isCreating = !draftIdRef.current
    let markCreateDone: (() => void) | undefined
    if (isCreating) creatingPromiseRef.current = new Promise(resolve => { markCreateDone = resolve })
    try {
      const draftId = draftIdRef.current
      const url = draftId
        ? `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/${draftId}?depth=0`
        : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties?depth=0`
      const res = await fetch(url, {
        // keepalive lets this survive a beforeunload/pagehide save as the page tears down.
        method: draftId ? 'PATCH' : 'POST', credentials: 'include', keepalive: true,
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(bountyData),
        signal: ctrl.signal,
      })
      if (!res.ok) {
        const err = await res.json().catch(() => null)
        setSaveErrorMessage(err?.message || 'Save failed.')
        setSaveStatus('error')
        return
      }
      const result = await res.json()
      if (!draftId && result?.doc?.id) {
        draftIdRef.current = result.doc.id
        track('BOUNTY_DRAFT_SAVED', { bounty_id: result.doc.id, is_update: false })
        const params = new URLSearchParams(searchParams?.toString())
        params.set('Id', result.doc.id)
        router.replace(`/dashboard/bounty/create?${params.toString()}`)
      }
      lastSavedSnapshotRef.current = snapshot
      setSaveStatus('saved')
    } catch (err: any) {
      if (err?.name === 'AbortError') return // superseded by a newer autosave tick
      setSaveErrorMessage('Network error — check your connection.')
      setSaveStatus('error')
    } finally {
      if (isCreating) { markCreateDone?.(); creatingPromiseRef.current = null }
    }
  }

  // Keeps the mount-once listeners below calling the latest saveDraft without needing
  // formData in their dependency array.
  saveDraftRef.current = saveDraft

  // Marks dirty immediately on edit; the actual save still waits for blur/visibility/backstop.
  useEffect(() => {
    if (!hasHydratedRef.current) return
    if (!AUTOSAVE_ELIGIBLE_STATUSES.has(formData.status)) return
    if (!formData.title?.trim()) return
    setSaveStatus(s => (s === 'saving' ? s : 'dirty'))
    setSaveErrorMessage(null)
  }, [formData])

  const handleFormBlur = () => { saveDraftRef.current() }

  useEffect(() => {
    const onVisibilityChange = () => { if (document.visibilityState === 'hidden') saveDraftRef.current() }
    const onPageHide = () => { saveDraftRef.current() }
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pagehide', onPageHide)
    window.addEventListener('beforeunload', onPageHide)
    const backstop = setInterval(() => { saveDraftRef.current() }, AUTOSAVE_BACKSTOP_MS)
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pagehide', onPageHide)
      window.removeEventListener('beforeunload', onPageHide)
      clearInterval(backstop)
    }
  }, [])

  const isFormIncomplete = !formData.termsAccepted || !formData.estimatedPrice || !formData.applicantsLimit || !formData.completionDate || !formData.applyExpireDate || !formData.title?.trim() || !formData.content?.trim()
  const isDisabledField = Boolean(id) && ['approved','expired'].includes(formData.status)
  const isDraftLike = AUTOSAVE_ELIGIBLE_STATUSES.has(formData.status)
  const selectedCategory = tagOptions.find(t => t.value === formData.bountyType)

  // ── Action buttons (shared between bar and mobile inline) ──────────────────
  const ActionButtons = () => (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-secondary/60 flex-shrink-0"
      >
        Cancel
      </button>
      <div className="flex items-center gap-2 flex-shrink-0">
        {isDraftLike ? (
          <span className="text-xs text-muted-foreground px-2 flex items-center gap-1.5 whitespace-nowrap max-w-[16rem] overflow-hidden text-ellipsis">
            {saveStatus === 'dirty' && <span className="text-muted-foreground/70">Unsaved changes</span>}
            {saveStatus === 'saving' && <><Loader2 className="w-3 h-3 animate-spin" /> Saving…</>}
            {saveStatus === 'saved' && <><CheckCircle2 className="w-3 h-3 text-primary" /> Saved</>}
            {saveStatus === 'error' && (
              <span className="text-destructive" title={saveErrorMessage ?? undefined}>
                {saveErrorMessage || 'Save failed — retrying'}
              </span>
            )}
          </span>
        ) : (
          <button
            onClick={() => {
              if (formData.status === 'approved') handleSubmitWrapper('submit')
              else { setClickedButton('submit'); setSubmitConfirmModal(true) }
            }}
            disabled={isFormIncomplete || clickedButton === 'publish'}
            className="h-9 px-3 sm:px-5 rounded-lg text-xs sm:text-sm font-semibold bg-secondary text-foreground border border-border hover:bg-secondary/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 whitespace-nowrap"
          >
            {isLoading && clickedButton === 'submit'
              ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /><span className="hidden sm:inline"> Saving…</span></>
              : 'Update'}
          </button>
        )}
        <button
          onClick={() => {
            if (formData.status === 'approved') handleSubmitWrapper('publish')
            else { setClickedButton('publish'); setSubmitConfirmModal(true) }
          }}
          disabled={isFormIncomplete || clickedButton === 'submit'}
          className="h-9 px-4 sm:px-6 rounded-lg text-xs sm:text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 whitespace-nowrap shadow-sm shadow-primary/20"
        >
          {isLoading && clickedButton === 'publish'
            ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /><span className="hidden sm:inline"> Publishing…</span></>
            : 'Publish'}
        </button>
      </div>
    </>
  )

  return (
    <>
      {/*
        Layout strategy (desktop):
        ┌─ TopHeader (sticky, from page.tsx) ───────────────────────┐
        │  LEFT panel (h-[calc(100vh-160px)], overflow-y-auto)      │  RIGHT panel (same height)  │
        ├───────────────────────────────────────────────────────────┤
        │  Sticky bottom action bar                                  │
        └───────────────────────────────────────────────────────────┘
        The two panels fill the viewport minus the header (~96px) and
        action bar (~64px), so the outer scroll container never needs
        to scroll on desktop. Sidebar and header remain untouched.
      */}
      <div className="w-full overflow-x-hidden">

        {/* ── Split panels ───────────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 lg:divide-x lg:divide-border/40 lg:h-[calc(100vh-160px)]">

          {/* ═══ LEFT: form fields ═══ */}
          <div className="lg:overflow-y-auto lg:no-scrollbar px-4 md:px-8 py-6 pb-24 lg:pb-6 min-w-0">
            {/* onBlur bubbles from every field below — one handler covers the whole form. */}
            <div className="w-full min-w-0 space-y-5" onBlur={handleFormBlur}>

              {/* Title */}
              <Field label="Bounty Title" required hint="Keep it short and descriptive." error={errors.title}>
                <TooltipWrapper isDisabled={isDisabledField} status={formData.status}>
                  <Input
                    name="title" value={formData.title} onChange={handleInput}
                    placeholder="e.g. Build an AI-powered chatbot widget"
                    disabled={isDisabledField}
                    className="h-10 bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                  />
                </TooltipWrapper>
              </Field>

              {/* Description */}
              <Field label="Bounty Description" required hint="Describe requirements, acceptance criteria, and deliverables." error={errors.content}>
                <TooltipWrapper isDisabled={isDisabledField} status={formData.status}>
                  <Textarea
                    name="content" value={formData.content} onChange={handleInput}
                    placeholder="Describe what needs to be built, the tech stack, any constraints, and what a successful submission looks like…"
                    disabled={isDisabledField} rows={6}
                    className="bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50 resize-none"
                  />
                </TooltipWrapper>
              </Field>

              {/* Category dropdown */}
              <Field label="Category (for budget reference)" hint="Select the category that best fits your bounty." error={errors.useCases || errors.bountyType}>
                <div ref={catDropdownRef} className="relative">
                  <button
                    type="button"
                    onClick={() => !isUseCasesLoading && setCatOpen(o => !o)}
                    className={`w-full h-10 flex items-center justify-between gap-2 rounded-md border px-3 text-sm transition-all ${
                      catOpen ? 'bg-background border-primary/50 ring-2 ring-muted-foreground' : 'bg-background border-border hover:border-primary/40'
                    } ${isUseCasesLoading ? 'opacity-60 cursor-wait' : 'cursor-pointer'}`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {isUseCasesLoading ? (
                        <><Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground flex-shrink-0" /><span className="text-muted-foreground">Loading…</span></>
                      ) : selectedCategory ? (
                        <>
                          <Tag className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                          <span className="text-foreground font-medium truncate">{selectedCategory.label}</span>
                          <span className="text-xs text-muted-foreground flex-shrink-0">· {selectedCategory.price} Joules</span>
                        </>
                      ) : (
                        <span className="text-muted-foreground">Select a category…</span>
                      )}
                    </span>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {selectedCategory && (
                        <span
                          role="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setFormData(p => ({ ...p, useCases: [], bountyType: '', estimatedPrice: id ? p.estimatedPrice : '' }))
                          }}
                          className="p-0.5 rounded text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </span>
                      )}
                      <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${catOpen ? 'rotate-180' : ''}`} />
                    </div>
                  </button>

                  {catOpen && tagOptions.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-1.5 z-[60] rounded-xl border border-border bg-card shadow-lg shadow-black/20 overflow-hidden py-1 max-h-60 overflow-y-auto no-scrollbar">
                      {tagOptions.map((uc) => {
                        const active = formData.bountyType === uc.value
                        return (
                          <button
                            key={uc.id} type="button"
                            onClick={() => handleUseCaseSelect(uc)}
                            className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors ${
                              active ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-secondary/60'
                            }`}
                          >
                            <div className="min-w-0">
                              <p className={`text-sm font-medium truncate ${active ? 'text-primary' : 'text-foreground'}`}>{uc.label}</p>
                              {uc.description && <p className="text-xs text-muted-foreground truncate mt-0.5">{uc.description}</p>}
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <span className={`text-xs font-bold ${active ? 'text-primary' : 'text-muted-foreground'}`}>{uc.price}</span>
                              <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} width={13} height={13} alt="J" className="-rotate-45" />
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              </Field>

              {/* Price + Applicants */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Reward (Joules)" required error={errors.estimatedPrice || (!errors.estimatedPrice ? lowBalanceWarning : '')}>
                  <div className="relative">
                    <Input
                      name="estimatedPrice" type="number" min={0}
                      value={formData.estimatedPrice || ''} autoComplete="off"
                      onChange={(e) => handlePriceChange(e.target.value)}
                      placeholder="e.g. 5000"
                      className="h-10 pl-8 bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                    />
                    <Image src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={14} height={14}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 -rotate-45 pointer-events-none" />
                  </div>
                  {updatePriceMessage && (
                    <p className="text-xs text-foreground mt-0.5">Adding {formData.updatedEstimatedPrice} Joules to the bounty.</p>
                  )}
                </Field>

                <Field label="Applicants Limit" required hint="Max 50." error={errors.applicantsLimit}>
                  <TooltipWrapper isDisabled={isDisabledField} status={formData.status}>
                    <Input
                      name="applicantsLimit" type="number" min={1} max={50} autoComplete="off"
                      value={formData.applicantsLimit || ''} onChange={handleInput}
                      disabled={isDisabledField} placeholder="e.g. 5"
                      className="h-10 bg-background border-border focus:ring-2 focus:ring-primary/30 focus:border-primary/50"
                    />
                  </TooltipWrapper>
                </Field>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Completion Deadline" required error={errors.completionDate}>
                  <DateInput
                    name="completionDate" min={today}
                    value={formData.completionDate || ''}
                    onChange={(e) => {
                      const v = (e.target as HTMLInputElement).value
                      if (isDisabledField) {
                        if (!initialCompletionDate || new Date(v) >= new Date(initialCompletionDate)) {
                          setFormData(p => ({ ...p, completionDate: v }))
                          setErrors(p => ({ ...p, completionDate: '' }))
                          // If new completion is before existing apply-by, flag apply-by
                          if (p => p.applyExpireDate && new Date(p.applyExpireDate) > new Date(v)) {
                            setErrors(p => ({ ...p, applyExpireDate: 'Apply-by date cannot be after the completion deadline.' }))
                          } else {
                            setErrors(p => ({ ...p, applyExpireDate: '' }))
                          }
                        } else {
                          setErrors(p => ({ ...p, completionDate: 'Can only extend from original date.' }))
                        }
                      } else {
                        setFormData(p => {
                          // If new completion date is before the current apply-by date, clear apply-by
                          const applyExpire = p.applyExpireDate
                          if (applyExpire && new Date(applyExpire) > new Date(v)) {
                            setErrors(prev => ({ ...prev, completionDate: '', applyExpireDate: 'Apply-by date cannot be after the completion deadline.' }))
                          } else {
                            setErrors(prev => ({ ...prev, completionDate: '', applyExpireDate: '' }))
                          }
                          return { ...p, completionDate: v }
                        })
                      }
                    }}
                  />
                </Field>

                <Field label="Last Date to Apply" required error={errors.applyExpireDate}>
                  <DateInput
                    name="applyExpireDate" min={today}
                    max={formData.completionDate || undefined}
                    value={formData.applyExpireDate || ''}
                    onChange={(e) => {
                      const v = (e.target as HTMLInputElement).value
                      if (isDisabledField) {
                        if (!initialApplyExpireDate || new Date(v) >= new Date(initialApplyExpireDate)) {
                          setFormData(p => ({ ...p, applyExpireDate: v })); setErrors(p => ({ ...p, applyExpireDate: '' }))
                        } else {
                          setErrors(p => ({ ...p, applyExpireDate: 'Can only extend from original date.' }))
                        }
                      } else {
                        setFormData(p => ({ ...p, applyExpireDate: v })); setErrors(p => ({ ...p, applyExpireDate: '' }))
                      }
                    }}
                  />
                </Field>
              </div>

              {/* File Upload */}
              <Field label="Attachment (optional)" hint="Upload a PDF or doc with additional specs.">
                <TooltipWrapper isDisabled={isDisabledField} status={formData.status}>
                  {!formData.product_files?.url ? (
                    <div
                      onDragOver={(e) => { e.preventDefault(); if (!isDisabledField) setIsDragging(true) }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault(); setIsDragging(false)
                        if (isDisabledField) return
                        handleUploadFile({ event: { target: { files: e.dataTransfer.files } } as any, updateFileState: () => {}, setLoading: setFileLoading, updateFormData: setFormData, updateErrors: setErrors, allowedFileTypes: ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'], maxFileSize: 50*1024*1024 })
                      }}
                      onClick={() => { if (!isDisabledField) fileInputRef.current?.click() }}
                      className={`relative flex flex-col items-center justify-center w-full h-36 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 ${isDragging ? 'border-primary bg-primary/5' : 'border-border bg-background hover:border-muted-foreground  hover:bg-muted/40'} ${isDisabledField ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
                    >
                      {fileLoading ? (
                        <div className="flex flex-col items-center gap-2">
                          <Loader2 className="w-6 h-6 text-primary animate-spin" />
                          <span className="text-xs text-muted-foreground">Uploading…</span>
                        </div>
                      ) : (
                        <>
                          <div className="p-3 rounded-xl bg-muted border border-border mb-2">
                            <UploadCloud className="w-5 h-5 text-muted-foreground" />
                          </div>
                          <p className="text-sm font-medium text-foreground">
                            <span className="text-primary">Click to upload</span> or drag and drop
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX, TXT, PPT, PPTX, XLS, XLSX — max 50 MB</p>
                        </>
                      )}
                      <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.xls,.xlsx"
                        onChange={(e) => handleUploadFile({ event: e, updateFileState: () => {}, setLoading: setFileLoading, updateFormData: setFormData, updateErrors: setErrors, allowedFileTypes: ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'], maxFileSize: 50*1024*1024 })}
                        disabled={isDisabledField} className="hidden" />
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/60 border border-border">
                      <span className="text-2xl flex-shrink-0">📄</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{formData.product_files?.filename || 'Attached file'}</p>
                        <p className="text-[10px] text-primary flex items-center gap-1 mt-0.5 font-semibold">
                          <CheckCircle2 className="w-3 h-3" /> Uploaded
                        </p>
                      </div>
                      <a href={formData.product_files?.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary underline flex-shrink-0" onClick={(e) => e.stopPropagation()}>View</a>
                      {!isDisabledField && (
                        <button onClick={() => handleRemoveFile({ updateFileState: () => {}, updateFormData: setFormData })}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </TooltipWrapper>
              </Field>

              {/* Terms */}
              <div className="flex items-start gap-3 rounded-xl border border-border bg-secondary/20 p-3.5 min-w-0">
                <input
                  type="checkbox" name="termsAccepted" id="terms"
                  checked={Boolean(formData.termsAccepted)}
                  onChange={(e) => setFormData(p => ({ ...p, termsAccepted: e.target.checked }))}
                  className="mt-0.5 h-4 w-4 cursor-pointer accent-primary"
                />
                <label htmlFor="terms" className="text-sm text-foreground cursor-pointer leading-relaxed">
                  I agree to the{' '}
                  <Link href="/bountytandc" target="_blank" className="text-primary hover:underline font-medium">
                    bounty terms and conditions
                  </Link>
                </label>
              </div>

              {/* Spacer so fixed mobile bar doesn't overlap last field */}
              {/* <div className="h-20 lg:hidden" /> */}

            </div>
          </div>

          {/* ═══ RIGHT: live preview ═══ */}
          <div className="lg:overflow-y-auto lg:no-scrollbar px-4 md:px-8 py-6 pb-24 lg:pb-6 border-t border-border/30 lg:border-t-0 bg-secondary/5 min-w-0">
            <div className="w-full min-w-0">
              <BountyPreview formData={formData} />
            </div>
          </div>

        </div>

        {/* ── Desktop: sticky bottom action bar ─────────────────────────────── */}
        <div className="hidden lg:flex sticky bottom-0 z-10 items-center justify-between gap-3 border-t border-border bg-card/90 backdrop-blur-sm px-8 py-3">
          <ActionButtons />
        </div>

        {/* ── Mobile: fixed viewport bottom bar ─────────────────────────────── */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[100] flex items-center justify-between gap-2 border-t border-border bg-card/95 backdrop-blur-md px-3 py-3 safe-area-pb min-w-0 overflow-hidden">
          <ActionButtons />
        </div>

      </div>

      <ConfirmationModal
        component="bountyForm" isOpen={isModalOpen}
        onConfirm={() => router.push('/dashboard/bounty')}
        onCancel={() => setIsModalOpen(false)}
        title={isDraftLike ? 'Leave for now?' : 'Discard changes?'}
        message={isDraftLike
          ? 'Your progress is saved automatically — resume this draft anytime from My Bounties.'
          : 'Any unsaved changes will be lost. Are you sure you want to cancel?'}
      />

      <CustomDialogWithDash
        isOpen={submitConfirmModal}
        onClose={() => { setSubmitConfirmModal(false); setClickedButton('') }}
        onConfirm={() => handleSubmitWrapper(clickedButton)}
        isPublish={clickedButton === 'publish'}
        joules={Number(formData.estimatedPrice) || 0}
      />
    </>
  )
}
