'use client'

import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Search, ChevronDown, ChevronRight, Users, Mail, CheckCircle2, XCircle, ShoppingCart, Zap, Download, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import axios from 'axios'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { BulkRewardModal } from './BulkRewardModal'
import { useWindowParams, dayInTz, fetchAllPages } from '@/app/hooks/use-analytics'
import { downloadCsv, toCsv } from '@/lib/csv'
import { EXPORT_SLOT_ID } from './admin/tableParts'

interface Referee {
  id: string
  name: string
  email: string
  joinedAt: string
  isVerified: boolean
  hasPurchased: boolean
  coinBalance: number
  adminBonusTotal?: number
}

interface ReferrerDoc {
  id: string
  name: string
  email: string
  referralCode: string
  /** Distinct referred users named on the referrer's referral credits in the window (same as Top Referrers). */
  referralCounts: number
  /** Joules of referral credits in the window (referral + milestone + partner-offer referrer side). */
  referralTotalEarned: number
  credits?: number
  /** Referees who signed up with this referrer's code in the window (the nested list). */
  actualRefereesCount: number
  /** Export (all=1) only: the referee list hit the server cap. */
  refereesTruncated?: boolean
  referees: Referee[]
  // Pagination extensions
  hasMoreReferees?: boolean
  nextRefereePage?: number
  refereePage?: number
}

export const AdminReferralTable = () => {
  const w = useWindowParams()
  const windowKey = JSON.stringify(w)
  const [data, setData] = useState<ReferrerDoc[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalDocs, setTotalDocs] = useState(0)
  const [hasNextPage, setHasNextPage] = useState(false)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())
  const [sort, setSort] = useState('-referralCounts')
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  // The detail view renders no generic export for this tab: the button is portalled into its header slot.
  const [exportSlot, setExportSlot] = useState<HTMLElement | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setExportSlot(document.getElementById(EXPORT_SLOT_ID)), [])

  // Loading state for specific referrer's pagination
  const [loadingReferees, setLoadingReferees] = useState<Set<string>>(new Set())

  // Modal State
  const [isRewardModalOpen, setIsRewardModalOpen] = useState(false)
  const [selectedReferrer, setSelectedReferrer] = useState<{ id: string, name: string } | null>(null)
  const [rewardMode, setRewardMode] = useState<'bulk' | 'single'>('bulk')
  const [selectedReferee, setSelectedReferee] = useState<{ id: string, name: string } | null>(null)

  // Debounce search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1) // Reset page on new search
    }, 400)
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [search])

  // Fetch data
  useEffect(() => {
    let cancelled = false // stale-response guard: only the latest effect run may set state
    const fetchData = async () => {
      setIsLoading(true)
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/admin-referrals`,
          {
            params: {
              page,
              limit: 20,
              search: debouncedSearch || undefined,
              sort,
              ...w,
            },
            withCredentials: true,
          }
        )
        if (cancelled) return
        if (response.data.success) {
          setData(response.data.data.docs)
          setTotalPages(response.data.data.totalPages)
          setTotalDocs(response.data.data.totalDocs)
          setHasNextPage(response.data.data.hasNextPage)
        }
      } catch (error) {
        if (cancelled) return
        console.error('Failed to fetch referral data:', error)
        toast.error('Failed to load referral data')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    fetchData()
    return () => {
      cancelled = true
    }
  }, [page, debouncedSearch, sort, windowKey])

  const toggleRow = (id: string) => {
    setExpandedRows(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleSort = (field: string) => {
    setSort(prev => {
      if (prev === `-${field}`) return field
      return `-${field}`
    })
    setPage(1)
  }

  const getSortIcon = (field: string) => {
    if (sort === `-${field}`) return '↓'
    if (sort === field) return '↑'
    return ''
  }

  // Load More Referees Handler
  const handleLoadMoreReferees = async (referrerId: string) => {
      const referrer = data.find(r => r.id === referrerId)
      if (!referrer || !referrer.nextRefereePage) return

      setLoadingReferees(prev => new Set(prev).add(referrerId))

      try {
          const response = await axios.get(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/admin-referees`,
              {
                  // Same window and search as the referrer table, so page 2 continues the list page 1 started.
                  params: {
                      referrerId,
                      page: referrer.nextRefereePage,
                      limit: 20,
                      search: debouncedSearch || undefined,
                      ...w,
                  },
                  withCredentials: true
              }
          )

          if (response.data.success) {
              const newReferees = response.data.data.docs
              const { hasNextPage, nextPage } = response.data.data

              setData(prevData => prevData.map(r => {
                  if (r.id === referrerId) {
                      return {
                          ...r,
                          referees: [...r.referees, ...newReferees],
                          hasMoreReferees: hasNextPage,
                          nextRefereePage: nextPage,
                          refereePage: referrer.nextRefereePage
                      }
                  }
                  return r
              }))
          }
      } catch (error) {
          console.error("Failed to load more referees:", error)
          toast.error("Failed to load more referees")
      } finally {
          setLoadingReferees(prev => {
              const next = new Set(prev)
              next.delete(referrerId)
              return next
          })
      }
  }

  // Action Handlers
  const openBulkReward = (referrer: ReferrerDoc) => {
    setSelectedReferrer({ id: referrer.id, name: referrer.name || 'Unknown' })
    setRewardMode('bulk')
    setSelectedReferee(null)
    setIsRewardModalOpen(true)
  }

  const openSingleReward = (referrer: ReferrerDoc, referee: Referee) => {
    setSelectedReferrer({ id: referrer.id, name: referrer.name || 'Unknown' })
    setRewardMode('single')
    setSelectedReferee({ id: referee.id, name: referee.name || 'Unknown' })
    setIsRewardModalOpen(true)
  }

  // CSV Export handler: every referrer (all pages) and EVERY referee of each (all=1), through the shared CSV writer.
  const handleExport = async () => {
    if (isExporting) return
    setIsExporting(true)
    try {
      // The endpoint clamps limit to 100, so page through every page.
      const all = await fetchAllPages<ReferrerDoc>(
        async (p) =>
          (
            await axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/admin-referrals`, {
              params: { page: p, limit: 100, search: debouncedSearch || undefined, sort, all: 1, ...w },
              withCredentials: true,
            })
          ).data,
        (res) => (res?.success ? res.data?.docs : []),
        (res) => !!res?.data?.hasNextPage,
      )
      if (!all.docs.length) {
        toast.error('No data to export')
        return
      }

      const period = w.range !== 'all' ? 'Period ' : ''
      const headers = [
        'Referrer Name', 'Referrer Email', 'Referral Code', `${period}Referred Users`, `${period}Referral Credits`, `${period}Earned (Joules)`,
        'Referees Signed Up', 'Referee Name', 'Referee Email', 'Joined Date', 'Verified', 'Purchased', 'Admin Rewards (Joules)',
      ]
      const rows: (string | number)[][] = []
      let truncatedReferrers = 0
      for (const r of all.docs) {
        const head = [r.name, r.email, r.referralCode, r.referralCounts, r.credits ?? '', r.referralTotalEarned, r.actualRefereesCount]
        if (r.refereesTruncated) truncatedReferrers++
        if (r.referees.length === 0) rows.push([...head, '', '', '', '', '', ''])
        else for (const e of r.referees) {
          rows.push([...head, e.name, e.email, dayInTz(e.joinedAt, w.tz), e.isVerified ? 'Yes' : 'No', e.hasPurchased ? 'Yes' : 'No', e.adminBonusTotal || 0])
        }
      }
      // Truncation is stated IN the file, not only in a toast that disappears.
      if (all.capped) rows.push(['EXPORT INCOMPLETE: stopped at the 500-page safety limit; narrow the date range and export again.'])
      if (truncatedReferrers) rows.push([`REFEREES TRUNCATED: ${truncatedReferrers} referrer(s) have more referees than the export cap; their referee rows are partial.`])

      const tag = w.range === 'custom' && w.from && w.to ? `${w.from}_to_${w.to}` : w.range
      downloadCsv(`referral_details_${tag}_${dayInTz(new Date(), w.tz)}.csv`, toCsv(headers, rows))
      if (all.capped || truncatedReferrers) toast.warning('Export is incomplete (see the last row of the file). Narrow the date range and export again.')
      else toast.success('Export successful')
    } catch {
      toast.error('Export failed')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="space-y-4">
      {exportSlot && createPortal(
        <Button
          variant="outline"
          onClick={handleExport}
          disabled={isExporting || totalDocs === 0}
          className="flex items-center gap-2 h-12 bg-card text-base font-medium border border-border/50 hover:bg-muted/50 transition-colors"
        >
          {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Export CSV
        </Button>,
        exportSlot,
      )}
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-500" />
            Referral Details
          </h3>
          <p className="text-sm text-muted-foreground">
            All referrers with their codes and referee details. {totalDocs > 0 && <span className="font-medium">({totalDocs} referrers total)</span>}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by code, name or email..."
              className="pl-9 h-9 text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border bg-card shadow-sm overflow-x-auto">
        <Table className="min-w-[900px]">
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="w-[40px]"></TableHead>
              <TableHead className="w-[200px]">
                <Button variant="ghost" onClick={() => handleSort('user_name')} className="flex items-center p-0 hover:bg-transparent font-medium">
                  Referrer {getSortIcon('user_name')}
                </Button>
              </TableHead>
              <TableHead className="w-[200px]">Email</TableHead>
              <TableHead className="w-[130px]">Referral Code</TableHead>
              <TableHead className="text-right w-[100px]">
                <Button variant="ghost" onClick={() => handleSort('referralCounts')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium">
                  {w.range !== 'all' ? 'Period Refs' : 'Refs'} {getSortIcon('referralCounts')}
                </Button>
              </TableHead>
              <TableHead className="text-right w-[130px]">
                <Button variant="ghost" onClick={() => handleSort('referralTotalEarned')} className="flex items-center justify-end w-full p-0 hover:bg-transparent font-medium">
                  {w.range !== 'all' ? 'Period Earned' : 'Total Earned'} {getSortIcon('referralTotalEarned')}
                </Button>
              </TableHead>
              <TableHead className="w-[120px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="w-5 h-5 bg-slate-200 dark:bg-slate-700" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[140px] bg-slate-200 dark:bg-slate-700" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[160px] bg-slate-200 dark:bg-slate-700" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-[80px] bg-slate-200 dark:bg-slate-700" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-12 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-20 ml-auto bg-slate-200 dark:bg-slate-700" /></TableCell>
                </TableRow>
              ))
            ) : data.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-64">
                  <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground w-full">
                    <Users className="w-8 h-8 opacity-20" />
                    <p className="font-medium">No referral users found</p>
                    <p className="text-sm">
                      {debouncedSearch ? 'Try a different search term.' : 'No users have referral codes yet.'}
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              data.map((referrer) => {
                const isExpanded = expandedRows.has(referrer.id)
                return (
                  <>
                    {/* Referrer Row */}
                    <TableRow
                      key={referrer.id}
                      className={cn(
                        "cursor-pointer transition-colors",
                        isExpanded && "bg-muted/30"
                      )}
                      onClick={() => toggleRow(referrer.id)}
                    >
                      <TableCell className="text-center">
                        {referrer.actualRefereesCount > 0 ? (
                          isExpanded
                            ? <ChevronDown className="w-4 h-4 text-muted-foreground mx-auto" />
                            : <ChevronRight className="w-4 h-4 text-muted-foreground mx-auto" />
                        ) : (
                          <span className="w-4 h-4 block" />
                        )}
                      </TableCell>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0">
                            {referrer.name ? referrer.name.substring(0, 2).toUpperCase() : '?'}
                          </div>
                          <span className="truncate text-sm">{referrer.name || 'Unnamed'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground truncate max-w-[200px]">
                        {referrer.email}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="font-mono text-xs tracking-wider">
                          {referrer.referralCode}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        <div className="flex items-center justify-end gap-1">
                          {/* Distinct referred users credited in the window (the sorted figure; matches Top Referrers). */}
                          <span title={`${referrer.referralCounts} referred user(s) with a referral credit · ${referrer.actualRefereesCount} signed up in this window`}>{referrer.referralCounts}</span>
                          <Users className="w-3.5 h-3.5 text-muted-foreground" />
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        <div className="flex items-center justify-end gap-1">
                          <span className={referrer.referralTotalEarned > 0 ? 'text-green-500' : ''}>
                            {referrer.referralTotalEarned.toLocaleString()}
                          </span>
                          <img
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            className="w-3.5 h-3.5"
                            alt="J"
                          />
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                         <Button 
                            variant="outline" 
                            size="sm" 
                            className="h-7 text-xs border-amber-500/50 text-amber-600 hover:bg-amber-50 hover:text-amber-700 dark:text-amber-500 dark:hover:bg-amber-950/30"
                            onClick={(e) => {
                                e.stopPropagation()
                                openBulkReward(referrer)
                            }}
                         >
                            <Zap className="w-3 h-3 mr-1" />
                            Bulk Reward
                         </Button>
                      </TableCell>
                    </TableRow>

                    {/* Expanded Referee Rows */}
                    {isExpanded && referrer.referees.length > 0 && (
                      <TableRow key={`${referrer.id}-referees`} className="hover:bg-transparent">
                        <TableCell colSpan={7} className="p-0">
                          <div className="bg-muted/20 border-y border-border/30">
                            <div className="px-6 py-2">
                              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1.5">
                                <Users className="w-3 h-3" />
                                Referees from {referrer.name || referrer.referralCode} ({referrer.actualRefereesCount} signed up {w.range !== 'all' ? 'in this window' : 'in total'})
                              </p>
                              <div className="rounded-lg border bg-card overflow-hidden">
                                <Table>
                                  <TableHeader>
                                    <TableRow className="bg-muted/30 hover:bg-muted/30">
                                      <TableHead className="text-xs h-8">Name</TableHead>
                                      <TableHead className="text-xs h-8">Email</TableHead>
                                      <TableHead className="text-xs h-8">Joined</TableHead>
                                      <TableHead className="text-xs text-center h-8">Verified</TableHead>
                                      <TableHead className="text-xs text-center h-8">Purchased</TableHead>
                                      <TableHead className="text-xs text-right h-8">Admin Rewards</TableHead>
                                      <TableHead className="text-xs text-right h-8">Action</TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {referrer.referees.map((referee) => (
                                      <TableRow key={referee.id} className="text-sm">
                                        <TableCell className="py-2 font-medium">
                                          {referee.name || <span className="text-muted-foreground italic">No name</span>}
                                        </TableCell>
                                        <TableCell className="py-2 text-muted-foreground">
                                          <span className="flex items-center gap-1">
                                            <Mail className="w-3 h-3 flex-shrink-0" />
                                            <span className="truncate max-w-[200px]">{referee.email}</span>
                                          </span>
                                        </TableCell>
                                        <TableCell className="py-2 text-muted-foreground whitespace-nowrap">
                                          {dayInTz(referee.joinedAt, w.tz)}
                                        </TableCell>
                                        <TableCell className="py-2 text-center">
                                          {referee.isVerified ? (
                                            <CheckCircle2 className="w-4 h-4 text-green-500 mx-auto" />
                                          ) : (
                                            <XCircle className="w-4 h-4 text-red-400 mx-auto" />
                                          )}
                                        </TableCell>
                                        <TableCell className="py-2 text-center">
                                          {referee.hasPurchased ? (
                                            <div className="flex items-center justify-center gap-1">
                                              <ShoppingCart className="w-3.5 h-3.5 text-green-500" />
                                              <span className="text-xs text-green-500 font-medium">Yes</span>
                                            </div>
                                          ) : (
                                            <span className="text-xs text-muted-foreground">No</span>
                                          )}
                                        </TableCell>
                                        <TableCell className="py-2 text-right font-medium">
                                            <div className="flex items-center justify-end gap-1">
                                                <span className="text-amber-500">{referee.adminBonusTotal?.toLocaleString() || 0}</span>
                                                <img
                                                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                                                    className="w-3 h-3"
                                                    alt="J"
                                                />
                                            </div>
                                        </TableCell>
                                         <TableCell className="py-2 text-right">
                                            <Button 
                                                variant="ghost" 
                                                size="sm" 
                                                className="h-6 text-[10px] px-2 text-muted-foreground hover:text-primary"
                                                onClick={() => openSingleReward(referrer, referee)}
                                            >
                                                Reward
                                            </Button>
                                         </TableCell>
                                      </TableRow>
                                    ))}
                                    
                                    {/* Load More Button Row */}
                                    {referrer.hasMoreReferees && (
                                        <TableRow>
                                            <TableCell colSpan={7} className="text-center py-2">
                                                <Button 
                                                    variant="ghost" 
                                                    size="sm" 
                                                    className="w-full text-xs text-muted-foreground hover:text-primary h-8"
                                                    onClick={() => handleLoadMoreReferees(referrer.id)}
                                                    disabled={loadingReferees.has(referrer.id)}
                                                >
                                                    {loadingReferees.has(referrer.id) ? (
                                                        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                                    ) : (
                                                        "Show More Referees"
                                                    )}
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                  </TableBody>
                                </Table>
                              </div>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}

                    {/* Expanded but no referees */}
                    {isExpanded && referrer.referees.length === 0 && (
                      <TableRow key={`${referrer.id}-empty`} className="hover:bg-transparent">
                        <TableCell colSpan={7} className="p-0">
                          <div className="bg-muted/20 border-y border-border/30 px-6 py-4 text-center text-sm text-muted-foreground">
                            No verified referees yet.
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages} ({totalDocs} total)
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => p + 1)}
              disabled={!hasNextPage}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {selectedReferrer && (
        <BulkRewardModal 
            isOpen={isRewardModalOpen}
            onClose={() => setIsRewardModalOpen(false)}
            referrerId={selectedReferrer.id}
            referrerName={selectedReferrer.name}
            mode={rewardMode}
            singleRefereeId={selectedReferee?.id}
            singleRefereeName={selectedReferee?.name}
        />
      )}
    </div>
  )
}
