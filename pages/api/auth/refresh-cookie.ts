import type { NextApiRequest, NextApiResponse } from "next";
import { withPagesObservability } from "@/lib/observability/withObservability";

const PAYLOAD_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL!;

/**
 * Re-issues the payload-token cookie from a still-valid session.
 *
 * Why: JWT claims (user_name, profileImageUrl via saveToJWT) are baked in at
 * token-issue time. When new claims are added, sessions created earlier keep
 * their old claim-less token for up to 3 days, so SSR can't render the
 * avatar/name from the cookie. Payload's
 * refresh operation signs a fresh token from the CURRENT user doc (its JWT
 * strategy re-reads the DB), so one refresh upgrades the cookie in place.
 *
 * The cookie is set here (not by Payload) with the exact same attributes
 * login.ts / one-tap.ts use, so prod keeps the .rentprompts.com domain scope
 * and we never end up with two competing payload-token cookies.
 */
async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const token = req.cookies["payload-token"];
  if (!token) {
    return res.status(401).json({ success: false });
  }

  try {
    const response = await fetch(`${PAYLOAD_URL}/api/users/refresh-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        cookie: `payload-token=${token}`,
      },
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || !data?.refreshedToken) {
      return res.status(response.ok ? 500 : response.status).json({ success: false });
    }

    const isProd = process.env.NODE_ENV === "production";
    res.setHeader(
      "Set-Cookie",
      `payload-token=${data.refreshedToken}; Path=/; HttpOnly; ${
        isProd ? "Secure; SameSite=None; Domain=.rentprompts.com;" : "SameSite=Lax;"
      } Max-Age=${60 * 60 * 24 * 3}`
    );

    return res.status(200).json({ success: true });
  } catch {
    return res.status(500).json({ success: false });
  }
}

export default withPagesObservability(handler, "/api/auth/refresh-cookie")
