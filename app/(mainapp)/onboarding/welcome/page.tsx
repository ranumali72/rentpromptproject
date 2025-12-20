"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import UserJourney from "@/components/UserJourney";
import { User } from "@/server/payload-types";
import axios from "axios";
import { toast } from "sonner";

// Cutoff date for onboarding - only users created on/after this date should see onboarding
const ONBOARDING_CUTOFF_DATE = new Date('2025-12-19T00:00:00');

const OnboardingWelcomePage = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchUser = async () => {
      console.log("Fetching user on onboarding page...");
      try {
        const { data } = await axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/meapi`,
          { withCredentials: true }
        );
        
        console.log("User data received:", data);
        
        // meapi returns { success: true, data: {...} }
        if (data?.data) {
          const userData = data.data;
          // console.log("User found:", userData.name || "No username");
          
          // Check if user was created on/after the cutoff date
          const userCreatedAt = new Date(userData.createdAt);
          const isEligibleForOnboarding = userCreatedAt >= ONBOARDING_CUTOFF_DATE;
          
          if (!isEligibleForOnboarding) {
            // User created before cutoff date - redirect to home
            toast.info("Welcome back! Onboarding is not required for your account.");
            router.push("/");
            return;
          }
          
          // Check if user already completed onboarding
          // When users complete or skip onboarding, interests are set
          const hasCompletedOnboarding = userData.genInfo?.interests && userData.genInfo.interests.length > 0;
          
          if (hasCompletedOnboarding) {
            // User already completed onboarding - redirect to home
            console.log("User already completed onboarding, redirecting to home");
            toast.info("You've already completed onboarding");
            router.push("/");
            return;
          }
          
          // New user eligible for onboarding - show onboarding
          setUser(userData);
          setIsLoading(false);
        } else {
          console.log("No user in response, redirecting to sign-in");
          router.push("/sign-in");
        }
      } catch (error: any) {
        console.error("Error fetching user:", error);
        console.log("Error status:", error?.response?.status);
        
        if (error?.response?.status === 401) {
          console.log("401 Unauthorized - redirecting to sign-in");
          router.push("/sign-in");
        } else {
          console.log("Other error - staying on page");
          setIsLoading(false);
        }
      }
    };

    fetchUser();
  }, [router]);

  const handleOnboardingComplete = () => {
    // toast.success("Thanks for your time, Welcome to RentPrompts! 🎉");
    router.push("/");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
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