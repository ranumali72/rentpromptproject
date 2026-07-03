import { cache } from "react";
import { User } from "../server/payload-types";
import { ReadonlyRequestCookies } from "next/dist/server/web/spec-extension/adapters/request-cookies";
import { NextRequest } from "next/server";

// React cache() deduplicates identical calls within the same server request.
// layout.tsx and page.tsx both call getServerSideUser — with this wrapper
// the second call returns the already-resolved result at zero cost.
const fetchUserByToken = cache(async (token: string) => {
  const meRes = await fetch(
    `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
      // Never let Next's Data Cache (force-cache by default in Next 13) persist this
      // per-user PII response — it must be re-fetched per request so one user's profile
      // can never be served to another / to a logged-out visitor.
      cache: "no-store",
    }
  );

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
    return { status: 401, message: "Authentication token missing" };
  }
  return fetchUserByToken(token);
};
