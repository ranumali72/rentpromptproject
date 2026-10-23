/**
 * Where a route lives. The health pipeline keys Next.js traffic with an internal `/web` prefix so it can't collide
 * with a same-path Payload route; it is not part of the URL. Mirrors `describeErrorSource` in payload-backend
 * (src/lib/observability/errorSource.ts) so rows the API doesn't enrich (endpoint tables, alerts) read the same way.
 */
export type RouteSource = 'backend-api' | 'frontend-api' | 'frontend-page' | 'browser'

export interface RouteSourceInfo {
  source: RouteSource
  /** Short badge text. */
  label: string
  /** The route without the internal `/web` marker. */
  displayRoute: string
  repo: 'payload-backend' | 'rent-prompts-app'
}

export function stripWebPrefix(route: string): string {
  if (route === '/web') return '/'
  return route.startsWith('/web/') ? route.slice(4) : route
}

export function describeRoute(route: string, method?: string): RouteSourceInfo {
  const displayRoute = stripWebPrefix(route)
  if (method === 'BROWSER') return { source: 'browser', label: 'Browser', displayRoute, repo: 'rent-prompts-app' }
  if (route === '/web' || route.startsWith('/web/')) {
    return displayRoute === '/api' || displayRoute.startsWith('/api/')
      ? { source: 'frontend-api', label: 'Frontend API', displayRoute, repo: 'rent-prompts-app' }
      : { source: 'frontend-page', label: 'Frontend page', displayRoute, repo: 'rent-prompts-app' }
  }
  return { source: 'backend-api', label: 'Backend API', displayRoute, repo: 'payload-backend' }
}
