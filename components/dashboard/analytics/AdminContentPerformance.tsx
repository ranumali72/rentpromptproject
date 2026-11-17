'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ShoppingCart, Zap, Cpu, ArrowRight, Image, Info, Box, Terminal, GraduationCap, Users, FileText, Gamepad2, Gift } from 'lucide-react'
import Link from 'next/link'
import { useWindowParams } from '@/app/hooks/use-analytics'
import { AiGamesAnalytics } from './AiGamesAnalytics'
import { BountyAnalyticsAdmin } from './BountyAnalyticsAdmin'
import { BountyDisputeQueue } from './BountyDisputeQueue'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@/components/ui/tooltip"

interface PerformanceItem {
    id: string
    name: string
    slug?: string // For clickable links
    value: number // Sales, Runs, or Views
    earnings?: number
    /** Courses / workshops: card revenue currency (INR, or a workshop's own). Absent = Joules. */
    earningsCurrency?: string
    views?: number
    price?: number
    thumbnail?: string
    avatar?: string
}

interface AdminStats {
    topProducts: PerformanceItem[]
    topApps: PerformanceItem[]
    topModels: PerformanceItem[]
    topPrompts?: PerformanceItem[]
    topCourses?: PerformanceItem[]
    topWorkshops?: PerformanceItem[]
    topBlogs?: PerformanceItem[]
    topBattles?: PerformanceItem[]
    topRemixes?: PerformanceItem[]
}

export const AdminContentPerformance = ({
    stats,
    windowLabel,
    modelsWindowed = false,
}: {
    stats?: AdminStats
    /** Selected window, shown on the Top Models table (its counts' window differs by backend version). */
    windowLabel?: string
    /** True when the server's topModels counts runs inside the selected window; false = lifetime usageCount. */
    modelsWindowed?: boolean
}) => {
    const [activeTab, setActiveTab] = useState('assets')
    // Carry range/from/to/tz into the 'See Full List' detail views.
    const windowQuery = new URLSearchParams(useWindowParams() as Record<string, string>).toString()

    const PerformanceTable = ({ data, type }: { data: PerformanceItem[], type: 'assets' | 'apps' | 'models' | 'prompts' | 'courses' | 'workshops' | 'blogs' }) => {
        const displayData = data || [];
        
        const getMetricLabel = () => {
            if (type === 'assets' || type === 'courses' || type === 'workshops' || type === 'prompts') return 'Sales'
            // Model runs = direct generations PLUS runs through apps that use the model (not the overview's direct-only figure).
            if (type === 'models') return 'Runs (incl. via apps)'
            if (type === 'apps') return 'Runs'
            if (type === 'blogs') return 'Views'
            return 'Count'
        }

        // Helper to get item link based on type
        const getItemLink = (item: PerformanceItem): string | null => {
            if (!item.slug) return null
            switch(type) {
                case 'assets':
                    return `/product/${item.slug}`
                case 'apps':
                case 'prompts':
                    return `/ai-apps/${item.slug}`
                case 'courses':
                    return `/ai-academy/course/${item.slug}`
                case 'workshops':
                    return `/ai-academy/workshop/${item.slug}`
                case 'blogs':
                    return `/blog/${item.slug}`
                default:
                    return null
            }
        }

        return (
        <div className="rounded-xl border overflow-hidden bg-card">
             {(!displayData || displayData.length === 0) ? (
                <div className="p-12 text-center text-muted-foreground flex flex-col items-center justify-center gap-2">
                    <Box className="w-8 h-8 opacity-20" />
                    <p>No data available for this category yet.</p>
                </div>
            ) : (
                <div className="overflow-x-auto scrollbar-hide">
                    <table className="w-full text-sm text-left align-middle">
                        <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
                            <tr>
                                <th className="p-4 font-medium">Name</th>
                                {type !== 'models' && type !== 'blogs' && type !== 'prompts' && (
                                    <th className="p-4 font-medium text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            Views
                                            <TooltipProvider>
                                                <Tooltip>
                                                    <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                                                    <TooltipContent>Views in selected range</TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        </div>
                                    </th>
                                )}
                                <th className="p-4 font-medium text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        {getMetricLabel()}
                                    </div>
                                </th>
                                {type === 'prompts' && (
                                    <th className="p-4 font-medium text-right">Price</th>
                                )}
                                {type !== 'models' && type !== 'blogs' && (
                                    <th className="p-4 font-medium text-right">{type === 'courses' || type === 'workshops' ? 'Revenue' : 'Creator earnings'}</th>
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {displayData.slice(0, 5).map((item, idx) => (
                                <tr key={item.id || idx} className="hover:bg-muted/30 transition-colors group">
                                    <td className="p-5 font-medium truncate max-w-[200px]">
                                        <div className="flex items-center gap-3">
                                            <span className="text-muted-foreground/50 w-4 text-xs font-mono">#{idx + 1}</span>
                                            {item.thumbnail ? (
                                                <div className="w-8 h-8 rounded-md overflow-hidden flex-shrink-0 bg-muted">
                                                    <img src={item.thumbnail} alt="" className="w-full h-full object-cover" />
                                                </div>
                                            ) : (
                                                <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
                                                    {type === 'apps' && <Zap className="w-4 h-4 text-blue-500" />}
                                                    {type === 'assets' && <ShoppingCart className="w-4 h-4 text-emerald-500" />}
                                                    {type === 'models' && <Cpu className="w-4 h-4 text-purple-500" />}
                                                    {type === 'prompts' && <Terminal className="w-4 h-4 text-orange-500" />}
                                                    {type === 'courses' && <GraduationCap className="w-4 h-4 text-yellow-500" />}
                                                    {type === 'workshops' && <Users className="w-4 h-4 text-indigo-500" />}
                                                    {type === 'blogs' && <FileText className="w-4 h-4 text-rose-500" />}
                                                </div>
                                            )}
                                            {(() => {
                                                const link = getItemLink(item)
                                                return link ? (
                                                    <Link href={link} className="truncate text-sm min-w-0 hover:text-primary hover:underline transition-colors" title={item.name}>
                                                        {item.name}
                                                    </Link>
                                                ) : (
                                                    <span className="truncate text-sm min-w-0" title={item.name}>{item.name}</span>
                                                )
                                            })()}
                                        </div>
                                    </td>
                                    {type !== 'models' && type !== 'blogs' && type !== 'prompts' && (
                                        <td className="p-4 text-right text-muted-foreground">
                                            {item.views?.toLocaleString(undefined, { maximumFractionDigits: 1 }) || '-'}
                                        </td>
                                    )}
                                    <td className="p-4 text-right font-medium">
                                        {item.value.toLocaleString(undefined, { maximumFractionDigits: 1 })}
                                    </td>
                                    {type === 'prompts' && (
                                        <td className="p-4 text-right">
                                            <div className="flex items-center justify-end gap-1 font-medium">
                                                {(item.price ?? 0).toLocaleString()}
                                                <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
                                            </div>
                                        </td>
                                    )}
                                    {type !== 'models' && type !== 'blogs' && (
                                        <td className="p-4 text-right text-green-600 font-bold">
                                            {/* Courses / workshops are card revenue in rupees (or a workshop's own currency), never Joules. */}
                                            {type === 'courses' || type === 'workshops' || item.earningsCurrency ? (
                                                <div className="flex items-center justify-end gap-1" title={`Card revenue (${item.earningsCurrency || 'INR'})`}>
                                                    {(item.earningsCurrency || 'INR') === 'INR' ? '₹' : `${item.earningsCurrency} `}
                                                    {(item.earnings || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                                </div>
                                            ) : (
                                                <div className="flex items-center justify-end gap-1">
                                                    {(item.earnings || 0).toLocaleString(undefined, { maximumFractionDigits: 1 })}
                                                    <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
                                                </div>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
             {displayData && displayData.length >= 5 && (
                <div className="bg-muted/30 p-2 text-center border-t">
                    <Link 
                        href={`/dashboard/analytics/admin/view/top-${type}?${windowQuery}`} // TODO: Ensure these routes exist or map correctly in Detail View
                        className="text-xs font-medium text-muted-foreground hover:text-primary hover:underline flex items-center justify-center gap-1"
                    >
                        See Full List <ArrowRight className="w-3 h-3" />
                    </Link>
                </div>
            )}
        </div>
        )
    }

    return (
        <div className="space-y-4">
             <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold tracking-tight">Content Performance</h2>
            </div>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="bg-transparent p-0 mb-4 w-full max-w-full overflow-x-auto justify-start scrollbar-hide h-auto gap-6 rounded-none [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    <TabsTrigger value="assets" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2 hover:text-foreground transition-colors"><ShoppingCart className="w-4 h-4"/> Top Assets</TabsTrigger>
                    <TabsTrigger value="apps" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2 hover:text-foreground transition-colors"><Zap className="w-4 h-4"/> Top Apps</TabsTrigger>
                    <TabsTrigger value="prompts" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2 hover:text-foreground transition-colors"><Terminal className="w-4 h-4"/> Top Prompts</TabsTrigger>
                    <TabsTrigger value="courses" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2 hover:text-foreground transition-colors"><GraduationCap className="w-4 h-4"/> Top Courses</TabsTrigger>
                    {/* <TabsTrigger value="workshops" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2 hover:text-foreground transition-colors"><Users className="w-4 h-4"/> Top Workshops</TabsTrigger> */}
                    <TabsTrigger value="blogs" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2 hover:text-foreground transition-colors"><FileText className="w-4 h-4"/> Top Blogs</TabsTrigger>
                    <TabsTrigger value="models" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2 hover:text-foreground transition-colors"><Cpu className="w-4 h-4"/> Top Models</TabsTrigger>
                    <TabsTrigger value="ai-games" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2 hover:text-foreground transition-colors"><Gamepad2 className="w-4 h-4"/> AI Games</TabsTrigger>
                    <TabsTrigger value="bounties" className="gap-2 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none px-0 pb-2 hover:text-foreground transition-colors"><Gift className="w-4 h-4"/> Bounties</TabsTrigger>
                </TabsList>

                <TabsContent value="assets" className="animate-in fade-in-50 mt-0">
                    <PerformanceTable data={stats?.topProducts || []} type="assets" />
                </TabsContent>
                <TabsContent value="apps" className="animate-in fade-in-50 mt-0">
                    <PerformanceTable data={stats?.topApps || []} type="apps" />
                </TabsContent>
                <TabsContent value="prompts" className="animate-in fade-in-50 mt-0">
                    <PerformanceTable data={stats?.topPrompts || []} type="prompts" />
                </TabsContent>
                <TabsContent value="courses" className="animate-in fade-in-50 mt-0">
                    <PerformanceTable data={stats?.topCourses || []} type="courses" />
                </TabsContent>
                <TabsContent value="workshops" className="animate-in fade-in-50 mt-0">
                    <PerformanceTable data={stats?.topWorkshops || []} type="workshops" />
                </TabsContent>
                <TabsContent value="blogs" className="animate-in fade-in-50 mt-0">
                    <PerformanceTable data={stats?.topBlogs || []} type="blogs" />
                </TabsContent>
                <TabsContent value="models" className="animate-in fade-in-50 mt-0 space-y-2">
                    <p className="text-xs text-muted-foreground">
                        {modelsWindowed
                            ? `Runs in the selected window${windowLabel ? ` · ${windowLabel}` : ''}`
                            : 'Lifetime runs (all time, not window-based). "See Full List" shows runs in the selected window.'}
                    </p>
                    {/* The server once padded an empty list with a placeholder { id: 'debug' } row: never show it. */}
                    <PerformanceTable data={(stats?.topModels || []).filter((m) => m?.id !== 'debug')} type="models" />
                </TabsContent>
                <TabsContent value="ai-games" className="animate-in fade-in-50 mt-0">
                    <AiGamesAnalytics />
                </TabsContent>
                <TabsContent value="bounties" className="animate-in fade-in-50 mt-0 space-y-4">
                    <BountyDisputeQueue />
                    <BountyAnalyticsAdmin />
                </TabsContent>
            </Tabs>
        </div>
    )
}
