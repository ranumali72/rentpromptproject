import { reportApiMetric } from './reportMetric'

type AppRouteHandler = (request: Request, ...args: any[]) => Promise<Response> | Response

/**
 * Wrap an App Router route handler (the `GET`/`POST`/... export of a
 * `route.ts` file) so every request through it is reported to the backend's
 * Health dashboard. The response is returned completely unchanged — this
 * only observes, exactly like the backend's `withRestObservability`.
 *
 * Route label is derived from the request's own URL, not hand-passed — every
 * wrapped route here is a static path (no `[param]` segments), so there's no
 * cardinality risk in doing so, and it stays correct if the file ever moves.
 */
export function withObservability(handler: AppRouteHandler, method: string): AppRouteHandler {
  return async (request: Request, ...args: any[]) => {
    const startedAt = Date.now()
    let route = '/unknown'
    try {
      route = new URL(request.url).pathname
    } catch {
      // Malformed URL — keep the fallback, still report something.
    }

    try {
      const response = await handler(request, ...args)

      // A streaming response (e.g. an AI generation route piping tokens back
      // via toDataStreamResponse()) resolves `handler(...)` as soon as
      // headers are sent, not once the body finishes — reporting success
      // right here would mark a request "200 OK" even if the provider call
      // fails midway through streaming. Tee the body: one branch goes to the
      // client untouched, the other is drained in the background purely to
      // learn whether the stream actually completed or errored, and the
      // metric is reported only once that's known.
      if (response?.body) {
        const [clientBody, monitorBody] = response.body.tee()
        void (async () => {
          try {
            const reader = monitorBody.getReader()
            // eslint-disable-next-line no-constant-condition
            while (true) {
              const { done } = await reader.read()
              if (done) break
            }
            reportApiMetric({
              route,
              method,
              status: response.status,
              durationMs: Date.now() - startedAt,
            })
          } catch (streamError) {
            reportApiMetric({
              route,
              method,
              status: 500,
              durationMs: Date.now() - startedAt,
              errorMessage: streamError instanceof Error ? streamError.message : String(streamError),
            })
          }
        })()
        return new Response(clientBody, {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
        })
      }

      reportApiMetric({
        route,
        method,
        status: response?.status ?? 200,
        durationMs: Date.now() - startedAt,
      })
      return response
    } catch (error) {
      reportApiMetric({
        route,
        method,
        status: 500,
        durationMs: Date.now() - startedAt,
        errorMessage: error instanceof Error ? error.message : String(error),
      })
      throw error
    }
  }
}

type PagesHandler = (req: any, res: any) => unknown | Promise<unknown>

/**
 * Wrap a Pages Router API handler (`pages/api/*.ts`'s default export). Unlike
 * the App Router shape above, a Pages handler doesn't return a Response — it
 * mutates `res` and its status is only reliably readable once the handler's
 * own promise has settled, hence the `finally` here rather than reading it
 * off a return value.
 *
 * `routeLabel` is a fixed string per call site (not derived from `req.url`)
 * deliberately: `[...nextauth].ts` alone would otherwise fan out into one
 * metric series per OAuth callback path, and every other route here is a
 * static file anyway, so there is nothing dynamic worth capturing from the
 * real URL.
 */
export function withPagesObservability(handler: PagesHandler, routeLabel: string): PagesHandler {
  return async (req: any, res: any) => {
    const startedAt = Date.now()
    let caughtError: unknown
    try {
      return await handler(req, res)
    } catch (error) {
      caughtError = error
      throw error
    } finally {
      const status =
        typeof res?.statusCode === 'number' && res.statusCode > 0
          ? res.statusCode
          : caughtError
            ? 500
            : 200
      reportApiMetric({
        route: routeLabel,
        method: typeof req?.method === 'string' ? req.method : 'GET',
        status,
        durationMs: Date.now() - startedAt,
        errorMessage: caughtError instanceof Error ? caughtError.message : undefined,
      })
    }
  }
}
