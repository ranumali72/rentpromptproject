import type { NextApiRequest, NextApiResponse } from "next";
import { withPagesObservability } from "@/lib/observability/withObservability";
import { buildForwardHeaders } from "@/lib/activityForward";

const PAYLOAD_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL!;

async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { data } = req.query;
    
    if (!data || typeof data !== 'string') {
      return res.redirect('/sign-in?error=invalid_data');
    }

    const loginData = JSON.parse(decodeURIComponent(data));
    const { email, password, isNewUser, onboardingCompleted } = loginData;

    // Call Payload CMS login API
    const loginResponse = await fetch(`${PAYLOAD_URL}/api/users/login?depth=1`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...buildForwardHeaders(req, "oauth", { internal: true }) },
      body: JSON.stringify({ email, password }),
    });

    const loginResult = await loginResponse.json();

    if (!loginResponse.ok || !loginResult.token) {
      const message = loginResult?.message || loginResult?.errors?.[0]?.message || '';
      const errorUrl = message
        ? `/sign-in?error=login_failed&message=${encodeURIComponent(message)}`
        : '/sign-in?error=login_failed';
      return res.redirect(errorUrl);
    }

    // Set the JWT cookie
    const isProd = process.env.NODE_ENV === "production";
    res.setHeader(
      "Set-Cookie",
      `payload-token=${loginResult.token}; Path=/; HttpOnly; ${
        isProd ? "Secure; SameSite=None; Domain=.rentprompts.com;" : "SameSite=Lax;"
      } Max-Age=${60 * 60 * 24 * 3}`
    );

    // Determine redirect destination
    const rawCallbackUrl = req.cookies['next-auth.callback-url'] || req.cookies['__Secure-next-auth.callback-url'] || '/';
    // SECURITY: only redirect to a same-origin target. A cookie-supplied
    // absolute/protocol-relative URL would be an open redirect (phishing). Allow
    // relative paths (single leading "/") and same-site rentprompts/colabro hosts;
    // anything else falls back to "/".
    const isSafeCallback = (u: string): boolean => {
      if (typeof u !== 'string' || !u) return false;
      if (/^\/(?!\/)/.test(u) && !u.startsWith('/\\')) return true; // relative path
      try {
        const host = new URL(u).hostname.toLowerCase();
        return /(^|\.)(rentprompts\.(ai|com)|colabro\.ai)$/.test(host);
      } catch {
        return false;
      }
    };
    const callbackUrl = isSafeCallback(rawCallbackUrl) ? rawCallbackUrl : '/';
    // Prevent redirect loop to sign-in page
    const finalCallbackUrl = (callbackUrl.includes('/sign-in') || callbackUrl.includes('/sign-up')) ? '/' : callbackUrl;
    
    let redirectUrl = '/';
    
    if (isNewUser || !onboardingCompleted) {
      // New user OR user hasn't completed onboarding
      redirectUrl = `/onboarding/welcome?from=${encodeURIComponent(finalCallbackUrl)}`;
    } else {
      // Existing user with completed onboarding - go to callback URL or home
      redirectUrl = finalCallbackUrl;
    }

    return res.redirect(redirectUrl);
  } catch (error) {
    console.error("OAuth complete error:", error);
    return res.redirect('/sign-in?error=oauth_failed');
  }
}

export default withPagesObservability(handler, "/api/auth/oauth-complete")
