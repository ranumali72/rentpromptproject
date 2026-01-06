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
  const [activeIndex, setActiveIndex] = useState(0)

  // Sort data descending to put small slices at the end to minimize overlap issues
  const rawData = activeTab === 'income' ? incomeData : expenseData
  const data = [...(rawData || [])].sort((a,b) => b.amount - a.amount)
  
  const colors = activeTab === 'income' ? COLORS_INCOME : COLORS_EXPENSE
  const title = activeTab === 'income' ? 'Funds Breakdown' : 'Expense Breakdown'

  const onPieEnter = (_: any, index: number) => {
    setActiveIndex(index);
  };

  // Custom Label with better positioning logic
  const renderCustomLabel = (props: any) => {
    const { cx, cy, midAngle, innerRadius, outerRadius, percent, index, value, payload } = props;
    const RADIAN = Math.PI / 180;
    
    // Push label out significantly to avoid clutter
    const radius = outerRadius + 45; 
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    
    // Anchor text based on side
    const xOffset = x > cx ? 10 : -10;
    const textAnchor = x > cx ? 'start' : 'end';
    
    // Hide tiny slices labels (cleaner look)
    if (percent < 0.05) return null;

    const valStr = value.toLocaleString(undefined, { maximumFractionDigits: 1 });
    const valWidth = valStr.length * 8; // Approx width per char for font-size 13

    return (
      <g>
        {/* Connector Line */}
        <path d={`M${cx + outerRadius * Math.cos(-midAngle * RADIAN)},${cy + outerRadius * Math.sin(-midAngle * RADIAN)}L${x},${y}`} stroke={colors[index % colors.length]} fill="none" opacity={0.6} />
        
        {/* Text Group */}
        <text x={x + xOffset} y={y - 14} textAnchor={textAnchor} fill="#888" fontSize={11} className="font-medium uppercase tracking-wider">
             {payload.source === 'rapps' ? 'AI Apps' : 
              payload.source === 'gen_cost' ? 'AI Gen' : 
              payload.source === 'usage_cost' ? 'Assets' :
              payload.source.replace('_', ' ')}
        </text>

        {/* Value with Image - Aligned nicely */}
        <image 
            x={x + xOffset + (x > cx ? valWidth + 4 : -16)} // Adjust image position based on side
            y={y - 5} 
            href={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} 
            height="14" 
            width="14"
        />
        <text 
            x={x + xOffset + (x > cx ? 0 : -20)} // Text after or before image
            y={y + 6} 
            textAnchor={textAnchor} 
            fill="#333" 
            className="fill-foreground font-bold" 
            fontSize={13}
        >
           {valStr}
        </text>
        
        {/* Percentage */}
        <text x={x + xOffset} y={y + 20} textAnchor={textAnchor} fill="#666" fontSize={10}>
           {`(${(percent * 100).toFixed(0)}%)`}
        </text>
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
    <div className="h-full min-h-[400px] rounded-xl border bg-card p-6 shadow-sm flex flex-col">
      <div className="flex items-center justify-between mb-2">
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

      <div className="flex-1 w-full min-h-[300px] -ml-4">
      {!data || data.length === 0 ? (
           <div className="h-full flex flex-col items-center justify-center text-center gap-2 text-muted-foreground">
             <p className="font-semibold">No {activeTab === 'income' ? 'Income' : 'Expense'} Data</p>
             <p className="text-sm max-w-[200px]">
                Tracking started <span className="font-medium text-foreground">Jan 1, 2026</span>.
                Audit not available prior.
             </p>
           </div>
        ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart margin={{ top: 20, right: 40, bottom: 20, left: 40 }}>
            <Pie
              activeIndex={activeIndex}
              activeShape={renderActiveShape}
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              dataKey="amount"
              nameKey="source"
              onMouseEnter={onPieEnter}
              paddingAngle={3}
              label={renderCustomLabel}
              labelLine={false}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} strokeWidth={0} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
