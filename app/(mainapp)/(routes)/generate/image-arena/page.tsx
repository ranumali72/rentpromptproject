import React, { Suspense } from "react";
import { Metadata } from "next";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import MultiModelInterface from "@/components/generate/MultiModelInterface";

export const metadata: Metadata = {
  title: "Image Arena - Compare AI Image Models | RentPrompts",
  description:
    "Compare image generations from different AI models side-by-side and vote for the best results.",
};

export default function ImageArenaPage() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 bg-background">
      <Container>
        <MultiModelInterface />
      </Container>
    </div>
  );
}
