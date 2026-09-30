'use client'
import { NotifyUserModal } from './NotifyUserModal'

import { SearchAnalyticsTable } from './SearchAnalyticsTable'
import { AdminOrdersTable } from './AdminOrdersTable'
import { AdminPayoutsTable } from './AdminPayoutsTable'
import { useAdminStats } from '@/app/hooks/use-analytics'
import { motion } from 'framer-motion'
import { Users, ShoppingCart, Activity, ShieldCheck, TrendingUp, DollarSign, BookOpen, Layers, Zap, Award, Cpu, GitFork, Crown, Image, ArrowRight, Swords, Podcast, Wallet, Landmark, Video, GraduationCap, Box, MessageSquare, Gamepad2, Gift, Trophy, Ticket, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'

import { AdminContentPerformance } from './AdminContentPerformance'
import { ConsentStatsCard } from './ConsentStatsCard'
import { AnnouncementStatsCard } from './announcements/AnnouncementStatsCard'
import { Skeleton } from "@/components/ui/skeleton"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@/components/ui/tooltip"
import { useState, useEffect, useRef } from 'react'

const BACKEND_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL || 'http://localhost:3001'
const CF = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || ''

export const AdminAnalyticsView = ({ dateRange }: { dateRange?: string }) => {
  const { data: stats, isPending: isLoading, error, refetch: refetchStats } = useAdminStats(dateRange || 'all')

  // State to track which inventory card is showing details (only one at a time)
  // IMPORTANT: Hooks must be at the top, before any conditional returns
  const [activeInventoryCard, setActiveInventoryCard] = useState<string | null>(null)

  // Top Bounty Hunters — fetched from bounty analytics endpoint (date-filtered)
  const [topHunters, setTopHunters] = useState<any[]>([])
  useEffect(() => {
    let cancelled = false
    fetch(`${BACKEND_URL}/api/bounties/admin-analytics?page=1&limit=1&range=${dateRange || 'all'}&listingsLimit=1&listingsPage=1`, { credentials: 'include' })
      .then(r => r.ok ? r.json() : {})
      .then((d: any) => { if (!cancelled) setTopHunters(Array.isArray(d?.topHunters) ? d.topHunters : []) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [dateRange])
  
  // Coupons preview — last 7 coupons (date-filtered usage), sourced from coupon analytics
  const [couponPreview, setCouponPreview] = useState<any[]>([])
  const [couponSummary, setCouponSummary] = useState<any>(null)
  useEffect(() => {
    let cancelled = false
    fetch(`${BACKEND_URL}/api/analytics/coupons?range=${dateRange || 'all'}&page=1&limit=7&sort=recent`, { credentials: 'include' })
      .then(r => r.ok ? r.json() : {})
      .then((d: any) => {
        if (cancelled) return
        setCouponPreview(Array.isArray(d?.docs) ? d.docs : [])
        setCouponSummary(d?.summary || null)
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [dateRange])

  // Cookie Consent — accept/reject/custom breakdown + opt-in rates, sourced
  // from CookieConsents (see payload-backend/src/endpoints/Analytics/consent.ts).
  const [consentStats, setConsentStats] = useState<any>(null)
  const [consentLoading, setConsentLoading] = useState(true)
  useEffect(() => {
    let cancelled = false
    setConsentLoading(true)
    fetch(`${BACKEND_URL}/api/analytics/consent/admin-stats?range=${dateRange || 'all'}`, { credentials: 'include' })
      .then(r => r.ok ? r.json() : null)
      .then((d: any) => { if (!cancelled) setConsentStats(d) })
      .catch(() => {})
      .finally(() => { if (!cancelled) setConsentLoading(false) })
    return () => { cancelled = true }
  }, [dateRange])

  // Reply Modal State
  const [replyModalOpen, setReplyModalOpen] = useState(false)
  const [selectedContact, setSelectedContact] = useState<any>(null)

  const inventorySectionRef = useRef<HTMLDivElement>(null)

  // Click outside handler to close popup
  useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
          if (inventorySectionRef.current && !inventorySectionRef.current.contains(event.target as Node)) {
              setActiveInventoryCard(null)
          }
      }
      if (activeInventoryCard) {
          document.addEventListener('mousedown', handleClickOutside)
      }
      return () => {
          document.removeEventListener('mousedown', handleClickOutside)
      }
  }, [activeInventoryCard])

  if (error) {
      return (
          <div className="p-8 text-center text-red-500 bg-red-50 dark:bg-red-900/20 rounded-xl">
              Access Denied or Server Error. You must be an admin to view this.
          </div>
      )
  }

  // High-Fidelity Skeleton Loader
  if (isLoading) {
      return (
          <div className="space-y-8 animate-in fade-in duration-500">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div className="space-y-2">
                      <div className="h-6 w-48 bg-muted rounded animate-pulse" />
                      <div className="h-4 w-32 bg-muted rounded animate-pulse" />
                  </div>
                  <div className="flex gap-2">
                      <div className="h-10 w-32 bg-muted rounded animate-pulse" />
                      <div className="h-10 w-32 bg-muted rounded animate-pulse" />
                  </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[1, 2, 3, 4].map(i => (
                      <div key={i} className="rounded-xl border bg-card p-6 flex justify-between">
                          <div className="space-y-3">
                              <div className="h-3 w-16 bg-muted rounded animate-pulse" />
                              <div className="h-7 w-24 bg-muted rounded animate-pulse" />
                          </div>
                          <div className="w-10 h-10 rounded-lg bg-muted animate-pulse" />
                      </div>
                  ))}
              </div>

              <div className="space-y-4">
                  <div className="h-6 w-40 bg-muted rounded animate-pulse" />
                  <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
                      {[1, 2, 3, 4].map(i => (
                          <div key={i} className="h-24 rounded-xl border bg-card p-4 space-y-3">
                              <div className="h-3 w-12 bg-muted rounded animate-pulse" />
                              <div className="h-6 w-16 bg-muted rounded animate-pulse" />
                          </div>
                      ))}
                  </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  {[1, 2, 3, 4].map(i => (
                      <div key={i} className="rounded-xl border bg-card/50 h-[300px] space-y-4 p-4">
                          <div className="flex justify-between items-center pb-2 border-b">
                              <div className="h-4 w-24 bg-muted rounded animate-pulse" />
                          </div>
                          <div className="space-y-3">
                              {[1, 2, 3, 4].map(j => (
                                  <div key={j} className="flex justify-between items-center">
                                      <div className="h-4 w-32 bg-muted rounded animate-pulse" />
                                      <div className="h-4 w-12 bg-muted rounded animate-pulse" />
                                  </div>
                              ))}
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      )
  }

  // Consistent Card Component
  const StatCard = ({ title, value, sub, icon: Icon, color }: any) => (
      <div className="rounded-xl border bg-card p-6 shadow-sm flex items-start justify-between space-y-0 h-full">
          <div>
              <p className="text-sm font-medium text-muted-foreground">{title}</p>
              <div className="text-2xl font-bold mt-2 flex items-center gap-2">{value}</div>
              {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
          </div>
          <div className={`p-3 rounded-lg ${color}`}>
              <Icon className="w-5 h-5 text-white" />
          </div>
      </div>
  )

  const Leaderboard = ({ title, data, icon: Icon, color, formatValue, viewId, leaderboardType }: any) => {
       const displayData = data?.slice(0, 5) || []
       const hasMore = data?.length > 5

       // Helper to get link for leaderboard item
       const getLeaderboardLink = (item: any): string | null => {
           if (leaderboardType === 'users' && item.user_name) {
               return `/users/${item.user_name}`
           }
           return null
       }

       return (
       <div className="rounded-xl border bg-card/50 shadow-sm col-span-1 flex flex-col h-full">
            <div className="p-4 border-b flex items-center justify-between">
                <h3 className="font-semibold flex items-center gap-2 text-sm">
                    <Icon className={`w-4 h-4 ${color}`} /> 
                    {title}
                </h3>
            </div>
            <div className="p-0 flex-1 overflow-auto scrollbar-hide">
                <table className="w-full text-xs md:text-sm">
                    <tbody>
                        {displayData.map((u: any, i: number) => {
                            const link = getLeaderboardLink(u)
                            return (
                            <tr key={i} className="border-b last:border-0 hover:bg-muted/50">
                                <td className="p-3 font-medium truncate max-w-[120px]">
                                    {link ? (
                                        <Link href={link} className="hover:text-primary hover:underline transition-colors">
                                            {i+1}. {u.name}
                                        </Link>
                                    ) : (
                                        <>{i+1}. {u.name}</>
                                    )}
                                </td>
                                <td className={`p-3 text-right font-bold ${color}`}>
                                    {formatValue ? formatValue(u.value, u) : u.value.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                                </td>
                            </tr>
                            )
                        })}
                         {(!data || data.length === 0) && (
                            <tr><td colSpan={2} className="p-4 text-center text-muted-foreground">No data yet</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
            {hasMore && viewId && (
                <div className="p-2 border-t text-center bg-muted/20">
                    <Link href={`/dashboard/analytics/admin/view/${viewId}?range=${dateRange || 'all'}`} className="text-xs font-medium text-muted-foreground hover:text-primary flex items-center justify-center gap-1 py-1">
                        View Full List <ArrowRight className="w-3 h-3" />
                    </Link>
                </div>
            )}
        </div>
      )
  }

  // Inventory Card with Hover Details (Desktop) and Click Overlay (Mobile)
  const InventoryCard = ({ title, counts, icon: Icon, color }: { title: string, counts: any, icon: any, color: string }) => {
      // Handle both raw number (legacy) and object (new)
      const total = typeof counts === 'number' ? counts : (counts?.total || 0)
      const approved = counts?.approved || 0
      const pending = counts?.pending || 0
      const denied = counts?.denied || 0
      const completed = counts?.completed
      const expired = counts?.expired
      const isActive = activeInventoryCard === title

      const handleCardClick = () => {
          setActiveInventoryCard(isActive ? null : title)
      }

      return (
          <>
              {/* Desktop: Show Tooltip on Hover */}
              <div className="hidden md:block">
                  <TooltipProvider delayDuration={200}>
                      <Tooltip>
                          <TooltipTrigger asChild>
                              <div className="bg-card border rounded-xl p-6 flex items-start justify-between space-y-0 hover:bg-muted/50 transition-colors cursor-pointer group h-full shadow-sm">
                                  <div>
                                      <p className="text-sm font-medium text-muted-foreground">{title}</p>
                                      <div className="text-2xl font-bold mt-2">{total.toLocaleString()}</div>
                                  </div>
                                  <div className={`p-3 rounded-lg ${color.replace('text-', 'bg-')}`}>
                                      <Icon className="w-5 h-5 text-white" />
                                  </div>
                              </div>
                          </TooltipTrigger>
                          <TooltipContent side="bottom" className="p-3 shadow-xl border bg-popover/95 backdrop-blur-sm">
                              <div className="space-y-2 min-w-[140px]">
                                  <p className="font-semibold text-xs text-muted-foreground uppercase border-b pb-1 mb-1">{title} Status</p>
                                  <div className="flex items-center justify-between text-sm">
                                      <span className="flex items-center gap-2 text-green-600"><div className="w-2 h-2 rounded-full bg-green-500" /> Approved</span>
                                      <span className="font-mono font-medium">{approved}</span>
                                  </div>
                                  <div className="flex items-center justify-between text-sm">
                                      <span className="flex items-center gap-2 text-amber-600"><div className="w-2 h-2 rounded-full bg-amber-500" /> Pending</span>
                                      <span className="font-mono font-medium">{pending}</span>
                                  </div>
                                  <div className="flex items-center justify-between text-sm">
                                      <span className="flex items-center gap-2 text-red-600"><div className="w-2 h-2 rounded-full bg-red-500" /> Denied</span>
                                      <span className="font-mono font-medium">{denied}</span>
                                  </div>
                                  {completed !== undefined && (
                                      <div className="flex items-center justify-between text-sm">
                                          <span className="flex items-center gap-2 text-blue-600"><div className="w-2 h-2 rounded-full bg-blue-500" /> Completed</span>
                                          <span className="font-mono font-medium">{completed}</span>
                                      </div>
                                  )}
                                  {expired !== undefined && (
                                      <div className="flex items-center justify-between text-sm">
                                          <span className="flex items-center gap-2 text-muted-foreground"><div className="w-2 h-2 rounded-full bg-gray-400" /> Expired</span>
                                          <span className="font-mono font-medium">{expired}</span>
                                      </div>
                                  )}
                              </div>
                          </TooltipContent>
                      </Tooltip>
                  </TooltipProvider>
              </div>

              {/* Mobile: Click to show overlay popup */}
              <div 
                  className="md:hidden relative bg-card border rounded-xl p-4 cursor-pointer transition-colors active:bg-muted/50"
                  onClick={handleCardClick}
              >
                  <div className="flex items-start justify-between">
                      <div>
                          <p className="text-xs font-medium text-muted-foreground">{title}</p>
                          <div className="text-xl font-bold mt-1">{total.toLocaleString()}</div>
                      </div>
                      <div className={`p-2 rounded-lg ${color.replace('text-', 'bg-')}`}>
                          <Icon className="w-4 h-4 text-white" />
                      </div>
                  </div>
                  
                  {/* Overlay Popup */}
                  {isActive && (
                      <div className="absolute left-0 right-0 top-full mt-1 z-50 bg-popover border rounded-lg p-3 shadow-xl">
                          <p className="font-semibold text-[10px] text-muted-foreground uppercase border-b pb-1 mb-2">{title} Status</p>
                          <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-xs">
                                  <span className="flex items-center gap-1.5 text-green-600"><div className="w-1.5 h-1.5 rounded-full bg-green-500" /> Approved</span>
                                  <span className="font-mono font-medium">{approved}</span>
                              </div>
                              <div className="flex items-center justify-between text-xs">
                                  <span className="flex items-center gap-1.5 text-amber-600"><div className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Pending</span>
                                  <span className="font-mono font-medium">{pending}</span>
                              </div>
                              <div className="flex items-center justify-between text-xs">
                                  <span className="flex items-center gap-1.5 text-red-600"><div className="w-1.5 h-1.5 rounded-full bg-red-500" /> Denied</span>
                                  <span className="font-mono font-medium">{denied}</span>
                              </div>
                              {completed !== undefined && (
                                  <div className="flex items-center justify-between text-xs">
                                      <span className="flex items-center gap-1.5 text-blue-600"><div className="w-1.5 h-1.5 rounded-full bg-blue-500" /> Completed</span>
                                      <span className="font-mono font-medium">{completed}</span>
                                  </div>
                              )}
                              {expired !== undefined && (
                                  <div className="flex items-center justify-between text-xs">
                                      <span className="flex items-center gap-1.5 text-muted-foreground"><div className="w-1.5 h-1.5 rounded-full bg-gray-400" /> Expired</span>
                                      <span className="font-mono font-medium">{expired}</span>
                                  </div>
                              )}
                          </div>
                      </div>
                  )}
              </div>
          </>
      )
  }

  return (
    <div className="space-y-8 pb-10">
        
        {/* SECTION 0: HEADER & ACTIONS */}
        <div className="flex flex-col gap-4">
<div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                     <h2 className="text-lg font-semibold">Platform Overview</h2>
                     <p className="text-sm text-muted-foreground">Real-time stats and control.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Link 
                        href="/dashboard/analytics/admin/view/top-apps"
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary transition-colors"
                    >
                        <ArrowRight className="w-4 h-4" />
                        View All Analytics
                    </Link>
                    <NotifyUserModal />
                </div>
            </div>
        </div>

        {/* SECTION 1: PLATFORM FINANCIALS */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard 
                title="Total Users" 
                value={stats?.overview?.totalUsers.toLocaleString()} 
                sub={
                    <TooltipProvider delayDuration={200}>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span className="cursor-pointer border-b border-dotted border-muted-foreground/50">
                                    {stats?.overview?.verifiedUsers?.toLocaleString()} Verified
                                </span>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Verified: {stats?.overview?.verifiedUsers?.toLocaleString()}</p>
                                <p>Unverified: {(stats?.overview?.totalUsers - stats?.overview?.verifiedUsers)?.toLocaleString()}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                }
                icon={Users}
                color="bg-blue-500"
            />
            {/* <StatCard 
                title="New Users" 
                value={stats?.overview?.onboarded?.total?.toLocaleString()} 
                sub={
                    <TooltipProvider delayDuration={200}>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span className="cursor-pointer border-b border-dotted border-muted-foreground/50">
                                    {stats?.overview?.onboarded?.verified?.toLocaleString()} Verified
                                </span>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Verified: {stats?.overview?.onboarded?.verified?.toLocaleString()}</p>
                                <p>Unverified: {stats?.overview?.onboarded?.unverified?.toLocaleString()}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                }
                icon={ShieldCheck}
                color="bg-indigo-500"
            /> */}
            <StatCard 
                title="Active Users" 
                value={stats?.overview?.activeUsers30d?.toLocaleString()} 
                sub={
                     <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span className="cursor-pointer">
                                    {dateRange === 'all' ? 'All Time' : `Last ${dateRange?.replace('d', '')} Days`}
                                </span>
                            </TooltipTrigger>
                            <TooltipContent>Users who have logged in or performed an action.</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                }
                icon={Activity}
                color="bg-slate-500"
            />
            <StatCard 
                title="Purchased Coins" 
                value={stats?.overview?.gmv30d?.toLocaleString()} 
                sub={
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <span className="cursor-pointer">Total Received (Money In)</span>
                            </TooltipTrigger>
                            <TooltipContent>Total value of Coins purchased by users.</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                }
                icon={() => <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-5 h-5" alt="J" />}
                color="bg-green-600"
            />
            <Link href="/dashboard/analytics/admin/view/payouts">
                <div className="cursor-pointer transition-transform hover:scale-[1.02]">
                    <StatCard 
                        title="Total Payouts" 
                        value={
                            <div className="flex items-center gap-1">
                                {(() => {
                                    const val = stats?.overview?.totalWithdrawn || 0
                                    return val === 0 ? '0' : val.toLocaleString(undefined, { maximumFractionDigits: 1 })
                                })()} 
                                <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-5 h-5" alt="J" />
                            </div>
                        }
                        sub={
                                <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <span className="cursor-pointer">Paid to Creators</span>
                                    </TooltipTrigger>
                                    <TooltipContent>Total value successfully paid out to creators.</TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        }
                        icon={Wallet}
                        color="bg-orange-500"
                    />
                </div>
            </Link>
        </div>

        {/* SECTION 2: CONTENT INVENTORY */}
        <div ref={inventorySectionRef}>
             <h2 className="text-lg font-semibold mb-4">Content Inventory</h2>
             <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                <InventoryCard title="Assets" counts={stats?.inventory?.products} icon={Layers} color="text-purple-500" />
                <InventoryCard title="AI Apps" counts={stats?.inventory?.rapps} icon={Zap} color="text-blue-500" />
                <InventoryCard title="Prompts" counts={stats?.inventory?.prompts} icon={BookOpen} color="text-indigo-500" />
                <InventoryCard title="Courses" counts={stats?.inventory?.courses} icon={GraduationCap} color="text-yellow-500" />
                <InventoryCard title="Workshops" counts={stats?.inventory?.workshops} icon={Video} color="text-emerald-500" />
                <InventoryCard title="Battle & Remixes" counts={stats?.inventory?.battles} icon={Swords} color="text-orange-500" />
                <InventoryCard title="Blogs" counts={stats?.inventory?.blogs} icon={Image} color="text-pink-500" />
                <InventoryCard title="Models" counts={stats?.inventory?.models} icon={Box} color="text-cyan-500" />
                <InventoryCard title="Bounties" counts={stats?.inventory?.bounties} icon={Gift} color="text-orange-500" />
             </div>
        </div>

        {/* SECTION 3: DETAILED LEADERBOARDS */}
        <div>
             <h2 className="text-lg font-semibold mb-4">Rankings & Leaderboards</h2>
             <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Leaderboard 
                    title="Top Purchasers (By Coin Purchases)" 
                    icon={DollarSign} 
                    data={stats?.leaderboards?.topPurchasers} 
                    color="text-green-600"
                    leaderboardType="users"
                    formatValue={(v: number) => (
                        <div className="flex items-center justify-end gap-1">
                             +{v.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                             <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3 h-3" alt="J" />
                        </div>
                    )}
                    viewId="top-purchasers"
                />
                <Leaderboard 
                    title="Top Spenders (Coins)" 
                    icon={TrendingUp} 
                    data={stats?.leaderboards?.topSpenders} 
                    color="text-red-500"
                    leaderboardType="users"
                    formatValue={(v: number) => (
                        <div className="flex items-center justify-end gap-1">
                             -{v.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                             <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3 h-3" alt="J" />
                        </div>
                    )}
                    viewId="admin-users-spenders"
                />
                <Leaderboard 
                    title="Top Creators (By Earnings)" 
                    icon={Award} 
                    data={stats?.leaderboards?.topCreators} 
                    color="text-purple-500"
                    leaderboardType="users"
                    formatValue={(v: number) => (
                        <div className="flex items-center justify-end gap-1">
                             +{v.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                             <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3 h-3" alt="J" />
                        </div>
                    )}
                    viewId="top-creators"
                />
                <Leaderboard 
                    title="Top Referrers (By Earnings)" 
                    icon={Users} 
                    data={stats?.leaderboards?.topReferrers} 
                    color="text-emerald-500"
                    leaderboardType="users"

                    viewId="top-referrers"
                    formatValue={(v: number, item: any) => (
                        <div className="flex items-center justify-end gap-2">
                            {item?.referredCount > 0 && (
                                <span className="text-[10px] text-muted-foreground font-normal whitespace-nowrap">
                                    ({item.referredCount} Refs)
                                </span>
                            )}
                            <div className="flex items-center justify-end gap-1">
                                +{v.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                                <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3 h-3" alt="J" />
                            </div>
                        </div>
                    )}
                />

                {/* Top Bounty Hunters — date-filtered, sourced from bounty analytics */}
                <div className="rounded-xl border bg-card/50 shadow-sm col-span-1 flex flex-col h-full">
                    <div className="p-4 border-b flex items-center justify-between">
                        <h3 className="font-semibold flex items-center gap-2 text-sm">
                            <Trophy className="w-4 h-4 text-amber-500" />
                            Top Bounty Hunters
                        </h3>
                        <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">date-filtered</span>
                    </div>
                    <div className="p-0 flex-1 overflow-auto scrollbar-hide">
                        {(!topHunters || topHunters.length === 0) ? (
                            <div className="p-4 text-center text-muted-foreground text-xs">No hunters in this period</div>
                        ) : (
                            <table className="w-full text-xs md:text-sm">
                                <tbody>
                                    {topHunters.slice(0, 5).map((h: any, i: number) => (
                                        <tr key={h.id} className="border-b last:border-0 hover:bg-muted/50">
                                            <td className="p-3">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] text-muted-foreground w-4 font-semibold">{i + 1}</span>
                                                    {h.profileImage ? (
                                                        <img src={h.profileImage} alt={h.user_name} className="w-6 h-6 rounded-full object-cover flex-shrink-0 ring-1 ring-border" />
                                                    ) : (
                                                        <div className="w-6 h-6 rounded-full bg-amber-500/20 flex items-center justify-center text-[10px] font-bold text-amber-600 flex-shrink-0">
                                                            {(h.user_name || '?').charAt(0).toUpperCase()}
                                                        </div>
                                                    )}
                                                    <Link href={`/users/${h.user_name}`} className="truncate max-w-[80px] hover:text-primary hover:underline transition-colors font-medium">
                                                        {h.user_name || 'Unknown'}
                                                    </Link>
                                                </div>
                                            </td>
                                            <td className="p-3 text-right font-bold text-amber-500">
                                                <div className="flex items-center justify-end gap-1">
                                                    {(h.joulesTotalEarned || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                                    <img src={`${CF}/coin-png.webp`} className="w-3 h-3" alt="J" />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
             </div>
        </div>

        {/* SECTION 4: CONTENT PERFORMANCE */}
        <div>
             <AdminContentPerformance stats={stats?.leaderboards} dateRange={dateRange} />
        </div>


         {/* SECTION 5: FEATURE TRAFFIC BREAKDOWN */}
        {/* <div>
             <h2 className="text-lg font-semibold mb-4">Traffic Channel Analysis</h2>
             <div className="grid gap-4 md:grid-cols-3">
                 <div className="bg-card border rounded-xl p-4 flex items-center justify-between">
                     <span className="text-sm font-medium">Battle Votes & Rewards</span>
                     <span className="text-xl font-bold">{stats?.traffic?.battles || 0}</span>
                 </div>
                 <div className="bg-card border rounded-xl p-4 flex items-center justify-between">
                     <span className="text-sm font-medium">Remixes Created</span>
                     <span className="text-xl font-bold">{stats?.traffic?.remix || 0}</span>
                 </div>
                  <div className="bg-card border rounded-xl p-4 flex items-center justify-between">
                     <span className="text-sm font-medium">App Generations</span>
                     <span className="text-xl font-bold">{stats?.traffic?.rapps || 0}</span>
                 </div>
             </div>
        </div> */}

            {/* --- NEW: BATTLE & REMIX PERFORMANCE --- */}
            <div className="space-y-4 mt-8">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Zap className="w-5 h-5 text-yellow-500" />
                    Battle & Remix Intelligence
                </h3>
                
                {isLoading ? (
                    <div className="grid gap-6 md:grid-cols-3">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="rounded-xl border bg-card/50 shadow-sm h-[320px]">
                                <div className="p-4 border-b flex items-center gap-2">
                                    <Skeleton className="h-4 w-4 rounded-full bg-primary/10" />
                                    <Skeleton className="h-4 w-32 bg-slate-200 dark:bg-slate-700" />
                                </div>
                                <div className="p-4 space-y-4">
                                    {[1, 2, 3].map(j => (
                                        <div key={j} className="flex items-center gap-4">
                                            <Skeleton className="h-10 w-10 rounded-md bg-slate-200 dark:bg-slate-700" />
                                            <div className="flex-1 space-y-2">
                                                <Skeleton className="h-3 w-3/4 bg-slate-200 dark:bg-slate-700" />
                                                <Skeleton className="h-2 w-1/2 bg-slate-200 dark:bg-slate-700" />
                                            </div>
                                            <Skeleton className="h-4 w-12 bg-slate-200 dark:bg-slate-700" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                         {/* TOP BATTLES */}
                        <Card className="border-orange-500/20 overflow-hidden flex flex-col">
                            <CardHeader className="pb-3">
                                <CardTitle className="flex items-center gap-2 text-base text-orange-600 dark:text-orange-400">
                                    <ShieldCheck className="w-4 h-4" />
                                    Top Battles (By Votes)
                                </CardTitle>
                                <CardDescription>Highest voted community generations.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-0 overflow-y-auto flex-1 no-scrollbar">
                                {(!stats?.leaderboards?.topBattles || stats?.leaderboards?.topBattles?.length === 0) && (
                                    <div className="p-8 text-center">
                                        <p className="text-sm text-muted-foreground">No battles have received votes in this period.</p>
                                    </div>
                                )}
                                {stats?.leaderboards?.topBattles?.slice(0, 5).map((item: any, i: number) => (
                                    <div key={i} className="flex items-center gap-3 p-3 border-b last:border-0 hover:bg-muted/50 transition-colors">
                                        <div className="relative h-10 w-10 rounded-md overflow-hidden bg-muted flex-shrink-0">
                                            {item.image ? (
                                                <img src={item.image} alt={item.name} className="object-cover w-full h-full" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-secondary"><Image className="w-4 h-4 opacity-50"/></div>
                                            )}
                                        </div>
                                        <div className="flex-1 space-y-0.5 min-w-0">
                                            <p className="text-sm font-medium leading-none truncate">{item.name}</p>
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <span>by {item.user !== 'Anonymous' ? (
                                                    <Link href={`/users/${item.user}`} className="hover:text-primary hover:underline transition-colors">{item.user}</Link>
                                                ) : (
                                                    item.user
                                                )}</span>
                                            </div>
                                        </div>
                                        <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-200 dark:border-orange-800 flex-shrink-0 text-xs">
                                            {item.value} Votes
                                        </Badge>
                                    </div>
                                ))}
                            </CardContent>
                            {stats?.leaderboards?.topBattles?.length > 0 && (
                                <div className="p-2 border-t text-center bg-muted/20">
                                    <Link href={`/dashboard/analytics/admin/view/top-battles?range=${dateRange || 'all'}`} className="text-xs font-medium text-muted-foreground hover:text-primary flex items-center justify-center gap-1 py-1">
                                        See Full List <ArrowRight className="w-3 h-3" />
                                    </Link>
                                </div>
                            )}
                        </Card>

                        {/* TOP REMIXES */}
                        <Card className="border-purple-500/20 overflow-hidden flex flex-col">
                            <CardHeader className="pb-3">
                                <CardTitle className="flex items-center gap-2 text-base text-purple-600 dark:text-purple-400">
                                    <GitFork className="w-4 h-4" />
                                    Top Remixes / Likes
                                </CardTitle>
                                <CardDescription>Most engaged community content.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-0 overflow-y-auto flex-1 no-scrollbar">
                                {(!stats?.leaderboards?.topRemixes || stats?.leaderboards?.topRemixes?.length === 0) && (
                                    <div className="p-8 text-center">
                                         <p className="text-sm text-muted-foreground">No remixes have been created in this period.</p>
                                    </div>
                                )}
                                {stats?.leaderboards?.topRemixes?.slice(0, 5).map((item: any, i: number) => (
                                    <div key={i} className="flex items-center gap-3 p-3 border-b last:border-0 hover:bg-muted/50 transition-colors">
                                        <div className="relative h-10 w-10 rounded-md overflow-hidden bg-muted flex-shrink-0">
                                            {item.image ? (
                                                <img src={item.image} alt={item.name} className="object-cover w-full h-full" />
                                            ) : (
                                                 <div className="w-full h-full flex items-center justify-center bg-secondary"><Image className="w-4 h-4 opacity-50"/></div>
                                            )}
                                        </div>
                                        <div className="flex-1 space-y-0.5 min-w-0">
                                            <p className="text-sm font-medium leading-none truncate">{item.name}</p>
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <span>by {item.user !== 'Anonymous' ? (
                                                    <Link href={`/users/${item.user}`} className="hover:text-primary hover:underline transition-colors">{item.user}</Link>
                                                ) : (
                                                    item.user
                                                )}</span>
                                            </div>
                                        </div>
                                        <Badge variant="secondary" className="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300 flex-shrink-0 text-xs">
                                            {item.value} Likes
                                        </Badge>
                                    </div>
                                ))}
                            </CardContent>
                            {stats?.leaderboards?.topRemixes?.length > 0 && (
                                <div className="p-2 border-t text-center bg-muted/20">
                                    <Link href={`/dashboard/analytics/admin/view/top-remixes?range=${dateRange || 'all'}`} className="text-xs font-medium text-muted-foreground hover:text-primary flex items-center justify-center gap-1 py-1">
                                        See Full List <ArrowRight className="w-3 h-3" />
                                    </Link>
                                </div>
                            )}
                        </Card>

                         {/* TOP EARNERS (COMMUNITY) */}
                         <Card className="border-yellow-500/20 overflow-hidden flex flex-col">
                            <CardHeader className="pb-3">
                                <CardTitle className="flex items-center gap-2 text-base text-yellow-600 dark:text-yellow-400">
                                    <Crown className="w-4 h-4" />
                                    Top Community Earners
                                </CardTitle>
                                <CardDescription>Most rewards from Battles & Remixes.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-0 overflow-y-auto flex-1 no-scrollbar">
                                <table className="w-full text-sm">
                                    <tbody>
                                        {(!stats?.leaderboards?.topCommunityEarners || stats?.leaderboards?.topCommunityEarners?.length === 0) && (
                                            <tr><td className="p-6 text-center text-muted-foreground italic">No data yet.</td></tr>
                                        )}
                                        {stats?.leaderboards?.topCommunityEarners?.slice(0, 5).map((u: any, i: number) => (
                                            <tr key={i} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                                                <td className="p-3 flex items-center gap-2">
                                                    <span className="text-xs text-muted-foreground w-4">#{i+1}</span>
                                                    <div className="flex flex-col min-w-0">
                                                         {u.user_name ? (
                                                             <Link href={`/users/${u.user_name}`} className="font-medium truncate max-w-[100px] sm:max-w-[120px] hover:text-primary hover:underline transition-colors text-sm">
                                                                 {u.name}
                                                             </Link>
                                                         ) : (
                                                             <span className="font-medium truncate max-w-[100px] sm:max-w-[120px] text-sm">{u.name}</span>
                                                         )}
                                                         <div className="flex items-center gap-1 text-[9px] sm:text-[10px] text-muted-foreground">
                                                            <span title="Battle Wins">{u.value?.battles || 0} Wins</span>
                                                            <span>•</span>
                                                            <span title="Remixes">{u.value?.remixes || 0} Remixes</span>
                                                         </div>
                                                    </div>
                                                </td>
                                                <td className="p-3 text-right font-bold text-yellow-600 dark:text-yellow-400 align-middle">
                                                    <div className="flex items-center justify-end gap-1">
                                                        {(u.value?.amount || u.value || 0).toLocaleString(undefined, { maximumFractionDigits: 1 })}
                                                        <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3 h-3" alt="J" />
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </CardContent>
                            {stats?.leaderboards?.topCommunityEarners?.length > 0 && (
                                <div className="p-2 border-t text-center bg-muted/20">
                                    <Link href={`/dashboard/analytics/admin/view/top-community-earners?range=${dateRange || 'all'}`} className="text-xs font-medium text-muted-foreground hover:text-primary flex items-center justify-center gap-1 py-1">
                                        See Full List <ArrowRight className="w-3 h-3" />
                                    </Link>
                                </div>
                            )}
                        </Card>
                    </div>
                )}
            </div>

            {/* SECTION 5.5: COUPONS & DISCOUNTS */}
            <div className="mt-8">
                <Card className="border-pink-500/20 overflow-hidden flex flex-col">
                    <CardHeader className="pb-3 flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-base text-pink-600 dark:text-pink-400">
                                <Ticket className="w-4 h-4" />
                                Coupons & Discounts
                            </CardTitle>
                            <CardDescription>
                                {couponSummary
                                    ? `${couponSummary.activeCoupons} active · ${couponSummary.totalRedemptions} redemptions · ₹${(couponSummary.totalDiscountGiven || 0).toLocaleString()} given`
                                    : 'Recent coupons and their usage.'}
                            </CardDescription>
                        </div>
                        <Link href={`/dashboard/analytics/admin/view/coupons?range=${dateRange || 'all'}`} className="text-xs font-medium text-muted-foreground hover:text-primary flex items-center gap-1 whitespace-nowrap">
                            See Full List <ArrowRight className="w-3 h-3" />
                        </Link>
                    </CardHeader>
                    <CardContent className="p-0 overflow-x-auto no-scrollbar">
                        {(!couponPreview || couponPreview.length === 0) ? (
                            <div className="p-8 text-center text-muted-foreground text-sm">
                                <p>No coupons created yet.</p>
                            </div>
                        ) : (
                            <table className="w-full text-sm min-w-[640px]">
                                <thead className="bg-muted/40 text-[10px] uppercase text-muted-foreground tracking-wide">
                                    <tr>
                                        <th className="px-4 py-2 text-left font-medium">Code</th>
                                        <th className="px-4 py-2 text-left font-medium">Category</th>
                                        <th className="px-4 py-2 text-center font-medium">Status</th>
                                        <th className="px-4 py-2 text-center font-medium">Discount</th>
                                        <th className="px-4 py-2 text-center font-medium">Redemptions</th>
                                        <th className="px-4 py-2 text-right font-medium">Discount Given</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {couponPreview.map((c: any) => (
                                        <tr key={c.id} className="hover:bg-muted/40 transition-colors">
                                            <td className="px-4 py-2.5 font-mono font-semibold">{c.code}</td>
                                            <td className="px-4 py-2.5 text-muted-foreground capitalize">
                                                {c.appliesTo === 'joules' ? 'Joule Purchase' : (c.appliesTo || 'Legacy')}
                                            </td>
                                            <td className="px-4 py-2.5 text-center">
                                                <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${c.status === 'active' ? 'text-emerald-600' : c.status === 'expired' ? 'text-muted-foreground' : c.status === 'scheduled' ? 'text-blue-600' : 'text-red-500'}`}>
                                                    {c.status === 'active' && <CheckCircle2 className="w-3 h-3" />}
                                                    <span className="capitalize">{c.status}</span>
                                                </span>
                                            </td>
                                            <td className="px-4 py-2.5 text-center">
                                                {c.discountType === 'percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`}
                                            </td>
                                            <td className="px-4 py-2.5 text-center font-semibold text-blue-600">{(c.redemptions || 0).toLocaleString()}</td>
                                            <td className="px-4 py-2.5 text-right font-semibold text-green-600">₹{(c.discountGiven || 0).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* SECTION 5.55: SITE ANNOUNCEMENTS */}
            <div className="mt-8">
                <AnnouncementStatsCard dateRange={dateRange} />
            </div>

            {/* SECTION 5.6: COOKIE CONSENT */}
            <div className="mt-8">
                <ConsentStatsCard stats={consentStats} isLoading={consentLoading} dateRange={dateRange} />
            </div>

            {/* SECTION 6: Order table */}
             <div className="mt-8">
                 <AdminOrdersTable isWidget={true} dateRange={dateRange} key={`orders-${dateRange}`} />
            </div>

            {/* SECTION 6.5: Payout Requests */}
            <div className="mt-8">
                 <AdminPayoutsTable isWidget={true} dateRange={dateRange} key={`payouts-${dateRange}`} />
            </div>
            

            {/* SECTION 7: Search queries */}
            <div className="mt-8 grid md:grid-cols-2 gap-8">
                 <SearchAnalyticsTable dateRange={dateRange || '30d'} isWidget={true} />

                 {/* RECENT INQUIRIES */}
                 <Card className="border-blue-500/20 overflow-hidden flex flex-col h-full">
                    <CardHeader className="pb-3 flex flex-row items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2 text-base text-blue-600 dark:text-blue-400">
                                <MessageSquare className="w-4 h-4" />
                                Recent Inquiries
                            </CardTitle>
                            <CardDescription>Latest messages from Contact Us form.</CardDescription>
                        </div>
                        <Link href="/dashboard/analytics/admin/view/contact-queries" className="text-xs font-medium text-muted-foreground hover:text-primary flex items-center gap-1">
                            View All <ArrowRight className="w-3 h-3" />
                        </Link>
                    </CardHeader>
                    <CardContent className="p-0 overflow-y-auto flex-1 no-scrollbar">
                        {(!stats?.overview?.recentQueries || stats?.overview?.recentQueries?.length === 0) ? (
                            <div className="p-8 text-center text-muted-foreground text-sm">
                                <p>No recent inquiries found.</p>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {stats?.overview?.recentQueries?.map((item: any) => (
                                    <div key={item.id} className="p-4 hover:bg-muted/50 transition-colors">
                                        <div className="flex justify-between items-start mb-1">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-sm">{item.userName}</span>
                                                {item.status === 'replied' ? (
                                                    <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">Replied</span>
                                                ) : (
                                                    <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">Open</span>
                                                )}
                                                <span className="text-xs text-muted-foreground ml-1">
                                                    {new Date(item.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    setSelectedContact(item)
                                                    setReplyModalOpen(true)
                                                }}
                                                className="text-xs bg-primary/10 text-primary px-2 py-1 rounded hover:bg-primary/20 transition-colors"
                                            >
                                                Reply
                                            </button>
                                        </div>
                                        <p className="text-xs text-muted-foreground line-clamp-2 mb-1" title={item.query}>
                                            {item.query}
                                        </p>
                                        <div className="text-[10px] text-muted-foreground/70 truncate">
                                            {item.email}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                 </Card>
            </div>
            
            <NotifyUserModal
                isOpen={replyModalOpen}
                onClose={() => setReplyModalOpen(false)}
                defaultEmail={selectedContact?.email}
                onSent={() => refetchStats()}
                replyContext={selectedContact ? {
                    id: selectedContact.id,
                    name: selectedContact.userName,
                    query: selectedContact.query,
                    date: selectedContact.createdAt,
                    category: selectedContact.category
                } : undefined}
            />
           
    </div>
  )
}
