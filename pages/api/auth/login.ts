import type { NextApiRequest, NextApiResponse } from "next";

const PAYLOAD_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL!;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ message: "Method not allowed" });
  }

  try {
    const body = req.body; // already parsed by Next.js

    const response = await fetch(`${PAYLOAD_URL}/api/users/login?depth=0`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok || !data.token) {
      return res.status(response.status).json(data);
    }

    // ✅ Set cookie
    const isProd = process.env.NODE_ENV === "production";

    res.setHeader(
      "Set-Cookie",
      `payload-token=${data.token}; Path=/; HttpOnly; ${
        isProd
          ? "Secure; SameSite=None; Domain=.rentprompts.com;"
          : "SameSite=Lax;"
      } Max-Age=${60 * 60 * 24 * 3}`
    );

    const {
      purchases,
      bounties,
      rappsPurchases,
      apiKey,
      bountiesApplied,
      sessions,               
      product_files,
      // ... any other sensitive fields
      ...safeUser
    } = data.user;
    return res.status(200).json({ user: safeUser });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
}
