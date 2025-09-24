import Image from "next/image";
import dynamic from "next/dynamic";
import { notFound } from "next/navigation";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { Metadata } from "next";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../lib/payload-utils";
import Link from "next/link";
import axios from "axios";
//import userIcon from "@/public/img/6c4457344663501.647c92db82cef-1-1024x1024.jpg";
import DescriptionToggle from "@/components/DescriptionToggle";
import ImageGallery from "@/components/ImageGallery";
import StarRating from "@/components/RatingStar";
import { capitalizeFirstLetter } from "@/lib/capitalizeFirstLetter";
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


  const validUrls = rapp.images
    .map(({ image }: any) => (typeof image === "string" ? image : image.url))

    .filter(Boolean) as string[];

  const likes = (rapp.likes as string[]).length;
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
  return (
    <Container>
      <Loader />
      <div className="flex flex-col md:flex-row justify-around md:gap-5 lg:gap-10 text-card-foreground py-6 px-4 md:mx-8 md:mt-16">
        <div className="w-full md:w-1/2 bg-card h-fit card-border-enhanced text-card-foreground md:px-6 md:py-4 pt-4 md:mx-0 rounded-lg shadow-lg">
          <div className="flex flex-col mb-4 w-full">
            {/* <Image
              width="500"
              height="500"
              src={validUrls[0] ? validUrls[0] : "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp"}
              alt="App Icon"
              className="h-60 lg:h-96 object-cover rounded mr-3 mb-3 w-full"
            /> */}
            <ImageGallery images={validUrls} />
            <div>
              {rapp?.status === "approved" && (
                <div className="flex justify-between items-start md:items-center mb-3 flex-col-reverse md:flex-row gap-2 ">
                  <h1 className="text-3xl font-bold capitalize text-card-foreground">{rapp.name}</h1>
                  <LikeButton
                    productId={rapp.id}
                    userId={user?.id ?? null}
                    initialLikes={likes}
                    isInitiallyLiked={isInitiallyLiked}
                  />
                </div>
              )}

              <div className="text-muted-foreground mb-4 flex items-start">
                <DescriptionToggle description={rapp.description} />
              </div>
              {rapp?.status === "approved" && (
                <div className="flex gap-3">
                  <div>
                    {/* Add Star Rating here */}
                    <StarRating rappId={rapp.id} user={user} />
                  </div>
                </div>
              )}
              <div className="mt-4 text-muted-foreground">
                <div>
                  {rapp.affiliated_with && (
                    <div>
                      Affiliated With :{" "}
                      <a
                        href={rapp.affiliated_with}
                        className=" text-muted-foreground underline"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {rapp.affiliated_with.substring(0, 30) + "..."}
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div
            className={`flex items-center mb-4 ${rapp.totalCost + rapp.price === 0 ? "bg-primary pl-[7px] tracking-wider" : "bg-secondary/50"} max-w-fit rounded-2xl pl-[10px] text-lg font-bold pr-[-3px] card-border`}
          >
            <p className="text-xl font-bold">
              {" "}
              {rapp.totalCost + rapp.price === 0
                ? "FREE"
                : rapp.totalCost + rapp.price}
            </p>
            {rapp.totalCost + rapp.price === 0 ? (
              ""
            ) : (
              <Image
                src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                alt="Coin"
                width={23}
                height={23}
              />
            )}
            &nbsp;
          </div>

          {rapp.getprompt && user?.id !== rapp.creatorId && (
            <div
              className="flex items-center mb-4 bg-secondary card-border
             hover:bg-grey/30 text-card-foreground max-w-fit rounded-2xl p-1 px-1 text-lg font-bold transition-colors"
            >
              <GetPrompt user={user} rapp={rapp} id={rapp.id} />
              &nbsp;
            </div>
          )}

          <div className="flex justify-between">
            <div className="flex flex-row gap-2">
              <h2 className="bg-secondary w-fit text-card-foreground px-2 py-1 rounded-2xl uppercase card-border text-xl ">
                {rapp.modelType}
              </h2>
              <h2 className="bg-secondary w-fit text-card-foreground px-2 py-1 rounded-2xl uppercase card-border text-xl">
                {rapp.modelName}
              </h2>
            </div>
            <div className="text-sm bg-secondary/50 text-muted-foreground px-2 py-1 rounded-2xl uppercase card-border ">
              {" "}
              {getRelativeTime(rapp.createdAt)}
            </div>
          </div>

          <div className="flex items-center mt-4 mb-4">
            <Image
              width="500"
              height="500"
              // src={rapp?.creator?.profileImage?.url}
              // src={Profile ?? userIcon}
              src={Profile ?? "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/6c4457344663501.647c92db82cef-1-1024x1024.jpg"}
              alt="User Avatar"
              className="w-10 h-10 rounded-full mr-2 object-cover"
            />
            <Link prefetch={true}
              href={`/users/${rapp.creatorName}`}
              // target="_blank"
              className="bg-secondary text-card-foreground px-2 py-1 rounded first-letter:uppercase hover:bg-secondary/80 transition-colors card-border"
            >
              @{" "}
              {capitalizeFirstLetter(
                rapp.creatorName == undefined ? "Anonymous" : rapp.creatorName
              )}
            </Link>
          </div>
          {rapp?.status === "approved" && (
            <div className="-mt-14 md:block hidden ">
              <AnimatedModalDemo user={user} rappId={rapp.id} rapp={rapp} />
            </div>
          )}
        </div>
        <div className="w-full md:w-1/2 mx-auto">
          <div className="bg-card card-border-enhanced text-card-foreground pt-4 rounded-lg shadow-lg w-full">
            <RentForm rapp={rapp} user={user} />
            <div className="flex justify-center items-center"></div>
          </div>
          <p className="-mb-5 mt-3 text-center">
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
      {/* <div className="-mt-20">
        <AppleCardsCarouselDemo user={user} rappId={rapp.id} />
      </div> */}
      <div className=" md:hidden sm:block p-1">
        <AnimatedModalDemo user={user} rappId={rapp.id} rapp={rapp} />
      </div>
    </Container>
  );
};

export default Page;