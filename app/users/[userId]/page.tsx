import Image from "next/image";
import dummyImage from "@/public/img/6c4457344663501.647c92db82cef-1-1024x1024.jpg";
import { getPayloadClient } from "@/server/get-payload";
import { notFound } from "next/navigation";
import { MessageSquarePlus, Rocket, Dot } from "lucide-react";
import FollowButton from "@/components/FollowButton";
import LikeAndThumbButton from "@/components/LikeAndThumbButton";
import Loader from "@/components/Loader";
import RentListing from "@/components/ui/rentListing";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import ProductListing from "@/components/ProductListing";


import coinImg from "../../../public/img/coin-png.png";
import Link from "next/link";
import React from "react";

import Blog from "./Blog";
import Course from "./Course";
import Bounty from "./Bounty";

interface PageProps {
  params: {
    userId: string;
  };
}

const page = async ({ params }: PageProps) => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  const { userId } = params;

  const payload = await getPayloadClient();
  const { docs: portfolioUsers }: any = await payload.find({
    collection: "users",
    limit: 1,
    where: {
      id: {
        equals: userId,
      },
    },
  });
  const [portfolioUser] = portfolioUsers;

  if (!portfolioUser) return notFound();

  //fetching rapps for rapp count
  const { docs: rapps }: any = await payload.find({
    collection: "rapps",
    where: {
      creator: {
        equals: userId,
      },
      status: {
        equals: "approved",
      },
      private: {
        equals: false,
      },
    },
    limit:4
  });
  

  //fetching products
  const { docs: products }: any = await payload.find({
    collection: "products",
    where: {
      user: {
        equals: userId,
      },
      approvedForSale: {
        equals: "approved",
      },
    },
    limit:4
  });

  const { docs: blogs }: any = await payload.find({
    collection: "blogs",
    where: {
      user: {
        equals: userId,
      },
      status: {
        equals: "approved",
      },
    },
    limit:4
  });

  const { docs: courses }: any = await payload.find({
    collection: "courses",
    where: {
      user: {
        equals: userId,
      },
      status: {
        equals: "approved",
      },
    },
    limit:4
  });
  const { docs: bounties }: any = await payload.find({
    collection: "bounties",
    where: {
      user: {
        equals: userId,
      },
      status: {
        equals: "approved",
      },
    },
    limit:4
  });

 

  const userImage = portfolioUser?.profileImage?.url;
  const followers = (portfolioUser?.followers as string[])?.length ?? 0;
  const following = (portfolioUser?.following as string[])?.length ?? 0;
  const likes = (portfolioUser?.likes as string[])?.length ?? 0;
  const interests =
  typeof portfolioUser?.genInfo?.interests === 'string'
    ? portfolioUser.genInfo.interests.split(",")
    : Array.isArray(portfolioUser?.genInfo?.interests)
    ? portfolioUser.genInfo.interests
    : [];
  const skills = portfolioUser?.genInfo?.skills
    ? portfolioUser?.genInfo.skills.split(",")
    : [];
  const profession = portfolioUser?.genInfo?.profession ?? "";
  const experience = portfolioUser?.genInfo?.workExperience ?? "";

  return (
    <>
      <Loader />
      <div className="relative h-[21rem] sm:h-56 bg-indigo-900 mt-10 md:mt-20 flex flex-col sm:flex-row gap-4 sm:gap-10 justify-center sm:justify-start items-center lg:px-12 sm:px-6 px-4 py-4 sm:py-0">
        <div className="relative">
          <Image
            className="w-40 sm:w-40 h-40 sm:h-40 rounded-full object-cover"
            src={userImage ?? "/png/avatar/2.png"}
            alt={""}
            width={100}
            height={100}
          />
          <LikeAndThumbButton
            userPortfolio={portfolioUser}
            loginUser={user}
            likes={likes}
          />
        </div>
        <FollowButton
          userPortfolio={portfolioUser}
          loginUser={user}
          followers={followers}
          following={following}
        />
      </div>

      <div className="sm:flex sm:gap-5 mt-12 md:mt-16 px-4 sm:px-6 lg:px-12 mb-96">
        <div className="flex flex-col gap-8 w-auto">
          <div className="flex flex-col gap-4">
            <div className="flex gap-2 items-center">
              {/* <MessageSquarePlus className="w-5 h-5 sm:w-6 sm:h-6" /> */}
              <div className="text-white text-xl sm:text-2xl font-medium">
                Interests
              </div>
            </div>
            <div className="text-muted-foreground text-base font-thin">
              {interests.length === 0 ? (
                "None yet."
              ) : (
                <div>
                  {interests.map((interest, i) => (
                    <div
                      key={i}
                      className="bg-muted-foreground text-center px-1 rounded text-muted mb-2"
                    >
                      {interest.trim()}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="text-white text-xl sm:text-2xl font-medium">
              Skills
            </div>
            <div className="text-muted-foreground text-base font-thin">
              {skills.length === 0 ? (
                "None yet."
              ) : (
                <div>
                  {skills.map((skill, i) => (
                    <div
                      key={i}
                      className="bg-muted-foreground text-center px-1 rounded text-muted mb-2"
                    >
                      {skill}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="text-white text-xl sm:text-2xl font-medium">
              About
            </div>
            <div className="flex flex-col gap-2">
              <div>
                {profession === "" && experience === "" ? (
                  <div className="text-muted-foreground text-base font-thin">
                    None yet.
                  </div>
                ) : (
                  <>
                    <div>Working as {profession}</div>
                    <div>{experience} years experienced</div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-t from-transparent via-neutral-300 dark:via-neutral-700 to-transparent md:mx-8 sm:mx-2 w-[1px]" />

        <div className="flex flex-col gap-6 mt-10 sm:mt-0">
          <div className="flex gap-2 items-center">
            <Rocket className="w-5 h-5 sm:w-6 sm:h-6" />
            <div className="sm:text-3xl text-2xl font-medium">Rapps</div>
          </div>
          {rapps.length !== 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {rapps.map((rentproduct, i) => (
                <RentListing
                  key={`product-${i}`}
                  rentproduct={rentproduct}
                  index={i}
                  user={user}
                  className={"m-2 h-64 sm:h-60 md:h-72 lg:h-56"}
                  component="userPortfolio"
                />
              ))}
            </div>
          ) : (
            <p className="text-gray-200">No Spaces yet.</p>
          )}
          
          {/* displaying products*/}
          <div className="flex gap-2 items-center mt-5">
            <Rocket className="w-5 h-5 sm:w-6 sm:h-6" />
            <div className="sm:text-3xl text-2xl font-medium">Products</div>
          </div>
          {products.length !== 0 ? (
            // <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-60 md:h-52 lg:h-56 max-w-full">
            // {products.map((product, i) => (
            //   <ProductListing
            //     key={`product-${i}`}
            //     product={product}
            //     index={i}
            //     user={user}
            //   />
            // ))}
            // </div>
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 md:gap-y-10 lg:gap-x-8">
              {products.map((product, i) => (
                <ProductListing
                  key={`product-${i}`}
                  product={product}
                  index={i}
                  user={user}
                />
              ))}
            </div>
          ) : (
            <p className="text-gray-200">No Products yet.</p>
          )}
          {/* displaying Bounties*/}
          <Bounty bounties={bounties} user={user}/>
          

          {/* displaying Blog*/}
         <Blog blogs={blogs} user={user}/>

          {/* displaying Courses*/}
          <Course courses={courses} user={user}/>
        </div>
      </div>
    </>
  );
};

export default page;
