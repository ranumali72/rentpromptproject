import type { NextApiRequest, NextApiResponse } from "next";

const PAYLOAD_URL = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL!;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, message: "Method not allowed" });
  }

  try {
    const { email, providerId, userId } = req.body || {};

    if (!email || !providerId) {
      return res
        .status(400)
        .json({ success: false, message: "Missing email or providerId" });
    }

    // 1. Primary attempt — providerId as password.
    let loginResponse = await fetch(`${PAYLOAD_URL}/api/users/login?depth=1`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: providerId }),
    });
    let loginResult = await loginResponse.json();

    // 2. Fallback — legacy shared bootstrap password (server-only secret).
    if (!loginResponse.ok || !loginResult?.token) {
      const legacyPassword = process.env.LEGACY_MIGRATION_PASSWORD || "";

      if (!legacyPassword) {
        const message =
          loginResult?.message ||
          loginResult?.errors?.[0]?.message ||
          "Authentication failed";
        return res.status(401).json({ success: false, message });
      }

      loginResponse = await fetch(`${PAYLOAD_URL}/api/users/login?depth=1`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: legacyPassword }),
      });
      loginResult = await loginResponse.json();

      if (!loginResponse.ok || !loginResult?.token) {
        return res
          .status(401)
          .json({ success: false, message: "Email or password is incorrect" });
      }

      // 3. Migrate the account password to the providerId (server-side), exactly
      //    mirroring what sign-in/page.tsx previously did inline.
      const migrateUserId = userId || loginResult?.user?.id;
      try {
        await fetch(`${PAYLOAD_URL}/api/users/${migrateUserId}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${loginResult.token}`,
          },
          body: JSON.stringify({ password: providerId }),
        });

        if (process.env.NEXT_PUBLIC_API_PREFIX) {
          await fetch(`${process.env.NEXT_PUBLIC_API_PREFIX}/account/password`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email,
              new_password: providerId,
              repeat_new_password: providerId,
            }),
          });
        }
      } catch (migrationError) {
        console.error("Migration error:", migrationError);
      }
    }

    // 4. Set the payload-token cookie (same options as pages/api/auth/login.ts).
    const isProd = process.env.NODE_ENV === "production";
    res.setHeader(
      "Set-Cookie",
      `payload-token=${loginResult.token}; Path=/; HttpOnly; ${
        isProd ? "Secure; SameSite=None; Domain=.rentprompts.com;" : "SameSite=Lax;"
      } Max-Age=${60 * 60 * 24 * 3}`
    );

    return res.status(200).json({
      success: true,
      message: "Signed in successfully",
      user: loginResult.user,
      token: loginResult.token,
    });
  } catch (error) {
    console.error("OAuth login error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
}
