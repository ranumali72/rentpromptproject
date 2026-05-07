"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import UserProfile from "@/components/ui/userprofile/userprofile";
import GeneralInfo from "@/components/ui/userprofile/generalinfo";
import SocialMediaIcon from "@/components/ui/userprofile/socialmedia";
import { User } from "@/server/payload-types";
import { Icons } from "@/components/Icons";
import Container from "@/components/ui/container";
import { useAuthModal } from "@/components/Auth/AuthModal";

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const { openModal } = useAuthModal();

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`, //calling custom me api endpoint to prevent data leak
        {
          method: "GET",
          credentials: "include",
        }
      );
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      const data = await response.json();
      setUser(data.data);
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <div className="fixed flex inset-0 items-center justify-center bg-black/[0.2] p-2 backdrop-blur-md z-50 ">
        <Icons.logo className="w-[15%] md:w-[10%] lg:w-[5%] fill-white animate-pulse" />
      </div>
    );

  if (!user && !loading) {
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
