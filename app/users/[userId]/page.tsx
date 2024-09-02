import Image from "next/image";
import dummyImage from "@/public/img/6c4457344663501.647c92db82cef-1-1024x1024.jpg";
import { getPayloadClient } from "@/server/get-payload";
import { notFound } from "next/navigation";
import { MessageSquarePlus, Rocket, Dot } from "lucide-react";
import FollowButton from "@/components/FollowButton";
import LikeAndThumbButton from "@/components/LikeAndThumbButton";
import Loader from "@/components/Loader";
import RentListing from "@/components/ui/rentListing";

interface PageProps {
  params: {
    userId: string;
  };
}

const page = async ({ params }: PageProps) => {
  const { userId } = params;

  const payload = await getPayloadClient();

  // Fetch the user data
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
  const userImage = user?.profileImage?.url;
  const followers = (user?.followers as string[])?.length ?? 0;
  const following = (user?.following as string[])?.length ?? 0;
  const likes = (user?.likes as string[])?.length ?? 0;
  const interests = user?.genInfo?.interests
    ? user.genInfo.interests.split(",")
    : [];
  const skills = user?.genInfo?.skills ? user?.genInfo.skills.split(",") : [];
  const profession = user?.genInfo?.profession ?? "";
  const experience = user?.genInfo?.workExperience ?? "";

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
          <LikeAndThumbButton userPortfolio={user} likes={likes} />
        </div>
        <FollowButton user={user} followers={followers} following={following} />
        {/* <div>{JSON.stringify(interests)}</div> */}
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
                  {skills.map((skill, i) => {
                    return (
                      <div
                        key={i}
                        className="bg-muted-foreground text-lg text-center px-1 rounded text-muted mb-2"
                      >
                        {skill}
                      </div>
                    );
                  })}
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
                    <div>{profession}</div>
                    <div>{experience}</div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* {profession !== "" && (
            <div className="flex flex-col gap-4">
              <div className="flex gap-2 items-center">
                {/* <Dot className="w-5 h-5 sm:w-6 sm:h-6" /> */}
          {/* <div className="text-white text-2xl sm:text-3xl font-medium">
                  Profession
                </div>
              </div>
              <div className="text-muted-foreground sm:text-lg text-base font-thin">
                {profession}
              </div>
            </div> */}
          {/* )} */}

          {/* {experience !== "" && (
            <div className="flex flex-col gap-4">
              <div className="flex gap-2 items-center">
                {/* <Dot className="w-5 h-5 sm:w-6 sm:h-6" /> */}
          {/* <div className="text-white text-2xl sm:text-3xl font-medium">
                  Work Experience
                </div>
              </div>
              <div className="text-muted-foreground sm:text-lg text-base font-thin">
                {experience}
              </div>
            </div>
          )} */}

          {/* {skills !== "" && (
            <div className="flex flex-col gap-4">
              <div className="flex gap-2 items-center">
                {/* <Dot className="w-5 h-5 sm:w-6 sm:h-6" /> */}
          {/* <div className="text-white text-2xl sm:text-3xl font-medium">
                  Skills
                </div>
              </div>
              <div className="text-white sm:text-lg text-base font-thin">
                <div className="grid grid-cols-2 gap-2">
                  {skills.map((skill, i) => {
                    return (
                      <div
                        key={i}
                        className="bg-muted-foreground text-center p-1 rounded text-muted"
                      >
                        {skill}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div> */}
          {/* )} */}
        </div>

        <div className="bg-gradient-to-t from-transparent via-neutral-300 dark:via-neutral-700 to-transparent md:mx-8 sm:mx-2 w-[1px]" />

        <div className="flex flex-col gap-6 mt-10 sm:mt-0">
          <div className="flex gap-2 items-center">
            <Rocket className="w-5 h-5 sm:w-6 sm:h-6" />
            <div className="sm:text-3xl text-2xl font-medium">Spaces</div>
          </div>
          {rapps.length !== 0 ? (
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
            </div>
          ) : (
            "No spaces yet."
          )}
        </div>
      </div>
    </>
  );
};

export default page;
