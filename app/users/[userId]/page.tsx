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

import { Blog, Bounty, Media, Purchase } from "@/server/payload-types";
import coinImg from "../../../public/img/coin-png.png";
import Link from "next/link";
import React from "react";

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
  });
  //fetching rapps for rapp count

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
  });
  const renderImage = (image: string | Media | undefined) => {
    if (typeof image === "string") {
      return <img src={image ?? undefined} />;
    } else if (image && image.sizes && image.sizes.thumbnail) {
      return <img src={image.sizes.thumbnail.url ?? undefined} />;
    }
    return null;
  };

  const userImage = portfolioUser?.profileImage?.url;
  const followers = (portfolioUser?.followers as string[])?.length ?? 0;
  const following = (portfolioUser?.following as string[])?.length ?? 0;
  const likes = (portfolioUser?.likes as string[])?.length ?? 0;
  const interests = portfolioUser?.genInfo?.interests
    ? portfolioUser.genInfo.interests.split(",")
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
            src={userImage ?? dummyImage}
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
            "No spaces yet."
          )}
          {/* displaying products*/}
          <div className="flex gap-2 items-center">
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
            "No product yet."
          )}
          {/* displaying Bounties*/}
          <div className="flex gap-2 items-center">
            <Rocket className="w-5 h-5 sm:w-6 sm:h-6" />
            <div className="sm:text-3xl text-2xl font-medium">Bounties</div>
          </div>
          {bounties?.length > 0 ? (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 md:gap-y-10 lg:gap-x-8">
              {bounties?.map((bounty: Bounty, i) => (
                <React.Fragment key={i}>
                  {bounty.status === "approved" && (
                 <Link href={"/bounties"}>
                    <div className="flex justify-start gap-6">
                      <div className="bg-indigo-700 w-full max-w-xs p-6 rounded-lg shadow-lg relative">
                        <div className="flex justify-between">
                          <div className="text-white text-4xl flex  font-semibold mb-4">
                            <img
                              src={coinImg.src}
                              width={30}
                              height={28}
                              alt=""
                            />
                            {bounty.estimatedPrice}
                          </div>
                          <div>
                            <button className="bg-gray-700 rounded-full px-2 py-1">
                              open
                            </button>
                          </div>
                        </div>

                        <h3 className="text-xl font-semibold text-white mb-2">
                          {`${bounty.title.substring(0, 25)}...`}
                        </h3>

                        {/* Content with overflow handling */}
                        <p className="text-white mb-4 line-clamp-3">
                          {`${bounty.content.substring(0, 30)}...`}
                        </p>
                        <p className="mb-2">{bounty.bountyType}</p>
                          <p className="text-white mb-2">
                            {bounty.applicants.length} applicants
                          </p>
                      </div>
                    </div>
                 </Link>
                  )}
                </React.Fragment>
              ))}
            </div>
          ) : (
            "No Bounties yet."
          )}

          {/* displaying Blog*/}
          <div className="flex gap-2 items-center">
            <Rocket className="w-5 h-5 sm:w-6 sm:h-6" />
            <div className="sm:text-3xl text-2xl font-medium">Blog</div>
          </div>
          {blogs?.length !== 0 ? (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 md:gap-y-10 lg:gap-x-8">
              {blogs.slice(0, 4).map((blog, index) => (
                <>
                  {blog.status === "approved" && (
                    <Link href="/blog">
                      <div className="flex justify-start gap-6">
                        <div className="bg-indigo-700 shadow-md rounded-xl p-3">
                          <div className="flex justify-between mb-2 mt-2">
                            <h1 className="text-sm text-white font-bold">
                              {" "}
                              {new Date(blog.createdAt).toLocaleDateString(
                                "en-US",
                                {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                }
                              )}{" "}
                            </h1>
                            <div className="bg-indigo-300 rounded-sm text-sm">
                              {blog.tags}{" "}
                            </div>
                          </div>
                          <div className="w-full mb-2">
                            {blog.images &&
                              blog.images.length > 0 &&
                              renderImage(blog.images[0].image)}
                          </div>
                          <div className="text-white text-xl flex  font-semibold mb-4">
                            {`${blog.title.substring(0, 25)}...`}
                          </div>

                          <h3 className="text-lg font-semibold text-white mb-2">
                            {`${blog.content.substring(0, 30)}...`}
                          </h3>
                        </div>
                      </div>
                    </Link>
                  )}
                </>
              ))}
            </div>
          ) : (
            "No Blogs yet."
          )}
          {/* displaying Courses*/}
          <div className="flex gap-2 items-center">
            <Rocket className="w-5 h-5 sm:w-6 sm:h-6" />
            <div className="sm:text-3xl text-2xl font-medium">Courses</div>
          </div>
          {courses?.length !== 0 ? (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 md:gap-y-10 lg:gap-x-8">
              {courses?.map((course, i) => (
                <>
                  {course.status === "approved" && (
                  <Link href={"/academy"}>
                    <div className="flex justify-start gap-6">
                      <div className="bg-indigo-700 w-full max-w-xs p-6 rounded-lg shadow-lg relative">
                        <div className="">
                          <div className="text-white text-2xl flex gap-1 font-semibold mb-2">
                            <img
                              src={coinImg.src}
                              width={30}
                              height={28}
                              alt=""
                            />
                            {course.cost}
                          </div>
                          <div className="text-white text-xl flex  font-semibold mb-2">
                            {`${course.title.substring(0, 25)}...`}
                          </div>
                        </div>

                        <h3 className="text-xl font-semibold text-white mb-2">
                          {`${course.description.substring(0, 30)}...`}
                        </h3>
                        <div className="flex justify-between mb-2">
                          <p>{course.type}</p>
                          <p>{course.level}</p>
                        </div>
                      </div>
                    </div>
                  </Link>
                  )}
                </>
              ))}
            </div>
          ) : (
            "No Courses yet."
          )}
        </div>
      </div>
    </>
  );
};

export default page;
