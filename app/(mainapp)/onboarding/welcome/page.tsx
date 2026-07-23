"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import UserJourney from "@/components/UserJourney";
import { User } from "@/server/payload-types";
import axios from "axios";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { track } from "@/lib/analytics";
import { safeInternalPath } from "@/lib/safeRedirect";

// Cutoff date for onboarding - only users created on/after this date should see onboarding
const ONBOARDING_CUTOFF_DATE = new Date('2025-12-19T00:00:00');

const OnboardingWelcomePage = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const { data } = await axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          { withCredentials: true }
        );
        
        // meapi returns { success: true, data: {...} }
        if (data?.data) {
          const userData = data.data;
          // console.log("User found:", userData.name || "No username");
          
          // Check if user already completed onboarding
          if (userData.onboardingCompleted === true) {
            // User already completed onboarding - redirect to original URL or home
            toast.info("You've already completed onboarding");
            const returnUrl = safeInternalPath(searchParams?.get('from'));
            router.push(returnUrl);
            return;
          }
          
          // New user eligible for onboarding - show onboarding
          setUser(userData);
          setIsLoading(false);
          track('ONBOARDING_STARTED', { source_page: '/onboarding/welcome' });
        } else {
          router.push("/sign-in");
        }
      } catch (error: any) {
        console.error("Error fetching user:", error);
        
        // Redirect to sign-in for any error - user must be authenticated to access onboarding
        router.push("/sign-in");
      }
    };

    fetchUser();
  }, [router]);

  const handleOnboardingComplete = () => {
    // toast.success("Thanks for your time, Welcome to RentPrompts! 🎉");
    track('ONBOARDING_COMPLETED', { source_page: '/onboarding/welcome' });
    const returnUrl = safeInternalPath(searchParams?.get('from'));
    router.push(returnUrl);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center flex flex-col items-center">
          <Loader2 className="animate-spin h-8 w-8 "/>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <UserJourney
        isModalOpen={true}
        setIsModalOpen={handleOnboardingComplete}
        user={user}
      />
    </div>
  );
};

export default OnboardingWelcomePage;