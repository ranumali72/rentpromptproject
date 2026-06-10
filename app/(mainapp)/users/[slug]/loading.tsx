import React from "react";
import ProfileSkeleton from "@/components/ui/userprofile/ProfileSkeleton";
import Container from "@/components/ui/container";

export default function Loading() {
  return (
    <div className="relative min-h-screen bg-background">
      <Container className="relative">
        <div className="block mt-6 md:mt-10">
          <div className="w-full">
            <div className="h-full py-8 md:py-6">
              <ProfileSkeleton />
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
