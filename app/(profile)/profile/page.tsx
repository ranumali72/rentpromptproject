import ProfileSidebar from "@/components/ProfileSidebar";
import { spacelists } from "../data/spacelists";
import UserProfile from "@/components/ui/userprofile/userprofile";
import GeneralInfo from "@/components/ui/userprofile/generalinfo";
import SocialMediaIcon from "@/components/ui/userprofile/socialmedia";
import Container from "@/components/ui/container";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../../lib/payload-utils";
import Loader from "@/components/Loader";

const ProfilePage = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  if (!user)
    return (
      <div className="mt-28 text-2xl text-center font-semibold">
        Can&apos;t Access Without Login
      </div>
    );

  return (
    <>
      <Container>
        <Loader />
        <div className="block md:block md:mt-14">
          <div className="border-t">
            <div className="bg-background">
              <div className="grid lg:grid-cols-5 ">
                <div className="hidden lg:block">
                  <ProfileSidebar playlists={spacelists} />
                </div>
                <div className="col-span-3 lg:col-span-4 lg:border-l">
                  <div className="h-full px-4 py-6 lg:px-8">
                    <UserProfile user={user} />
                    <GeneralInfo user={user} />
                    <SocialMediaIcon user={user} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </>
  );
};

export default ProfilePage;
