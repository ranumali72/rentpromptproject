import { cn } from '@/lib/utils'
import { describeRoute, type RouteSource } from './routeSource'

const STYLE: Record<RouteSource, string> = {
  'backend-api': 'border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400',
  'frontend-api': 'border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400',
  'frontend-page': 'border-violet-500/30 bg-violet-500/10 text-violet-600 dark:text-violet-400',
  browser: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400',
}

const HINT: Record<RouteSource, string> = {
  'backend-api': 'Payload API — code is in payload-backend',
  'frontend-api': 'Next.js server route — code is in rent-prompts-app',
  'frontend-page': 'Next.js page rendered on the server — code is in rent-prompts-app',
  browser: "JavaScript error in the visitor's browser — code is in rent-prompts-app",
}

/** Says which system a route belongs to, so "/web/…" never has to be decoded by the reader. */
export function RouteSourceBadge({ route, method, className }: { route: string; method?: string; className?: string }) {
  const info = describeRoute(route, method)
  return (
    <span
      title={HINT[info.source]}
      className={cn('inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-medium leading-none', STYLE[info.source], className)}
    >
      {info.label}
    </span>
  )
}
