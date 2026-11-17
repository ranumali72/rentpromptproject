import type { Metadata } from "next";
import { seoMetadataOn } from "@/lib/seo/env";
import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { Sparkles } from "lucide-react";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import React from "react";
import WorkGallery from "./WorkGallery";
import ProfileInteractiveSection from "./ProfileStats";
import ProfileCoverBanner from "./ProfileCoverBanner";
import Link from "next/link";
import { getProfileImageUrl } from "@/lib/utils";
import { imageUrl } from "@/app/utils/metadataforslug";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Helper function to fetch data from API. Defaults to a short cache window —
// safe because every current caller except the blogs one passes no cookie/auth
// header, so the response can't vary by requester. The blogs call explicitly
// overrides back to `next: { revalidate: 0 }` (see below) since it passes the
// visitor's cookie and its response IS requester-specific.
async function fetchData(url: string, options?: RequestInit) {
  try {
    const response = await fetch(url, {
      next: { revalidate: 15 },
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      ...options,
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Fetch error:", error);
    throw error;
  }
}

const DEFAULT_AVATAR_MARKER = "rentprompts_avatar_fixed";
// Used for a failed fetch too, so no noindex here: a missing profile is a real HTTP 404
// from layout.tsx (assertRecordExists) for crawlers.
const NOT_FOUND: Metadata = {
  title: "Creator not found",
};

/**
 * Share card for a creator profile: their name as the title and their cover photo (or, failing
 * that, their own avatar) as the image. Without this every profile shared as the generic root
 * card titled "One Stop Generative AI Marketplace".
 *
 * Same URL + options as the page body's fetch, so Next's request memoisation serves both from
 * one network call. Email and other private fields are never put into the tags.
 */
export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { slug } = await props.params;
  const decodedSlug = decodeURIComponent(slug);
  let u: any;
  try {
    u = await fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/find-by-name/${decodedSlug}`,
    );
  } catch {
    return NOT_FOUND;
  }
  if (!u?.id) return NOT_FOUND;

  const handle: string = u?.canonicalUsername || u?.user_name || decodedSlug;
  const displayName: string = (typeof u?.name === "string" && u.name.trim()) || handle;
  const profession: string = u?.genInfo?.profession ?? "";
  const title = `${displayName} (@${handle}) on RentPrompts`;
  const description = `${displayName} is a creator on RentPrompts${
    profession ? ` (${profession})` : ""
  }. Browse their approved AI apps, products, blog posts, courses and bounties.`;

  if (!seoMetadataOn()) return { title, description };

  const cover = imageUrl(u?.coverImage);
  const avatar = getProfileImageUrl(u?.profileImage);
  const ownAvatar = avatar && !avatar.includes(DEFAULT_AVATAR_MARKER) ? imageUrl(avatar) : undefined;
  const image = cover || ownAvatar;
  const path = `/users/${encodeURIComponent(handle)}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "RentPrompts",
      type: "profile",
      // No picture of their own → the site's default card. It must be named explicitly: an
      // openGraph object without `images` replaces the root one and leaves no og:image at all.
      images: [{ url: image || "/opengraph-image.png", alt: displayName }],
    },
    twitter: {
      // Only a square avatar uses the small card; a cover photo or the wide default card
      // (1200×630) uses the large one so it isn't cropped to a square.
      card: cover || !ownAvatar ? "summary_large_image" : "summary",
      title,
      description,
      images: [image || "/opengraph-image.png"],
    },
  };
}

const page = async (props: PageProps) => {
  const params = await props.params;
  const nextCookies = await cookies();
  // Performance: the viewer lookup (meapi) is only needed at render time, so it
  // runs alongside the profile fetches below instead of in front of them. It
  // never rejects, so leaving it un-awaited on the notFound/redirect paths is safe.
  const viewerPromise = getServerSideUser(nextCookies);

  // Authorization, not a forwarded Cookie: Payload 3.90 ignores a cookie token on
  // server-side requests (no browser Origin / Sec-Fetch-Site), so it was anonymous.
  const sessionToken = nextCookies.get("payload-token")?.value;

  const { slug } = params;
  const decodedSlug = decodeURIComponent(slug);

  let userDetails: any;
  try {
    userDetails = await fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/find-by-name/${decodedSlug}`,
    );
  } catch (error) {
    return notFound();
  }

  if (userDetails?.needsRedirect && userDetails?.canonicalUsername) {
    permanentRedirect(`/users/${userDetails.canonicalUsername}`);
  }

  const userId = userDetails.id;
  const portfolioUser = userDetails;
  if (!userId) return notFound();

  let rappsData: any = { docs: [], totalDocs: 0 },
    productsData: any = { docs: [], totalDocs: 0 },
    blogsData: any = { docs: [], totalDocs: 0 },
    coursesData: any = { docs: [], totalDocs: 0 },
    bountiesData: any = { docs: [], totalDocs: 0 },
    remixesData: any = { docs: [], totalDocs: 0 };

  // Fetch all user creations in parallel
  const [
    rappsResult,
    productsResult,
    blogsResult,
    coursesResult,
    bountiesResult,
    remixesResult,
  ] = await Promise.allSettled([
    fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/get-user-approved-rapps/${userId}?limit=12`,
    ),
    fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/get-user-approved-products/${userId}?limit=12`,
    ),
    fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/get-user-approved-blogs/${userId}?limit=12`,
      {
        headers: sessionToken
          ? { Authorization: `JWT ${sessionToken}` }
          : undefined,
        next: { revalidate: 0 },
      },
    ),
    fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/get-user-approved-courses/${userId}?limit=12`,
    ),
    fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/get-user-approved-bounties/${userId}?limit=12`,
    ),
    fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/community-generations/get-user-approved-remixes/${userId}?limit=12`,
    ),
  ]);

  if (rappsResult.status === "fulfilled") rappsData = rappsResult.value;
  else console.error("Error fetching rapps:", rappsResult.reason);

  if (productsResult.status === "fulfilled")
    productsData = productsResult.value;
  else console.error("Error fetching products:", productsResult.reason);

  if (blogsResult.status === "fulfilled") blogsData = blogsResult.value;
  else console.error("Error fetching blogs:", blogsResult.reason);

  if (coursesResult.status === "fulfilled") coursesData = coursesResult.value;
  else console.error("Error fetching courses:", coursesResult.reason);

  if (bountiesResult.status === "fulfilled")
    bountiesData = bountiesResult.value;
  else console.error("Error fetching bounties:", bountiesResult.reason);

  if (remixesResult.status === "fulfilled") remixesData = remixesResult.value;
  else console.error("Error fetching remixes:", remixesResult.reason);

  const { user } = await viewerPromise;

  const profileImage = getProfileImageUrl(portfolioUser?.profileImage);

  // Cover image — string URL directly from user data
  const coverImage: string | null =
    typeof portfolioUser?.coverImage === "string"
      ? portfolioUser.coverImage
      : ((portfolioUser?.coverImage as any)?.url ?? null);
  // Counts now come pre-computed from find-by-name (a $size aggregation in Mongo).
  // The `?? array.length` fallbacks keep this correct if a stale/cached response from
  // before that change is still in flight — they can be dropped once that has rolled out.
  const followers =
    portfolioUser?.followersCount ??
    (portfolioUser?.followers as string[])?.length ??
    0;
  const following =
    portfolioUser?.followingCount ??
    (portfolioUser?.following as string[])?.length ??
    0;
  const likes =
    portfolioUser?.likesCount ??
    (portfolioUser?.likes as string[])?.length ??
    0;
  const interests =
    typeof portfolioUser?.genInfo?.interests === "string"
      ? portfolioUser.genInfo.interests.split(",")
      : Array.isArray(portfolioUser?.genInfo?.interests)
        ? portfolioUser.genInfo.interests
        : [];
  const skills = portfolioUser?.genInfo?.skills
    ? portfolioUser?.genInfo.skills.split(",")
    : [];
  const twitterLink = portfolioUser?.socialMediaLinks?.twitter
    ? portfolioUser.socialMediaLinks.twitter.startsWith("http")
      ? portfolioUser.socialMediaLinks.twitter
      : `https://${portfolioUser.socialMediaLinks.twitter}`
    : "";

  const githubLink = portfolioUser?.socialMediaLinks?.github
    ? portfolioUser.socialMediaLinks.github.startsWith("http")
      ? portfolioUser.socialMediaLinks.github
      : `https://${portfolioUser.socialMediaLinks.github}`
    : "";

  const discordLink = portfolioUser?.socialMediaLinks?.discord
    ? portfolioUser.socialMediaLinks.discord.startsWith("http")
      ? portfolioUser.socialMediaLinks.discord
      : `https://${portfolioUser.socialMediaLinks.discord}`
    : "";

  const displayName =
    portfolioUser?.name ||
    portfolioUser?.user_name ||
    portfolioUser?.email?.split("@")[0] ||
    "User";
  const profession = portfolioUser?.genInfo?.profession ?? "";
  const experience = portfolioUser?.genInfo?.workExperience ?? "";

  const getInitials = (name: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const hasProfileImage = !!portfolioUser?.profileImage?.url;

  const socialLinks = [
    {
      name: "Twitter",
      link: twitterLink,
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 396 396" fill="currentColor">
          <path d="M301.026 37.125H355.608L236.362 173.415L376.645 358.875H266.805L180.774 246.394L82.335 358.875H27.72L155.265 213.097L20.691 37.125H133.32L211.084 139.936L301.026 37.125ZM281.869 326.205H312.114L116.886 68.079H84.4305L281.869 326.205Z" />
        </svg>
      ),
    },
    {
      name: "GitHub",
      link: githubLink,
      icon: (
        <svg className="w-5.5 h-5.5" fill="currentColor" viewBox="0 0 24 24">
          <path
            fillRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
            clipRule="evenodd"
          />
        </svg>
      ),
    },
    {
      name: "Discord",
      link: discordLink,
      icon: (
        <svg className="w-5.5 h-5.5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20.317 4.369a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037 13.9 13.9 0 00-.608 1.248 19.22 19.22 0 00-5.785 0 13.365 13.365 0 00-.617-1.248.077.077 0 00-.079-.037c-1.692.295-3.343.82-4.885 1.515a.064.064 0 00-.029.025C.533 9.473-.32 14.444.099 19.378a.08.08 0 00.031.056 19.982 19.982 0 005.996 3.044.078.078 0 00.084-.028 13.452 13.452 0 001.144-1.87.077.077 0 00-.041-.108 13.123 13.123 0 01-1.872-.903.078.078 0 01-.008-.13c.125-.094.25-.192.371-.291a.075.075 0 01.077-.01c3.927 1.832 8.18 1.832 12.061 0a.075.075 0 01.079.009c.122.1.247.198.372.291a.078.078 0 01-.006.13 12.62 12.62 0 01-1.873.903.077.077 0 00-.04.109c.362.654.765 1.288 1.144 1.87a.078.078 0 00.084.028 19.953 19.953 0 006.001-3.044.08.08 0 00.031-.056c.512-5.308-.883-10.258-4.452-14.984a.067.067 0 00-.03-.025zM8.02 15.331c-1.185 0-2.167-1.086-2.167-2.419 0-1.333.955-2.419 2.167-2.419 1.217 0 2.202 1.092 2.173 2.419 0 1.333-.955 2.419-2.173 2.419zm7.959 0c-1.185 0-2.167-1.086-2.167-2.419 0-1.333.955-2.419 2.167-2.419 1.217 0 2.202 1.092 2.173 2.419 0 1.333-.955 2.419-2.173 2.419z" />
        </svg>
      ),
    },
  ];

  return (
    <>
      <div className="max-w-[1350px] mx-auto w-full px-4 sm:px-6 lg:px-8 mt-10 md:mt-20 pt-8">
        {/* Cover Banner Section */}
        <ProfileCoverBanner coverImage={coverImage} />

        {/* Profile Info Header (Overlapping Banner) */}
        <div className="relative -mt-14 md:-mt-16 px-2 md:px-6 z-20 w-full">
          {/* Name + buttons + stats — all in one reactive client component, which now wraps the avatar */}
          <ProfileInteractiveSection
            avatarNode={
              <div className="shrink-0 p-1 bg-[#0c051a] rounded-full w-24 h-24 md:w-36 md:h-36 flex items-center justify-center shadow-xl border-4 border-[#0c051a]">
                <Image
                  className="w-full h-full rounded-full object-cover"
                  src={profileImage}
                  alt="Profile image"
                  width={144}
                  height={144}
                />
              </div>
            }
            userPortfolio={portfolioUser}
            loginUser={user}
            displayName={displayName}
            profession={profession}
            isVerified={!!portfolioUser?.isVerified}
            initialFollowers={followers}
            initialFollowing={following}
            initialLikes={likes}
            aiAppsCount={rappsData?.totalDocs ?? 0}
            productsCount={productsData?.totalDocs ?? 0}
            skills={skills.map((sk: string) => sk.trim()).filter(Boolean)}
          />
        </div>

        {/* Interests section — hidden for now
        <div className="grid grid-cols-1 gap-6 mt-8 w-full">
          Interests Section
          <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-fuchsia-500 fill-fuchsia-500/10" />
              <span>Interests</span>
            </h3>
            {interests.length === 0 ? (
              <span className="text-slate-500 text-sm italic">No interests listed yet.</span>
            ) : (
              <div className="flex flex-wrap gap-2">
                {interests.map((interest: string, i: number) => {
                  const cleaned = interest.trim();
                  if (!cleaned) return null;
                  return (
                    <div
                      key={i}
                      className="bg-white/[0.03] border border-white/[0.06] text-white px-2.5 py-1.5 rounded-lg text-xs font-medium hover:border-white/[0.12] transition-colors capitalize"
                    >
                      {cleaned}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        */}

        <div className="bg-gradient-to-r from-transparent via-neutral-800 to-transparent w-full my-7 h-[1px]" />

        {/* Work Section Heading */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            Work
          </h2>
        </div>

        {/* Tabbed Work Gallery Component */}
        <WorkGallery
          rappsData={rappsData}
          productsData={productsData}
          bountiesData={bountiesData}
          blogsData={blogsData}
          coursesData={coursesData}
          remixesData={remixesData}
          user={user}
          userId={userId}
        />
      </div>
    </>
  );
};

export default page;
