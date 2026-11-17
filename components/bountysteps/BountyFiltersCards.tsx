'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import Image from 'next/image'
import { createPortal } from 'react-dom'
import BountyCard from '@/components/bountysteps/BountyCard'
import BountyHuntersRail from '@/components/bountysteps/BountyHuntersRail'
import {
  Search,
  X,
  SlidersHorizontal,
  ArrowUpDown,
  LayoutGrid,
  List,
  ChevronDown,
  Sparkles,
  Archive,
  CheckCircle2,
  Tag,
  Clock,
  Filter,
  Check,
} from 'lucide-react'
import { useBountyTracking } from '@/hooks/useBountyTracking'

interface BountyFiltersCardsProps {
  user: any | null
}

// ── Skeletons ─────────────────────────────────────────────────────────────────
const BountyCardTileSkeleton = () => (
  <div className="relative rounded-2xl border border-border/80 bg-card/60 overflow-hidden animate-pulse flex flex-col justify-between h-[370px] p-5">
    <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-muted-foreground/15 rounded-l-2xl" />
    <div>
      {/* Top badges */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <div className="h-6 w-16 bg-muted-foreground/10 rounded-full" />
          <div className="h-6 w-14 bg-muted-foreground/10 rounded-full" />
        </div>
        <div className="h-4 w-12 bg-muted-foreground/10 rounded-md" />
      </div>

      {/* Reward box */}
      <div className="h-12 w-full bg-muted-foreground/10 rounded-xl mb-4" />

      {/* Title */}
      <div className="space-y-2 mb-3">
        <div className="h-5 w-4/5 bg-muted-foreground/10 rounded-lg" />
        <div className="h-5 w-3/5 bg-muted-foreground/10 rounded-lg" />
      </div>

      {/* Description */}
      <div className="space-y-1.5">
        <div className="h-3.5 w-full bg-muted-foreground/8 rounded" />
        <div className="h-3.5 w-11/12 bg-muted-foreground/8 rounded" />
        <div className="h-3.5 w-3/4 bg-muted-foreground/8 rounded" />
      </div>
    </div>

    {/* Footer */}
    <div className="border-t border-border/40 pt-3 flex items-center justify-between">
      <div className="h-4 w-20 bg-muted-foreground/10 rounded" />
      <div className="h-4 w-16 bg-muted-foreground/10 rounded" />
    </div>
  </div>
)

const BountyCardListSkeleton = () => (
  <div className="relative rounded-2xl border border-border bg-card overflow-hidden animate-pulse">
    <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-muted-foreground/15 rounded-l-2xl" />
    <div className="p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="h-6 w-16 bg-muted-foreground/10 rounded-full" />
          <div className="h-6 w-20 bg-muted-foreground/10 rounded-full" />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-4 w-20 bg-muted-foreground/10 rounded-md" />
          <div className="h-4 w-14 bg-muted-foreground/10 rounded-md" />
        </div>
      </div>
      <div className="h-10 w-32 bg-muted-foreground/10 rounded-xl mb-3" />
      <div className="space-y-2 mb-2">
        <div className="h-5 w-4/5 bg-muted-foreground/10 rounded-lg" />
        <div className="h-5 w-3/5 bg-muted-foreground/10 rounded-lg" />
      </div>
      <div className="space-y-1.5 pb-2">
        <div className="h-3.5 w-full bg-muted-foreground/8 rounded" />
        <div className="h-3.5 w-11/12 bg-muted-foreground/8 rounded" />
      </div>
    </div>
    <div className="mx-5 border-t border-border/40" />
    <div className="px-5 py-2.5 flex items-center gap-2">
      <div className="h-3 w-28 bg-muted-foreground/10 rounded" />
    </div>
  </div>
)

// ── Empty state ───────────────────────────────────────────────────────────────
const EmptyState = ({
  hasFilters,
  onClear,
  status,
}: {
  hasFilters: boolean
  onClear: () => void
  status: string
}) => (
  <div className="flex flex-col items-center justify-center gap-5 rounded-3xl border border-dashed border-border/80 bg-secondary/20 py-20 px-6 text-center">
    <div className="rounded-2xl border border-border bg-secondary/60 p-5 shadow-sm">
      {status === 'archived' ? (
        <Archive className="w-10 h-10 text-muted-foreground" />
      ) : (
        <SlidersHorizontal className="w-10 h-10 text-muted-foreground" />
      )}
    </div>
    <div className="max-w-md">
      <p className="text-xl font-bold text-foreground mb-2">
        {status === 'archived'
          ? 'No archived bounties found'
          : hasFilters
            ? 'No bounties match your filters'
            : 'No bounties yet'}
      </p>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {status === 'archived'
          ? 'Expired bounties and closed challenges will appear here once archived.'
          : hasFilters
            ? 'Try broadening your search, adjusting the reward tier, or clearing your active filters.'
            : 'Be the first to post a bounty and crowdsource solutions from world-class AI engineers.'}
      </p>
    </div>
    {hasFilters && (
      <button
        onClick={onClear}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
      >
        <X className="w-4 h-4" /> Reset all filters
      </button>
    )}
  </div>
)

// ── Category pill ─────────────────────────────────────────────────────────────
const CategoryPill = ({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`h-8 px-3.5 rounded-xl text-xs font-semibold transition-all duration-150 border whitespace-nowrap flex items-center gap-1.5 ${
      active
        ? 'bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/25'
        : 'bg-background/80 text-muted-foreground border-border hover:border-primary/40 hover:text-foreground hover:bg-secondary/60'
    }`}
  >
    {label}
  </button>
)

// ── Trending / quick search tags ──────────────────────────────────────────────
const POPULAR_SEARCH_TAGS = [
  'AI Agents',
  'LLM',
  'Next.js',
  'Python',
  'Full Stack',
  'Web3',
  'UI/UX',
  'Scraping',
]

// ── SORTS & REWARDS ───────────────────────────────────────────────────────────
const SORTS = [
  { value: 'posting_date', label: 'Recently Listed' },
  { value: 'reward_high',  label: 'Reward: High to Low' },
  { value: 'reward_low',   label: 'Reward: Low to High' },
  { value: 'deadline',     label: 'Ending Soonest' },
  { value: 'oldest',       label: 'Oldest First' },
]

const REWARD_TIERS = [
  { value: 'all',       label: 'All Rewards' },
  { value: 'free',      label: 'Free (0)' },
  { value: 'under_1k',  label: '< 1,000' },
  { value: '1k_5k',     label: '1k – 5k' },
  { value: '5k_20k',    label: '5k – 20k' },
  { value: 'over_20k',  label: '20k+' },
]

// ── Main component ────────────────────────────────────────────────────────────
const BountyFiltersCards = ({ user }: BountyFiltersCardsProps) => {
  const { bountyListViewed, bountyFiltered, identifyUser } = useBountyTracking()

  const [searchQuery, setSearchQuery]           = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy]                     = useState('posting_date')
  const [bountyStatus, setBountyStatus]         = useState('all') // Default: All Bounties
  const [rewardTier, setRewardTier]             = useState('all')
  const [viewMode, setViewMode]                 = useState<'grid' | 'list'>('grid') // Default: Grid (tile) view

  const [data, setData]                         = useState<any[]>([])
  const [loading, setLoading]                   = useState(true)
  const [page, setPage]                         = useState(1)
  const [limit]                                 = useState(12)
  const [hasMore, setHasMore]                   = useState(true)
  const [isLoadingMore, setIsLoadingMore]       = useState(false)
  const [categories, setCategories]             = useState<{ value: string; label: string }[]>([])
  const [catsLoading, setCatsLoading]           = useState(true)

  const lastBountyRef     = useRef<HTMLDivElement | null>(null)
  const searchInputRef    = useRef<HTMLInputElement>(null)
  const sortDropdownRef   = useRef<HTMLDivElement>(null)
  const rewardDropdownRef = useRef<HTMLDivElement>(null)
  const catDropdownRef    = useRef<HTMLDivElement>(null)
  const searchTimerRef    = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [sortOpen, setSortOpen]     = useState(false)
  const [rewardOpen, setRewardOpen] = useState(false)
  const [catOpen, setCatOpen]       = useState(false)

  // Mobile bottom-sheet filters (draft values are applied on "Show results")
  const [sheetOpen, setSheetOpen]   = useState(false)
  const [sheetSection, setSheetSection]   = useState<string | null>(null)
  const [draftCategory, setDraftCategory] = useState('all')
  const [draftReward, setDraftReward]     = useState('all')
  const [draftSort, setDraftSort]         = useState('posting_date')

  const openSheet = () => {
    setDraftCategory(selectedCategory)
    setDraftReward(rewardTier)
    setDraftSort(sortBy)
    setSheetSection(null)
    setSheetOpen(true)
  }
  const applySheet = () => {
    setSelectedCategory(draftCategory)
    setRewardTier(draftReward)
    setSortBy(draftSort)
    setSheetOpen(false)
  }
  const resetDraft = () => {
    setDraftCategory('all')
    setDraftReward('all')
    setDraftSort('posting_date')
  }
  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (rewardTier !== 'all' ? 1 : 0) +
    (sortBy !== 'posting_date' ? 1 : 0)

  // Lock body scroll while the sheet is open; close on Escape
  useEffect(() => {
    if (!sheetOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheetOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [sheetOpen])

  // ── Keyboard shortcut: press '/' to focus search ──────────────────────────
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement !== searchInputRef.current &&
        !(document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement)
      ) {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // ── Close dropdowns on outside click ──────────────────────────────────────
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (sortDropdownRef.current   && !sortDropdownRef.current.contains(e.target as Node)) setSortOpen(false)
      if (rewardDropdownRef.current && !rewardDropdownRef.current.contains(e.target as Node)) setRewardOpen(false)
      if (catDropdownRef.current    && !catDropdownRef.current.contains(e.target as Node)) setCatOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => {
      document.removeEventListener('mousedown', handler)
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    }
  }, [])

  // ── Fetch categories from useCases collection ─────────────────────────────
  useEffect(() => {
    const fetchCategories = async () => {
      setCatsLoading(true)
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/useCases?depth=0&limit=100`)
        const json = await res.json()
        if (json?.docs) {
          const dynamic = json.docs.map((uc: any) => ({ value: uc.value, label: uc.label }))
          setCategories([{ value: 'all', label: 'All Categories' }, ...dynamic])
        }
      } catch {
        setCategories([
          { value: 'all',        label: 'All Categories' },
          { value: 'AI',         label: 'AI' },
          { value: 'Blockchain', label: 'Blockchain' },
          { value: 'Mobile',     label: 'Mobile' },
          { value: 'ML',         label: 'ML' },
          { value: 'Web',        label: 'Web' },
        ])
      } finally {
        setCatsLoading(false)
      }
    }
    fetchCategories()
  }, [])

  const isMounted = useRef(false)

  // ── Track list view on mount + identify logged-in user ────────────────────
  useEffect(() => {
    bountyListViewed({ category: 'all', status: 'active', sortBy: 'posting_date' })
    if (user?.id) identifyUser(user.id)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Track filter changes (skip initial mount) ────────────────────────────
  useEffect(() => {
    if (!isMounted.current) return
    bountyFiltered({ category: selectedCategory, status: bountyStatus, sortBy, searchQuery })
  }, [selectedCategory, bountyStatus, sortBy, searchQuery, rewardTier]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Reset to page 1 when filters change ───────────────────────────────────
  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true
      return
    }
    setPage(1)
    setData([])
    setHasMore(true)
  }, [selectedCategory, bountyStatus, searchQuery, sortBy, rewardTier]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Fetch bounties ────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false

    const doFetch = async () => {
      if (page === 1) setLoading(true)
      else setIsLoadingMore(true)

      try {
        const queryParams = new URLSearchParams({
          page: String(page),
          limit: String(limit),
          category: selectedCategory,
          status: bountyStatus,
          search: searchQuery,
          sortBy,
          rewardTier,
        })

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/getAllBounty?${queryParams.toString()}`,
          { credentials: 'include' },
        )
        const json = await res.json()
        const newData: any[] = json?.data || []

        if (!cancelled) {
          setData((prev) => {
            if (page === 1) return newData
            const ids = new Set(prev.map((b: any) => b.id))
            return [...prev, ...newData.filter((b: any) => !ids.has(b.id))]
          })
          setHasMore(json.hasMore ?? newData.length === limit)
        }
      } catch (err) {
        console.error('Error fetching bounties:', err)
      } finally {
        if (!cancelled) {
          setLoading(false)
          setIsLoadingMore(false)
        }
      }
    }

    doFetch()
    return () => {
      cancelled = true
    }
  }, [page, selectedCategory, bountyStatus, searchQuery, sortBy, rewardTier, limit])

  // ── Client-side reward/deadline sort fallback ─────────────────────────────
  const filteredBounties = useMemo(() => {
    let list = [...data]

    // Safeguard: when active view is selected, filter out any expired or completed items
    if (bountyStatus === 'active') {
      list = list.filter((b) => b.status !== 'expired' && b.status !== 'completed' && b.status !== 'denied')
    } else if (bountyStatus === 'archived') {
      list = list.filter((b) => b.status === 'expired')
    } else if (bountyStatus === 'completed') {
      list = list.filter((b) => b.status === 'completed')
    }

    // Reward tier — mirrors the server's ranges so the list is correct even if the API ignores it
    if (rewardTier !== 'all') {
      list = list.filter((b) => {
        const price = Number(b.estimatedPrice) || 0
        switch (rewardTier) {
          case 'free':     return price === 0
          case 'under_1k': return price > 0 && price < 1000
          case '1k_5k':    return price >= 1000 && price <= 5000
          case '5k_20k':   return price >= 5000 && price <= 20000
          case 'over_20k': return price > 20000
          default:         return true
        }
      })
    }

    // Category
    if (selectedCategory !== 'all') {
      const cat = selectedCategory.toLowerCase()
      list = list.filter((b) => String(b.type || b.bountyType || '').toLowerCase() === cat)
    }

    // Search (title, description, type)
    const q = searchQuery.trim().toLowerCase()
    if (q) {
      list = list.filter((b) =>
        [b.title, b.content, b.type || b.bountyType].some((v) =>
          String(v || '').toLowerCase().includes(q),
        ),
      )
    }

    if (sortBy === 'reward_high' || sortBy === 'reward') {
      list.sort((a, b) => (Number(b.estimatedPrice) || 0) - (Number(a.estimatedPrice) || 0))
    } else if (sortBy === 'reward_low') {
      list.sort((a, b) => (Number(a.estimatedPrice) || 0) - (Number(b.estimatedPrice) || 0))
    } else if (sortBy === 'oldest') {
      list.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    } else if (sortBy === 'deadline') {
      const t = (x: any) => (x.completionDate ? new Date(x.completionDate).getTime() : Infinity)
      list.sort((a, b) => t(a) - t(b))
    }

    return list
  }, [data, sortBy, bountyStatus, rewardTier, selectedCategory, searchQuery])

  // ── Infinite scroll observer ───────────────────────────────────────────────
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
          setPage((p) => p + 1)
        }
      },
      { threshold: 0.1 },
    )
    if (lastBountyRef.current) observer.observe(lastBountyRef.current)
    return () => observer.disconnect()
  }, [hasMore, isLoadingMore, filteredBounties])

  // ── Helpers ────────────────────────────────────────────────────────────────
  const hasActiveFilters =
    selectedCategory !== 'all' ||
    sortBy !== 'posting_date' ||
    bountyStatus !== 'all' ||
    rewardTier !== 'all' ||
    searchQuery.trim() !== ''

  const clearAll = () => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    setSearchQuery('')
    setSelectedCategory('all')
    setSortBy('posting_date')
    setBountyStatus('all')
    setRewardTier('all')
    if (searchInputRef.current) searchInputRef.current.value = ''
  }

  const handleTagClick = (tag: string) => {
    const val = tag.toLowerCase()
    if (searchQuery === val) {
      setSearchQuery('')
      if (searchInputRef.current) searchInputRef.current.value = ''
    } else {
      setSearchQuery(val)
      if (searchInputRef.current) searchInputRef.current.value = tag
    }
  }

  // ── Status tabs list (All Bounties is 1st / default) ──────────────────────
  const STATUS_TABS = [
    { value: 'all',              label: 'All Bounties',    icon: LayoutGrid },
    { value: 'active',           label: 'Active',          icon: Sparkles },
    { value: 'archived',         label: 'Archived',        icon: Archive },
    { value: 'completed',        label: 'Completed',       icon: CheckCircle2 },
    ...(user
      ? [
          { value: 'myBounty',         label: 'My Bounties', icon: Tag },
          { value: 'myApplidBounties', label: 'Applied',     icon: Clock },
        ]
      : []),
  ]

  const selectedCategoryLabel =
    categories.find((c) => c.value === selectedCategory)?.label || 'Category'
  const selectedSortLabel =
    SORTS.find((s) => s.value === sortBy)?.label || 'Sort'
  const selectedRewardLabel =
    REWARD_TIERS.find((r) => r.value === rewardTier)?.label || 'Reward'

  return (
    <div className="relative z-20 w-full max-w-7xl xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pb-20 xl:flex xl:items-start xl:gap-6">
    <div className="min-w-0 flex-1">

      {/* ════════════════════════════════════════════════════════
          FILTER & SEARCH PANEL
          ════════════════════════════════════════════════════════ */}
      <div className="relative z-30 mb-4 sm:mb-6 space-y-3 sm:space-y-4">

        {/* ── Top Row: Status Tabs + View Switcher ── */}
        <div className="flex flex-row items-center justify-between gap-2 border-b border-border/40">
          {/* Status Tabs */}
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar min-w-0 flex-1">
            {STATUS_TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = bountyStatus === tab.value
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setBountyStatus(tab.value)}
                  className={`inline-flex items-center gap-1.5 px-3 py-3 -mb-px border-b-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-foreground text-foreground'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* ── Search + filters, one row ── */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="flex-1 min-w-0 flex items-center gap-2">
          <div className="relative group flex-1 min-w-0">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-muted-foreground group-focus-within:text-foreground transition-colors" />
            </div>

            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search bounties"
              defaultValue={searchQuery}
              onChange={(e) => {
                const val = e.target.value.toLowerCase()
                if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
                searchTimerRef.current = setTimeout(() => setSearchQuery(val), 280)
              }}
              className="w-full h-11 bg-secondary/40 border border-transparent text-foreground placeholder:text-muted-foreground/60 rounded-xl pl-10 pr-9 sm:pl-11 sm:pr-24 text-sm focus:outline-none focus:border-border transition-colors"
            />

            <div className="absolute inset-y-0 right-0 pr-3 flex items-center gap-1.5">
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('')
                    if (searchInputRef.current) searchInputRef.current.value = ''
                  }}
                  className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              ) : (
                <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[11px] font-mono text-muted-foreground/70 bg-secondary/80 border border-border/80 rounded-md">
                  /
                </kbd>
              )}
            </div>
          </div>

          {/* Mobile: single Filters button → bottom sheet */}
          <button
            type="button"
            onClick={openSheet}
            className="sm:hidden relative shrink-0 h-11 w-11 flex items-center justify-center rounded-xl bg-secondary/40 text-foreground"
            aria-label="Open filters"
          >
            <SlidersHorizontal className="w-4 h-4" />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* Mobile: turn off all active filters in one tap */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="sm:hidden shrink-0 h-11 w-11 flex items-center justify-center rounded-xl bg-destructive/10 text-destructive"
              aria-label="Clear all filters"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          </div>
          {/* ── Bottom Row: FILTERS (Category, Reward, Sort, Clear) — tablet/desktop only ── */}
        <div className="hidden sm:grid grid-cols-3 gap-2 lg:flex lg:flex-wrap lg:items-center lg:gap-2.5">
          <div className="contents">

            {/* Category Dropdown */}
            <div ref={catDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setCatOpen((o) => !o)}
                className={`flex lg:inline-flex w-full lg:w-auto items-center justify-between lg:justify-start gap-1.5 lg:gap-2 h-10 lg:h-11 px-2.5 lg:px-3.5 rounded-xl border text-xs font-medium transition-all ${
                  catOpen || selectedCategory !== 'all'
                    ? 'bg-secondary border-transparent text-foreground'
                    : 'bg-secondary/40 border-transparent text-foreground hover:bg-secondary/70'
                }`}
              >
                <Tag className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="flex-1 min-w-0 text-left lg:flex-none max-w-[130px] truncate">{selectedCategoryLabel}</span>
                {selectedCategory !== 'all' ? (
                  <span
                    role="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedCategory('all')
                    }}
                    className="text-muted-foreground hover:text-destructive transition-colors ml-0.5"
                  >
                    <X className="w-3 h-3" />
                  </span>
                ) : (
                  <ChevronDown className={`w-3 h-3 text-muted-foreground transition-transform ${catOpen ? 'rotate-180' : ''}`} />
                )}
              </button>

              {catOpen && (
                <div className="absolute left-0 top-full mt-2 z-[200] min-w-[180px] max-h-64 overflow-y-auto no-scrollbar rounded-xl border border-border bg-background shadow-xl shadow-black/20 p-1.5">
                  {catsLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="mx-2 my-1.5 h-6 rounded bg-muted-foreground/10 animate-pulse" />
                    ))
                  ) : (
                    categories.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(c.value)
                          setCatOpen(false)
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                          selectedCategory === c.value
                            ? 'bg-secondary text-foreground font-semibold'
                            : 'text-foreground hover:bg-secondary/70'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Reward Tier Filter */}
            <div ref={rewardDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setRewardOpen((o) => !o)}
                className={`flex lg:inline-flex w-full lg:w-auto items-center justify-between lg:justify-start gap-1.5 lg:gap-2 h-10 lg:h-11 px-2.5 lg:px-3.5 rounded-xl border text-xs font-medium transition-all ${
                  rewardOpen || rewardTier !== 'all'
                    ? 'bg-secondary border-transparent text-foreground'
                    : 'bg-secondary/40 border-transparent text-foreground hover:bg-secondary/70'
                }`}
              >
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  alt="Joules"
                  width={16}
                  height={16}
                  className="w-4 h-4 flex-shrink-0"
                />
                <span className="flex-1 min-w-0 text-left lg:flex-none max-w-[120px] truncate">{selectedRewardLabel}</span>
                {rewardTier !== 'all' ? (
                  <span
                    role="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setRewardTier('all')
                    }}
                    className="text-muted-foreground hover:text-destructive transition-colors ml-0.5"
                  >
                    <X className="w-3 h-3" />
                  </span>
                ) : (
                  <ChevronDown className={`w-3 h-3 text-muted-foreground transition-transform ${rewardOpen ? 'rotate-180' : ''}`} />
                )}
              </button>

              {rewardOpen && (
                <div className="absolute left-0 top-full mt-2 z-[200] min-w-[160px] rounded-xl border border-border bg-background shadow-xl shadow-black/20 p-1.5">
                  {REWARD_TIERS.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => {
                        setRewardTier(r.value)
                        setRewardOpen(false)
                      }}
                      className={`w-full flex items-center gap-2 text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        rewardTier === r.value
                          ? 'bg-secondary text-foreground font-semibold'
                          : 'text-foreground hover:bg-secondary/70'
                      }`}
                    >
                      {r.value !== 'all' && (
                        <Image
                          src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                          alt="Joules"
                          width={14}
                          height={14}
                          className="w-3.5 h-3.5 flex-shrink-0"
                        />
                      )}
                      <span>{r.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sort Dropdown */}
            <div ref={sortDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setSortOpen((o) => !o)}
                className={`flex lg:inline-flex w-full lg:w-auto items-center justify-between lg:justify-start gap-1.5 lg:gap-2 h-10 lg:h-11 px-2.5 lg:px-3.5 rounded-xl border text-xs font-medium transition-all ${
                  sortOpen || sortBy !== 'posting_date'
                    ? 'bg-secondary border-transparent text-foreground'
                    : 'bg-secondary/40 border-transparent text-foreground hover:bg-secondary/70'
                }`}
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="flex-1 min-w-0 text-left lg:flex-none truncate">{selectedSortLabel}</span>
                <ChevronDown className={`w-3 h-3 text-muted-foreground transition-transform ${sortOpen ? 'rotate-180' : ''}`} />
              </button>

              {sortOpen && (
                <div className="absolute right-0 left-auto top-full mt-2 z-[200] min-w-[170px] rounded-xl border border-border bg-background shadow-xl shadow-black/20 p-1.5">
                  {SORTS.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      onClick={() => {
                        setSortBy(s.value)
                        setSortOpen(false)
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        sortBy === s.value
                          ? 'bg-secondary text-foreground font-semibold'
                          : 'text-foreground hover:bg-secondary/70'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right: Active Filters & Clear */}
          {hasActiveFilters && (
            <button
              onClick={clearAll}
              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition-colors font-medium ml-auto col-span-3 justify-self-end lg:col-span-1"
            >
              <X className="w-3.5 h-3.5" /> Clear all
            </button>
          )}
        </div>
        </div>

        {/* ── Active Filter Badges Strip ── */}
        {hasActiveFilters && (
          <div className="hidden sm:flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[11px] text-muted-foreground mr-1">Active filters:</span>

            {bountyStatus !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-secondary text-foreground text-xs">
                Status: {STATUS_TABS.find((t) => t.value === bountyStatus)?.label || bountyStatus}
                <button onClick={() => setBountyStatus('all')} className="hover:opacity-75">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedCategory !== 'all' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-secondary text-foreground text-xs">
                Category: {selectedCategoryLabel}
                <button onClick={() => setSelectedCategory('all')} className="hover:opacity-75">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {rewardTier !== 'all' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-secondary text-foreground text-xs">
                <span>Reward:</span>
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  alt="Joules"
                  width={14}
                  height={14}
                  className="w-3.5 h-3.5 flex-shrink-0 inline-block"
                />
                <span>{selectedRewardLabel}</span>
                <button onClick={() => setRewardTier('all')} className="hover:opacity-75 ml-0.5">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {searchQuery && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-secondary text-foreground text-xs">
                Search: &ldquo;{searchQuery}&rdquo;
                <button
                  onClick={() => {
                    setSearchQuery('')
                    if (searchInputRef.current) searchInputRef.current.value = ''
                  }}
                  className="hover:opacity-75"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {sortBy !== 'posting_date' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-secondary text-foreground text-xs">
                Sort: {selectedSortLabel}
                <button onClick={() => setSortBy('posting_date')} className="hover:opacity-75">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        )}

      </div>

      {/* ════════════════════════════════════════════════════════
          MOBILE FILTER BOTTOM SHEET (matches marketplace filter UI)
          ════════════════════════════════════════════════════════ */}
      {sheetOpen && createPortal(
        <div
          className="sm:hidden fixed inset-0 z-[1000] bg-black/60 overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-label="Filter"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="absolute bottom-0 left-0 right-0 bg-sidebar rounded-t-[32px] shadow-2xl flex flex-col max-h-[65vh] animate-in slide-in-from-bottom duration-300 ease-out"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border/40">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  <Filter className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-black tracking-[0.2em] text-foreground/90">FILTER</span>
              </div>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={resetDraft}
                  className="text-[11px] font-bold text-foreground/90 hover:text-foreground transition-colors tracking-widest uppercase"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  className="p-2 rounded-full hover:bg-foreground/5 text-foreground/40 transition-colors"
                  aria-label="Close filters"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Accordion sections: Sort By / Category / Reward */}
            <div className="flex-1 overflow-y-auto px-6 py-2 no-scrollbar overscroll-contain">
              {[
                {
                  key: 'sort',
                  title: 'Sort By',
                  options: SORTS,
                  value: draftSort,
                  active: draftSort !== 'posting_date',
                  set: setDraftSort,
                },
                {
                  key: 'category',
                  title: 'Category',
                  options: categories,
                  value: draftCategory,
                  active: draftCategory !== 'all',
                  set: setDraftCategory,
                },
                {
                  key: 'reward',
                  title: 'Reward',
                  options: REWARD_TIERS,
                  value: draftReward,
                  active: draftReward !== 'all',
                  set: setDraftReward,
                },
              ].map((section) => {
                const isExpanded = sheetSection === section.key
                return (
                  <div key={section.key} className="border-b border-border/40 py-4 last:border-0">
                    <button
                      type="button"
                      onClick={() => setSheetSection(isExpanded ? null : section.key)}
                      className="flex w-full items-center justify-between text-left group"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-bold tracking-widest text-foreground/90 uppercase">
                          {section.title}
                        </span>
                        {section.active && (
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary/20 text-[9px] font-bold text-primary">
                            1
                          </span>
                        )}
                      </div>
                      <div className="text-foreground/40 group-hover:text-foreground/60 transition-colors">
                        {isExpanded ? (
                          <svg width="10" height="2" viewBox="0 0 10 2" fill="none">
                            <path d="M1 1H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                        ) : (
                          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                            <path d="M5 1V9M1 5H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                          </svg>
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="mt-4 flex flex-col gap-4 animate-in fade-in duration-200">
                        {section.key === 'category' && catsLoading
                          ? Array.from({ length: 4 }).map((_, i) => (
                              <div key={i} className="h-5 w-32 rounded bg-muted-foreground/10 animate-pulse" />
                            ))
                          : section.options.map((option) => {
                              const checked = section.value === option.value
                              return (
                                <button
                                  key={option.value}
                                  type="button"
                                  onClick={() => section.set(option.value)}
                                  className="flex items-center gap-3 text-left group"
                                >
                                  <div
                                    className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all duration-200 ${
                                      checked
                                        ? 'bg-primary border-primary'
                                        : 'border-border/60 bg-transparent group-hover:border-primary/50'
                                    }`}
                                  >
                                    {checked && <Check className="w-2.5 h-2.5 text-white" strokeWidth={5} />}
                                  </div>
                                  <span
                                    className={`text-[13px] font-medium transition-colors duration-200 ${
                                      checked ? 'text-foreground' : 'text-foreground/60 group-hover:text-foreground/80'
                                    }`}
                                  >
                                    {option.label}
                                  </span>
                                </button>
                              )
                            })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Footer */}
            <div className="p-6 pt-2 border-t border-border/40 bg-sidebar pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={applySheet}
                className="w-full h-12 rounded-full text-sm font-black tracking-widest bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_8px_30px_rgb(var(--primary-rgb),0.3)] transition-all active:scale-95"
              >
                APPLY
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}

      {/* ── Results count & summary ── */}
      <div className="flex items-center justify-between gap-3 mb-5 px-1 min-h-[34px]">
        {!loading ? (
          <p className="text-xs sm:text-sm text-muted-foreground">
            {bountyStatus === 'archived' ? (
              <>
                Showing{' '}
                <span className="font-semibold text-foreground">{filteredBounties.length}</span> archived bounties
              </>
            ) : hasMore ? (
              <>
                Showing{' '}
                <span className="font-semibold text-foreground">{filteredBounties.length}</span> bounties
                {sortBy === 'posting_date' && (
                  <span className="hidden sm:inline text-muted-foreground/75"> · recently listed first</span>
                )}
              </>
            ) : (
              <>
                <span className="font-semibold text-foreground">{filteredBounties.length}</span> bounties total
              </>
            )}
          </p>
        ) : (
          <span />
        )}

        {/* View Mode Switcher (Tiles vs List) — desktop/tablet only, sits just above the cards */}
        <div className="hidden sm:inline-flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === 'grid'
                ? 'bg-secondary text-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
            }`}
            title="Tile view (Grid)"
            aria-label="Tile view"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-lg text-xs font-medium transition-all ${
              viewMode === 'list'
                ? 'bg-secondary text-foreground'
                : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
            }`}
            title="List view"
            aria-label="List view"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════
          BOUNTY TILES / CARDS GRID
          ════════════════════════════════════════════════════════ */}
      <div className="px-2 sm:px-0">
        {loading && page === 1 ? (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
                : 'space-y-4'
            }
          >
            {Array.from({ length: 6 }).map((_, i) =>
              viewMode === 'grid' ? (
                <BountyCardTileSkeleton key={i} />
              ) : (
                <BountyCardListSkeleton key={i} />
              ),
            )}
          </div>
        ) : filteredBounties.length > 0 ? (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 gap-6'
                : 'space-y-4'
            }
          >
            {filteredBounties.map((bounty, index) => (
              <div
                key={bounty.id}
                ref={index === filteredBounties.length - 1 ? lastBountyRef : null}
                className={viewMode === 'grid' ? 'h-full' : ''}
              >
                <BountyCard
                  bounty={bounty}
                  index={index}
                  user={user}
                  bountyStatus={bountyStatus}
                  viewMode={viewMode}
                />
              </div>
            ))}
          </div>
        ) : (
          !loading &&
          !isLoadingMore && (
            <EmptyState
              hasFilters={hasActiveFilters}
              onClear={clearAll}
              status={bountyStatus}
            />
          )
        )}

        {/* Loading more skeletons */}
        {isLoadingMore && (
          <div
            className={
              viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 gap-6 pt-6'
                : 'space-y-4 pt-4'
            }
          >
            {Array.from({ length: 3 }).map((_, i) =>
              viewMode === 'grid' ? (
                <BountyCardTileSkeleton key={`more-${i}`} />
              ) : (
                <BountyCardListSkeleton key={`more-${i}`} />
              ),
            )}
          </div>
        )}

        {/* End of list text */}
        {!hasMore && !isLoadingMore && filteredBounties.length > 0 && (
          <p className="text-center text-xs text-muted-foreground py-10">
            · You have reached the end of the list ({filteredBounties.length} bounties) ·
          </p>
        )}
      </div>
    </div>

    {/* Right rail: top hunters + recently rewarded (xl and up) */}
    <BountyHuntersRail />
    </div>
  )
}

export default BountyFiltersCards
