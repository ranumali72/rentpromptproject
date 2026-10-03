'use client'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EmptyState, fmtCompact, fmtFull, PALETTE, STATUS_COLORS } from './ui'

const AXIS = { fontSize: 11, fill: 'hsl(var(--muted-foreground))' }
const GRID = 'hsl(var(--border))'

const TooltipBox = ({ title, rows }: { title?: string; rows: { label: string; value: string; color?: string }[] }) => (
  <div className="rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg">
    {title && <p className="mb-1.5 font-semibold">{title}</p>}
    <div className="space-y-1">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center justify-between gap-6">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            {r.color && <span className="h-2 w-2 rounded-full" style={{ background: r.color }} />}
            {r.label}
          </span>
          <span className="font-semibold tabular-nums">{r.value}</span>
        </div>
      ))}
    </div>
  </div>
)

// ───────────────────────── Time series ─────────────────────────

export interface TrendSeries {
  key: string
  label: string
  color: string
}

const tickLabel = (date: string, granularity: 'day' | 'month') => {
  const d = new Date(granularity === 'month' ? `${date}-01T00:00:00Z` : `${date}T00:00:00Z`)
  return granularity === 'month'
    ? d.toLocaleDateString(undefined, { month: 'short', year: '2-digit', timeZone: 'UTC' })
    : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })
}

export function TrendChart({
  points,
  granularity,
  series,
  height = 260,
}: {
  points?: Record<string, any>[]
  granularity: 'day' | 'month'
  series: TrendSeries[]
  height?: number
}) {
  if (!points || points.length === 0) return <EmptyState text="No activity in this period" className="h-[200px]" />
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <defs>
            {series.map((s) => (
              <linearGradient key={s.key} id={`trend-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={0.35} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
          <XAxis
            dataKey="date"
            tick={AXIS}
            tickLine={false}
            axisLine={false}
            minTickGap={24}
            tickFormatter={(v) => tickLabel(v, granularity)}
          />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} width={44} tickFormatter={(v) => fmtCompact(v)} allowDecimals={false} />
          <Tooltip
            cursor={{ stroke: GRID }}
            content={({ active, payload, label }: any) =>
              active && payload?.length ? (
                <TooltipBox
                  title={tickLabel(String(label), granularity)}
                  rows={payload.map((p: any) => ({
                    label: p.name,
                    value: fmtFull(p.value, 2),
                    color: p.color,
                  }))}
                />
              ) : null
            }
          />
          {series.map((s) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              fill={`url(#trend-${s.key})`}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

// ───────────────────────── Donut ─────────────────────────

export interface Slice {
  name: string
  value: number
  color?: string
}

export function DonutChart({
  data,
  centerValue,
  centerLabel,
  height = 220,
}: {
  data: Slice[]
  centerValue?: string
  centerLabel?: string
  height?: number
}) {
  const rows = data.filter((d) => d.value > 0).map((d, i) => ({ ...d, color: d.color ?? PALETTE[i % PALETTE.length] }))
  const total = rows.reduce((a, r) => a + r.value, 0)
  if (rows.length === 0) return <EmptyState text="No data for this period" className="h-[200px]" />
  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row">
      <div className="relative shrink-0" style={{ height, width: height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={2} strokeWidth={0}>
              {rows.map((r) => (
                <Cell key={r.name} fill={r.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }: any) =>
                active && payload?.length ? (
                  <TooltipBox
                    rows={[
                      {
                        label: payload[0].name,
                        value: `${fmtFull(payload[0].value, 2)} (${Math.round((payload[0].value / total) * 100)}%)`,
                        color: payload[0].payload.color,
                      },
                    ]}
                  />
                ) : null
              }
            />
          </PieChart>
        </ResponsiveContainer>
        {(centerValue || centerLabel) && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-bold tabular-nums">{centerValue}</span>
            <span className="text-[11px] text-muted-foreground">{centerLabel}</span>
          </div>
        )}
      </div>
      <ul className="w-full min-w-0 flex-1 space-y-1.5 text-sm">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: r.color }} />
              <span className="truncate text-muted-foreground" title={r.name}>
                {r.name}
              </span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums">
              {fmtCompact(r.value)}
              <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">{Math.round((r.value / total) * 100)}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ───────────────────────── Horizontal bars ─────────────────────────

export function HBarChart({
  data,
  color = '#6366f1',
  valueLabel = 'Value',
  height,
}: {
  data: { name: string; value: number }[]
  color?: string
  valueLabel?: string
  height?: number
}) {
  if (!data || data.length === 0) return <EmptyState className="h-[160px]" />
  const h = height ?? Math.max(160, data.length * 34 + 16)
  return (
    <div style={{ height: h }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
          <XAxis type="number" tick={AXIS} tickLine={false} axisLine={false} tickFormatter={(v) => fmtCompact(v)} />
          <YAxis type="category" dataKey="name" tick={AXIS} tickLine={false} axisLine={false} width={104} interval={0} />
          <Tooltip
            cursor={{ fill: 'hsl(var(--muted) / 0.5)' }}
            content={({ active, payload }: any) =>
              active && payload?.length ? (
                <TooltipBox title={payload[0].payload.name} rows={[{ label: valueLabel, value: fmtFull(payload[0].value, 2), color }]} />
              ) : null
            }
          />
          <Bar dataKey="value" fill={color} radius={[0, 4, 4, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ───────────────────────── Stacked status bars (inventory health) ─────────────────────────

export interface StatusRow {
  name: string
  approved: number
  pending: number
  denied: number
  completed?: number
  expired?: number
}

const STATUS_SERIES = [
  { key: 'approved', label: 'Live / approved', color: STATUS_COLORS.approved },
  { key: 'pending', label: 'Pending', color: STATUS_COLORS.pending },
  { key: 'denied', label: 'Rejected', color: STATUS_COLORS.denied },
  { key: 'completed', label: 'Completed', color: STATUS_COLORS.completed },
  { key: 'expired', label: 'Expired', color: STATUS_COLORS.expired },
] as const

export function StatusStackedBars({ rows, height }: { rows: StatusRow[]; height?: number }) {
  if (!rows || rows.length === 0) return <EmptyState className="h-[160px]" />
  const used = STATUS_SERIES.filter((s) => rows.some((r) => ((r as any)[s.key] ?? 0) > 0))
  const h = height ?? Math.max(220, rows.length * 36 + 40)
  return (
    <div style={{ height: h }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} horizontal={false} />
          <XAxis type="number" tick={AXIS} tickLine={false} axisLine={false} tickFormatter={(v) => fmtCompact(v)} />
          <YAxis type="category" dataKey="name" tick={AXIS} tickLine={false} axisLine={false} width={96} interval={0} />
          <Tooltip
            cursor={{ fill: 'hsl(var(--muted) / 0.5)' }}
            content={({ active, payload }: any) =>
              active && payload?.length ? (
                <TooltipBox
                  title={payload[0].payload.name}
                  rows={payload.map((p: any) => ({ label: p.name, value: fmtFull(p.value, 0), color: p.color }))}
                />
              ) : null
            }
          />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
          {used.map((s, i) => (
            <Bar
              key={s.key}
              dataKey={s.key}
              name={s.label}
              stackId="s"
              fill={s.color}
              maxBarSize={18}
              radius={i === used.length - 1 ? [0, 4, 4, 0] : 0}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// ───────────────────────── Vertical bars (traffic / channels) ─────────────────────────

export function ColumnChart({ data, color = '#6366f1', height = 220 }: { data: { name: string; value: number }[]; color?: string; height?: number }) {
  if (!data || data.every((d) => !d.value)) return <EmptyState className="h-[160px]" />
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
          <XAxis dataKey="name" tick={AXIS} tickLine={false} axisLine={false} interval={0} angle={-35} textAnchor="end" height={64} />
          <YAxis tick={AXIS} tickLine={false} axisLine={false} width={44} tickFormatter={(v) => fmtCompact(v)} allowDecimals={false} />
          <Tooltip
            cursor={{ fill: 'hsl(var(--muted) / 0.5)' }}
            content={({ active, payload }: any) =>
              active && payload?.length ? (
                <TooltipBox title={payload[0].payload.name} rows={[{ label: 'Count', value: fmtFull(payload[0].value, 0), color }]} />
              ) : null
            }
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={36}>
            {data.map((d, i) => (
              <Cell key={d.name} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
