import React, { Suspense } from "react";
import type { Metadata } from "next";
import Container from "@/components/ui/container";
import AllModelsPageContent from "@/components/generate/AllModelsPageContent";

export const metadata: Metadata = {
  title: "All AI Models",
  description:
    "Explore the complete collection of AI models on RentPrompts — image generation, video creation, audio synthesis, and text generation, all in one place.",
  openGraph: {
    title: "All AI Models",
    description:
      "Browse every AI model available on RentPrompts across image, video, audio, and text generation.",
    siteName: "RentPrompts.com",
    // An openGraph object replaces the root one, so the default card must be named here.
    images: ["/opengraph-image.png"],
  },
};

export default function ModelsPage() {
  return (
    <Container>
      <Suspense
        fallback={
          <div className="w-full min-h-screen flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        }
      >
        <AllModelsPageContent />
      </Suspense>
    </Container>
  );
}

