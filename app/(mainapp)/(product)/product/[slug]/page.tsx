import React, { cache } from "react";
import { cookies, headers } from "next/headers";
import { getServerSideUser } from "../../../../../lib/payload-utils";
import { notFound, permanentRedirect } from "next/navigation";
import { Metadata } from "next";
import Container from "@/components/ui/container";
import { getProfileImageUrl, productOfferPrice, stripHtml } from "@/lib/utils";
import { jsonLdHtml } from "@/app/utils/jsonLd";

const R2_BASE = process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2 || "https://assets.rentprompts.com";

const CARD_IMAGES: Record<string, string> = {
  "model-apis": "https://assets.rentprompts.com/model-apis-af241b45fab0.webp",
  "infrastructure": "https://assets.rentprompts.com/infrastructure-6448cdf538a7.webp",
  "hiringant": "https://assets.rentprompts.com/hiringant-195aa573a5fc.webp",
  "edge-ai-box": "https://assets.rentprompts.com/edge-ai-box-457f38cdc9e2.webp",
  "core-ml": "https://assets.rentprompts.com/core-ml-eeec30e8a085.webp",
  "content": "https://assets.rentprompts.com/content-ad97dcd9c133.webp",
  "channel-agents": "https://assets.rentprompts.com/channel-agents-cf52f56d901b.webp",
  "automations": "https://assets.rentprompts.com/automations-83e6f930da02.webp",
  "ai-studio": "https://assets.rentprompts.com/ai-studio-3399b6e0d534.webp",
  "agentic-ai": "https://assets.rentprompts.com/agentic-ai-4d196a33d928.webp",
  "prepowl": "https://assets.rentprompts.com/prepowl-image-fe1e3a70aff0.webp",
  "talent": "https://assets.rentprompts.com/talent-186fe0278166.webp",
};

import ProductDetailsClient from "@/components/ProductDetailsClient";
import EbookProductDetailsClient from "@/components/EbookProductDetailsClient";

import { ProductReel } from "./page.islands";
// Stays ssr:false — data loads client-side anyway (ProductReel.tsx), so SSR would only emit empty skeletons.

// The visitor's session token, forwarded to the backend as an Authorization
// header on the few server-side calls that need to know who is asking.
//
// It used to be forwarded as a `Cookie:` header, but Payload 3.90 only honours a
// cookie token when the request carries a browser Origin / Sec-Fetch-Site header
// (CSRF protection) — server-to-server fetches have neither, so those calls were
// silently treated as anonymous: the viewer's like state/count and own rating
// never reached the page, and owners got a 404 on their own unapproved products.
async function getSessionToken(): Promise<string | undefined> {
  return (await cookies()).get("payload-token")?.value || undefined;
}

async function requestProductBySlug(slug: string, token?: string) {
  const response = await fetch(
    `${
      process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL
    }/api/products/productbyslug/${encodeURIComponent(slug)}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `JWT ${token}` } : {}),
      },
      cache: "no-store",
    }
  );

  if (!response.ok) return null;
  const data = await response.json().catch(() => null);
  const product = data?.data;
  return product ?? null;
}

// Fetch product data from external API. Wrapped in React's cache() so the
// two callers below (generateMetadata + the page body) share ONE network
// request per page render instead of two. Not cached across requests: an
// owner/admin can receive a product that other visitors get a 404 for.
const fetchProductData = cache(async (slug: string) => {
  // The product payload is identical for every visitor (the backend caches it by
  // slug and adds no per-user fields), so it is requested WITHOUT credentials —
  // the fast, edge-cacheable path for every approved product. Non-approved
  // products (draft/pending/denied) are only returned to their owner/admin —
  // everyone else gets a 404, matching the AI App slug behavior — so only when
  // that anonymous lookup finds nothing is it retried as the signed-in viewer.
  const product = await requestProductBySlug(slug);
  if (product) return product;
  const token = await getSessionToken();
  return token ? requestProductBySlug(slug, token) : null;
});

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Performance: Optimized metadata generation
export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;

  const {
    slug
  } = params;

  try {
    if (!slug) {
      return {
        title: "Invalid Product",
        description: "Product slug is missing.",
      };
    }

    const product = await fetchProductData(slug);

    if (!product) {
      return {
        title: "Product Not Found",
        description: "The requested product could not be found.",
        openGraph: {
          title: "Product Not Found",
          description: "The requested product could not be found.",
          images: [
            {
              url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp",
              width: 1200,
              height: 630,
              alt: "Not found",
            },
          ],
        },
      };
    }

    const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || "";
    const productUrl = `${baseUrl}/product/${product.slug}`;

    const fallbackImage =
      "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp";

    const overrideImage = CARD_IMAGES[product.slug];
    // /productbyslug flattens each image to `{ id, url, sizes }` (getProductBySlug.ts),
    // so the cover lives at images[0].url. Reading images[0].image.url (the raw Payload
    // shape) always missed, and every product without an admin-set meta.image was
    // shared with the placeholder logo. The raw shape is kept as a last resort.
    const firstImage =
      overrideImage ||
      product?.meta?.image?.url ||
      product?.images?.[0]?.url ||
      product?.images?.[0]?.image?.url ||
      fallbackImage;

    const validUrls = firstImage ? [firstImage] : [fallbackImage];

    // `meta.description` is the SEO-specific field; `description` is the raw
    // product body (sellers can type HTML into it), so strip tags before it's
    // ever used as a fallback meta/OG/Twitter description.
    const plainDescription = stripHtml(product?.description || "", 160);

    if (process.env.SERVER_ENV !== "prod") {
      return {
        title: product?.name || "Product",
        description: plainDescription,
      };
    }

    return {
      title: product?.meta?.title || product?.name || "Product",
      description:
        product?.meta?.description ||
        plainDescription ||
        "Explore product details on Rentprompts.",

      alternates: {
        canonical: `/product/${product.slug}`,
      },

      openGraph: {
        title: product?.name || "Product",
        description:
          product?.meta?.description ||
          plainDescription ||
          "Product details on Rentprompts.",
        url: productUrl,
        siteName: "Rentprompts.com",
        images: validUrls.map((url) => ({
          url: url.startsWith("/") ? `${baseUrl}${url}` : url,
          alt: `${product?.name || "Product"} image`,
          // Only the placeholder is known to be 1200×630; seller covers are often square,
          // and a wrong size hint makes Facebook/LinkedIn crop or letterbox the preview.
          ...(url === fallbackImage ? { width: 1200, height: 630 } : {}),
        })),
      },

      twitter: {
        card: "summary_large_image",
        title: product?.name || "Product",
        description:
          product?.meta?.description ||
          plainDescription ||
          "Product details on Rentprompts.",
        images: validUrls.map((url) =>
          url.startsWith("/") ? `${baseUrl}${url}` : url
        ),
        site: "@RentPrompts",
      },

      verification: {
        google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
      },
    };
  } catch (error) {
    if ((error as any)?.digest?.startsWith("NEXT_REDIRECT")) throw error;
    return {
      title: "Product Not Found",
      description: "The requested product could not be found.",
    };
  }
}

// The signed-in viewer's own rating + like state for one product. Neither call
// rejects (each degrades to null), so the promise is safe to start early and
// await later.
async function fetchViewerProductState(productId: string) {
  const token = await getSessionToken();
  const authHeader: Record<string, string> = token
    ? { Authorization: `JWT ${token}` }
    : {};
  return Promise.all([
    fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/rating/${productId}`,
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
      .catch((error) => {
        console.error("Error fetching product rating in Page:", error);
        return null;
      }),
    fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/my-likes`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeader,
        },
        body: JSON.stringify({ ids: [productId] }),
        cache: "no-store",
      }
    )
      .then((res) => (res.ok ? res.json() : null))
      .catch((error) => {
        console.error("Error fetching product like state in Page:", error);
        return null;
      }),
  ]);
}

const Page = async (props: PageProps) => {
  const params = await props.params;

  const {
    slug
  } = params;

  // Performance: the viewer's rating/like calls need only product.id, so for a
  // request carrying a session they start the moment the product resolves —
  // overlapping the meapi round trip instead of queueing behind it. The results
  // are still only applied once meapi confirms the user (below).
  const productPromise = fetchProductData(slug);
  const viewerStatePromise = (await cookies()).get("payload-token")?.value
    ? productPromise.then((p) => (p ? fetchViewerProductState(p.id) : null))
    : null;
  const [userResponse, product] = await Promise.all([
    getServerSideUser(await cookies()),
    productPromise,
  ]);
  const { user } = userResponse;
  if (!product) return notFound();

  // Guest price localization (display-only, Product Slug Page): detect the
  // visitor's country from CDN geo headers when available. Guests in India see
  // INR, guests elsewhere see USD; logged-in users are unaffected (Joules).
  const requestHeaders = await headers();
  const guestCountry =
    requestHeaders.get("cf-ipcountry") ||
    requestHeaders.get("x-vercel-ip-country") ||
    null;

  // Redirect old slugs to new canonical slug
  if (product.needsRedirect && product.canonicalSlug) {
    permanentRedirect(`/product/${product.canonicalSlug}`);
  }

  // Per-user state for logged-in visitors (started above); guests skip it.
  let userRating = 0;
  let isInitiallyLiked = false;
  // Cached fallback count from the (CDN-cached) product payload; refreshed below
  // from the uncached my-likes endpoint so it stays in sync with the listing.
  let likes = product?.likesCount || 0;

  if (user?.id) {
    const [ratingJson, likeJson] =
      (await viewerStatePromise) ?? (await fetchViewerProductState(product.id));

    if (ratingJson?.rating !== undefined) {
      userRating = ratingJson.rating;
    }

    if (likeJson) {
      isInitiallyLiked = Array.isArray(likeJson?.likedIds)
        ? likeJson.likedIds.map(String).includes(String(product.id))
        : false;
      const freshCount = likeJson?.counts?.[String(product.id)];
      if (typeof freshCount === "number") likes = freshCount;
    }
  }

  // `product.category` doesn't exist on this response shape — was silently breaking category everywhere (breadcrumb, JSON-LD, "Similar products").
  const label = product.productCategory?.label || undefined;
  const categoryValue = product.productCategory?.value;
  // `listingCategory` is the fixed Product_Type enum ('bundle' | 'course or guide' |
  // 'e-book' | 'code' | 'dataset' | 'other digital products') set via the creator
  // wizard's Step 1 tiles — distinct from productCategory above (an admin-managed
  // taxonomy relationship). The generated Product type predates this enum's real
  // values, hence the cast (same pre-existing gap as `product.discountedPrice` below).
  const isEbook =
    (product as unknown as { listingCategory?: string })?.listingCategory === "e-book";
  const overrideImage = CARD_IMAGES[product.slug];
  // Perf: the hero slider renders at well under the original upload's
  // resolution — use the pre-generated "card" size (768×1024 webp, already
  // computed at upload time, zero extra cost) instead of shipping the full-
  // resolution original. Falls back to the original url for any legacy image
  // that predates size-variant generation.
  const dbUrls =
    product.images
      ?.map((img: any) => img?.sizes?.card || img?.url)
      .filter(
        (url: string | null | undefined) => url && !url.includes("null")
      ) || [];
  const validUrls = overrideImage
    ? [overrideImage, ...dbUrls.filter((u: string) => u !== overrideImage)]
    : dbUrls;

  const userName = (product.user as any)?.user_name;
  const userImage = getProfileImageUrl((product.user as any)?.profileImage);

  // ── SEO: server-rendered, crawlable content + structured data ───────────────
  // The interactive product UI ships as a client-only island (ssr:false), so we
  // render the indexable name/description here in the server HTML, plus JSON-LD.
  const seoDescription =
    stripHtml(
      (typeof product?.meta?.description === "string" && product.meta.description) ||
        (typeof product?.description === "string" ? product.description : ""),
      300,
    ) ||
    `Explore ${product.name} on RentPrompts — generative AI prompts, apps and digital assets.`;
  const canonicalProductUrl = `https://rentprompts.com/product/${product.slug}`;
  const offerPrice = productOfferPrice(product);
  const jsonLdImages =
    validUrls.length > 0
      ? validUrls
      : ["https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp"];

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: seoDescription,
    image: jsonLdImages,
    sku: String(product.id),
    brand: { "@type": "Brand", name: "RentPrompts" },
    ...(label ? { category: label } : {}),
    ...(userName ? { author: { "@type": "Person", name: userName } } : {}),
    url: canonicalProductUrl,
    ...(product.createdAt ? { datePublished: product.createdAt } : {}),
    ...(product.updatedAt ? { dateModified: product.updatedAt } : {}),

    ...(offerPrice !== null
      ? {
          offers: {
            "@type": "Offer",
            price: offerPrice.toFixed(2),
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: canonicalProductUrl,
            seller: { "@type": "Organization", name: "RentPrompts" },
          },
        }
      : {}),
    // aggregateRating is only emitted when there is at least one real rating, so
    // we never ship an unverifiable/empty rating (which Google rejects).
    ...((product as any).rating > 0 && (product as any).ratingCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: (product as any).rating,
            reviewCount: (product as any).ratingCount,
          },
        }
      : {}),
  };

  const breadcrumbItems = [
    { name: "Home", href: "/" },
    { name: "Marketplace", href: "/marketplace" },
    ...(label
      ? [{ name: label, href: `/marketplace/category/${categoryValue}` }]
      : []),
    { name: product.name, href: `/product/${product.slug}` },
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `https://rentprompts.com${item.href}`,
    })),
  };

  const ebookFaqJsonLd = isEbook
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [
          {
            question: "What format will I get?",
            answer:
              "Downloadable PDF, EPUB, or ZIP file — available instantly once your purchase is confirmed.",
          },
          {
            question: "How do I access my purchase?",
            answer:
              "Once your purchase is confirmed, the file becomes available from your account — no separate download link needed.",
          },
          {
            question: "Can I use it on multiple devices?",
            answer: "Yes — download the file to any device you use. There's no device limit.",
          },
          {
            question: "Is checkout secure?",
            answer: "Yes, all purchases go through a secure checkout flow.",
          },
          {
            question: "What if something's wrong with my purchase?",
            answer:
              "Contact support and we'll help sort it out. Refunds are handled under the RentPrompts Refund Policy — where a purchase is eligible, support will arrange it.",
          },
        ].map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      }
    : null;

  return (
    <>
      {/* Structured data — Product + breadcrumb (server-rendered, in initial HTML) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(breadcrumbJsonLd) }}
      />
      {ebookFaqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdHtml(ebookFaqJsonLd) }}
        />
      )}

      {/* Crawlable SEO content — the interactive UI below is a client-only island,
          so the canonical H1 + description are rendered here in the server HTML.
          The ebook island's styled title was demoted to a <div> so this stays the
          page's only H1 once the island hydrates. */}
      <h1 className="sr-only">{product.name}</h1>
      <p className="sr-only">{seoDescription}</p>

      {isEbook ? (
        <EbookProductDetailsClient
          key={product.id}
          product={product}
          user={user}
          validUrls={validUrls}
          label={label}
          likes={likes}
          isInitiallyLiked={isInitiallyLiked}
          userName={userName}
          userImage={userImage}
          createdAt={product.createdAt}
          initialUserRating={userRating}
          guestCountry={guestCountry}
          categoryValue={categoryValue}
        />
      ) : (
        <ProductDetailsClient
          product={product}
          user={user}
          validUrls={validUrls}
          label={label}
          likes={likes}
          isInitiallyLiked={isInitiallyLiked}
          userName={userName}
          userImage={userImage}
          createdAt={product.createdAt}
          initialUserRating={userRating}
          guestCountry={guestCountry}
        />
      )}

      {/* Similar Products - shown to all users including the product creator.
          Ebooks render their own "More from RentPrompts" reel inside
          EbookProductDetailsClient (positioned mid-page, next to the price
          card) — skip this generic bottom-of-page one for them to avoid a
          duplicate reel. */}
      {!isEbook && (
        <div className="bg-muted/30 py-12">
          <Container>
            <ProductReel
              href="/products"
              query={{ category: categoryValue, limit: 8, excludeId: product.id }}
              title="Similar products"
              subtitle={`Browse similar products just like '${product.name}'`}
              user={user}
              mobileSingleCard
            />
          </Container>
        </div>
      )}
    </>
  );
};

export default Page;
