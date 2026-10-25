import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Container from "@/components/ui/container";
import AllModelsPageContent from "@/components/generate/AllModelsPageContent";

type Props = { params: Promise<{ filter?: string[] }> };

// Mirrors VALID_FILTERS in AllModelsPageContent ("all" is the bare URL).
const FILTERS = {
  image: {
    title: "AI Image Generation Models",
    description:
      "Browse the image generation models available on RentPrompts and run them on your own prompts.",
  },
  video: {
    title: "AI Video Generation Models",
    description:
      "Browse the video generation models available on RentPrompts and run them on your own prompts.",
  },
  audio: {
    title: "AI Audio and Music Models",
    description:
      "Browse the audio and music generation models available on RentPrompts and run them on your own prompts.",
  },
  text: {
    title: "AI Text Generation Models",
    description:
      "Browse the text generation models available on RentPrompts and run them on your own prompts.",
  },
} as const;

const ALL = {
  title: "All AI Models",
  description:
    "Explore the complete collection of AI models on RentPrompts — image generation, video creation, audio synthesis, and text generation, all in one place.",
};

type FilterKey = keyof typeof FILTERS;

// "/generate/models" → "all"; "/generate/models/image" → "image"; anything
// else (an unknown type, or extra segments) is not a page.
function resolveFilter(segments: string[] | undefined): FilterKey | "all" | null {
  if (!segments || segments.length === 0) return "all";
  if (segments.length > 1) return null;
  return Object.hasOwn(FILTERS, segments[0]) ? (segments[0] as FilterKey) : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const filter = resolveFilter((await params).filter);
  if (!filter) return { robots: { index: false, follow: false } };

  const { title, description } = filter === "all" ? ALL : FILTERS[filter];
  const path = filter === "all" ? "/generate/models" : `/generate/models/${filter}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: "RentPrompts", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ModelsPage({ params }: Props) {
  // Before the Suspense boundary below, so an unknown filter is a real 404.
  if (!resolveFilter((await params).filter)) notFound();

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
