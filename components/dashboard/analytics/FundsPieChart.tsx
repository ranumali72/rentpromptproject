import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'

interface FundsPieChartProps {
  data: Array<{ source: string; amount: number }>
  isLoading: boolean
}

const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#6366f1']

export const FundsPieChart = ({ data, isLoading }: FundsPieChartProps) => {
  if (isLoading) {
    return <div className="h-80 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
  }

  if (!data || data.length === 0) {
      return (
          <div className="h-80 rounded-xl border bg-card p-6 flex items-center justify-center text-muted-foreground">
              No funds data available yet.
          </div>
      )
  }

  return (
    <div className="h-full rounded-xl border bg-card p-6 shadow-sm">
      <h3 className="text-lg font-semibold mb-6">Funds Breakdown</h3>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="amount"
              nameKey="source"
              label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                const RADIAN = Math.PI / 180;
                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                const x = cx + radius * Math.cos(-midAngle * RADIAN);
                const y = cy + radius * Math.sin(-midAngle * RADIAN);
                return percent > 0.05 ? (
                  <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                    {`${(percent * 100).toFixed(0)}%`}
                  </text>
                ) : null;
              }}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip 
              formatter={(value: number) => [`${value.toLocaleString(undefined, { maximumFractionDigits: 2 })} Joules`, 'Amount']}
            />
            <Legend formatter={(value) => <span className="capitalize">{value}</span>} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
