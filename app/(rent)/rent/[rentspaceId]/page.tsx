import Image from "next/image";
import { Star, Info, History, Heart } from "lucide-react";
import { getPayloadClient } from "@/server/get-payload";
import { notFound } from "next/navigation";
import RentForm from "../../../../components/rent/RentForm";
import Container from "@/components/ui/container";
import Price from "@/components/Price";
import coinImage from "../../../../public/img/coin-png.png";
import Loader from "@/components/Loader";
import { Metadata, ResolvingMetadata } from "next";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../../lib/payload-utils";
import Link from "next/link";
import LikeButton from "@/components/RappLikeButton";
import axios from "axios";

// import { Metadata } from "next";
interface PageProps {
  params: {
    rentspaceId: string;
  };
}
const BREADCRUMBS = [
  { id: 1, name: "Home", href: "/" },
  { id: 2, name: "Rent", href: "/rent" },
];

export async function generateMetadata(
  { params: { rentspaceId } }: PageProps,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const payload = await getPayloadClient();
  const previousImage = (await parent).openGraph?.images || [];

  // const rapps: any = await payload.findByID({
  //   collection: "rapps",
  //   id: rentspaceId,
  // });

  const { data: rapps } = await axios.get(
    `${process.env.NEXT_PUBLIC_SERVER_URL}/api/rapps/api3/rapps/${rentspaceId}`
  );

  if (!rapps) return notFound();
  //  console.log('====================================');
  // console.log("api3 rapps", rapps);
  //  console.log('====================================');
  const img = rapps.images[0]?.image?.url;
  const rentUrl = `${process.env.PAYLOAD_PUBLIC_SITE_URL}/rent/${rapps.id}`;
  const rappsimg = img ? img : "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.png";


  //new coded added  for totalprice 

 
  return {  
    title: rapps.name,
    description: rapps?.description,
    alternates:{
      canonical:`/rent/${rapps.id}`,
    },
    openGraph: {
      title: rapps.name,
      description: rapps?.description,
      url: rentUrl,
      siteName: "Rentprompt.com",
      images: [rappsimg],
    },
    verification: {
      google: 's_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo',
    },
  };
}

const Page = async ({ params }: PageProps) => {
  const { rentspaceId } = params;

  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  const payload = await getPayloadClient();

  const { docs: rapps } = await payload.find({
    collection: "rapps",
    limit: 1,
    depth: 3,
    where: {
      id: {
        equals: rentspaceId,
      },
    },
  });

  const [rapp]: any = rapps;

  // console.log("rapps:",rapp )

  if (!rapp) return notFound();

  const validUrls = rapp.images
    .map(({ image }: any) => (typeof image === "string" ? image : image.url))

    .filter(Boolean) as string[];

  const type = rapp.modelType;

  const modelName =
    typeof rapp.model !== "string" ? rapp.model?.name : "Unknown ID";

  const likes = (rapp.likes as string[]).length;
  const isInitiallyLiked = rapp.likes.some(
    (like: any) => like.user?.id === user?.id
  );

  const computation_cost = rapp.model.cost;
  const commission_cost = rapp.model.commision;
  const rapp_cost = rapp.price;
  const total_cost = (computation_cost + commission_cost + rapp_cost);

  return (
    <Container>
      <Loader />
      <div className="flex flex-col md:flex-row justify-center md:gap-5 lg:gap-10 text-white py-6 px-4 md:mx-8 md:mt-16">
        <div className="w-full md:w-1/2 bg-indigo-800 h-fit md:border-2 border-indigo-600 text-white md:px-6 md:py-4 pt-4 md:mx-0 rounded-lg shadow-lg">
          <div className="flex flex-col mb-4 w-full">
            <Image
              width="500"
              height="500"
              src={validUrls[0]}
              alt="App Icon"
              className="h-60 lg:h-96 object-cover rounded mr-3 mb-3 w-full"
            />
            <div>
              <div className="flex justify-between items-start md:items-center mb-3 flex-col-reverse md:flex-row gap-2">
                <h1 className="text-3xl font-bold">{rapp.name}</h1>
                <LikeButton
                  productId={rapp.id}
                  userId={user?.id ?? null}
                  initialLikes={likes}
                  isInitiallyLiked={isInitiallyLiked}
                />
              </div>
              <p className="text-zinc-400 mb-4">{rapp.description}</p>
            </div>
          </div>
          <div className="flex items-center mb-4 bg-white/30 text-white max-w-fit rounded px-1 text-lg font-bold">
            <Price price={total_cost} />
            &nbsp;
            {/* <img
              src={coinImage.src}
              alt="Coin"
              style={{ width: "20px", height: "20px" }}
            />  */}
          </div>
          <div className="flex flex-row gap-2">
            <h1 className="bg-white w-fit text-indigo-600 px-2 py-1 rounded">
              {rapp.modelType}
            </h1>
            <h1 className="bg-white w-fit text-indigo-600 px-2 py-1 rounded">
              {modelName}
            </h1>
          </div>
          <div className="flex items-center mt-4 mb-4">
            <Image
              width="500"
              height="500"
              src="/img/prompt6.png"
              alt="User Avatar"
              className="w-10 h-10 rounded-full mr-2"
            />
            <Link
              href={`/users/${rapp?.creator?.id}`}
              target="_blank"
              className="bg-white text-indigo-600 px-2 py-1 rounded"
            >
              @{rapp?.creator?.user_name}
            </Link>
          </div>
          <div className="flex overflow-x-scroll whitespace-nowrap space-x-4 mb-4 no-scrollbar">
            {validUrls.map((url, i) => (
              <div key={i}>
                <Image
                  width="500"
                  height="500"
                  src={url}
                  alt="Example 1"
                  className="object-cover min-w-36 h-28"
                />
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="bg-indigo-600 border-4 border-muted-foreground text-white py-4 rounded-lg shadow-lg w-full md:w-96 lg:w-[500px] md:max-w-md lg:max-w-none mx-auto">
            <RentForm rapp={rapp} user={user} />
            <div className="flex justify-center items-center"></div>
          </div>
        </div>
      </div>
    </Container>
  );
};

export default Page;
