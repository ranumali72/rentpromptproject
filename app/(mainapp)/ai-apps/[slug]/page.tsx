import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../lib/payload-utils";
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

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/getRappSlug/${slug.toLowerCase()}?_p=1`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json"},
        cache: "no-store",
      }
    );

    if (!res.ok) {
      console.error(
        `Failed to fetch rapp for page: ${slug}, status: ${res.status}`
      );
      return notFound();
    }

    rapp = await res.json();
    // console.log("Rapp data fetched in Page component:", rapp);
  } catch (error) {
    console.error("Error fetching rapp in Page:", error);
    return notFound();
  }

  if (!rapp) return notFound();


  const validUrls = (rapp.images || [])
    .map(({ image }: any) => (typeof image === "string" ? image : image?.url))
    .filter(Boolean) as string[];

  const likes = Array.isArray(rapp.likes) ? (rapp.likes as any[]).length : 0;
  const isInitiallyLiked = rapp.likes.some(
    (like: any) => like.user?.id === user?.id
  );
  const Profile = (rapp.creatorProfile as any)?.url;

  const getRelativeTime = (dateString: string): string => {
    const createdAt = new Date(dateString).getTime(); // Convert to timestamp (number)
    const now = new Date().getTime(); // Convert to timestamp (number)
    const diffInMs = now - createdAt; // Now both are numbers

    const diffInSec = Math.floor(diffInMs / 1000);
    const diffInMin = Math.floor(diffInSec / 60);
    const diffInHours = Math.floor(diffInMin / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    const diffInMonths = Math.floor(diffInDays / 30);
    const diffInYears = Math.floor(diffInMonths / 12);

    if (diffInYears > 0)
      return ` ${diffInYears} Year${diffInYears > 1 ? "s" : ""} ago`;
    if (diffInMonths > 0)
      return ` ${diffInMonths} Month${diffInMonths > 1 ? "s" : ""} ago`;
    if (diffInDays > 0)
      return ` ${diffInDays} Day${diffInDays > 1 ? "s" : ""} ago`;
    if (diffInHours > 0)
      return ` ${diffInHours} Hour${diffInHours > 1 ? "s" : ""} ago`;
    if (diffInMin > 0)
      return ` ${diffInMin} Minute${diffInMin > 1 ? "s" : ""} ago`;
    return "Created just now";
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

  return (
    <>
      <Loader />
      <AiAppDetailsClient
        rapp={rapp}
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
      />
    </>
  );
};

export default Page;