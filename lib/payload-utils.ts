import { cache } from "react";
import { User } from "../server/payload-types";
import { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import { NextRequest } from "next/server";

// Upper bound on the meapi round-trip. Authenticated backend calls currently take
// ~5s for users with real history (Users has no auth.depth, so Payload populates
// every relationship two levels deep per request), so this is a hang guard, not a
// latency budget — it must stay above that or heavy accounts render logged out.
const MEAPI_TIMEOUT_MS = 10_000;

// React cache() deduplicates identical calls within the same server request.
// layout.tsx and page.tsx both call getServerSideUser — with this wrapper
// the second call returns the already-resolved result at zero cost.
const fetchUserByToken = cache(async (token: string) => {
  let meRes: Response;
  try {
    meRes = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        // Never let Next's Data Cache (force-cache by default in Next 13) persist this
        // per-user PII response — it must be re-fetched per request so one user's profile
        // can never be served to another / to a logged-out visitor.
        cache: "no-store",
        signal: AbortSignal.timeout(MEAPI_TIMEOUT_MS),
      }
    );
  } catch (err) {
    // A network error or timeout used to reject straight out of the page's server
    // component, replacing the whole page with app/error.tsx ("Something went
    // wrong"). Treat it like the existing non-JSON/5xx path instead: render with no
    // server user and let UserContext's client-side fetch fill it in.
    console.error("meapi request failed:", (err as Error)?.message);
    return { status: 503, message: "Failed to fetch user data", user: null };
  }

  if (meRes.status === 401) {
    return { status: 401, message: "Unauthorized: Session expired", user: null };
  }

  try {
    const data = await meRes.json();
    const user = data.data as User;
    return { status: 200, user };
  } catch {
    console.error("Failed to parse user data JSON. Status:", meRes.status);
    return { status: meRes.status, message: "Failed to fetch user data", user: null };
  }
});

export const getServerSideUser = async (
  cookies: NextRequest["cookies"] | ReadonlyRequestCookies
) => {
  const token = cookies.get("payload-token")?.value;
  if (!token) {
    return { status: 401, message: "Authentication token missing", user: null };
  }
  return fetchUserByToken(token);
};
