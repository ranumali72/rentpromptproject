import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts'
import { Skeleton } from "@/components/ui/skeleton"

interface EarningsTrendChartProps {
  data: Array<{ date: string; amount: number }>
  isLoading: boolean
  dateRange?: '7d' | '30d' | '60d' | '90d' | '180d' | '365d' | 'all'
}

// Helper function to get human-readable date range label
const getDateRangeLabel = (dateRange?: string): string => {
  switch (dateRange) {
    case '7d': return 'Last 7 Days'
    case '30d': return 'Last 30 Days'
    case '60d': return 'Last 60 Days'
    case '90d': return 'Last 90 Days'
    case '180d': return 'Last 180 Days'
    case '365d': return 'Last 365 Days'
    case 'all': return 'All Time'
    default: return 'Selected Period'
  }
}

/** First day with tracked analytics data, as a calendar-day key (compared as a string, never as an instant). */
const TRACKING_START_DAY = '2026-01-17'

/**
 * Bucket keys from the server are CALENDAR keys in the viewer's zone: 'YYYY-MM-DD' (daily) or 'YYYY-MM' (monthly).
 * `new Date('2026-10-05')` parses as UTC midnight and shows the previous day west of UTC, so keys are split and
 * built as local calendar dates instead.
 */
export const parseBucketKey = (key: string): { date: Date; monthly: boolean } | null => {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(String(key || ''))
  if (!m) return null
  const y = Number(m[1])
  const mo = Number(m[2]) - 1
  const d = m[3] ? Number(m[3]) : 1
  return { date: new Date(y, mo, d), monthly: !m[3] }
}

/** True when the bucket lies entirely before tracking started (string compare on the key). */
export const isPreTrackingKey = (key: string): boolean =>
  /^\d{4}-\d{2}$/.test(key) ? key < TRACKING_START_DAY.slice(0, 7) : key < TRACKING_START_DAY

const formatBucketLabel = (key: string): string => {
  const p = parseBucketKey(key)
  if (!p) return String(key)
  return p.monthly
    ? p.date.toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
    : p.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

const formatBucketTick = (key: string): string => {
  const p = parseBucketKey(key)
  if (!p) return String(key)
  return p.monthly
    ? p.date.toLocaleDateString(undefined, { month: 'short', year: '2-digit' })
    : `${p.date.getDate()}/${p.date.getMonth() + 1}`
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const isPreTracking = isPreTrackingKey(String(label))

    return (
      <div className="bg-popover border text-popover-foreground shadow-md rounded-lg p-3 text-sm">
        <p className="font-semibold mb-1">{formatBucketLabel(String(label))}</p>
        <div className="flex items-center gap-2">
            <span className="text-muted-foreground">Earnings:</span>
            {isPreTracking ? (
                <span className="text-xs text-muted-foreground italic">Audit not available</span>
            ) : (
                <div className="flex items-center gap-1 font-medium text-purple-500">
                    {payload[0].value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    <img 
                        src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} 
                        alt="J"
                        className="w-4 h-4 object-contain"
                    />
                </div>
            )}
        </div>
      </div>
    )
  }
  return null
}

export const EarningsTrendChart = ({ data, isLoading, dateRange }: EarningsTrendChartProps) => {
  const dateLabel = getDateRangeLabel(dateRange)
  if (isLoading) {
    return (
        <div className="w-full rounded-xl border bg-card p-6 shadow-sm h-96">
            <Skeleton className="h-6 w-48 mb-6 bg-slate-200 dark:bg-slate-700" />
            <div className="flex h-72 gap-4">
                <div className="flex flex-col justify-between py-2 h-full">
                    <Skeleton className="h-3 w-8 bg-slate-200 dark:bg-slate-700" />
                    <Skeleton className="h-3 w-8 bg-slate-200 dark:bg-slate-700" />
                    <Skeleton className="h-3 w-8 bg-slate-200 dark:bg-slate-700" />
                    <Skeleton className="h-3 w-8 bg-slate-200 dark:bg-slate-700" />
                    <Skeleton className="h-3 w-8 bg-slate-200 dark:bg-slate-700" />
                </div>
                <div className="flex-1 flex items-end gap-2">
                     <Skeleton className="h-[20%] w-full rounded-t bg-slate-200 dark:bg-slate-700/50" />
                     <Skeleton className="h-[40%] w-full rounded-t bg-slate-200 dark:bg-slate-700/50" />
                     <Skeleton className="h-[60%] w-full rounded-t bg-slate-200 dark:bg-slate-700/50" />
                     <Skeleton className="h-[30%] w-full rounded-t bg-slate-200 dark:bg-slate-700/50" />
                     <Skeleton className="h-[80%] w-full rounded-t bg-slate-200 dark:bg-slate-700/50" />
                     <Skeleton className="h-[50%] w-full rounded-t bg-slate-200 dark:bg-slate-700/50" />
                </div>
            </div>
        </div>
    )
  }

  if (!data || data.length === 0) {
      return (
          <div className="h-80 rounded-xl border bg-card p-6 flex flex-col items-center justify-center text-center gap-2 text-muted-foreground">
              <p className="font-semibold">No Data Available for this Period</p>
              <p className="text-sm max-w-xs">
                  Data tracking started from <span className="font-medium text-foreground">Jan 17, 2026</span>.
                  <br/>
                  Before this date, detailed data audit is not available.
              </p>
          </div>
      )
  }

  const monthly = parseBucketKey(data[0]?.date)?.monthly ?? false

  return (
    <div className="w-full h-full rounded-xl border bg-card p-6 shadow-sm flex flex-col">
      <h3 className="text-lg font-semibold mb-6">{monthly ? 'Monthly' : 'Daily'} Earnings - {dateLabel}</h3>
      <div className="flex-1 w-full min-h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{
              top: 10,
              right: 10,
              left: -20, // Reduce left margin to maximize space
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
            <XAxis 
                dataKey="date" 
                tickFormatter={(str) => formatBucketTick(String(str))}
                tick={{fontSize: 11, fill: '#6b7280'}}
                tickLine={false}
                axisLine={false}
                minTickGap={30} // Prevent overcrowding
            />
            <YAxis 
                tick={{fontSize: 11, fill: '#6b7280'}}
                tickLine={false}
                axisLine={false}
                tickFormatter={(number) => `${number}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="amount" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorAmount)" activeDot={{ r: 6 }} strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
