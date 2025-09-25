import Image from "next/image";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import Container from "@/components/ui/container";
import Price from "@/components/Price";
import Loader from "@/components/Loader";
import { Metadata, ResolvingMetadata } from "next";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../lib/payload-utils";
import Link from "next/link";
import axios from "axios";
import userIcon from "@/public/img/6c4457344663501.647c92db82cef-1-1024x1024.jpg";
import DescriptionToggle from "@/components/DescriptionToggle";
import { metadata } from "@/app/layout";
import ImageGallery from "@/components/ImageGallery";
import StarRating from "@/components/RatingStar";
import { capitalizeFirstLetter } from "@/lib/capitalizeFirstLetter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
const RentForm = dynamic(() => import("../../../../components/rent/RentForm"));
const LikeButton = dynamic(() => import("@/components/RappLikeButton"));
const GetPrompt = dynamic(() => import("@/components/ui/GetPrompt"));
const AnimatedModalDemo = dynamic(() => import("@/components/AnimatedModalDemo"));

// import { AppleCardsCarouselDemo } from "@/components/AppleCardCarousel";

interface PageProps {
  params: {
    slug: string;
  };
}
const BREADCRUMBS = [
  { id: 1, name: "Home", href: "/" },
  { id: 2, name: "AI Apps", href: "/ai-apps" },
];

export async function generateMetadata({
  params: { slug },
}: PageProps): Promise<Metadata> {
  const { data: rapp } = await axios.get(
    `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/getRappSlug/${slug}`
  );

  if (!rapp) return notFound();

  const img = rapp.images[0]?.image?.url;
  const rentUrl = `${process.env.PAYLOAD_PUBLIC_SITE_URL}/ai-apps/${rapp.slug}`;
  const rappsimg = img
    ? img
    : "https ://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.png";

  const metadata: Metadata =
    process.env.SERVER_ENV === "prod"
      ? {
          title: rapp.name,
          description: rapp?.description,
          alternates: {
            canonical: `/ai-apps/${rapp.slug}`,
          },
          openGraph: {
            title: rapp.name,
            description: rapp?.description,
            url: rentUrl,
            siteName: "Rentprompt.com",
            images: [rappsimg],
          },
          twitter: {
            card: "summary_large_image",
            title: rapp.name,
            description: rapp?.description,
            images: [rappsimg],
          },
          verification: {
            google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
          },
        }
      : null;

  return metadata;
}

const Page = async ({ params: { slug } }: PageProps) => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  const { data: rapp } = await axios.get(
    `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/getRappSlug/${slug}`
  );
  if (!rapp) return notFound();

  const validUrls = rapp.images
    .map(({ image }: any) => (typeof image === "string" ? image : image.url))

    .filter(Boolean) as string[];

  const likes = (rapp.likes as string[]).length;
  const isInitiallyLiked = rapp.likes.some(
    (like: any) => like.user?.id === user?.id
  );
  const Profile = (rapp.creatorProfile as any)?.url;

  const purchasesCount: number = Array.isArray(rapp.purchases)
    ? rapp.purchases.length
    : 0;
  const systemVariables: string[] = Array.isArray(rapp.systemVariables)
    ? rapp.systemVariables
    : [];
  const userVariables: string[] = Array.isArray(rapp.userVariables)
    ? rapp.userVariables
    : [];
  const negativeVariables: string[] = Array.isArray(rapp.negativeVariables)
    ? rapp.negativeVariables
    : [];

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
  return (
    <Container>
      <Loader />
      <div className="px-4 md:px-8 lg:px-10 pt-6 md:pt-12 lg:pt-16">
        {/* Hero: Single card with Info (left) and Image (right) */}
        <div className="bg-card card-border-enhanced rounded-lg shadow-lg p-4 md:p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            {/* Info (Left) */}
            <div className="lg:col-span-7">
              {/* Header with Title & Like */}
              {rapp?.status === "approved" && (
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <h1 className="text-3xl font-bold capitalize text-card-foreground">
                    {rapp.name}
                  </h1>
                  <LikeButton
                    productId={rapp.id}
                    userId={user?.id ?? null}
                    initialLikes={likes}
                    isInitiallyLiked={isInitiallyLiked}
                  />
                </div>
              )}

              {/* Price / Free pill */}
              <div
                className={`mt-4 inline-flex items-center ${
                  rapp.totalCost + rapp.price === 0
                    ? "bg-primary pl-[7px] tracking-wider"
                    : "bg-secondary/50"
                } max-w-fit rounded-2xl pl-[10px] text-lg font-bold pr-2 card-border`}
              >
                <p className="text-xl font-bold">
                  {rapp.totalCost + rapp.price === 0 ? "FREE" : rapp.totalCost + rapp.price}
                </p>
                {rapp.totalCost + rapp.price !== 0 && (
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Coin"
                    width={23}
                    height={23}
                    className="ml-1"
                  />
                )}
              </div>

              {/* Description */}
              <div className="text-muted-foreground mt-4">
                <DescriptionToggle description={rapp.description} />
              </div>

              {/* Actions: Rating + Get Prompt */}
              {rapp?.status === "approved" && (
                <div className="flex flex-wrap items-center gap-3 mt-3">
                  <StarRating rappId={rapp.id} user={user} />
                  {rapp.getprompt && user?.id !== rapp.creatorId && (
                    <div className="bg-secondary hover:bg-secondary/80 transition-colors text-card-foreground rounded-2xl px-2 py-1 card-border">
                      <GetPrompt user={user} rapp={rapp} id={rapp.id} />
                    </div>
                  )}
                </div>
              )}

              {/* Stats bar */}
              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <span className="bg-secondary px-2 py-1 rounded-2xl uppercase card-border">{rapp.modelType}</span>
                <span className="bg-secondary px-2 py-1 rounded-2xl uppercase card-border">{rapp.modelName}</span>
                <span className="bg-secondary/50 px-2 py-1 rounded-2xl card-border text-muted-foreground">{getRelativeTime(rapp.createdAt)}</span>
                <span className="bg-secondary/50 px-2 py-1 rounded-2xl card-border text-muted-foreground">{likes} Likes</span>
                <span className="bg-secondary/50 px-2 py-1 rounded-2xl card-border text-muted-foreground">{purchasesCount} Runs</span>
              </div>

              {/* Creator */}
              <div className="flex items-center mt-4">
                <Image
                  width={40}
                  height={40}
                  src={Profile ?? userIcon}
                  alt="Creator Avatar"
                  className="w-10 h-10 rounded-full mr-2 object-cover"
                />
                <Link
                  prefetch={true}
                  href={`/users/${rapp.creatorName}`}
                  className="bg-secondary text-card-foreground px-2 py-1 rounded first-letter:uppercase hover:bg-secondary/80 transition-colors card-border"
                >
                  @{" "}
                  {capitalizeFirstLetter(rapp.creatorName == undefined ? "Anonymous" : rapp.creatorName)}
                </Link>
              </div>

              {/* Affiliated link */}
              {!!rapp.affiliated_with && (
                <div className="mt-3 text-muted-foreground">
                  Affiliated With:{" "}
                  <a href={rapp.affiliated_with} className="underline" target="_blank" rel="noopener noreferrer">
                    {rapp.affiliated_with.substring(0, 30) + "..."}
                  </a>
                </div>
              )}
            </div>

            {/* Image (Right) */}
            <div className="lg:col-span-5">
              <ImageGallery images={validUrls} />
            </div>
          </div>
        </div>

        {/* Tabs Section (full width) */}
        <div className="bg-card card-border-enhanced rounded-lg shadow-lg p-4 md:p-6 mt-6">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="mb-2">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="howto">How to Use</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
              <TabsTrigger value="faq">FAQ</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-4">
              <DescriptionToggle description={rapp.description} />
            </TabsContent>

            <TabsContent value="howto" className="mt-4 space-y-4 text-muted-foreground">
              <ol className="list-decimal ml-5 space-y-2">
                <li>Open the app and provide the required inputs.</li>
                <li>Click Run to generate the output.</li>
                <li>Preview results and download/share as needed.</li>
              </ol>
              {(systemVariables.length > 0 || userVariables.length > 0 || negativeVariables.length > 0) && (
                <div className="mt-2">
                  <h4 className="font-semibold text-card-foreground">Variables</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-2 text-sm">
                    <div>
                      <p className="font-medium text-card-foreground">System</p>
                      <ul className="list-disc ml-5">
                        {systemVariables.map((v, i) => (
                          <li key={`sys-${i}`}>{v}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-medium text-card-foreground">Prompt</p>
                      <ul className="list-disc ml-5">
                        {userVariables.map((v, i) => (
                          <li key={`usr-${i}`}>{v}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-medium text-card-foreground">Negative</p>
                      <ul className="list-disc ml-5">
                        {negativeVariables.map((v, i) => (
                          <li key={`neg-${i}`}>{v}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="reviews" className="mt-2">
              <div className="space-y-3">
                <StarRating rappId={rapp.id} user={user} />
                <p className="text-sm text-muted-foreground">User reviews will appear here.</p>
              </div>
            </TabsContent>

            <TabsContent value="faq" className="mt-2 space-y-3 text-sm text-muted-foreground">
              <div>
                <p className="text-card-foreground font-medium">What is this app?</p>
                <p>This AI app helps you generate high‑quality results based on your inputs.</p>
              </div>
              <div>
                <p className="text-card-foreground font-medium">How do I run it?</p>
                <p>Use the Run App panel below, provide inputs, and click Run.</p>
              </div>
              <div>
                <p className="text-card-foreground font-medium">Do I need credits?</p>
                <p>If not FREE, you’ll see the total cost near the title before running.</p>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Generate Section at bottom */}
        <div className="bg-card card-border-enhanced text-card-foreground rounded-lg shadow-lg p-4 md:p-5 mt-6">
          <RentForm rapp={rapp} user={user} />
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Need help?{" "}
            <Link
              href="https://discordapp.com/channels/1179720072370065428/1280188340108525661"
              target="_blank"
              className="ml-1 underline text-primary"
            >
              Contact Support Team
            </Link>
          </p>
        </div>
      </div>
    </Container>
  );
};

export default Page;
