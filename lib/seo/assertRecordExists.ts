import { notFound } from "next/navigation";
import { cookies } from "next/headers";

// How long a bot-facing 404 check may delay the page. On timeout or a backend
// error the guard steps aside and lets the page decide, so a slow or flaky API
// can never turn a real page into a 404.
const GUARD_TIMEOUT_MS = 4000;

/**
 * Real HTTP 404s for detail routes.
 *
 * Every detail route has a loading.tsx, so the response starts streaming (HTTP
 * 200) before the page body has fetched its record. A `notFound()` thrown from
 * the page after that point cannot change the status — Next only appends a
 * noindex tag (see node_modules/next/dist/docs/.../loading.md, "Status Codes").
 * Search engines then report a soft 404. A segment layout renders *above* that
 * Suspense boundary, so calling this from the layout runs the existence check
 * before any byte is sent and the status becomes a true 404.
 *
 * Only anonymous visitors are checked: owners and admins can legitimately view
 * their own unapproved records, which the public lookup answers with 404, and
 * the page itself still handles those cases. Crawlers are never signed in.
 *
 * `path` is the same public lookup endpoint the page uses (already edge/Redis
 * cached by the backend for anonymous callers).
 */
export async function assertRecordExists(
  path: string,
  { missingStatuses = [404] }: { missingStatuses?: number[] } = {},
): Promise<void> {
  if ((await cookies()).get("payload-token")?.value) return;

  let status: number;
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(GUARD_TIMEOUT_MS),
    });
    status = res.status;
    // Only the status matters; don't download the body.
    await res.body?.cancel();
  } catch {
    return;
  }

  // Outside the try/catch on purpose: notFound() works by throwing.
  if (missingStatuses.includes(status)) notFound();
}
