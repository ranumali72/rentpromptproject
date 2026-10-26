import type { NextApiRequest, NextApiResponse } from "next";
import { setAuthCookie, buildUserResponseData } from "@/lib/authCookie";
import { createIpRateLimiter, getClientIp } from "@/lib/ipRateLimit";
import { buildForwardHeaders } from "@/lib/activityForward";
import { withPagesObservability } from "@/lib/observability/withObservability";

const PAYLOAD_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL!;

const isLoginRateLimited = createIpRateLimiter(20, 5 * 60_000);

async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  const ip = getClientIp(req);
  if (isLoginRateLimited(ip)) {
    return res.status(429).json({
      success: false,
      message: "Too many login attempts. Please try again shortly.",
      errors: [{ message: "Too many login attempts. Please try again shortly." }],
    });
  }

  try {
    const body = req.body; // already parsed by Next.js

    const response = await fetch(`${PAYLOAD_URL}/api/users/login?depth=1`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-secret": process.env.INTERNAL_API_SECRET || "",
        ...buildForwardHeaders(req, "form"),
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok || !data.token) {
      const message = data?.message ?? data?.errors?.[0]?.message ?? "Login failed";
      
      // Prioritize account status errors — check before lockout to avoid substring collisions
      if (message.toLowerCase().includes('blocked') || message.toLowerCase().includes('suspended')) {
        return res.status(response.status).json({
          success: false,
          message,
          errors: [{ message }],
        });
      }

      // Handle lockout specifically
      if (message === 'Logged out due to too many failed attempts' || data.error === 'Locked' || message.includes('locked')) {
        return res.status(401).json({
          success: false,
          message: "User has been locked. Please contact admin.",
          errors: [{ message: "User has been locked. Please contact admin." }]
        });
      }

      // Check if user exists with a different provider
      try {
        const email = body.email;
        if (email) {
            const userCheckResponse = await fetch(`${PAYLOAD_URL}/api/users/get-by-email?email=${encodeURIComponent(email)}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    // Trusted server-to-server call — bypasses the backend's per-IP
                    // lookup limit so the login provider-hint lookup isn't 429'd.
                    "x-internal-secret": process.env.INTERNAL_API_SECRET || "",
                },
            });
            
            if (userCheckResponse.status === 404) {
                 return res.status(401).json({
                    success: false,
                    message: "Account does not exist, please signup",
                    errors: [{ message: "Account does not exist, please signup" }]
                  });
            }

            if (userCheckResponse.ok) {
                const userData = await userCheckResponse.json();
                const provider = userData.formattedUser?.authprovider; // Note: lowercase from getUserByEmail

                if (provider && provider !== 'email' && provider !== '') {
                     return res.status(401).json({
                        success: false,
                        message: `This email is registered with ${provider}. Please login with ${provider}.`,
                        errors: [{ message: `This email is registered with ${provider}. Please login with ${provider}.` }]
                      });
                }
            }
        }
      } catch (checkError) {
        console.error("Error checking user provider:", checkError);
        // Fall through to generic error
      }

      const errors = Array.isArray(data?.errors) && data.errors.length > 0
        ? data.errors
        : [{ message }];

      return res.status(response.status).json({
        success: false,
        message,
        errors,
      });
    }

    setAuthCookie(res, data.token);

    return res.status(200).json({
      success: true,
      message: "Signed in successfully",
      data: buildUserResponseData(data.user),
      token: data.token
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      errors: [{ message: "Internal server error" }],
    });
  }
}

export default withPagesObservability(handler, "/api/auth/login")
