import { motion } from 'framer-motion'
import { ArrowUpRight, Trophy, AlertCircle } from 'lucide-react'

interface ProductPerformanceTableProps {
    products: Array<{
        id: string
        title: string
        earnings: number
        salesCount: number
    }>
    isLoading: boolean
}

export const ProductPerformanceTable = ({ products, isLoading }: ProductPerformanceTableProps) => {

    if (isLoading) {
        return <div className="h-64 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse w-full" />
    }

    if (!products || products.length === 0) {
        return (
            <div className="rounded-xl border bg-card text-card-foreground shadow-sm p-8 text-center flex flex-col items-center gap-2">
                <AlertCircle className="w-8 h-8 text-muted-foreground" />
                <h3 className="text-lg font-semibold">No Products Found</h3>
                <p className="text-muted-foreground text-sm">Start creating prompts or apps to see your performance metrics here.</p>
            </div>
        )
    }

    // Find top performer
    const topPerformer = products[0]

    return (
        <div className="space-y-6">
            {/* Highlights */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                 <div className="rounded-xl border bg-gradient-to-br from-yellow-500/10 to-orange-500/10 p-6 flex items-start gap-4">
                    <div className="p-3 bg-yellow-500/20 rounded-lg text-yellow-600">
                        <Trophy className="w-6 h-6" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Top Performing Asset</p>
                        <h4 className="text-lg font-bold mt-1 line-clamp-1" title={topPerformer.title}>{topPerformer.title}</h4>
                        <div className="flex items-center gap-2 text-sm mt-1 text-green-600">
                            <span className="font-semibold flex items-center">
                                <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3 h-3 mr-1" />
                                {topPerformer.earnings.toLocaleString()}
                            </span>
                             • {topPerformer.salesCount} Sales
                        </div>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
                <div className="p-6 border-b">
                    <h3 className="text-lg font-semibold">Product Performance</h3>
                    <p className="text-sm text-muted-foreground">Detailed breakdown of your asset earnings.</p>
                </div>
                <div className="relative w-full overflow-auto">
                    <table className="w-full caption-bottom text-sm text-left">
                        <thead className="[&_tr]:border-b bg-muted/30">
                            <tr className="border-b transition-colors hover:bg-muted/50">
                                <th className="h-12 px-6 align-middle font-medium text-muted-foreground w-[50%]">Product Name</th>
                                <th className="h-12 px-6 align-middle font-medium text-muted-foreground text-right">Sales Count</th>
                                <th className="h-12 px-6 align-middle font-medium text-muted-foreground text-right">Total Earnings</th>
                            </tr>
                        </thead>
                        <tbody className="[&_tr:last-child]:border-0">
                            {products.map((product) => (
                                <tr key={product.id} className="border-b transition-colors hover:bg-muted/50">
                                    <td className="p-6 align-middle font-medium">{product.title}</td>
                                    <td className="p-6 align-middle text-right">{product.salesCount}</td>
                                    <td className="p-6 align-middle text-right">
                                        <div className="flex items-center justify-end gap-1 font-semibold text-green-600 dark:text-green-400">
                                            <img src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} className="w-3 h-3" />
                                            {product.earnings.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
