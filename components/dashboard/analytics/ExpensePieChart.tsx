import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'

interface ExpensePieChartProps {
  data: Array<{ source: string; amount: number }>
  isLoading: boolean
}

// Red/Orange/Amber palette for expenses
const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16']

export const ExpensePieChart = ({ data, isLoading }: ExpensePieChartProps) => {
  if (isLoading) {
    return <div className="h-80 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
  }

  if (!data || data.length === 0) {
      return (
          <div className="h-80 rounded-xl border bg-card p-6 flex items-center justify-center text-muted-foreground">
              No expense data available yet.
          </div>
      )
  }

  // Helper to get formatted labels (same as before)
  const getLabel = (source: string) => {
    switch(source) {
        case 'ai_games': return 'AI Games';
        case 'gen_cost': return 'AI Gen';
        case 'usage_cost': return 'Assets';
        case 'purchase': return 'Storage';
        case 'bounty_reward': return 'Bounties';
        case 'bounty_fee': return 'Fees';
        default: return source.replace('_', ' ');
    }
}

  return (
    <div className="h-full rounded-xl border bg-card p-6 shadow-sm">
      <h3 className="text-lg font-semibold mb-6">Expense Breakdown</h3>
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
              formatter={(value: number) => [`${value.toLocaleString(undefined, { maximumFractionDigits: 2 })} Coins`, 'Amount']}
            />
            <Legend formatter={(value) => <span className="capitalize">{getLabel(String(value))}</span>} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
