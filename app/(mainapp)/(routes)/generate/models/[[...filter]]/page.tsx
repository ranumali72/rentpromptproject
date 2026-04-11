import React, { Suspense } from "react";
import type { Metadata } from "next";
import Container from "@/components/ui/container";
import AllModelsPageContent from "@/components/generate/AllModelsPageContent";

export const metadata: Metadata = {
  title: "All AI Models | RentPrompts",
  description:
    "Explore the complete collection of AI models on RentPrompts — image generation, video creation, audio synthesis, and text generation, all in one place.",
  openGraph: {
    title: "All AI Models | RentPrompts",
    description:
      "Browse every AI model available on RentPrompts across image, video, audio, and text generation.",
    siteName: "RentPrompts.com",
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

