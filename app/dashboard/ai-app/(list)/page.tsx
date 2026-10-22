'use client'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import NextImage from 'next/image'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  AlertCircle, BellRing, Box, CheckCircle2, Clock, Eye,
  Filter, Globe, ImageIcon, Lock, Music, Pencil, Plus,
  Search, Trash2, Video, X, XCircle, Zap,
} from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { SpaceModal } from '@/components/SpaceModal'
import TopHeader from '@/components/ui/topheader'
import { useUser } from '@/app/context/UserContext'
import { useAuthModal } from '@/components/Auth/AuthModal'
import ConfirmationModal from '@/components/ui/dashboard/confirmdelete'
import { getStatusColorClass, isVideoUrl } from '@/lib/utils'
import { AiAppListSkeleton, AiAppCardSkeleton as CardSkeleton } from '@/components/ui/dashboard/routeSkeletons'

const BACKEND   = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
const PAGE_SIZE = 10

// ── Types ─────────────────────────────────────────────────────────────────────
interface AiApp {
  id: string; slug: string; name: string; description: string
  modelType: string; modelName: string
  status: string; needsApproval: boolean; rappCreateType: string; adminReview?: string
  price: number; totalCost: number; thumbnail: string | null
  createdAt: string; updatedAt: string
  source: 'private' | 'public'
}
interface Pagination { page: number; limit: number; totalDocs: number; totalPages: number; hasNextPage: boolean }
interface Stats      { total: number; public: number; private: number; approved: number }

// ── Helpers ───────────────────────────────────────────────────────────────────
const TYPE_ICON: Record<string, React.ReactNode> = {
  text:   <Box className="w-2.5 h-2.5" />,
  image:  <ImageIcon className="w-2.5 h-2.5" />,
  audio:  <Music className="w-2.5 h-2.5" />,
  video:  <Video className="w-2.5 h-2.5" />,
  vision: <Eye className="w-2.5 h-2.5" />,
}

function timeAgo(dateStr: string): string {
  const ms = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(ms / 60000), h = Math.floor(ms / 3600000), d = Math.floor(ms / 86400000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m}m ago`
  if (h < 24) return `${h}h ago`
  if (d === 1) return 'Yesterday'
  if (d < 7) return `${d}d ago`
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// ── Status config ─────────────────────────────────────────────────────────────
const STATUS: Record<string, { label: string; badge: string; bar: string; icon: React.ReactNode }> = {
  approved: { label: 'Approved', badge: getStatusColorClass('approved', 'status'), bar: 'bg-status-success',      icon: <CheckCircle2 className="w-2.5 h-2.5" /> },
  pending:  { label: 'Pending',  badge: getStatusColorClass('pending', 'status'),  bar: 'bg-status-warning',      icon: <Clock className="w-2.5 h-2.5" /> },
  denied:   { label: 'Denied',   badge: getStatusColorClass('denied', 'status'),   bar: 'bg-status-danger',       icon: <XCircle className="w-2.5 h-2.5" /> },
  draft:    { label: 'Draft',    badge: 'bg-secondary text-muted-foreground border-border',                      bar: 'bg-muted-foreground/30', icon: <AlertCircle className="w-2.5 h-2.5" /> },
}
function getStatusConfig(s: string, needsApproval: boolean) {
  if (!needsApproval && (!s || s === 'pending')) return STATUS.draft
  return STATUS[s?.toLowerCase()] ?? {
    label: s ? s[0].toUpperCase() + s.slice(1) : 'Unknown',
    badge: 'bg-secondary text-muted-foreground border-border',
    bar: 'bg-muted-foreground/20',
    icon: <AlertCircle className="w-2.5 h-2.5" />,
  }
}

// ── Single app card ───────────────────────────────────────────────────────────
function AppCard({ app, onDelete, onReview }: { app: AiApp; onDelete: (app: AiApp) => void; onReview: (app: AiApp) => void }) {
  const router   = useRouter()
  const sc       = getStatusConfig(app.status, app.needsApproval)
  const isPublic = app.rappCreateType === 'public' || app.source === 'public'
  const canDelete = app.status !== 'approved'

  return (
    <div
      className="group relative rounded-2xl border border-border bg-card overflow-hidden hover:border-border/80 hover:shadow-lg hover:shadow-black/10 transition-all duration-200 cursor-pointer"
      onClick={() => {
        if (app.slug) window.open(`/ai-apps/${app.slug}?from=${encodeURIComponent('/dashboard/ai-app')}`, '_blank')
        else toast.info('This app is still drafting and has no preview link yet.')
      }}
    >
      <div className={`absolute left-0 top-0 bottom-0 w-[3px] ${sc.bar}`} />

      <div className="px-0 md:px-5 pt-0 md:pt-5 pb-0">
        <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-medium ${sc.badge}`}>
              {sc.icon} {sc.label}
            </span>
            {app.modelType && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary border border-border text-[10px] font-medium text-muted-foreground capitalize">
                {TYPE_ICON[app.modelType] || <Box className="w-2.5 h-2.5" />}
                {app.modelType}
              </span>
            )}
            {app.modelName && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary border border-border text-[10px] font-medium text-muted-foreground truncate max-w-[120px]">
                {app.modelName}
              </span>
            )}
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-medium bg-secondary border-border text-muted-foreground">
              {isPublic ? <Globe className="w-2.5 h-2.5" /> : <Lock className="w-2.5 h-2.5" />}
              {isPublic ? 'Public' : 'Private'}
            </span>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
            <span className="text-xs text-muted-foreground">{timeAgo(app.createdAt)}</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="w-7 h-7 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors focus:outline-none focus:ring-2 focus:ring-primary/30"
                  aria-label="Actions"
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                    <circle cx="8" cy="3" r="1.5" /><circle cx="8" cy="8" r="1.5" /><circle cx="8" cy="13" r="1.5" />
                  </svg>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                <DropdownMenuItem
                  onClick={() => router.push(`/dashboard/create/ai-app?Id=${app.id}&type=${isPublic ? 'public' : 'private'}`)}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </DropdownMenuItem>
                {app.adminReview && (
                  <DropdownMenuItem onClick={() => onReview(app)} className="flex items-center gap-2 cursor-pointer">
                    <BellRing className="w-3.5 h-3.5" /> AI Review
                  </DropdownMenuItem>
                )}
                {canDelete && (
                  <DropdownMenuItem
                    onClick={() => onDelete(app)}
                    className="flex items-center gap-2 text-destructive focus:text-destructive cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="flex items-start gap-4 mb-4">
          <div className="w-16 h-16 rounded-xl overflow-hidden border border-border bg-secondary/40 flex-shrink-0">
            {app.thumbnail && isVideoUrl(app.thumbnail) ? (
              <video src={app.thumbnail} muted loop playsInline autoPlay preload="metadata" className="w-full h-full object-cover" />
            ) : app.thumbnail ? (
              <NextImage src={app.thumbnail} alt={app.name} width={64} height={64} className="w-full h-full object-cover" unoptimized />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                {TYPE_ICON[app.modelType] || <Zap className="w-6 h-6 text-muted-foreground/40" />}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-bold text-foreground leading-snug line-clamp-1 mb-1">{app.name}</h3>
            {app.description && (
              <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{app.description}</p>
            )}
          </div>
        </div>
      </div>

      <div className="mx-5 h-px bg-border/60" />

      <div className="px-0 md:px-5 py-0 md:py-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          {(() => {
            const total = Number(app.price || 0) + Number(app.totalCost || 0)
            return total > 0 ? (
              <>
                <NextImage src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={12} height={12} className="-rotate-45" />
                <span className="font-semibold text-foreground">{total.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                <span>/ run</span>
              </>
            ) : (
              <span className="text-status-success font-semibold">Free</span>
            )
          })()}
        </div>

        <div className="flex items-center gap-1.5 flex-shrink-0" onClick={e => e.stopPropagation()}>
          <button
            onClick={(e) => {
              e.stopPropagation()
              if (app.slug) window.open(`/ai-apps/${app.slug}?from=${encodeURIComponent('/dashboard/ai-app')}`, '_blank')
              else toast.info('This app is still drafting and has no preview link yet.')
            }}
            className="h-8 px-3 flex items-center gap-1.5 rounded-lg bg-secondary border border-border text-xs font-semibold text-foreground hover:bg-secondary/80 transition-all"
          >
            <Eye className="w-3 h-3" /> Preview
          </button>

        </div>
      </div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function AiAppDashboardPage() {
  const { user, isLoadingUser } = useUser() ?? {}
  const { openModal }           = useAuthModal()

  const [apps,         setApps]         = useState<AiApp[]>([])
  const [loading,      setLoading]      = useState(true)
  const [loadingMore,  setLoadingMore]  = useState(false)
  const [pagination,   setPagination]   = useState<Pagination | null>(null)
  const [stats,        setStats]        = useState<Stats | null>(null)
  const [search,       setSearch]       = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [typeFilter,   setTypeFilter]   = useState<'all' | 'private' | 'public'>('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [deleteTarget, setDeleteTarget] = useState<AiApp | null>(null)
  const [reviewApp,    setReviewApp]    = useState<AiApp | null>(null)
  const [deleting,     setDeleting]     = useState(false)

  const sentinelRef  = useRef<HTMLDivElement>(null)
  const isFetching   = useRef(false)

  // Debounce search — wait 400ms after user stops typing before hitting API
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400)
    return () => clearTimeout(t)
  }, [search])

  const fetchApps = useCallback(async (page: number, reset: boolean) => {
    if (!user?.id) return
    // Prevent duplicate "load more" calls; resets always proceed
    if (!reset && isFetching.current) return

    isFetching.current = true
    if (reset) { setLoading(true); setApps([]) }
    else setLoadingMore(true)

    try {
      const params = new URLSearchParams({
        page:       String(page),
        limit:      String(PAGE_SIZE),
        visibility: typeFilter,
        status:     statusFilter,
      })
      if (debouncedSearch) params.set('search', debouncedSearch)

      const r = await fetch(`${BACKEND}/api/privateRapps/getMyApps?${params}`, { credentials: 'include' })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const d = await r.json()
      const newApps: AiApp[] = Array.isArray(d?.data) ? d.data : []

      setApps(prev => reset ? newApps : [...prev, ...newApps])
      setPagination(d.pagination ?? null)
      // Stats come from full unfiltered list — only update on fresh load
      if (reset && d.stats) setStats(d.stats)
    } catch (err: any) {
      toast.error('Failed to load apps.')
      console.error('fetchApps error:', err)
    } finally {
      if (reset) setLoading(false)
      else setLoadingMore(false)
      isFetching.current = false
    }
  }, [user?.id, typeFilter, statusFilter, debouncedSearch])

  // Initial load + re-fetch on any filter/search change
  useEffect(() => {
    if (!isLoadingUser && !user?.id) { openModal(); return }
    if (!user?.id) return
    fetchApps(1, true)
  }, [user?.id, typeFilter, statusFilter, debouncedSearch])

  // Infinite scroll — observe sentinel, load next page on intersection
  useEffect(() => {
    const el = sentinelRef.current
    if (!el || !pagination?.hasNextPage || loadingMore) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isFetching.current) {
          fetchApps((pagination.page ?? 1) + 1, false)
        }
      },
      { rootMargin: '300px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [pagination, loadingMore, fetchApps])

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const collection = deleteTarget.source === 'public' ? 'rapps' : 'privateRapps'
      const r = await fetch(`${BACKEND}/api/${collection}/${deleteTarget.id}`, {
        method: 'DELETE', credentials: 'include',
      })
      if (!r.ok) throw new Error('Delete failed')
      toast.success('App deleted.')
      setApps(p => p.filter(a => a.id !== deleteTarget.id))
      setPagination(prev => prev ? { ...prev, totalDocs: prev.totalDocs - 1 } : prev)
      setStats(prev => prev ? { ...prev, total: prev.total - 1 } : prev)
    } catch { toast.error('Failed to delete app.') }
    finally { setDeleting(false); setDeleteTarget(null) }
  }

  const hasFilters = search !== '' || typeFilter !== 'all' || statusFilter !== 'all'
  const hasMore    = pagination?.hasNextPage ?? false

  return (
    <>
      <div className="w-full max-w-full overflow-x-hidden">
        <TopHeader title="AI Apps" buttonLink="/dashboard/create/ai-app" user={user ?? null} />

        <div className="px-4 md:px-6 py-6">

          {/* ── Stats bar ── */}
          {!loading && stats && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Total Apps', value: stats.total,    sub: 'All time' },
                { label: 'Public',     value: stats.public,   sub: 'On marketplace' },
                { label: 'Private',    value: stats.private,  sub: 'Personal use' },
                { label: 'Live',       value: stats.approved, sub: 'Approved & active' },
              ].map((c) => (
                <div key={c.label} className="rounded-2xl border border-border bg-secondary/40 p-4 hover:bg-secondary/60 transition-colors">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">{c.label}</p>
                  <p className="text-2xl font-bold text-foreground leading-none">{c.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{c.sub}</p>
                </div>
              ))}
            </div>
          )}

          {/* ── Toolbar ── */}
          <div className="flex flex-col lg:flex-row gap-4 mb-6 lg:items-center justify-between">
            <div className="relative w-full lg:max-w-sm flex-shrink-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <input type="text" placeholder="Search apps by name, description or model…"
                value={search} onChange={e => setSearch(e.target.value)}
                className="w-full h-10 bg-secondary/40 border border-border text-foreground placeholder:text-muted-foreground/60 rounded-xl pl-9 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary/40 transition-all"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex gap-2 flex-shrink-0 flex-wrap">
              {(['all', 'public', 'private'] as const).map(f => (
                <button key={f} onClick={() => setTypeFilter(f)}
                  className={`h-10 px-4 rounded-xl text-sm font-semibold border transition-all flex items-center gap-1.5 ${
                    typeFilter === f ? 'bg-primary/15 border-primary text-primary' : 'bg-secondary/40 border-border text-muted-foreground hover:border-primary/40'
                  }`}>
                  {f === 'public' ? <Globe className="w-3.5 h-3.5" /> : f === 'private' ? <Lock className="w-3.5 h-3.5" /> : <Filter className="w-3.5 h-3.5" />}
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-10 px-4 rounded-xl text-sm font-semibold bg-secondary/40 border-border text-foreground hover:border-primary/40 focus:ring-1 focus:ring-primary/40 w-[140px] shadow-sm">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border border-border shadow-lg">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="denied">Denied</SelectItem>
                </SelectContent>
              </Select>

              <Link href="/dashboard/create/ai-app"
                className="h-10 px-4 rounded-xl text-sm font-bold bg-primary text-primary-foreground hover:bg-primary/90 transition-all flex items-center gap-1.5 shadow-[0_0_16px_hsl(var(--primary)_/_0.3)] whitespace-nowrap">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">Create App</span>
              </Link>
            </div>
          </div>

          {/* Active filter indicator */}
          {hasFilters && !loading && (
            <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
              <span>
                Showing <span className="font-semibold text-foreground">{apps.length}</span>
                {pagination?.totalDocs !== undefined && apps.length < pagination.totalDocs && (
                  <> of <span className="font-semibold text-foreground">{pagination.totalDocs}</span></>
                )} apps
              </span>
              <button onClick={() => { setSearch(''); setTypeFilter('all'); setStatusFilter('all') }}
                className="flex items-center gap-1 text-primary hover:text-primary/80 font-medium transition-colors">
                <X className="w-3 h-3" /> Clear filters
              </button>
            </div>
          )}

          {/* ── Initial skeleton ── */}
          {loading && (
            <AiAppListSkeleton />
          )}

          {/* ── Empty state ── */}
          {!loading && apps.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-5 rounded-2xl border border-dashed border-border bg-secondary/20 py-20 px-6 text-center">
              <div className="rounded-2xl border border-border bg-secondary/60 p-5">
                <Zap className="w-10 h-10 text-muted-foreground" />
              </div>
              <div className="max-w-sm">
                <p className="text-lg font-semibold text-foreground mb-2">
                  {hasFilters ? 'No matching apps' : 'No AI apps yet'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {hasFilters
                    ? 'Try adjusting your filters or search query.'
                    : 'Build your first AI app and publish it to the marketplace.'}
                </p>
              </div>
              {!hasFilters && (
                <Link href="/dashboard/create/ai-app"
                  className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-all shadow-[0_0_20px_hsl(var(--primary)_/_0.3)]">
                  <Plus className="w-4 h-4" /> Create your first app
                </Link>
              )}
            </div>
          )}

          {/* ── App grid ── */}
          {!loading && apps.length > 0 && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {apps.map(app => (
                  <AppCard key={app.id} app={app} onDelete={setDeleteTarget} onReview={setReviewApp} />
                ))}
              </div>

              {/* Sentinel — sits right after real cards so observer fires before user hits skeletons */}
              <div ref={sentinelRef} className="h-1" />

              {/* Loading-more skeletons appear below sentinel */}
              {loadingMore && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
                  {[1, 2, 3].map(i => <CardSkeleton key={`more-${i}`} />)}
                </div>
              )}

              {/* End of list */}
              {!hasMore && (pagination?.totalDocs ?? 0) > PAGE_SIZE && (
                <p className="text-center text-xs text-muted-foreground mt-6">
                  All {pagination?.totalDocs} apps loaded
                </p>
              )}
            </>
          )}

        </div>
      </div>

      {reviewApp && (
        <SpaceModal
          title="AI Review"
          description={reviewApp.status === 'approved' ? 'Your app has been approved.' : 'This app is not approved.'}
          isOpen={Boolean(reviewApp)}
          onClose={() => setReviewApp(null)}
        >
          {(() => {
            const [reason, suggestion] = (reviewApp.adminReview || '').split(/\nSuggestion:/i)
            return (
              <>
                <span className="font-light text-sm">{reason}</span>
                {suggestion && (
                  <>
                    <br /><br />
                    <strong className="font-extrabold text-base uppercase tracking-wide">Suggestion:</strong>{' '}
                    <span className="font-light text-sm">{suggestion.trim()}</span>
                  </>
                )}
              </>
            )
          })()}
        </SpaceModal>
      )}

      <ConfirmationModal
        component="aiApp"
        isOpen={Boolean(deleteTarget)}
        onConfirm={(_e) => handleDelete()}
        onCancel={() => setDeleteTarget(null)}
        title={`Delete "${deleteTarget?.name || 'this app'}"?`}
        message="This cannot be undone. The app and all its data will be permanently removed."
      />
    </>
  )
}
