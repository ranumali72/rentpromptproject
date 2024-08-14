import Image from "next/image";
//import dummyImage from "../../../media/6c4457344663501.647c92db82cef-1-1024x1024.jpg";
import dummyImage from "@/public/img/6c4457344663501.647c92db82cef-1-1024x1024.jpg"
import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/corousel";
import { getPayloadClient } from "@/server/get-payload";
import { notFound } from "next/navigation";
import { MessageSquarePlus, Rocket } from "lucide-react";
import FollowButton from "@/components/FollowButton";
import LikeAndThumbButton from "@/components/LikeAndThumbButton";
import RentReelNew from "@/components/RentReelNew";
import Link from "next/link";
import { Metadata } from "next";

export const metadata: Metadata = {
  // title: "Services",
  title: {
    absolute: "User Profile",
  },
  description: "Our trustedable Rentprompts member",
  openGraph: {
      images: [
        {
          url: "/png/Chroma_Glass_codetoform00005.png",
        }
      ] 
    }
};

import Loader from "@/components/Loader";
import RentListing from "@/components/ui/rentListing";
import { Rapp } from "@/server/payload-types";

interface PageProps {
  params: {
    userId: string;
  };
}

const page = async ({ params }: PageProps) => {
  const { userId } = params;

  const payload = await getPayloadClient();

  const { docs: users }: any = await payload.find({
    collection: "users",
    limit: 1,
    where: {
      id: {
        equals: userId,
      },
    },
  });

  const [user] = users;

  if (!user) return notFound();

  const userImage = user?.profileImage?.url;
  const followers = (user?.followers as string[])?.length ?? 0;
  const following = (user?.following as string[])?.length ?? 0;
  const likes = (user?.likes as string[])?.length ?? 0;
  const rapps = user?.rapps ?? [];
  const interests = user?.generalInformation?.interests?.split(",") ?? [];

  return (
    <>
      <Loader />
      <div className="relative h-[21rem] sm:h-56 bg-indigo-900 mt-10 md:mt-20 flex flex-col sm:flex-row gap-4 sm:gap-10 justify-center sm:justify-start items-center lg:px-12 sm:px-6 px-4 py-4 sm:py-0">
        <div className="relative">
          <Image
            className="w-40 sm:w-40 h-40 sm:h-40 rounded-full object-cover"
            src={userImage ?? dummyImage}
            alt={""}
            width={100}
            height={100}
          />
          <LikeAndThumbButton userPortfolio={user} likes={likes} />
        </div>
        <FollowButton user={user} followers={followers} following={following} />
        {/* <div>{JSON.stringify(interests)}</div> */}
      </div>

      <div className="sm:flex sm:gap-5 mt-12 md:mt-16 px-4 sm:px-6 lg:px-12 mb-96">
        <div className="flex flex-col gap-14 w-auto">
          <div className="flex flex-col gap-6">
            <div className="flex gap-2 items-center">
              <MessageSquarePlus className="w-5 h-5 sm:w-6 sm:h-6" />
              <div className="text-white text-2xl sm:text-3xl font-medium">
                Interests
              </div>
            </div>
            <div className="text-white sm:text-lg text-base font-thin">
              {interests.length === 0 ? "None yet." : 
              <div className="flex flex-col gap-2">
                {interests.map((interest,i) => {
                  return(
                    <div key={i} className="bg-muted-foreground text-center py-1 rounded text-muted">{interest}</div>
                  );
                })}
              </div>
              } 
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-t from-transparent via-neutral-300 dark:via-neutral-700 to-transparent md:mx-8 sm:mx-2 w-[1px]" />

        <div className="flex flex-col gap-6 mt-10 sm:mt-0">
          <div className="flex gap-2 items-center">
            <Rocket className="w-5 h-5 sm:w-6 sm:h-6" />
            <div className="sm:text-3xl text-2xl font-medium">Spaces</div>
          </div>
            {rapps.length !== 0 ? 
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {rapps.map((rentproduct, i) => (
              <RentListing
                key={`product-${i}`}
                rentproduct={rentproduct}
                index={i}
                className={"m-2 h-64 sm:h-60 md:h-72 lg:h-56"}
                component="userPortfolio"
              />
            ))}
            </div> : "No spaces yet."}
         

          {/* <Carousel className="lg:w-auto sm:w-72 md:w-[26rem] w-[410px] lg:mx-12 sm:ml-11 md:ml-10 ml-7">
              <CarouselContent className="-ml-1">
                {spaces.map((item, index) => (
                  <CarouselItem key={index} className="pl-1 lg:basis-1/2">
                    <div className="p-1">
                      <CardContent
                        className={`relative flex lg:aspect-[16/7] items-center justify-center rounded-xl lg:p-6 sm:p-11 md:p-16 p-14 bg-${item.bg}`}
                      >
                        <span className="md:text-2xl text-xl font-semibold">
                          AnimateDiff-Lightning
                        </span>
                        <div className="absolute md:top-5 top-2 md:right-6 right-3 flex lg:gap-2 gap-1 items-center">
                          <Heart className="w-5 h-5" />
                          <div className="text-base">{item.likes}</div>
                        </div>
                      </CardContent>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel> */}
        </div>
      </div>
    </>
  );
};

export default page;
