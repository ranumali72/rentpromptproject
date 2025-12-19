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
      const message = data?.message ?? "Login failed";
      const errors = Array.isArray(data?.errors) && data.errors.length > 0
        ? data.errors
        : [{ message }];

      return res.status(response.status).json({
        success: false,
        message,
        errors,
      });
    }

    // ✅ Set cookie
    const isProd = process.env.NODE_ENV === "production";

    res.setHeader(
      "Set-Cookie",
      `payload-token=${data.token}; Path=/; HttpOnly; ${isProd ? "Secure; SameSite=None; Domain=.rentprompts.com;" : "SameSite=Lax;"} Max-Age=${60 * 60 * 24 * 3}`
    );

    const user = data.user;
    
    const profileImage = (user?.profileImage as { url?: string })?.url;
    const coverImage = (user?.coverImage as { url?: string })?.url;

   // Extract social media links 
  const socialMediaLinks = {
    facebook: (user?.socialMediaLinks as { facebook?: string })?.facebook ?? null,
    instagram: (user?.socialMediaLinks as { instagram?: string })?.instagram ?? null,
    twitter: (user?.socialMediaLinks as { twitter?: string })?.twitter ?? null,
    github: (user?.socialMediaLinks as { github?: string })?.github ?? null,
    discord: (user?.socialMediaLinks as { discord?: string })?.discord ?? null
  };

    const userData = {
      id : user.id,
      name: user.user_name,
      coinBalance : user.coinBalance ,
      storageLimitMB: user.assetStorageLimitMB || 30,
      email :  user?.email ,
      role: user?.role ,
      profileImage ,
      coverImage ,
      genInfo : user?.genInfo ,
      socialMediaLinks ,
      productFiles: user.product_files, 
      createdAt: user.createdAt, // For old user detection      
    }

    return res.status(200).json({
      success: true,
      message: "Signed in successfully",
      data: userData,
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
