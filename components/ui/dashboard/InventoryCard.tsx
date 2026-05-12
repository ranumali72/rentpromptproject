'use client'

import { useState } from 'react'
import { CheckCircle2, Clock, XCircle } from 'lucide-react'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

interface CountDetail {
    total: number
    approved: number
    pending: number
    denied: number
}

interface InventoryCardProps {
    title: string
    counts?: CountDetail | undefined
    icon: any
    color: string
    customTooltip?: React.ReactNode
}

export const InventoryCard = ({ title, counts, icon: Icon, color, customTooltip }: InventoryCardProps) => {
    const total = counts?.total || 0
    const [open, setOpen] = useState(false)
    
    return (
        <TooltipProvider delayDuration={200}>
            <Tooltip open={open} onOpenChange={setOpen}>
                <TooltipTrigger asChild>
                    <div 
                        className="bg-card border rounded-xl p-4 flex flex-col items-center justify-center text-center gap-2 relative h-full cursor-default w-full hover:shadow-lg transition-all duration-300 transform hover:scale-[1.02]"
                        onClick={() => setOpen(!open)}
                    >
                        <div className={`p-2 rounded-full bg-opacity-10 ${color.replace('text-', 'bg-')}`}>
                            <Icon className={`w-5 h-5 ${color}`} />
                        </div>
                        <div>
                            <span className="text-2xl font-bold block text-secondary-foreground">{total}</span>
                            <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{title}</span>
                        </div>
                    </div>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="p-3 shadow-xl border bg-popover/95 backdrop-blur-sm z-50">
                    {customTooltip ? (
                        customTooltip
                    ) : (
                        <div className="space-y-2 min-w-[140px]">
                            <p className="font-semibold text-xs text-muted-foreground uppercase border-b pb-1 mb-1">{title} Status</p>
                            <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2 text-green-600"><CheckCircle2 className="w-3 h-3" /> Approved</span>
                                <span className="font-mono font-medium text-secondary-foreground">{counts?.approved || 0}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2 text-amber-600"><Clock className="w-3 h-3" /> Pending</span>
                                <span className="font-mono font-medium text-secondary-foreground">{counts?.pending || 0}</span>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2 text-red-600"><XCircle className="w-3 h-3" /> Denied</span>
                                <span className="font-mono font-medium text-secondary-foreground">{counts?.denied || 0}</span>
                            </div>
                        </div>
                    )}
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}
