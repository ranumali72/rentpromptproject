import type { NextApiRequest, NextApiResponse } from "next";
import { setAuthCookie, buildUserResponseData } from "@/lib/authCookie";
import { createIpRateLimiter, getClientIp } from "@/lib/ipRateLimit";
import { buildForwardHeaders } from "@/lib/activityForward";
import { withPagesObservability } from "@/lib/observability/withObservability";

const PAYLOAD_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL!;

// Protects against bot mass-signup/spam (10 signups / 10 min / IP).
const isSignupRateLimited = createIpRateLimiter(10, 10 * 60_000);

async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  const ip = getClientIp(req);
  if (isSignupRateLimited(ip)) {
    return res.status(429).json({
      success: false,
      message: "Too many signup attempts. Please try again shortly.",
    });
  }

  try {
    // SECURITY: this request carries x-internal-secret, which lets the backend accept
    // privileged fields (role, coinBalance, isVerified). Forward only an explicit
    // allowlist — never the raw client body, or anyone could sign up as admin.
    const { email, password, user_name, referredBy } = req.body ?? {};
    const safeBody = {
      email: typeof email === "string" ? email : undefined,
      password: typeof password === "string" ? password : undefined,
      user_name: typeof user_name === "string" ? user_name : undefined,
      referredBy: typeof referredBy === "string" ? referredBy : undefined,
    };

    const response = await fetch(`${PAYLOAD_URL}/api/users/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-secret": process.env.INTERNAL_API_SECRET || "",
        ...buildForwardHeaders(req, "form"),
      },
      body: JSON.stringify(safeBody),
    });

    const data = await response.json();

    if (!response.ok || !data.token) {
      return res.status(response.status).json({
        success: false,
        message: data?.message || "Sign up failed.",
      });
    }

    setAuthCookie(res, data.token);

    return res.status(200).json({
      success: true,
      message: data.message || "Account created successfully.",
      data: buildUserResponseData(data.user),
      token: data.token,
    });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}

export default withPagesObservability(handler, "/api/auth/signup")
