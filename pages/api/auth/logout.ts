
import type { NextApiRequest, NextApiResponse } from "next";
import { withPagesObservability } from "@/lib/observability/withObservability";
import { buildForwardHeaders } from "@/lib/activityForward";

const PAYLOAD_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL!;

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {

    // The browser's cookie never reaches the backend from here, so forward the session as a JWT header:
    // otherwise the backend sees no user to sign out (and cannot record the sign-out).
    const token = req.cookies["payload-token"];
    const response = await fetch(`${PAYLOAD_URL}/api/users/logout?depth=0`, {
      method: "POST",
      credentials: 'include',
      headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `JWT ${token}` } : {}),
          ...buildForwardHeaders(req, "form", { internal: true }),
        },
    });

    // ✅ Set cookie
    const isProd = process.env.NODE_ENV === "production";

res.setHeader("Set-Cookie",
  `payload-token=; Path=/; HttpOnly; ${isProd ? "Secure; SameSite=None; Domain=.rentprompts.com;" : "SameSite=Lax;"} Max-Age=${60 * 60 * 24 * 3}`
);


    return res.status(200).json({ message: 'logout successful'});
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}

export default withPagesObservability(handler, "/api/auth/logout")
