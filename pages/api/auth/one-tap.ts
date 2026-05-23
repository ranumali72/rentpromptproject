import type { NextApiRequest, NextApiResponse } from 'next';

const PAYLOAD_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL!;

// ─── Decode Google's GSI credential (JWT) ────────────────────────────────────
// Google's GSI library validates the token on the client before calling our
// callback, so we just need to extract the payload — no backend verification.
function decodeGoogleJwt(token: string): {
  sub: string;
  email: string;
  name?: string;
  picture?: string;
} {
  const base64Payload = token.split('.')[1];
  if (!base64Payload) throw new Error('Malformed JWT');
  const json = Buffer.from(base64Payload, 'base64url').toString('utf-8');
  const decoded = JSON.parse(json);
  if (!decoded.sub || !decoded.email) throw new Error('Missing required fields in JWT');
  return decoded as { sub: string; email: string; name?: string; picture?: string };
}

// ─── Build the HttpOnly payload-token cookie ──────────────────────────────────
function buildCookie(token: string): string {
  const isProd = process.env.NODE_ENV === 'production';
  return `payload-token=${token}; Path=/; HttpOnly; ${
    isProd ? 'Secure; SameSite=None; Domain=.rentprompts.com;' : 'SameSite=Lax;'
  } Max-Age=${60 * 60 * 24 * 3}`;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { credential } = req.body ?? {};
  if (!credential || typeof credential !== 'string') {
    return res.status(400).json({ error: 'Missing credential' });
  }

  // 1️⃣  Decode Google JWT — get user info directly from the token
  let googleUser: { sub: string; email: string; name?: string; picture?: string };
  try {
    googleUser = decodeGoogleJwt(credential);
  } catch {
    return res.status(400).json({ error: 'Invalid credential format' });
  }

  const { sub: providerId, email, name, picture } = googleUser;
  // provderId (Google's stable "sub") is used as the Payload password for OAuth
  // users — same pattern that [...nextauth].ts uses with providerAccountId.
  const oauthPassword = providerId;
  const referralCode = req.cookies?.referralCode ?? '';

  // 2️⃣  Check if user already exists in Payload CMS
  let existingUser: any = null;
  try {
    const checkRes = await fetch(
      `${PAYLOAD_URL}/api/users/get-by-email?email=${encodeURIComponent(email)}`,
      { headers: { 'Content-Type': 'application/json' } },
    );

    if (checkRes.ok) {
      const checkData = await checkRes.json();
      existingUser = checkData.formattedUser ?? null;
    } else if (checkRes.status !== 404) {
      console.error('[one-tap] get-by-email unexpected status:', checkRes.status);
      return res.status(500).json({ error: 'Failed to look up account' });
    }
  } catch (err) {
    console.error('[one-tap] get-by-email error:', err);
    return res.status(500).json({ error: 'Failed to look up account' });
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
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          password: oauthPassword,
          role: 'user',
          coinBalance: 25,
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
        const createErr = await createRes.json().catch(() => ({}));
        console.error('[one-tap] User creation failed:', createErr);
        return res.status(500).json({ error: 'Failed to create account' });
      }
    } catch (err) {
      console.error('[one-tap] create user error:', err);
      return res.status(500).json({ error: 'Failed to create account' });
    }
  }

  // 4️⃣  Log in via Payload's standard login endpoint
  let loginResult: any;
  try {
    const loginRes = await fetch(`${PAYLOAD_URL}/api/users/login?depth=1`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: oauthPassword }),
    });
    loginResult = await loginRes.json();

    if (!loginRes.ok || !loginResult.token) {
      console.error('[one-tap] Login failed:', loginResult);
      const message = loginResult?.message || loginResult?.errors?.[0]?.message || 'Login failed after Google sign-in';
      return res.status(loginRes.status).json({ success: false, message, error: message });
    }
  } catch (err) {
    console.error('[one-tap] login error:', err);
    return res.status(500).json({ error: 'Login service unavailable' });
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
