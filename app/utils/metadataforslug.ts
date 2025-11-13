import { Metadata } from "next";
const FALLBACK_BLOG_IMAGE =
  "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp";

export async function generatePageMetadata({
  data,
  type,
  slug,
}: {
  data: any;
  type: string;
  slug: string;
}): Promise<Metadata> {
  if (process.env.SERVER_ENV !== "prod") {
    return {
      title: "Preview Mode | Rentprompts Studio",
      description: "SEO metadata is disabled outside production.",
      robots: { index: false, follow: false },
    };
  }
  try {
    const img =
      data?.meta?.image?.url ||
      data?.images?.[0]?.image?.url ||
      FALLBACK_BLOG_IMAGE;

    const url = `${process.env.NEXT_PUBLIC_SERVER_URL}/${type}/${slug}`;

    const title = data?.meta?.title || data?.title || data?.name || ` `;

    const description =
      data?.meta?.description ||
      data?.excerpt ||
      data?.content ||
      data?.description ||
      ``;

    const baseMetadata: Metadata = {
      title,
      description,
      alternates: {
        canonical: `/${type}/${slug}`,
      },
      openGraph: {
        title,
        description,
        url,
        siteName: "Rentprompt.com",
        images: [img],
      },
      twitter: {
        title,
        description,
        images: [img],
      },
    };

    // Add Google verification only for production
    if (process.env.SERVER_ENV === "prod") {
      baseMetadata.verification = {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      };
    }

    return baseMetadata;
  } catch (error) {
    return {
      title: `${type} Not Found`,
      description: `The requested ${type} could not be found.`,
    };
  }
}
