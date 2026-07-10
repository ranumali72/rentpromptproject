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

    const response = await fetch(`${PAYLOAD_URL}/api/users/login?depth=1`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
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

    // ✅ Set cookie
    const isProd = process.env.NODE_ENV === "production";

    res.setHeader(
      "Set-Cookie",
      `payload-token=${data.token}; Path=/; HttpOnly; ${isProd ? "Secure; SameSite=None; Domain=.rentprompts.com;" : "SameSite=Lax;"} Max-Age=${60 * 60 * 24 * 3}`
    );

    const user = data.user;
    
    const getImageUrl = (image: unknown) => {
      if (typeof image === "string" && (image.startsWith("http") || image.startsWith("/"))) {
        return image;
      }
      if (image && typeof image === "object" && "url" in image) {
        return (image as { url?: string }).url;
      }
      return undefined;
    };

    const profileImage = getImageUrl(user?.profileImage) || user?.externalProfileImage;
    const coverImage = getImageUrl(user?.coverImage);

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
      onboardingCompleted: user.onboardingCompleted || false,
      isVerified: user.isVerified || user._verified || false,
      authProvider: user.AuthProvider || 'email',    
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
