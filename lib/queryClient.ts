import { QueryClient } from '@tanstack/react-query';

function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Avoids an immediate client-side refetch right after the SSR-rendered
        // data was fetched for the same request.
        staleTime: 60 * 1000,
      },
    },
  });
}

// A bare module-level `export const queryClient = new QueryClient()` would be
// a single instance shared by every concurrent request on the Node server —
// one user's cached data (e.g. the "me" query) could leak into another
// user's response. So the server always gets a fresh instance per call, while
// the browser reuses one singleton across re-renders/call sites (Providers'
// useState(() => getQueryClient()) and userStore.ts's direct calls both need
// to resolve to the SAME client for cache writes to actually be shared).
let browserQueryClient: QueryClient | undefined;

export function getQueryClient(): QueryClient {
  if (typeof window === 'undefined') {
    return makeQueryClient();
  }
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }
  return browserQueryClient;
}
