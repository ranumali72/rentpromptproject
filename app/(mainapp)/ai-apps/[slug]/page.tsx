import { cache } from "react";
import dynamic from "next/dynamic";
import { notFound, permanentRedirect } from "next/navigation";
import DetailPageSkeleton from "@/components/DetailPageSkeleton";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../lib/payload-utils";
import { getRelativeTime } from "@/lib/getRelativeTime";
import { generatePageMetadata } from "@/app/utils/metadataforslug";
import { jsonLdHtml } from "@/app/utils/jsonLd";
const AiAppDetailsClient = dynamic(
  () => import("@/components/AiAppDetailsClient"),
  {
    ssr: false,
    // Shows a layout-matching skeleton while the client-only bundle downloads,
    // instead of nothing. Previously a `<Loader />` overlay sat here that
    // disappeared after a fixed 100ms regardless of actual readiness — removed
    // in favor of this real, load-state-driven fallback.
    loading: () => <DetailPageSkeleton variant="ai-app" />,
  }
);

interface PageProps {
  params: {
    slug: string;
  };
}

const getRappBySlug = cache(async (slug: string) => {
  const nextCookies = cookies();
  const res = await fetch(
    `${
      process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
    }/api/rapps/getRappSlug/${slug.toLowerCase()}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: nextCookies.toString(),
      },
      cache: "no-store",
    }
  );
  return {
    ok: res.ok,
    status: res.status,
    data: res.ok ? await res.json() : null,
  };
});

export async function generateMetadata({
  params: { slug },
}: PageProps): Promise<Metadata> {
  let rapp = null;

  try {
    const result = await getRappBySlug(slug);

    if (!result.ok) {
      console.error(
        `Failed to fetch metadata for slug: ${slug}, status: ${result.status}`
      );
      return {
        title: "App Not Found",
        description: "The requested app could not be found.",
      };
    }

    rapp = result.data;
  } catch (error) {
    if ((error as any)?.digest?.startsWith("NEXT_REDIRECT")) throw error;
    console.error("Error fetching rapp data:", error);
    return {
      title: "App Not Found",
      description: "The requested app could not be found. ",
    };
  }
  return generatePageMetadata({
    data: rapp,
    type: "ai-apps",
    slug: slug,
  });
}

const Page = async ({ params: { slug } }: PageProps) => {
  const nextCookies = cookies();
  // Performance: user + rapp are independent (both only need the request cookies,
  // not each other's result), so fetch them concurrently instead of sequentially —
  // same pattern already proven in product/[slug]/page.tsx.
  const [userResponse, rappResult] = await Promise.all([
    getServerSideUser(nextCookies),
    getRappBySlug(slug),
  ]);
  const { user } = userResponse;
  let userRating = 0;

  if (!rappResult.ok) {
    console.error(
      `Failed to fetch rapp for page: ${slug}, status: ${rappResult.status}`
    );
    return notFound();
  }

  const rapp = rappResult.data;
  if (!rapp) return notFound();

  // Redirect old slugs to new canonical slug
  if ((rapp as any).needsRedirect && (rapp as any).canonicalSlug) {
    permanentRedirect(`/ai-apps/${(rapp as any).canonicalSlug}`);
  }

  const rappWithCreatorApps = {
    ...rapp,
    creatorApps: [], // Will be loaded on client
    creatorAbout: null, // Will be loaded on client
  };

  const overviewContent =
    rapp.overviewContent ||
    rapp.overview ||
    rapp.description ||
    "Overview coming soon.";
  const howToContent =
    rapp.howToContent ||
    rapp.howTo ||
    rapp.how_to ||
    rapp.instructions ||
    "How-to guide will be added shortly.";
  const reviewsContent =
    rapp.reviewsContent ||
    rapp.reviewsDescription ||
    "No reviews have been shared yet.";
  const rawFaqContent = rapp.faqContent || rapp.faqs || [];

  const rawPromptCost = (rapp as any).promptcost ?? (rapp as any).promptCost;
  const promptCost =
    rawPromptCost !== undefined &&
    rawPromptCost !== null &&
    rawPromptCost !== ""
      ? Number(rawPromptCost)
      : null;
  const totalPrice = Number(rapp.totalCost ?? 0) + Number(rapp.price ?? 0);

  const reviewsArray = Array.isArray(rapp.reviews) ? rapp.reviews : [];
  const faqItems = Array.isArray(rawFaqContent) ? rawFaqContent : [];
  const faqFallback = !Array.isArray(rawFaqContent) ? rawFaqContent : "";
  const createdTimeLabel = getRelativeTime(rapp.approvedDate ?? rapp.createdAt);

  const validUrls = (rapp.images || [])
    .map(({ image }: any) => (typeof image === "string" ? image : image?.url))
    .filter(Boolean) as string[];

  const likesArray = Array.isArray(rapp.likes) ? rapp.likes : [];
  // Cached fallback count from the (CDN-cached) rapp payload.
  let likes =
    typeof (rapp as any).likesCount === "number"
      ? (rapp as any).likesCount
      : likesArray.length;
  const userId = user?.id ?? null;

  // Per-user liked state AND the live count are no longer shipped on the (cached)
  // rapp payload. Fetch both from the uncached my-likes endpoint with the user
  // cookie so the heart and number stay in sync with the listing (blog-style).
  let isInitiallyLiked = false;

  // Performance: rating + my-likes both depend only on user.id + rapp.id and not on
  // each other, so run them concurrently instead of sequentially. Each degrades
  // gracefully on failure so a flaky endpoint never breaks an otherwise-fine load.
  if (userId) {
    const [ratingJson, likeJson] = await Promise.all([
      fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/rating/${rapp.id}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Cookie: nextCookies.toString(),
          },
          cache: "no-store",
        }
      )
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
      fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/my-likes`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: nextCookies.toString(),
          },
          body: JSON.stringify({ ids: [rapp.id] }),
          cache: "no-store",
        }
      )
        .then((res) => (res.ok ? res.json() : null))
        .catch((error) => {
          console.error("Error fetching rapp like state in Page:", error);
          return null;
        }),
    ]);

    if (ratingJson?.rating !== undefined) {
      userRating = ratingJson.rating;
    }
    if (likeJson) {
      isInitiallyLiked = Array.isArray(likeJson?.likedIds)
        ? likeJson.likedIds.map(String).includes(String(rapp.id))
        : false;
      const freshCount = likeJson?.counts?.[String(rapp.id)];
      if (typeof freshCount === "number") likes = freshCount;
    }
  }

  // ── SEO: server-rendered, crawlable content + structured data ───────────────
  // The interactive app UI ships as a client-only island (ssr:false), so the
  // indexable name/description + JSON-LD are rendered here in the server HTML.
  const appName = rapp.name || "AI App";
  const seoDescription =
    (typeof rapp.description === "string" && rapp.description) ||
    (typeof overviewContent === "string" && overviewContent) ||
    `Use ${appName} on RentPrompts — a ready-to-run generative AI app.`;
  const canonicalAppUrl = `https://rentprompts.com/ai-apps/${rapp.slug}`;
  const jsonLdImages =
    validUrls.length > 0
      ? validUrls
      : ["https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp"];
  const creatorName = (rapp.creator as any)?.user_name;
  const ratingValue = Number((rapp as any).rating);
  const ratingCount = reviewsArray.length;

  const softwareAppJsonLd: Record<string, any> = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: appName,
    description: seoDescription,
    image: jsonLdImages,
    applicationCategory: "AIApplication",
    operatingSystem: "Web",
    url: canonicalAppUrl,
    brand: { "@type": "Brand", name: "RentPrompts" },
    ...(creatorName ? { author: { "@type": "Person", name: creatorName } } : {}),
    // aggregateRating is only emitted when there is at least one real review,
    // so we never ship an unverifiable / empty rating (which Google rejects).
    ...(ratingValue > 0 && ratingCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: ratingValue,
            reviewCount: ratingCount,
          },
        }
      : {}),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { name: "Home", href: "/" },
      { name: "Marketplace", href: "/marketplace" },
      { name: appName, href: `/ai-apps/${rapp.slug}` },
    ].map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `https://rentprompts.com${item.href}`,
    })),
  };

  return (
    <>
      {/* Structured data — SoftwareApplication + breadcrumb (server-rendered) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(softwareAppJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(breadcrumbJsonLd) }}
      />

      {/* Crawlable SEO content — the interactive UI below is a client-only island,
          so the canonical H1 + description are rendered here in the server HTML. */}
      <h1 className="sr-only">{appName}</h1>
      <p className="sr-only">{seoDescription}</p>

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
