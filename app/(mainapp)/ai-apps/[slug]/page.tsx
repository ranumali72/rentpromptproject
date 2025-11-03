import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import Loader from "@/components/Loader";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../lib/payload-utils";
import { getRelativeTime } from "@/lib/getRelativeTime";
const AiAppDetailsClient = dynamic(() => import("@/components/AiAppDetailsClient"), {
  ssr: false,
});

interface PageProps {
  params: {
    slug: string;
  };
}
export async function generateMetadata({
  params: { slug },
}: PageProps): Promise<Metadata> {
  let rapp = null;

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/getRappSlug/${slug.toLowerCase()}?_m=1`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json"},
        cache: "no-store",
      }
    );

    if (!res.ok) {
      console.error(
        `Failed to fetch metadata for slug: ${slug}, status: ${res.status}`
      );
      return {
        title: "App Not Found",
        description: "The requested app could not be found.",
      };
    }

    rapp = await res.json();
  } catch (error) {
    console.error("Error fetching rapp data:", error);
    return {
      title: "App Not Found",
      description: "The requested app could not be found.",
    };
  }

  if (!rapp) {
    return {
      title: "App Not Found",
      description: "The requested app could not be found.",
    };
  }

  const img = rapp.images?.[0]?.image?.url;
  const rentUrl = `${process.env.PAYLOAD_PUBLIC_SITE_URL}/ai-apps/${rapp.slug}`;
  const rappsimg =
    img ||
    "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.png";

  const metadata: Metadata = {
    title: rapp.name || "AI App",
    description: rapp?.description || "Discover AI-powered applications",
    alternates: {
      canonical: `/ai-apps/${rapp.slug}`,
    },
    openGraph: {
      title: rapp.name || "AI App",
      description: rapp?.description || "Discover AI-powered applications",
      url: rentUrl,
      siteName: "Rentprompt.com",
      images: [
        {
          url: rappsimg,
          width: 1200,
          height: 630,
          alt: rapp.name || "AI App",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: rapp.name || "AI App",
      description: rapp?.description || "Discover AI-powered applications",
      images: [rappsimg],
    },
    ...(process.env.SERVER_ENV === "prod" && {
      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
    }),
  };

  return metadata;
}


const Page = async ({ params: { slug } }: PageProps) => {

  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  let rapp = null;
  let commentsData: any[] = [];
  let userRating = 0;
  let creatorAbout: string | null = null;
  let creatorApps: any[] = [];

  try {
    // First fetch the rapp to get its ID
    const rappRes = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/getRappSlug/${slug.toLowerCase()}?_p=1`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json"},
        cache: "no-store",
      }
    );

    if (!rappRes.ok) {
      console.error(
        `Failed to fetch rapp for page: ${slug}, status: ${rappRes.status}`
      );
      return notFound();
    }

    rapp = await rappRes.json();
    
    // Extract creator info for parallel fetching
    const resolveCreatorId = (creatorField: any): string | null => {
      if (!creatorField) return null;
      if (typeof creatorField === "string") return creatorField;
      if (typeof creatorField === "object") {
        return (
          creatorField.id ??
          creatorField._id ??
          creatorField.value ??
          creatorField.user?.id ??
          null
        );
      }
      return null;
    };

    const resolveCreatorSlug = (creatorField: any): string | null => {
      if (!creatorField) return null;
      if (typeof creatorField === "string") return creatorField;
      if (typeof creatorField === "object") {
        return (
          creatorField.user_name ??
          creatorField.slug ??
          creatorField.name ??
          creatorField.username ??
          null
        );
      }
      return null;
    };

    const primaryCreatorId = resolveCreatorId((rapp as any).creator);
    const fallbackCreatorId = resolveCreatorId((rapp as any).creatorId);
    const creatorId = primaryCreatorId ?? fallbackCreatorId;
    const primaryCreatorSlug = resolveCreatorSlug((rapp as any).creator);
    const creatorNameSlug = typeof (rapp as any).creatorName === "string" ? (rapp as any).creatorName : null;
    const creatorSlug = primaryCreatorSlug ?? creatorNameSlug;

    // Fetch ONLY critical data: user rating
    // Everything else will be lazy-loaded on client-side for fastest initial load
    const ratingRes = user?.id ? await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/rating/${rapp.id}`,
      {
        method: "GET",
        headers: { 
          "Content-Type": "application/json",
          "Cookie": nextCookies.toString()
        },
        cache: "no-store",
      }
    ).catch(() => null) : null;
    
    // Comments, creator details, and creator apps will be lazy-loaded on scroll
    
    // Parse rating if successful
    if (ratingRes?.ok) {
      const ratingJson = await ratingRes.json();
      if (ratingJson?.rating !== undefined) {
        userRating = ratingJson.rating;
      }
    }

    // Creator details and apps will be fetched on client-side (lazy loaded)
    // This keeps the initial server response super fast!
    
  } catch (error) {
    console.error("Error fetching rapp in Page:", error);
    return notFound();
  }

  if (!rapp) return notFound();

  const rappWithCreatorApps = {
    ...rapp,
    creatorApps: [], // Will be loaded on client
    creatorAbout: null, // Will be loaded on client
  };

  const overviewContent =
    rapp.overviewContent || rapp.overview || rapp.description || "Overview coming soon.";
  const howToContent =
    rapp.howToContent ||
    rapp.howTo ||
    rapp.how_to ||
    rapp.instructions ||
    "How-to guide will be added shortly.";
  const reviewsContent =
    rapp.reviewsContent || rapp.reviewsDescription || "No reviews have been shared yet.";
  const rawFaqContent = rapp.faqContent || rapp.faqs || [];

  const rawPromptCost = (rapp as any).promptcost ?? (rapp as any).promptCost;
  const promptCost =
    rawPromptCost !== undefined && rawPromptCost !== null && rawPromptCost !== ""
      ? Number(rawPromptCost)
      : null;
  const totalPrice = Number(rapp.totalCost ?? 0) + Number(rapp.price ?? 0);

  const reviewsArray = Array.isArray(rapp.reviews) ? rapp.reviews : [];
  const faqItems = Array.isArray(rawFaqContent) ? rawFaqContent : [];
  const faqFallback = !Array.isArray(rawFaqContent) ? rawFaqContent : "";
  const createdTimeLabel = getRelativeTime(rapp.createdAt);

  const validUrls = (rapp.images || [])
    .map(({ image }: any) => (typeof image === "string" ? image : image?.url))
    .filter(Boolean) as string[];

  const likesArray = Array.isArray(rapp.likes) ? rapp.likes : [];
  const likes = typeof (rapp as any).likesCount === "number" ? (rapp as any).likesCount : likesArray.length;
  const userId = user?.id ?? null;
  const isInitiallyLiked = Boolean(
    userId &&
      likesArray.some((like: any) => {
        if (!like) return false;
        const likeUser = like.user;
        if (typeof likeUser === "string") return likeUser === userId;
        if (typeof likeUser === "object" && likeUser) {
          return (
            likeUser.id === userId ||
            likeUser._id === userId ||
            likeUser.value === userId
          );
        }
        return false;
      })
  );

  return (
    <>
      <Loader />
      <AiAppDetailsClient
        rapp={rappWithCreatorApps}
        user={user}
        validUrls={validUrls}
        likes={likes}
        isInitiallyLiked={isInitiallyLiked}
        promptCost={promptCost}
        totalPrice={totalPrice}
        overviewContent={overviewContent}
        reviewsContent={reviewsContent}
        reviewsArray={reviewsArray}
        faqItems={faqItems}
        faqFallback={faqFallback}
        createdTimeLabel={createdTimeLabel}
        initialUserRating={userRating}
      />
    </>
  );
};

export default Page;