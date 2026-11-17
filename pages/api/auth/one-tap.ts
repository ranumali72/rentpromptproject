import type { NextApiRequest, NextApiResponse } from 'next';
import { OAuth2Client } from 'google-auth-library';
import { withPagesObservability } from '@/lib/observability/withObservability';
import { buildForwardHeaders } from '@/lib/activityForward';

const PAYLOAD_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL!;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID!;

const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

// ─── Verify Google's GSI credential (JWT) server-side ───────────────────────
// Uses google-auth-library to validate the RS256 signature against Google's
// public keys and check the audience (client_id). Never trust the payload
// before this verification passes.
async function verifyGoogleJwt(token: string): Promise<{
  sub: string;
  email: string;
  name?: string;
  picture?: string;
}> {
  const ticket = await googleClient.verifyIdToken({
    idToken: token,
    audience: GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();
  if (!payload || !payload.sub || !payload.email) {
    throw new Error('Missing required fields in verified JWT payload');
  }
  return {
    sub: payload.sub,
    email: payload.email,
    name: payload.name,
    picture: payload.picture,
  };
}

// ─── Build the HttpOnly payload-token cookie ──────────────────────────────────
function buildCookie(token: string): string {
  const isProd = process.env.NODE_ENV === 'production';
  return `payload-token=${token}; Path=/; HttpOnly; ${
    isProd ? 'Secure; SameSite=None; Domain=.rentprompts.com;' : 'SameSite=Lax;'
  } Max-Age=${60 * 60 * 24 * 3}`;
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { credential } = req.body ?? {};
  if (!credential || typeof credential !== 'string') {
    return res.status(400).json({ error: 'Missing credential' });
  }

  // 1️⃣  Verify Google JWT — cryptographically validate signature + audience
  let googleUser: { sub: string; email: string; name?: string; picture?: string };
  try {
    googleUser = await verifyGoogleJwt(credential);
  } catch {
    return res.status(400).json({ error: 'Invalid or expired Google credential' });
  }

  const { sub: providerId, email, name, picture } = googleUser;
  // providerId (Google's stable "sub") is used as the Payload password for OAuth
  // users — same pattern that [...nextauth].ts uses with providerAccountId.
  const oauthPassword = providerId;
  const referralCode = req.cookies?.referralCode ?? '';

  // 2️⃣  Check if user already exists in Payload CMS
  let existingUser: any = null;
  try {
    const checkRes = await fetch(
      `${PAYLOAD_URL}/api/users/get-by-email?email=${encodeURIComponent(email)}`,
      {
        headers: {
          'Content-Type': 'application/json',
          // Trusted server-to-server call — bypasses the backend's per-IP
          // lookup limit so high login volume isn't 429'd into duplicate accounts.
          'x-internal-secret': process.env.INTERNAL_API_SECRET || '',
        },
      },
    );

    if (checkRes.ok) {
      const checkData = await checkRes.json();
      existingUser = checkData.formattedUser ?? null;
    } else if (checkRes.status !== 404) {
      console.error('[one-tap] Account lookup failed:', checkRes.status);
      // 429 stays 429; anything else is an upstream (backend) failure, not ours.
      return res.status(checkRes.status === 429 ? 429 : 502).json({ error: 'Failed to look up account' });
    }
  } catch (err) {
    console.error('[one-tap] Account lookup unreachable:', err);
    return res.status(502).json({ error: 'Failed to look up account' });
  }

  let isNewUser = false;

  if (existingUser) {
    // 3️⃣a  User exists — check provider compatibility (mirrors [...nextauth].ts logic)
    const existingProvider: string = existingUser.authprovider || 'email';

    if (existingProvider === 'email' || existingProvider === '') {
      return res.status(409).json({
        success: false,
        authMethod: 'email',
        message: 'An account already exists with this email using email & password. Please sign in.',
      });
    }

    if (existingProvider !== 'google') {
      return res.status(409).json({
        success: false,
        authMethod: existingProvider,
        message: `This email is linked to ${existingProvider}. Please use ${existingProvider} to sign in.`,
      });
    }
    // Same Google provider → fall through to login
  } else {
    // 3️⃣b  New user — create in Payload (same fields as [...nextauth].ts)
    isNewUser = true;
    try {
      const createRes = await fetch(`${PAYLOAD_URL}/api/users?depth=0`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // Trusted server-to-server call — required so the backend's
          // create-time field guard (added for the Users.ts mass-assignment
          // fix) lets this OAuth signup set role/coinBalance/isVerified.
          // Without this header those fields silently strip to their safe
          // defaults (coinBalance:0, role:'user', isVerified:false), which
          // would drop the 10-coin welcome bonus for every OAuth signup.
          'x-internal-secret': process.env.INTERNAL_API_SECRET || '',
          ...buildForwardHeaders(req, 'one_tap'),
        },
        body: JSON.stringify({
          email,
          password: oauthPassword,
          role: 'user',
          coinBalance: 10,
          _verified: true,
          _verificationToken: null,
          user_name: name || email.split('@')[0],
          AuthProvider: 'google',
          isVerified: true,
          onboardingCompleted: false,
          externalProfileImage: picture ?? null,
          referralCookieValue: referralCode,
          products: [],
          product_files: [],
          purchases: [],
          rappsPurchases: [],
          bounties: [],
        }),
      });

      if (!createRes.ok) {
        // Previously every failure here was reported as our own 500. A 4xx from the
        // backend (validation, duplicate email from a double-fired One Tap prompt, …)
        // is a client-side condition; a 5xx is an upstream failure (502).
        const detail = await createRes.json().catch(() => null);
        const message =
          detail?.errors?.[0]?.message || detail?.message || 'Failed to create account';
        console.error('[one-tap] Account creation failed:', createRes.status, message);
        const status = createRes.status >= 500 ? 502 : createRes.status;
        // Response body unchanged (the client toasts `error`); only the status is corrected.
        return res.status(status).json({ error: 'Failed to create account' });
      }
    } catch (err) {
      console.error('[one-tap] Account creation unreachable:', err);
      return res.status(502).json({ error: 'Failed to create account' });
    }
  }

  // 4️⃣  Log in via Payload's standard login endpoint
  let loginResult: any;
  try {
    // depth=0: the response below reads only scalar fields, so populating every
    // relationship (purchases, rapps, followers, media …) one level deep was pure cost.
    const loginRes = await fetch(`${PAYLOAD_URL}/api/users/login?depth=0`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...buildForwardHeaders(req, 'one_tap', { internal: true }) },
      body: JSON.stringify({ email, password: oauthPassword }),
    });
    loginResult = await loginRes.json();

    if (!loginRes.ok || !loginResult.token) {
      console.error('[one-tap] Login failed:', loginResult);
      const message = loginResult?.message || loginResult?.errors?.[0]?.message || 'Login failed after Google sign-in';
      return res.status(loginRes.status).json({ success: false, message, error: message });
    }
  } catch (err) {
    console.error('[one-tap] Login service unreachable:', err);
    return res.status(502).json({ error: 'Login service unavailable' });
  }

  // 5️⃣  Set HttpOnly cookie and return user data to the frontend
  res.setHeader('Set-Cookie', buildCookie(loginResult.token));

  const u = loginResult.user ?? {};
  return res.status(200).json({
    success: true,
    isNewUser,
    user: {
      id: u.id,
      email: u.email,
      user_name: u.user_name,
      role: u.role,
      AuthProvider: 'google',
      onboardingCompleted: u.onboardingCompleted ?? false,
      coinBalance: u.coinBalance,
      externalProfileImage: u.externalProfileImage,
    },
  });
}

export default withPagesObservability(handler, '/api/auth/one-tap')