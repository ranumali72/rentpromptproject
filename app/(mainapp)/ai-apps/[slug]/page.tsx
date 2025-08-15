import Image from "next/image";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import Container from "@/components/ui/container";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../lib/payload-utils";
import Link from "next/link";
import userIcon from "@/public/img/6c4457344663501.647c92db82cef-1-1024x1024.jpg";
import DescriptionToggle from "@/components/DescriptionToggle";
import ImageGallery from "@/components/ImageGallery";
import StarRating from "@/components/RatingStar";
import { capitalizeFirstLetter } from "@/lib/capitalizeFirstLetter";
import { getRelativeTime } from "@/lib/getRelativeTime";
import { Suspense } from "react";

// Lazy load non-critical components with better loading states
const RentForm = dynamic(() => import("../../../../components/rent/RentForm"), {
  ssr: false,
  loading: () => (
    <div className="animate-pulse bg-gray-700 h-64 rounded-lg flex items-center justify-center">
      <div className="text-white">Loading Form...</div>
    </div>
  ),
});

const LikeButton = dynamic(() => import("@/components/RappLikeButton"), {
  ssr: false,
  loading: () => (
    <div className="animate-pulse bg-gray-600 h-8 w-16 rounded"></div>
  ),
});

const GetPrompt = dynamic(() => import("@/components/ui/GetPrompt"), {
  ssr: false,
  loading: () => (
    <div className="animate-pulse bg-indigo-600 h-8 w-24 rounded"></div>
  ),
});

const AnimatedModalDemo = dynamic(
  () => import("@/components/AnimatedModalDemo"),
  {
    ssr: false,
    loading: () => (
      <div className="animate-pulse bg-gray-600 h-10 w-32 rounded"></div>
    ),
  }
);

// Remove unused Loader component that was causing render blocking
// const Loader = dynamic(() => import("@/components/Loader"), {
//   ssr: false,
// });

interface PageProps {
  params: {
    slug: string;
  };
}

const BREADCRUMBS = [
  { id: 1, name: "Home", href: "/" },
  { id: 2, name: "AI Apps", href: "/ai-apps" },
];

// Optimized fetch function with better error handling and caching
// const cache = new Map<string, any>();
// console.log("Cache initialized:", cache);
// async function fetchRappData(slug: string) {
//   console.log("Fetching fetchRappData for slug:", slug);

//   try {
//     const res = await fetch(
//       `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/getRappSlug/${slug}`,
//       {
//         method: "GET",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         cache: "no-store", // 5 minutes cache
//       }
//     );
//     console.log("Response status for fetchRappData:", res.status);
//     console.log("Response ok is true or false:", res.ok);

//     if (!res.ok) {
//       console.error(
//         `Failed to fetch rapp data for slug: ${slug}, status: ${res.status}, statusText: ${res.statusText}`
//       );
//       return null;
//     }

//     // const rapp = await res.json();
//     // const responseText = await res.text();
//     // const rapp = JSON.parse(responseText);
//     const clonedRes = res.clone();
//     const rapp = await clonedRes.json();
//     // console.log("Fetched rapp images data:", rapp.images);
//     console.log("Fetched rapp data:", rapp);
//     // cache.set(slug, rapp || null); // Cache the parsed result
//     return rapp || null;
//   } catch (error) {
//     console.error("Error fetching rapp data:", error);
//     // cache.set(slug, null);
//     return null;
//   }
// }

export async function generateMetadata({
  params: { slug },
}: PageProps): Promise<Metadata> {
  // console.log("Slug used in generateMetadata:", slug);
  // const rapp = await fetchRappData(slug);
  let rapp = null;

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/getRappSlug/${slug.toLowerCase()}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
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

    // if (process.env.NODE_ENV === "development") {
    //   const resClone = res.clone();
    //   // console.log("Metadata raw body:", await resClone.text());
    // }

    rapp = await res.json();
    console.log("Fetched rapp data:", rapp);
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
  console.log("Page component received params:", slug);
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  let rapp = null;

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/getRappSlug/${slug.toLowerCase()}`,
      {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      console.error(
        `Failed to fetch rapp for page: ${slug}, status: ${res.status}`
      );
      return notFound();
    }

    // if (process.env.NODE_ENV === "development") {
    //   const resClone = res.clone();
    //   console.log("Page raw body:", await resClone.text());
    // }

    rapp = await res.json();
    // console.log("Rapp data fetched in Page component:", rapp);
  } catch (error) {
    console.error("Error fetching rapp in Page:", error);
    return notFound();
  }
  // const rapp = await fetchRappData(slug);
  console.log("Rapp data fetched in Page component:", rapp);
  if (!rapp) return notFound();

  // Optimize image processing
  const validUrls =
    (rapp.images
      ?.map(({ image }: any) =>
        typeof image === "string" ? image : image?.url
      )
      .filter(Boolean) as string[]) || [];

  const likes = Array.isArray(rapp.likes) ? rapp.likes.length : 0;
  const isInitiallyLiked =
    Array.isArray(rapp.likes) &&
    rapp.likes.some((like: any) => like.user?.id === user?.id);
  const Profile = (rapp.creatorProfile as any)?.url;

  // Precompute values to avoid runtime calculations
  const totalCost = (rapp.totalCost || 0) + (rapp.price || 0);
  const isFree = totalCost === 0;
  const isApproved = rapp?.status === "approved";
  const showGetPrompt = rapp.getprompt && user?.id !== rapp.creatorId;
  const creatorName = rapp.creatorName || "Anonymous";

  return (
    <Container>
      <div className="flex flex-col md:flex-row justify-around md:gap-5 lg:gap-10 text-white py-6 px-4 md:mx-8 md:mt-16">
        <div className="w-full md:w-1/2 bg-indigo-800 h-fit md:border-2 border-indigo-600 text-white md:px-6 md:py-4 pt-4 md:mx-0 rounded-lg shadow-lg">
          <div className="flex flex-col mb-4 w-full">
            <Suspense
              fallback={
                <div className="animate-pulse bg-gray-700 h-60 lg:h-96 rounded mb-3"></div>
              }
            >
              <ImageGallery
                images={validUrls}
                baseSlug={rapp?.slug}
                imageData={rapp?.images}
              />
            </Suspense>

            <div>
              {isApproved && (
                <div className="flex justify-between items-start md:items-center mb-3 flex-col-reverse md:flex-row gap-2">
                  <h1 className="text-3xl font-bold capitalize">{rapp.name}</h1>
                  <Suspense
                    fallback={
                      <div className="animate-pulse bg-gray-600 h-8 w-16 rounded"></div>
                    }
                  >
                    <LikeButton
                      productId={rapp.id}
                      userId={user?.id ?? null}
                      initialLikes={likes}
                      isInitiallyLiked={isInitiallyLiked}
                    />
                  </Suspense>
                </div>
              )}

              <div className="text-zinc-400 mb-4 flex items-start">
                <DescriptionToggle description={rapp.description} />
              </div>

              {isApproved && (
                <div className="flex gap-3">
                  <div>
                    <Suspense
                      fallback={
                        <div className="animate-pulse bg-gray-600 h-6 w-24 rounded"></div>
                      }
                    >
                      <StarRating rappId={rapp.id} user={user} />
                    </Suspense>
                  </div>
                </div>
              )}

              {rapp.affiliated_with && (
                <div className="mt-4">
                  <div>
                    Affiliated With:{" "}
                    <a
                      href={rapp.affiliated_with}
                      className="text-green-500 underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {rapp.affiliated_with.substring(0, 30)}...
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div
            className={`flex items-center mb-4 ${isFree ? "bg-green-500 pl-[7px] tracking-wider" : "bg-white/30"} max-w-fit rounded pl-[10px] text-lg font-bold pr-[-3px]`}
          >
            <p className="text-xl font-bold">{isFree ? "FREE" : totalCost}</p>
            {!isFree && (
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                alt="Coin"
                width={23}
                height={23}
                loading="lazy"
              />
            )}
            &nbsp;
          </div>

          {showGetPrompt && (
            <div className="flex items-center mb-4 bg-indigo-900 border border-violet-400 hover:bg-indigo-700 text-white max-w-fit rounded p-1 px-1 text-lg font-bold">
              <Suspense
                fallback={
                  <div className="animate-pulse bg-indigo-600 h-8 w-24 rounded"></div>
                }
              >
                <GetPrompt user={user} rapp={rapp} id={rapp.id} />
              </Suspense>
              &nbsp;
            </div>
          )}

          <div className="flex justify-between">
            <div className="flex flex-row gap-2">
              {rapp?.modelType && (
                <h2 className="bg-white w-fit text-indigo-600 px-2 py-1 rounded uppercase ">
                  {rapp?.modelType}
                </h2>
              )}
              {rapp?.modelName && (
                <h2 className="bg-white w-fit text-indigo-600 px-2 py-1 rounded uppercase">
                  {rapp?.modelName}
                </h2>
              )}
            </div>
            {rapp.createdAt && (
              <div className="text-sm bg-white/30 text-white px-2 py-1 rounded">
                {" "}
                {getRelativeTime(rapp.createdAt)}
              </div>
            )}
          </div>

          <div className="flex items-center mt-4 mb-4">
            <Image
              width={40}
              height={40}
              src={Profile || userIcon}
              alt="User Avatar"
              className="w-10 h-10 rounded-full mr-2 object-cover"
              loading="lazy"
            />
            <Link
              href={`/users/${creatorName}`}
              className="bg-white text-indigo-600 px-2 py-1 rounded first-letter:uppercase"
            >
              @ {capitalizeFirstLetter(creatorName)}
            </Link>
          </div>

          {isApproved && (
            <div className="-mt-14 md:block hidden">
              <Suspense
                fallback={
                  <div className="animate-pulse bg-gray-600 h-10 w-32 rounded"></div>
                }
              >
                <AnimatedModalDemo user={user} rappId={rapp.id} rapp={rapp} />
              </Suspense>
            </div>
          )}
        </div>

        <div className="w-full md:w-1/2 mx-auto">
          <div className="bg-dash-foreground border-4 border-muted-foreground text-white pt-4 rounded-lg shadow-lg w-full">
            <Suspense
              fallback={
                <div className="animate-pulse bg-gray-700 h-64 rounded-lg flex items-center justify-center">
                  <div className="text-white">Loading Form...</div>
                </div>
              }
            >
              <RentForm rapp={rapp} user={user} />
            </Suspense>
          </div>

          <p className="-mb-5 mt-3 text-center">
            Need help?{" "}
            <Link
              href="https://discordapp.com/channels/1179720072370065428/1280188340108525661"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 underline text-green-400"
            >
              Contact Support Team
            </Link>
          </p>
        </div>
      </div>

      <div className="md:hidden sm:block p-1">
        <Suspense
          fallback={
            <div className="animate-pulse bg-gray-600 h-10 w-32 rounded"></div>
          }
        >
          <AnimatedModalDemo user={user} rappId={rapp.id} rapp={rapp} />
        </Suspense>
      </div>
    </Container>
  );
};

export default Page;
