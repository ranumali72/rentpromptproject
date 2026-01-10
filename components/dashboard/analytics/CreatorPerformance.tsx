'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ShoppingCart, Zap, Trophy, ArrowRight, Image, FileText, Gift, Box, BarChart3, CheckCircle2, Clock, XCircle, Info, Activity } from 'lucide-react'
import Link from 'next/link'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
  } from "@/components/ui/tooltip"
import { Skeleton } from "@/components/ui/skeleton"

interface PerformanceItem {
    id: string
    title: string
    earnings: number
    salesCount: number
    views?: number
    conversionRate?: number
    price?: number // Added
    type: string
    slug?: string
    thumbnail?: string | null
    battleMetrics?: {
        battles: number
        wins: number
        remixes: number
    }
}

interface CreatorStats {
    promptPerformance: PerformanceItem[]
    appPerformance: PerformanceItem[]
    assetPerformance: PerformanceItem[]
    blogPerformance: PerformanceItem[]
    battlePerformance: PerformanceItem[]
}

interface CountDetail {
    total: number
    approved: number
    pending: number
    denied: number
}

interface InventoryCounts {
    rapps: CountDetail
    products: CountDetail
    prompts: CountDetail
    blogs: CountDetail
    bounties: CountDetail
    remixes: CountDetail
}

export const CreatorPerformance = ({ stats, inventory, isLoading, user }: { stats?: CreatorStats, inventory?: InventoryCounts, isLoading: boolean, user?: any }) => {
    
    if (isLoading) {
        return (
            <div className="space-y-6">
                 {/* Inventory Skeleton */}
                 <div className="space-y-2">
                    <Skeleton className="h-6 w-32 bg-slate-200 dark:bg-slate-700" />
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {[1,2,3,4,5,6].map(i => (
                            <div key={i} className="bg-card border rounded-xl p-4 flex flex-col items-center justify-center text-center gap-2 h-[110px]">
                                <Skeleton className="h-9 w-9 rounded-full bg-primary/10" />
                                <div className="space-y-1 flex flex-col items-center w-full">
                                    <Skeleton className="h-7 w-12 bg-slate-200 dark:bg-slate-700" />
                                    <Skeleton className="h-3 w-16 bg-slate-200 dark:bg-slate-700" />
                                </div>
                            </div>
                        ))}
                    </div>
                 </div>

                 {/* Detailed Performance Skeleton */}
                 <div className="space-y-2">
                    <Skeleton className="h-6 w-40 bg-slate-200 dark:bg-slate-700" />
                    <div className="space-y-4">
                        {/* Tabs List Skeleton */}
                        <div className="flex gap-2 bg-muted/50 p-1 w-full md:w-fit rounded-lg overflow-hidden">
                             {[1,2,3,4,5].map(i => (
                                 <Skeleton key={i} className="h-8 w-24 rounded-md bg-slate-200 dark:bg-slate-700" />
                             ))}
                        </div>
                        
                        {/* Table Skeleton */}
                        <div className="rounded-xl border overflow-hidden h-[400px]">
                             <div className="bg-muted/50 p-4 border-b flex justify-between">
                                 <Skeleton className="h-4 w-24 bg-slate-200 dark:bg-slate-700" />
                                 <div className="flex gap-4">
                                     <Skeleton className="h-4 w-12 bg-slate-200 dark:bg-slate-700" />
                                     <Skeleton className="h-4 w-12 bg-slate-200 dark:bg-slate-700" />
                                     <Skeleton className="h-4 w-12 bg-slate-200 dark:bg-slate-700" />
                                 </div>
                             </div>
                             <div className="p-4 space-y-4">
                                 {[1,2,3,4,5].map(i => (
                                     <div key={i} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                                         <div className="flex items-center gap-3">
                                             <Skeleton className="h-4 w-4 bg-primary/10 rounded-full" />
                                             <Skeleton className="h-4 w-40 bg-slate-200 dark:bg-slate-700" />
                                         </div>
                                         <div className="flex gap-8">
                                             <Skeleton className="h-4 w-12 bg-slate-200 dark:bg-slate-700" />
                                             <Skeleton className="h-4 w-12 bg-slate-200 dark:bg-slate-700" />
                                             <Skeleton className="h-4 w-16 bg-slate-200 dark:bg-slate-700" />
                                         </div>
                                     </div>
                                 ))}
                             </div>
                        </div>
                    </div>
                 </div>
            </div>
        )
    }

    const InventoryCard = ({ title, counts, icon: Icon, color, linkType }: { title: string, counts: CountDetail | undefined, icon: any, color: string, linkType: string }) => {
        const total = counts?.total || 0
        const href = linkType === 'battles' ? '/battles' : 
                     (user?.username ? `/users/${user.username}` : '#')
        
        return (
            <TooltipProvider delayDuration={200}>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Link href={href} className="block h-full">
                            <div className="bg-card border rounded-xl p-4 flex flex-col items-center justify-center text-center gap-2 hover:bg-muted/50 transition-colors cursor-pointer relative group h-full">
                                <div className={`p-2 rounded-full bg-opacity-10 ${color.replace('text-', 'bg-')}`}>
                                    <Icon className={`w-5 h-5 ${color}`} />
                                </div>
                                <div>
                                    <span className="text-2xl font-bold block">{total}</span>
                                    <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{title}</span>
                                </div>
                                {/* Mobile Hint */}
                                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity md:hidden">
                                    <Info className="w-3 h-3 text-muted-foreground" />
                                </div>
                            </div>
                        </Link>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="p-3 shadow-xl border bg-popover/95 backdrop-blur-sm">
                        <div className="space-y-2 min-w-[140px]">
                            <p className="font-semibold text-xs text-muted-foreground uppercase border-b pb-1 mb-1">{title} Status</p>
                            <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2 text-green-600"><CheckCircle2 className="w-3 h-3" /> Approved</span>
                                <span className="font-mono font-medium">{counts?.approved || 0}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2 text-amber-600"><Clock className="w-3 h-3" /> Pending</span>
                                <span className="font-mono font-medium">{counts?.pending || 0}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2 text-red-600"><XCircle className="w-3 h-3" /> Denied</span>
                                <span className="font-mono font-medium">{counts?.denied || 0}</span>
                            </div>
                        </div>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        )
    }

    const PerformanceTable = ({ data, type }: { data: PerformanceItem[], type: 'app' | 'prompt' | 'asset' | 'blog' | 'battle' }) => {
        // TEMPORARY: Use dummy data if no real data
        const displayData = data || [];
        
        return (
        <div className="rounded-xl border overflow-hidden px-3 md:px-0">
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
                                {type !== 'battle' && type !== 'prompt' && (
                                    <th className="p-4 font-medium text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            Views
                                            <TooltipProvider>
                                                <Tooltip>
                                                    <TooltipTrigger><Info className="w-3 h-3 text-muted-foreground" /></TooltipTrigger>
                                                    <TooltipContent>Views recorded since Jan 1, 2026</TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        </div>
                                    </th>
                                )}
                                {type === 'prompt' && (
                                     <th className="p-4 font-medium text-right">Price</th>
                                )}
                                {type === 'battle' && (
                                    <>
                                        <th className="p-4 font-medium text-right">Battles</th>
                                        <th className="p-4 font-medium text-right">Wins</th>
                                        <th className="p-4 font-medium text-right">Remixes</th>
                                    </>
                                )}
                                {type !== 'blog' && type !== 'battle' && <th className="p-4 font-medium text-right">{type === 'battle' ? 'Wins' : type === 'prompt' ? 'Sales' : 'Conv.'}</th>}
                                
                                {type !== 'blog' && type !== 'battle' && type !== 'prompt' && <th className="p-4 font-medium text-right">{type === 'app' ? 'Runs' : 'Sales'}</th>}
                                
                                {type !== 'blog' && <th className="p-4 font-medium text-right">Earnings</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {displayData.slice(0, 5).map((item) => (
                                <tr key={item.id} className="hover:bg-muted/30 transition-colors group">
                                    <td className="p-5 font-medium truncate max-w-[200px]">
                                        <div className="flex items-center gap-3">
                                            {/* Icon or Thumbnail based on type */}
                                            {item.thumbnail ? (
                                                <div className="w-8 h-8 rounded-md overflow-hidden flex-shrink-0 bg-muted">
                                                    <img src={item.thumbnail} alt="" className="w-full h-full object-cover" />
                                                </div>
                                            ) : (
                                                <>
                                                    {type === 'app' && <Zap className="w-4 h-4 text-blue-500" />}
                                                    {type === 'prompt' && <FileText className="w-4 h-4 text-purple-500" />}
                                                    {type === 'asset' && <Image className="w-4 h-4 text-emerald-500" />}
                                                    {type === 'blog' && <BarChart3 className="w-4 h-4 text-orange-500" />}
                                                    {type === 'battle' && <Trophy className="w-4 h-4 text-yellow-500" />}
                                                </>
                                            )}
                                            <span className="truncate text-sm min-w-0" title={item.title}>{item.title}</span>
                                        </div>
                                    </td>
                                    {type !== 'battle' && type !== 'prompt' && (
                                        <td className="p-4 text-right text-muted-foreground">
                                            {item.views?.toLocaleString() || '-'}
                                        </td>
                                    )}
                                    {type === 'prompt' && (
                                        <td className="p-4 text-right text-emerald-500 font-medium">
                                            <div className="flex items-center justify-end gap-1">
                                                {item.price || 0}
                                                <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3 h-3" alt="c" />
                                            </div>
                                        </td>
                                    )}
                                    {type === 'battle' && (
                                        <>
                                            <td className="p-4 text-right text-muted-foreground">
                                                {item.battleMetrics?.battles || 0}
                                            </td>
                                            <td className="p-4 text-right text-emerald-600 font-medium">
                                                {item.battleMetrics?.wins || 0}
                                            </td>
                                            <td className="p-4 text-right text-indigo-500 font-medium">
                                                {item.battleMetrics?.remixes || 0}
                                            </td>
                                        </>
                                    )}
                                    {type !== 'blog' && type !== 'battle' && type !== 'prompt' && (
                                        <td className="p-4 text-right text-muted-foreground">
                                            {item.conversionRate}%
                                        </td>
                                    )}
                                    {type === 'prompt' && (
                                        <td className="p-4 text-right font-medium">
                                            {item.salesCount}
                                        </td>
                                    )}
                                    {type !== 'blog' && type !== 'battle' && type !== 'prompt' && (
                                        <td className="p-4 text-right font-medium">
                                            {item.salesCount}
                                        </td>
                                    )}
                                    {type !== 'blog' && (
                                        <td className="p-4 text-right text-green-600 font-bold">
                                            <div className="flex items-center justify-end gap-1">
                                                {item.earnings.toLocaleString()}
                                                <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3.5 h-3.5" alt="J" />
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
             {displayData && displayData.length > 5 && (
                <div className="bg-muted/30 p-2 text-center border-t">
                    <Link 
                        href={`/dashboard/analytics/view/my-${type}s`} 
                        className="text-xs font-medium text-primary hover:underline flex items-center justify-center gap-1"
                    >
                        See All {type === 'app' ? 'Apps' : type === 'prompt' ? 'Prompts' : type === 'asset' ? 'Assets' : 'Items'} <ArrowRight className="w-3 h-3" />
                    </Link>
                </div>
            )}
        </div>
    )
    }

    const [activeTab, setActiveTab] = useState('apps')

    return (
        <div className="space-y-6">
             {/* 1. Inventory Overview */}
             <div className="space-y-2">
                <h2 className="text-lg font-semibold tracking-tight">Content Inventory</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <InventoryCard title="AI Apps" counts={inventory?.rapps} icon={Zap} color="text-blue-500" linkType="profile" />
                    <InventoryCard title="Prompts" counts={inventory?.prompts} icon={FileText} color="text-purple-500" linkType="profile" />
                    <InventoryCard title="Assets" counts={inventory?.products} icon={Image} color="text-emerald-500" linkType="profile" />
                    <InventoryCard title="Blogs" counts={inventory?.blogs} icon={BarChart3} color="text-pink-500" linkType="profile" />
                     <InventoryCard title="Remix/Wins" counts={inventory?.remixes} icon={Trophy} color="text-yellow-500" linkType="battles" />
                </div>
            </div>

            {/* 2. Detailed Performance Tabs */}
             <div className="space-y-2 mt-8 md:mt-2">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold tracking-tight">Performance Analytics</h2>
                     <Link href={`/dashboard/analytics/view/my-${activeTab}`}>
                        <div className="text-xs text-muted-foreground h-7 hover:text-primary flex items-center cursor-pointer">
                            See Full List <ArrowRight className="w-3 h-3 ml-1" />
                        </div>
                    </Link>
                </div>
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="bg-muted/50 p-1 mb-4 w-full md:w-auto overflow-x-auto justify-start scrollbar-hide">
                        <TabsTrigger value="apps" className="gap-2"><Zap className="w-4 h-4"/> Top Apps</TabsTrigger>
                        <TabsTrigger value="prompts" className="gap-2"><FileText className="w-4 h-4"/> Top Prompts</TabsTrigger>
                        <TabsTrigger value="assets" className="gap-2"><Image className="w-4 h-4"/> Top Assets</TabsTrigger>
                        <TabsTrigger value="blogs" className="gap-2"><BarChart3 className="w-4 h-4"/> Top Blogs</TabsTrigger>
                        <TabsTrigger value="battles" className="gap-2"><Trophy className="w-4 h-4"/> Battle & Remix</TabsTrigger>
                    </TabsList>

                    <TabsContent value="apps" className="animate-in fade-in-50">
                        <PerformanceTable data={stats?.appPerformance || []} type="app" />
                    </TabsContent>
                    <TabsContent value="prompts" className="animate-in fade-in-50">
                        <PerformanceTable data={stats?.promptPerformance || []} type="prompt" />
                    </TabsContent>
                    <TabsContent value="assets" className="animate-in fade-in-50">
                        <PerformanceTable data={stats?.assetPerformance || []} type="asset" />
                    </TabsContent>
                    <TabsContent value="blogs" className="animate-in fade-in-50">
                        <PerformanceTable data={stats?.blogPerformance || []} type="blog" />
                    </TabsContent>
                     <TabsContent value="battles" className="animate-in fade-in-50">
                        <PerformanceTable data={stats?.battlePerformance || []} type="battle" />
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    )
}
