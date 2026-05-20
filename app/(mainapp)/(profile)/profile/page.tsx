"use client";
import UserProfile from "@/components/ui/userprofile/userprofile";
import GeneralInfo from "@/components/ui/userprofile/generalinfo";
import SocialMediaIcon from "@/components/ui/userprofile/socialmedia";
import { Icons } from "@/components/Icons";
import Container from "@/components/ui/container";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";

export default function ProfilePage() {
  const { user, isLoadingUser } = useUser();
  const { openModal } = useAuthModal();

  if (isLoadingUser)
    return (
      <div className="fixed flex inset-0 items-center justify-center bg-black/[0.2] p-2 backdrop-blur-md z-50 ">
        <Icons.logo className="w-[15%] md:w-[10%] lg:w-[5%] fill-white animate-pulse" />
      </div>
    );

  if (!user) {
     openModal("signin");
     return (
        <div className="fixed flex inset-0 items-center justify-center bg-black/[0.2] p-2 backdrop-blur-md z-50 ">
            <Icons.logo className="w-[15%] md:w-[10%] lg:w-[5%] fill-white animate-pulse" />
        </div>
     );
  }

  return (
    <>
      <Container>
        <div className="block md:mt-14">
          <div className="border-t">
            <div className="bg-background">
              <div className="w-full">
                <div className="w-full">
                  <div className="h-full py-14 md:py-6 lg:px-8">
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
}
