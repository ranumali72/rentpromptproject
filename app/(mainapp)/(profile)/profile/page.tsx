"use client";
import UserProfile from "@/components/ui/userprofile/userprofile";
import GeneralInfo from "@/components/ui/userprofile/generalinfo";
import SocialMediaIcon from "@/components/ui/userprofile/socialmedia";
import ProfileSkeleton from "@/components/ui/userprofile/ProfileSkeleton";
import Container from "@/components/ui/container";
import { useAuthModal } from "@/components/Auth/AuthModal";
import { useUser } from "@/app/context/UserContext";

export default function ProfilePage() {
  const { user, isLoadingUser } = useUser();
  const { openModal } = useAuthModal();

  if (!user && !isLoadingUser) {
     openModal("signin");
  }

  return (
    <div className="relative min-h-screen bg-background">
      <Container className="relative">
        <div className="block mt-6 md:mt-10">
          <div className="w-full">
            <div className="h-full py-8 md:py-6">
              {isLoadingUser ? (
                <ProfileSkeleton />
              ) : user ? (
                <>
                  <UserProfile user={user} />
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                    <GeneralInfo user={user} />
                    <SocialMediaIcon user={user} />
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}

