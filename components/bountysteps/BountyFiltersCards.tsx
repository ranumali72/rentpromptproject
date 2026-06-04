'use client'

import React, { useState, useEffect, useRef, useMemo } from 'react'
import BountyCard from '@/components/bountysteps/BountyCard'
import { Search, X, SlidersHorizontal, ArrowUpDown, LayoutGrid, ChevronDown } from 'lucide-react'
import { useBountyTracking } from '@/hooks/useBountyTracking'

interface BountyFiltersCardsProps {
  user: any | null
}

// ── Skeleton card ─────────────────────────────────────────────────────────────
const SkeletonBox = ({ className }: { className: string }) => (
  <div className={`bg-muted-foreground/10 rounded ${className}`} />
)

const BountyCardSkeleton = () => (
  <div className="relative rounded-2xl border border-border bg-card overflow-hidden animate-pulse">
    {/* left accent bar */}
    <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-muted-foreground/15 rounded-l-2xl" />

    <div className="pl-5 pr-5 pt-4 pb-0">
      {/* Row 1: status badge + type badge  |  applicants + time */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          {/* status badge pill */}
          <div className="h-6 w-16 bg-muted-foreground/10 rounded-full" />
          {/* type tag pill */}
          <div className="h-6 w-20 bg-muted-foreground/10 rounded-full" />
        </div>
        <div className="flex items-center gap-3">
          {/* applicants */}
          <div className="h-4 w-20 bg-muted-foreground/10 rounded-md" />
          {/* time ago */}
          <div className="h-4 w-14 bg-muted-foreground/10 rounded-md" />
        </div>
      </div>

      {/* Row 2: reward chip + USD */}
      <div className="flex items-center gap-3 mb-3">
        {/* coin icon placeholder */}
        <div className="w-4 h-4 rounded-full bg-muted-foreground/15 shrink-0" />
        {/* reward amount chip */}
        <div className="h-10 w-32 bg-muted-foreground/10 rounded-xl" />
        {/* USD approx */}
        <div className="h-4 w-16 bg-muted-foreground/10 rounded-md" />
      </div>

      {/* Row 3: title — 2 lines */}
      <div className="space-y-2 mb-2">
        <div className="h-5 w-4/5 bg-muted-foreground/10 rounded-lg" />
        <div className="h-5 w-3/5 bg-muted-foreground/10 rounded-lg" />
      </div>

      {/* Row 4: description — 2 lines */}
      <div className="space-y-1.5 pb-4">
        <div className="h-3.5 w-full bg-muted-foreground/8 rounded" />
        <div className="h-3.5 w-11/12 bg-muted-foreground/8 rounded" />
      </div>
    </div>

    {/* footer deadline strip */}
    <div className="mx-5 border-t border-border/40" />
    <div className="px-5 py-2.5 flex items-center gap-2">
      <div className="h-3 w-3 rounded-full bg-muted-foreground/10" />
      <div className="h-3 w-28 bg-muted-foreground/10 rounded" />
    </div>
  </div>
)

// ── Empty state ───────────────────────────────────────────────────────────────
const EmptyState = ({ hasFilters, onClear }: { hasFilters: boolean; onClear: () => void }) => (
  <div className="flex flex-col items-center justify-center gap-5 rounded-2xl border border-dashed border-border bg-secondary/20 py-20 px-6 text-center">
    <div className="rounded-2xl border border-border bg-secondary/60 p-5">
      <SlidersHorizontal className="w-10 h-10 text-muted-foreground" />
    </div>
    <div className="max-w-sm">
      <p className="text-lg font-semibold text-foreground mb-2">
        {hasFilters ? 'No matching bounties' : 'No bounties yet'}
      </p>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {hasFilters
          ? 'Try adjusting your filters or clearing your search to see more bounties.'
          : 'Be the first to post a bounty and get AI-driven solutions from the global community.'}
      </p>
    </div>
    {hasFilters && (
      <button
        onClick={onClear}
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
      >
        <X className="w-3.5 h-3.5" /> Clear filters
      </button>
    )}
  </div>
)

// ── Category pill ─────────────────────────────────────────────────────────────
const CategoryPill = ({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className={`h-8 px-3.5 rounded-lg text-xs font-semibold transition-all duration-150 border whitespace-nowrap ${
      active
        ? 'bg-primary text-primary-foreground border-primary shadow-sm shadow-primary/20'
        : 'bg-transparent text-muted-foreground border-border hover:border-primary/40 hover:text-foreground hover:bg-secondary/60'
    }`}
  >
    {label}
  </button>
)


// ── Main component ────────────────────────────────────────────────────────────
const BountyFiltersCards = ({ user }: BountyFiltersCardsProps) => {
  const { bountyListViewed, bountyFiltered, identifyUser } = useBountyTracking()
  const [searchQuery, setSearchQuery]           = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [sortBy, setSortBy]                     = useState('posting_date')
  const [bountyStatus, setBountyStatus]         = useState('all')
  const [data, setData]   = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage]                         = useState(1)
  const [limit]                                 = useState(10)
  const [hasMore, setHasMore]                   = useState(true)
  const [isLoadingMore, setIsLoadingMore]       = useState(false)
  const [categories, setCategories]             = useState<{ value: string; label: string }[]>([])
  const [catsLoading, setCatsLoading]           = useState(true)

  const lastBountyRef   = useRef<HTMLDivElement | null>(null)
  const searchInputRef  = useRef<HTMLInputElement>(null)
  const sortDropdownRef = useRef<HTMLDivElement>(null)
  const catDropdownRef  = useRef<HTMLDivElement>(null)
  const searchTimerRef  = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [sortOpen, setSortOpen] = useState(false)
  const [catOpen, setCatOpen]   = useState(false)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target as Node)) setSortOpen(false)
      if (catDropdownRef.current  && !catDropdownRef.current.contains(e.target  as Node)) setCatOpen(false)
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
          setCategories([{ value: 'all', label: 'All' }, ...dynamic])
        }
      } catch {
        // fallback to basic set if API fails
        setCategories([
          { value: 'all',        label: 'All' },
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
    bountyListViewed({ category: 'all', status: 'all', sortBy: 'posting_date' })
    if (user?.id) identifyUser(user.id)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Track filter changes (skip initial mount) ────────────────────────────
  useEffect(() => {
    if (!isMounted.current) return
    bountyFiltered({ category: selectedCategory, status: bountyStatus, sortBy, searchQuery })
  }, [selectedCategory, bountyStatus, sortBy, searchQuery]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Reset to page 1 when filters change ───────────────────────────────────
  useEffect(() => {
    if (!isMounted.current) { isMounted.current = true; return }
    setPage(1)
    setData([])
    setHasMore(true)
  }, [selectedCategory, bountyStatus, searchQuery, sortBy]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Single fetch effect with cancellation ─────────────────────────────────
  useEffect(() => {
    let cancelled = false

    const doFetch = async () => {
      if (page === 1) setLoading(true)
      else setIsLoadingMore(true)

      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/getAllBounty?page=${page}&limit=${limit}&category=${selectedCategory}&status=${bountyStatus}&search=${searchQuery}&sortBy=${sortBy}`,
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
        if (!cancelled) { setLoading(false); setIsLoadingMore(false) }
      }
    }

    doFetch()
    return () => { cancelled = true }
  }, [page, selectedCategory, bountyStatus, searchQuery, sortBy]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Client-side reward sort (server handles all other sort/filter) ─────────
  const filteredBounties = useMemo(() => {
    if (sortBy !== 'reward') return data
    return [...data].sort((a, b) => {
      const pa = typeof a.estimatedPrice === 'string' ? parseFloat(a.estimatedPrice) : (a.estimatedPrice ?? 0)
      const pb = typeof b.estimatedPrice === 'string' ? parseFloat(b.estimatedPrice) : (b.estimatedPrice ?? 0)
      return pb - pa
    })
  }, [data, sortBy])

  // ── Infinite scroll observer ───────────────────────────────────────────────
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0].isIntersecting && hasMore && !isLoadingMore) setPage((p) => p + 1) },
      { threshold: 0.1 },
    )
    if (lastBountyRef.current) observer.observe(lastBountyRef.current)
    return () => observer.disconnect()
  }, [hasMore, isLoadingMore, filteredBounties])

  // ── Helpers ────────────────────────────────────────────────────────────────
  const hasActiveFilters = selectedCategory !== 'all' || sortBy !== 'posting_date' || bountyStatus !== 'all' || searchQuery.trim() !== ''

  const clearAll = () => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
    setSearchQuery(''); setSelectedCategory('all'); setSortBy('posting_date'); setBountyStatus('all')
    if (searchInputRef.current) searchInputRef.current.value = ''
  }

  const SORTS = [
    { value: 'posting_date', label: 'Newest' },
    { value: 'recommended',  label: 'Recommended' },
    { value: 'reward',       label: 'Reward' },
  ]
  const STATUS_TABS = [
    { value: 'all',              label: 'All Bounties' },
    { value: 'myBounty',         label: 'My Bounties' },
    { value: 'myApplidBounties', label: 'Applied' },
  ]

  return (
    <div className="relative z-50 w-full max-w-4xl mx-auto px-4 md:px-0 pb-16">

      {/* ════════════════════════════════════════════════════════
          FILTER PANEL
          ════════════════════════════════════════════════════════ */}
      <div className="relative z-50 rounded-2xl backdrop-blur-sm py-3 space-y-3 mb-8 px-3">

        {/* ── Row 1: Sort (right) + Search (left) ── */}
        <div className="flex items-center justify-between gap-3">

          {/* Search — left, capped width */}
          <div className="relative group w-full max-w-xs sm:max-w-sm">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
              <Search className="w-3.5 h-3.5 text-muted-foreground group-focus-within:text-white transition-colors" />
            </div>
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search bounties…"
              defaultValue={searchQuery}
              onChange={(e) => {
                const val = e.target.value.toLowerCase()
                if (searchTimerRef.current) clearTimeout(searchTimerRef.current)
                searchTimerRef.current = setTimeout(() => setSearchQuery(val), 300)
              }}
              className="w-full h-9 bg-background/60 border border-border text-foreground placeholder:text-muted-foreground/50 rounded-lg pl-9 pr-8 text-sm focus:outline-none focus:ring-0  focus:border-muted-foreground transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => { setSearchQuery(''); if (searchInputRef.current) searchInputRef.current.value = '' }}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Sort By — custom dropdown */}
          <div ref={sortDropdownRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setSortOpen((o) => !o)}
              className={`inline-flex items-center gap-2 h-9 pl-3 pr-2.5 rounded-lg border text-xs font-medium transition-all ${
                sortOpen
                  ? 'bg-secondary  text-foreground'
                  : 'bg-background/60 border-border text-foreground hover:bg-secondary/60'
              }`}
            >
              <ArrowUpDown className="w-3 h-3 text-muted-foreground" />
              {SORTS.find((s) => s.value === sortBy)?.label ?? 'Sort'}
              <svg className={`w-3 h-3 text-muted-foreground transition-transform ${sortOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {sortOpen && (
              <div className="absolute right-0 top-full mt-1.5 z-[200] min-w-[140px] rounded-lg border border-border bg-background shadow-lg shadow-black/20 overflow-hidden">
                {SORTS.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => { setSortBy(s.value); setSortOpen(false) }}
                    className={`w-full text-left px-3.5 py-2 text-xs font-medium transition-colors ${
                      sortBy === s.value
                        ? 'bg-primary/10 text-primary'
                        : 'text-foreground hover:bg-secondary/60'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          
        </div>


        {/* ── Row 2: GUEST → full-width scrollable pills ── */}
        {!user && (
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground uppercase tracking-wider shrink-0">
              <LayoutGrid className="w-3 h-3" />
              Category
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-nowrap pb-0.5 min-w-0">
              {catsLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-8 w-16 rounded-lg bg-muted-foreground/10 animate-pulse shrink-0" />
                ))
              ) : (
                categories.map((c) => (
                  <CategoryPill
                    key={c.value}
                    label={c.label}
                    active={selectedCategory === c.value}
                    onClick={() => setSelectedCategory(c.value)}
                  />
                ))
              )}
            </div>
            {hasActiveFilters && (
              <button
                onClick={clearAll}
                className="shrink-0 flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors font-medium"
              >
                <X className="w-3 h-3" /> Clear
              </button>
            )}
          </div>
        )}

        {/* ── Row 2: AUTH → category dropdown + View tabs on same row ── */}
        {user && (
          <div className="flex items-center justify-between gap-3">

            {/* Left: Category label + dropdown */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden sm:flex items-center gap-1 text-xs font-medium text-muted-foreground uppercase tracking-wider">
                <LayoutGrid className="w-3 h-3" />
                Category
              </span>
              <div ref={catDropdownRef} className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setCatOpen((o) => !o)}
                  className={`inline-flex items-center gap-2 h-9 px-3 rounded-lg border text-xs font-medium transition-all ${
                    catOpen || selectedCategory !== 'all'
                      ? 'bg-secondary border-primary/40 text-foreground'
                      : 'bg-background/60 border-border text-foreground hover:border-primary/40 hover:bg-secondary/60'
                  }`}
                >
                  <span className="max-w-[120px] truncate">
                    {categories.find((c) => c.value === selectedCategory)?.label ?? 'Category'}
                  </span>
                {selectedCategory !== 'all' && (
                  <span
                    role="button"
                    onClick={(e) => { e.stopPropagation(); setSelectedCategory('all') }}
                    className="text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </span>
                )}
                {selectedCategory === 'all' && (
                  <ChevronDown className={`w-3 h-3 text-muted-foreground transition-transform ${catOpen ? 'rotate-180' : ''}`} />
                )}
              </button>
              {catOpen && (
                <div className="absolute left-0 top-full mt-1.5 z-[200] min-w-[160px] max-h-64 overflow-y-auto no-scrollbar rounded-lg border border-border bg-background shadow-lg shadow-black/20">
                  {catsLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <div key={i} className="mx-3 my-1.5 h-6 rounded bg-muted-foreground/10 animate-pulse" />
                    ))
                  ) : (
                    categories.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setSelectedCategory(c.value); setCatOpen(false) }}
                        className={`w-full text-left px-3.5 py-2 text-xs font-medium transition-colors ${
                          selectedCategory === c.value
                            ? 'bg-primary/10 text-primary'
                            : 'text-foreground hover:bg-secondary/60'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: View tabs */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden sm:block text-xs font-medium text-muted-foreground uppercase tracking-wider">View</span>
              <div className="inline-flex rounded-xl border border-border bg-background/40 p-1 gap-1">
                {STATUS_TABS.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setBountyStatus(s.value)}
                    className={`px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap ${
                      bountyStatus === s.value
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground hover:bg-secondary/60'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>


      {/* ── Results count ── */}
      {!loading && filteredBounties.length > 0 && (
        <div className="flex items-center justify-between mb-4 px-3">
          <p className="text-xs text-muted-foreground">
            {hasMore ? (
              <>Showing <span className="font-semibold text-foreground">{filteredBounties.length}</span> bounties</>
            ) : (
              <><span className="font-semibold text-foreground">{filteredBounties.length}</span> bounties total</>
            )}
          </p>
          {hasActiveFilters && (
            <button
              onClick={clearAll}
              className="text-xs text-primary hover:text-primary/70 font-medium transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          CARDS
          ════════════════════════════════════════════════════════ */}
      <div className="space-y-4 px-3">
        {loading && page === 1 ? (
          Array.from({ length: 5 }).map((_, i) => <BountyCardSkeleton key={i} />)
        ) : filteredBounties.length > 0 ? (
          filteredBounties.map((bounty, index) => (
            <div
              key={bounty.id}
              ref={index === filteredBounties.length - 1 ? lastBountyRef : null}
            >
              <BountyCard bounty={bounty} index={index} user={user} bountyStatus={bountyStatus} />
            </div>
          ))
        ) : (
          !loading && !isLoadingMore && (
            <EmptyState hasFilters={hasActiveFilters} onClear={clearAll} />
          )
        )}

        {isLoadingMore && (
          <div className="space-y-4 pt-2">
            {Array.from({ length: 2 }).map((_, i) => <BountyCardSkeleton key={`more-${i}`} />)}
          </div>
        )}

        {!hasMore && !isLoadingMore && filteredBounties.length > 0 && (
          <p className="text-center text-xs text-muted-foreground py-6">
            · {filteredBounties.length} bounties shown ·
          </p>
        )}
      </div>
    </div>
  )
}

export default BountyFiltersCards
