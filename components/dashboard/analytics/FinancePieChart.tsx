'use client'

import { useState } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, Sector } from 'recharts'
import { Button } from '@/components/ui/button'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Skeleton } from "@/components/ui/skeleton"

interface FinancePieChartProps {
  incomeData: Array<{ source: string; amount: number }>
  expenseData: Array<{ source: string; amount: number }>
  isLoading: boolean
}

const COLORS_INCOME = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#6366f1']
const COLORS_EXPENSE = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#d946ef', '#f43f5e']

const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props;

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 4} // Subtle pop
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 6}
        outerRadius={outerRadius + 10}
        fill={fill}
      />
    </g>
  );
};

export const FinancePieChart = ({ incomeData, expenseData, isLoading }: FinancePieChartProps) => {
  const [activeTab, setActiveTab] = useState<'income' | 'expense'>('income')
  const [activeIndex, setActiveIndex] = useState<number | undefined>(undefined)

  // Sort data descending to put small slices at the end to minimize overlap issues
  const rawData = activeTab === 'income' ? incomeData : expenseData
  const data = [...(rawData || [])].sort((a,b) => b.amount - a.amount)
  
  const colors = activeTab === 'income' ? COLORS_INCOME : COLORS_EXPENSE
  const title = activeTab === 'income' ? 'Funds Breakdown' : 'Expense Breakdown'

  // Calculate Total
  const totalValue = data.reduce((acc, curr) => acc + curr.amount, 0)

  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };
  
  const onPieLeave = () => {
    setActiveIndex(undefined);
  };

  // Determine what to show in center (ONLY ON HOVER)
  const centerLabel = activeIndex !== undefined && data[activeIndex] 
    ? (data[activeIndex].source === 'rapps' || data[activeIndex].source === 'ai_apps' ? 'AI Apps' : 
       data[activeIndex].source === 'ai_games' ? 'AI Games' :
       data[activeIndex].source === 'app_run' || data[activeIndex].source === 'app_run_cost' ? 'App Run' :
       data[activeIndex].source === 'gen_cost' || data[activeIndex].source === 'ai_generation' ? 'AI Gen' : 
       data[activeIndex].source === 'usage_cost' ? 'App Usage' : 
       data[activeIndex].source === 'prompt_asset' || data[activeIndex].source === 'prompt_purchase' ? 'Prompts' :
       data[activeIndex].source === 'asset_purchase' ? 'Assets' :
       data[activeIndex].source === 'course_purchase' ? 'Courses' :
       data[activeIndex].source === 'workshop_purchase' ? 'Workshops' :
       data[activeIndex].source === 'storage_purchase' ? 'Storage' :
       data[activeIndex].source === 'bounty_reward' || data[activeIndex].source === 'bounty_fee' ? 'Bounties' :
       data[activeIndex].source === 'other' ? 'Other' :
       data[activeIndex].source.replace('_', ' '))
    : null; // Empty when not hovering

  const centerValue = activeIndex !== undefined && data[activeIndex]
    ? data[activeIndex].amount
    : null; // Empty when not hovering

  // Custom Label with better positioning logic
  const renderCustomLabel = (props: any) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, percent, index, value, payload } = props;
    const RADIAN = Math.PI / 180;
    
    // Push label out significantly to avoid clutter
    // Push label out significantly to avoid clutter
    const radius = outerRadius + 30; 
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    
    // Anchor text based on side
    const xOffset = x > cx ? 10 : -10;
    const isRight = x > cx;
    const textAnchor = isRight ? 'start' : 'end';
    
    // Hide tiny slices labels (cleaner look) - lowered to 1% to show smaller expenses
    if (percent < 0.01) return null;

    const valStr = value.toLocaleString(undefined, { maximumFractionDigits: 1 });
    const percentStr = `(${(percent * 100).toFixed(0)}%)`;
    
    // Tighter width estimation for "reduce distance"
    const valWidth = valStr.length * 7.5; 
    const percentWidth = percentStr.length * 6.5; // font 10 is smaller
    const iconSize = 14;
    const gap = 3;

    return (
      <g>
        {/* Connector Line */}
        <path d={`M${cx + outerRadius * Math.cos(-midAngle * RADIAN)},${cy + outerRadius * Math.sin(-midAngle * RADIAN)}L${x},${y}`} stroke={colors[index % colors.length]} fill="none" opacity={0.6} />
        
        {/* Text Group (Category Label) */}
        <text x={x + xOffset} y={y - 12} textAnchor={textAnchor} fill="#888" fontSize={11} className="font-medium uppercase tracking-wider">
             {payload.source === 'rapps' || payload.source === 'ai_apps' ? 'AI Apps' : 
              payload.source === 'ai_games' ? 'AI Games' :
              payload.source === 'app_run' || payload.source === 'app_run_cost' ? 'App Run' :
              payload.source === 'gen_cost' || payload.source === 'ai_generation' ? 'AI Gen' : 
              payload.source === 'usage_cost' ? 'App Usage' :
              payload.source === 'prompt_asset' || payload.source === 'prompt_purchase' ? 'Prompts' :
              payload.source === 'asset_purchase' ? 'Assets' :
              payload.source === 'course_purchase' ? 'Courses' :
              payload.source === 'workshop_purchase' ? 'Workshops' :
              payload.source === 'storage_purchase' ? 'Storage' :
              payload.source === 'bounty_reward' || payload.source === 'bounty_fee' ? 'Bounties' :
              payload.source === 'other' ? 'Other' :
              payload.source.replace('_', ' ')}
        </text>

        {/* Value Row: Value + Icon + Percentage */}
        {isRight ? (
            // Right Side: [Value] [Icon] [Percent]
            <>
                <text 
                    x={x + xOffset} 
                    y={y + 6} 
                    textAnchor="start" 
                    fill="#333" 
                    className="fill-foreground font-bold" 
                    fontSize={13}
                >
                   {valStr}
                </text>
                <image 
                    x={x + xOffset + valWidth + 2} // Close gap
                    y={y - 5} 
                    href={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} 
                    height={iconSize} 
                    width={iconSize}
                />
                <text 
                    x={x + xOffset + valWidth + 2 + iconSize + gap + 2} 
                    y={y + 6} 
                    textAnchor="start" 
                    fill="#666" 
                    fontSize={10}
                >
                   {percentStr}
                </text>
            </>
        ) : (
            // Left Side: [Value] [Icon] [Percent] | (Anchor End)
            // Visually: 16 [Icon] (41%)
            // We build backwards from the anchor point (x + xOffset)
            <>
                {/* Percent (Rightmost) */}
                <text 
                    x={x + xOffset} 
                    y={y + 6} 
                    textAnchor="end" 
                    fill="#666" 
                    fontSize={10}
                >
                   {percentStr}
                </text>
                {/* Icon (Left of Percent) */}
                <image 
                    x={x + xOffset - percentWidth - gap - iconSize} 
                    y={y - 5} 
                    href={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} 
                    height={iconSize} 
                    width={iconSize}
                />
                {/* Value (Left of Icon) */}
                <text 
                    x={x + xOffset - percentWidth - gap - iconSize - 2} // Small gap to icon
                    y={y + 6} 
                    textAnchor="end" 
                    fill="#333" 
                    className="fill-foreground font-bold" 
                    fontSize={13}
                >
                   {valStr}
                </text>
            </>
        )}
      </g>
    );
  };

  if (isLoading) {
    return (
      <div className="h-full min-h-[400px] rounded-xl border bg-card p-6 shadow-sm flex flex-col">
        <div className="flex items-center justify-between mb-2">
            <Skeleton className="h-6 w-32 bg-slate-200 dark:bg-slate-700" />
            <Skeleton className="h-8 w-32 rounded-lg bg-slate-200 dark:bg-slate-700" />
        </div>
        <div className="flex-1 flex items-center justify-center">
             <Skeleton className="h-48 w-48 rounded-full border-4 border-card bg-slate-200 dark:bg-slate-700" />
        </div>
      </div>
    )
  }

  return (
    <div className="h-full min-h-[350px] rounded-xl border bg-card p-2 shadow-sm flex flex-col">
      <div className="flex items-center justify-between mb-2 px-2 pt-2">
        <h3 className="text-lg font-semibold">{title}</h3>
        <div className="flex bg-secondary/50 p-1 rounded-lg">
           <button
             onClick={() => setActiveTab('income')}
             className={cn(
               "px-3 py-1 text-xs font-medium rounded-md transition-all",
               activeTab === 'income' ? "bg-background shadow-sm text-primary" : "text-muted-foreground hover:text-foreground"
             )}
           >
             Income
           </button>
           <button
             onClick={() => setActiveTab('expense')}
             className={cn(
               "px-3 py-1 text-xs font-medium rounded-md transition-all",
               activeTab === 'expense' ? "bg-background shadow-sm text-primary" : "text-muted-foreground hover:text-foreground"
             )}
           >
             Expense
           </button>
        </div>
      </div>

      <div className="flex-1 w-full min-h-[300px] relative">
      {!data || data.length === 0 ? (
           <div className="absolute inset-0 flex flex-col items-center justify-center text-center gap-2 text-muted-foreground p-4">
             <p className="font-semibold">No {activeTab === 'income' ? 'Income' : 'Expense'} Data</p>
             <p className="text-sm max-w-[240px] mx-auto leading-relaxed">
                Tracking started <span className="font-medium text-foreground">Jan 17, 2026</span>.<br/>
                Audit not available prior.
             </p>
           </div>
        ) : (
        <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart margin={{ top: 20, right: 40, bottom: 20, left: 40 }}>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  dataKey="amount"
                  nameKey="source"
                  paddingAngle={3}
                  label={renderCustomLabel}
                  labelLine={false}
                  animationBegin={0}
                  animationDuration={1000}
                  animationEasing="ease-out"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} strokeWidth={0} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
        </>
        )}
      </div>

      {/* FOOTER TOTAL DISPLAY */}
      {data && data.length > 0 && (
          <div className="mt-2 pt-4 border-t flex items-center justify-between px-1">
              <span className="text-sm font-medium text-muted-foreground">
                  Total {activeTab === 'income' ? 'Earnings' : 'Expenses'}
              </span>
              <div className="flex items-center gap-1.5">
                  <span className="text-lg font-bold">
                      {totalValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  </span>
                  <img 
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} 
                      className="w-4 h-4 object-contain"
                      alt="Coins"
                  />
              </div>
          </div>
      )}
    </div>
  )
}
