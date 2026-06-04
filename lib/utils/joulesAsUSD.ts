const RATE = Number(process.env.NEXT_PUBLIC_USD_TO_JOULES_RATE) || 88

export function joulesAsUSD(joules: number | string | undefined | null): string | null {
  if (joules === undefined || joules === null || joules === 0 || joules === '0') return null
  const amount = typeof joules === 'string' ? parseFloat(joules) : joules
  if (isNaN(amount) || amount <= 0) return null
  const usd = (amount / RATE).toFixed(2)
  return `$${usd}`
}
