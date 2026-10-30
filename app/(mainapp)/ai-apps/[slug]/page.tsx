import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../lib/payload-utils";
import { getRelativeTime } from "@/lib/getRelativeTime";
import { generatePageMetadata } from "@/app/utils/metadataforslug";
import { jsonLdHtml } from "@/app/utils/jsonLd";
import { stripHtml } from "@/lib/utils";
import { toPublicRapp } from "@/lib/publicRapp";
import { buildAppFacts } from "@/lib/seo/appFacts";
import AppFacts from "@/components/seo/AppFacts";
import AiAppDetailsClient from "@/components/AiAppDetailsClient";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

// The visitor's session token, forwarded to the backend as an Authorization
// header on the server-side calls that need to know who is asking.
//
// It used to be forwarded as a `Cookie:` header, but Payload 3.90 only honours a
// cookie token when the request carries a browser Origin / Sec-Fetch-Site header
// (CSRF protection) — server-to-server fetches have neither, so those calls were
// silently treated as anonymous: `hasUserPurchasedPrompt`, the viewer's like
// state/count and own rating were lost, and owners got a 404 on their own
// unapproved apps.
async function getSessionToken(): Promise<string | undefined> {
  return (await cookies()).get("payload-token")?.value || undefined;
}

async function requestRappBySlug(slug: string, token?: string) {
  const res = await fetch(
    `${
      process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
    }/api/rapps/getRappSlug/${slug.toLowerCase()}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `JWT ${token}` } : {}),
      },
      cache: "no-store",
    }
  );
  return {
    ok: res.ok,
    status: res.status,
    data: res.ok ? await res.json() : null,
  };
}

// The app as the current visitor sees it. For a signed-in visitor the response
// carries their own `hasUserPurchasedPrompt` (and owners/admins can see their
// unapproved apps), so it is requested as that user; guests get the public,
// edge-cacheable response.
const getRappBySlug = cache(async (slug: string) =>
  requestRappBySlug(slug, await getSessionToken())
);

// The public (anonymous) response — served from the backend's shared cache, so it
// returns long before the per-user request above. Used only to learn the app's id
// early, so the viewer's rating/like lookups can start in parallel.
const getPublicRappBySlug = cache(async (slug: string) => requestRappBySlug(slug));

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;

  const {
    slug
  } = params;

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

// The signed-in viewer's own rating + like state for one rapp. Each call degrades
// to null on failure (a flaky endpoint never breaks an otherwise-fine load), so
// the promise is safe to start early and await later.
async function fetchViewerRappState(rappId: string) {
  const token = await getSessionToken();
  const authHeader: Record<string, string> = token
    ? { Authorization: `JWT ${token}` }
    : {};
  return Promise.all([
    fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/rating/${rappId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...authHeader,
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
          ...authHeader,
        },
        body: JSON.stringify({ ids: [rappId] }),
        cache: "no-store",
      }
    )
      .then((res) => (res.ok ? res.json() : null))
      .catch((error) => {
        console.error("Error fetching rapp like state in Page:", error);
        return null;
      }),
  ]);
}

const Page = async (props: PageProps) => {
  const params = await props.params;

  const {
    slug
  } = params;

  const nextCookies = await cookies();
  // Performance: user + rapp are independent, so they're fetched concurrently.
  // The viewer's rating/like calls need only rapp.id, so for a request carrying a
  // session they start the moment the rapp resolves — overlapping the meapi round
  // trip instead of queueing behind it. Results are applied only once meapi
  // confirms the user (below).
  const rappPromise = getRappBySlug(slug);
  // The id comes from the fast public response when the app is public; for an
  // app only its owner/admin can see, it comes from the viewer's own response.
  const viewerStatePromise = nextCookies.get("payload-token")?.value
    ? getPublicRappBySlug(slug)
        .then((pub) =>
          pub.ok && pub.data?.id
            ? pub
            : rappPromise
        )
        .then((r) => (r.ok && r.data?.id ? fetchViewerRappState(r.data.id) : null))
    : null;
  const [userResponse, rappResult] = await Promise.all([
    getServerSideUser(nextCookies),
    rappPromise,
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

  // Everything passed to the client component is serialised into the page's
  // HTML, so provider keys on rapp.model and private account data on rapp.creator
  // are removed first (see lib/publicRapp.ts).
  const rappWithCreatorApps = {
    ...toPublicRapp(rapp),
    creatorApps: [], // Will be loaded on client
    creatorAbout: null, // Will be loaded on client
  };

  const reviewsContent =
    rapp.reviewsContent ||
    rapp.reviewsDescription ||
    "No reviews have been shared yet.";

  const rawPromptCost = (rapp as any).promptcost ?? (rapp as any).promptCost;
  const promptCost =
    rawPromptCost !== undefined &&
    rawPromptCost !== null &&
    rawPromptCost !== ""
      ? Number(rawPromptCost)
      : null;
  const totalPrice = Number(rapp.totalCost ?? 0) + Number(rapp.price ?? 0);

  const reviewsArray = Array.isArray(rapp.reviews) ? rapp.reviews : [];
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

  // Per-user rating + like state (started above, concurrently with meapi).
  if (userId) {
    const [ratingJson, likeJson] =
      (await viewerStatePromise) ?? (await fetchViewerRappState(rapp.id));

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
    stripHtml(typeof rapp.description === "string" ? rapp.description : "", 300) ||
    `Use ${appName} on RentPrompts — a ready-to-run generative AI app.`;
  const canonicalAppUrl = `https://rentprompts.com/ai-apps/${rapp.slug}`;
  const jsonLdImages =
    validUrls.length > 0
      ? validUrls
      : ["https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp"];
  const creatorName = (rapp.creator as any)?.user_name;
  const ratingValue = Number((rapp as any).rating);

  const ratingCount =
    Number((rapp as any).ratingCount ?? reviewsArray.length) || 0;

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
    ...(rapp.createdAt ? { datePublished: rapp.createdAt } : {}),
    ...(rapp.updatedAt ? { dateModified: rapp.updatedAt } : {}),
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

  // Visible, server-rendered facts built from the record's own fields.
  const appFacts = buildAppFacts(rapp, totalPrice);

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
          so the canonical H1 + description are rendered here in the server HTML.
          The visible <h1> inside AiAppDetailsClient was demoted to a <div> so this
          stays the page's only H1 once the island hydrates. */}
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
        reviewsContent={reviewsContent}
        reviewsArray={reviewsArray}
        createdTimeLabel={createdTimeLabel}
        initialUserRating={userRating}
      />

      <AppFacts name={appName} data={appFacts} />
    </>
  );
};

export default Page;
