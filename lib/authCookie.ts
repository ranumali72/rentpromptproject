import type { NextApiResponse } from "next";

export function setAuthCookie(res: NextApiResponse, token: string) {
  const isProd = process.env.NODE_ENV === "production";
  res.setHeader(
    "Set-Cookie",
    `payload-token=${token}; Path=/; HttpOnly; ${
      isProd ? "Secure; SameSite=None; Domain=.rentprompts.com;" : "SameSite=Lax;"
    } Max-Age=${60 * 60 * 24 * 3}`
  );
}

export function buildUserResponseData(user: any) {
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

  const socialMediaLinks = {
    facebook: (user?.socialMediaLinks as { facebook?: string })?.facebook ?? null,
    instagram: (user?.socialMediaLinks as { instagram?: string })?.instagram ?? null,
    twitter: (user?.socialMediaLinks as { twitter?: string })?.twitter ?? null,
    github: (user?.socialMediaLinks as { github?: string })?.github ?? null,
    discord: (user?.socialMediaLinks as { discord?: string })?.discord ?? null,
  };

  return {
    id: user.id,
    name: user.user_name,
    coinBalance: user.coinBalance,
    storageLimitMB: user.assetStorageLimitMB || 30,
    email: user?.email,
    role: user?.role,
    profileImage,
    coverImage,
    genInfo: user?.genInfo,
    socialMediaLinks,
    productFiles: user.product_files,
    createdAt: user.createdAt,
    onboardingCompleted: user.onboardingCompleted || false,
    isVerified: user.isVerified || user._verified || false,
    authProvider: user.AuthProvider || "email",
  };
}
