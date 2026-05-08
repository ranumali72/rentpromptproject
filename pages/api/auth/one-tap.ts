import type { NextApiRequest, NextApiResponse } from 'next';

const PAYLOAD_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL!;

function extractSubFromJwt(token: string): string {
  const base64Payload = token.split('.')[1];
  if (!base64Payload) throw new Error('Malformed JWT');
  const json = Buffer.from(base64Payload, 'base64url').toString('utf-8');
  const decoded = JSON.parse(json);
  if (!decoded.sub) throw new Error('No sub in JWT payload');
  return decoded.sub as string;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { credential } = req.body ?? {};
  if (!credential || typeof credential !== 'string') {
    return res.status(400).json({ error: 'Missing credential' });
  }

  let providerId: string;
  try {
    providerId = extractSubFromJwt(credential);
  } catch {
    return res.status(400).json({ error: 'Invalid credential format' });
  }

  const referralCode = req.cookies?.referralCode ?? '';

  let backendData: any;
  try {
    const backendRes = await fetch(`${PAYLOAD_URL}/api/users/mobile-google-auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: credential, providerId, referralCookieValue: referralCode }),
    });
    backendData = await backendRes.json();

    if (!backendRes.ok || !backendData.success) {
      return res.status(backendRes.status).json(backendData);
    }
  } catch (err) {
    console.error('[one-tap] Backend call failed:', err);
    return res.status(500).json({ error: 'Authentication service unavailable' });
  }

  // Fetch full user data (includes onboardingCompleted)
  let fullUser = backendData.user;
  try {
    const meRes = await fetch(`${PAYLOAD_URL}/api/users/me`, {
      headers: { Authorization: `Bearer ${backendData.token}` },
    });
    if (meRes.ok) {
      const meData = await meRes.json();
      fullUser = meData.user ?? meData ?? fullUser;
    }
  } catch {
    // Fall back to the minimal user from mobile-google-auth
  }

  const isProd = process.env.NODE_ENV === 'production';
  res.setHeader(
    'Set-Cookie',
    `payload-token=${backendData.token}; Path=/; HttpOnly; ${
      isProd ? 'Secure; SameSite=None; Domain=.rentprompts.com;' : 'SameSite=Lax;'
    } Max-Age=${60 * 60 * 24 * 3}`,
  );

  return res.json({
    success: true,
    isNewUser: backendData.message === 'Account created',
    user: fullUser,
  });
}
