import Image from "next/image";
import { notFound, permanentRedirect } from "next/navigation";
import { Rocket } from "lucide-react";
import FollowButton from "@/components/FollowButton";
import LikeAndThumbButton from "@/components/LikeAndThumbButton";
import Loader from "@/components/Loader";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import { Heart, User, Wrench } from "lucide-react";
import React from "react";
import Blog from "./Blog";
import Course from "./Course";
import Bounty from "./Bounty";
import RemixList from "./RemixList";
import ExpandableList from "@/components/ui/ExpandableList";
import ProductExpandableList from "@/components/ui/productExpandableList";

interface PageProps {
  params: {
    slug: string;
  };
}

// Helper function to fetch data from API
async function fetchData(url: string, options?: RequestInit) {
  try {
    const response = await fetch(url, {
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

const page = async ({ params }: PageProps) => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  const cookieHeader = nextCookies.getAll().map(c => `${c.name}=${c.value}`).join('; ');

  const { slug } = params;
  const decodedSlug = decodeURIComponent(slug);

  let userDetails: any;
  try {
    userDetails = await fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/find-by-name/${decodedSlug}`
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

  // Fetch rapps
  try {
    rappsData = await fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/get-user-approved-rapps/${userId}?limit=10`
    );
  } catch (error) {
    console.error("Error fetching rapps:", error);
  }

  // Fetch products
  try {
    productsData = await fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/get-user-approved-products/${userId}?limit=10`
    );
  } catch (error) {
    console.error("Error fetching products:", error);
  }

  // Fetch blogs
  try {
    blogsData = await fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/get-user-approved-blogs/${userId}?limit=10`,
      { headers: { Cookie: cookieHeader } }
    );
  } catch (error) {
    console.error("Error fetching blogs:", error);
  }

  // Fetch courses
  try {
    coursesData = await fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/get-user-approved-courses/${userId}?limit=10`
    );
  } catch (error) {
    console.error("Error fetching courses:", error);
  }

  // Fetch bounties
  try {
    bountiesData = await fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/get-user-approved-bounties/${userId}?limit=10`
    );
  } catch (error) {
    console.error("Error fetching bounties:", error);
  }

  // Fetch remixes (NEW)
  try {
     remixesData = await fetchData(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/community-generations/get-user-approved-remixes/${userId}?limit=10`
    );
  } catch (error) {
    console.error("Error fetching remixes:", error);
  }


  const profileImage = portfolioUser?.profileImage?.url ?? `https://th.bing.com/th/id/OIP.XV86Zs9u6Z-B5Z93-ZNB6gD6D6?rs=1&pid=ImgDetMain`;
    
  const followers = (portfolioUser?.followers as string[])?.length ?? 0;
  const following = (portfolioUser?.following as string[])?.length ?? 0;
  const likes = (portfolioUser?.likes as string[])?.length ?? 0;
  const interests =
    typeof portfolioUser?.genInfo?.interests === "string"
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
      <div className="relative h-[21rem] sm:h-56 bg-indigo-900/55 mt-10 md:mt-20 flex flex-col sm:flex-row gap-4 sm:gap-10 justify-center sm:justify-start items-center lg:px-12 sm:px-6 px-4 py-4 sm:py-0">
        <div className="relative">
          <Image
            className="w-40 sm:w-40 h-40 sm:h-40 rounded-full object-cover"
            src={profileImage}
            alt={"Profile image"}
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

      <div className="sm:gap-5 mt-12 md:mt-16 px-4 sm:px-6 lg:px-12 ">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
          <div className="border hover:border hover:border-gray-400 transition-all duration-200 rounded-xl shadow-md p-5">
            <div className="flex items-center gap-2 mb-4">
              <Heart className="text-red w-6 h-6" />
              <div className="text-white text-xl sm:text-2xl font-semibold">
                Interests
              </div>
            </div>
            <div className="text-white text-base font-light">
              {interests.length === 0 ? (
                <span className="italic">None yet.</span>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {interests.map((interest: any, i: any) => (
                    <div
                      key={i}
                      className="bg-white/20 text-white px-2 py-1 rounded-full text-sm first-letter:uppercase"
                    >
                      {interest.trim()}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="border hover:border hover:border-gray-400 transition-all duration-200 rounded-xl shadow-md p-5">
            <div className="flex items-center gap-2 mb-4">
              <Wrench className="text-white w-6 h-6" />
              <div className="text-white text-xl sm:text-2xl font-semibold">
                Skills
              </div>
            </div>
            <div className="text-white text-base font-light">
              {skills.length === 0 ? (
                <span className="italic">None yet.</span>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill: any, i: any) => (
                    <div
                      key={i}
                      className="bg-white/20 text-white px-2 py-1 rounded-full text-sm first-letter:uppercase"
                    >
                      {skill}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="border hover:border hover:border-gray-400 transition-all duration-200 rounded-xl shadow-md p-5">
            <div className="flex items-center gap-2 mb-4">
              <User className="text-white w-6 h-6" />
              <div className="text-white text-xl sm:text-2xl font-semibold">
                About
              </div>
            </div>
            <div className="text-white text-base font-light">
              {profession === "" && experience === "" ? (
                <span className="italic">None yet.</span>
              ) : (
                <div>
                  {profession && (
                    <div>
                      Working as <strong>{profession}</strong>
                    </div>
                  )}
                  {experience && <div>{experience} Years experienced</div>}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-transparent via-neutral-300 dark:via-neutral-700 to-transparent w-full my-8 h-[1px]" />

        <div className="flex flex-col gap-6 mt-10 sm:mt-0 md:w-full">
          {rappsData.docs && rappsData.docs.length > 0 && (
            <>
              <div className="flex gap-2 items-center">
                <Rocket className="w-5 h-5 sm:w-6 sm:h-6" />
                <div className="sm:text-3xl text-2xl font-medium">Rapps</div>
              </div>
              <ExpandableList 
                initialItems={rappsData.docs} 
                user={user} 
                totalDocs={rappsData.totalDocs}
                userId={userId}
                apiEndpoint={`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/rapps/get-user-approved-rapps`}
              />
            </>
          )}

          {productsData.docs && productsData.docs.length > 0 && (
            <>
              <div className="flex gap-2 items-center">
                <Rocket className="w-5 h-5 sm:w-6 sm:h-6" />
                <div className="sm:text-3xl text-2xl font-medium">Products</div>
              </div>
              <ProductExpandableList 
                initialItems={productsData.docs} 
                user={user} 
                totalDocs={productsData.totalDocs}
                userId={userId}
                apiEndpoint={`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/get-user-approved-products`}
              />
            </>
          )}

          {bountiesData.docs && bountiesData.docs.length > 0 && (
            <Bounty 
              initialItems={bountiesData.docs} 
              user={user} 
              totalDocs={bountiesData.totalDocs}
              userId={userId}
              apiEndpoint={`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/bounties/get-user-approved-bounties`}
            />
          )}

          {blogsData.docs && blogsData.docs.length > 0 && (
             <Blog 
              initialItems={blogsData.docs} 
              user={user} 
              totalDocs={blogsData.totalDocs}
              userId={userId}
              apiEndpoint={`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/get-user-approved-blogs`}
            />
          )}

          {coursesData.docs && coursesData.docs.length > 0 && (
            <Course 
              initialItems={coursesData.docs} 
              user={user} 
              totalDocs={coursesData.totalDocs}
              userId={userId}
              apiEndpoint={`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/get-user-approved-courses`}
            />
          )}

          {remixesData.docs && remixesData.docs.length > 0 && (
            <RemixList 
              initialItems={remixesData.docs} 
              user={user} 
              totalDocs={remixesData.totalDocs}
              userId={userId}
              apiEndpoint={`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/community-generations/get-user-approved-remixes`}
            />
          )}

          {/* Fallback if nothing at all? Maybe not needed if sections hide themselves */}
        </div>
      </div>
    </>
  );
};

export default page;

