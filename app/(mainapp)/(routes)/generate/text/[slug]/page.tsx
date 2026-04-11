import React from "react";
import type { Metadata } from "next";
import ImageModelDetails from "@/components/generate/imagemodelpage";
import { fetchModelBySlug } from "@/services/models/modelServices";
import { generatePageMetadata } from "@/app/utils/metadataforslug";

export const dynamic = "force-dynamic";

type Props = {
  params: { slug: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const data = await fetchModelBySlug(params?.slug);
    const modelData = data?.data;

    return generatePageMetadata({
      data: modelData,
      type: "generate/text",
      slug: params?.slug,
    });
  } catch (err) {
    console.error("⚠️ Metadata fetch failed:", err);

    return {
      title: "Rentprompts | Text Model",
      description: "Text model details could not be loaded.",
    };
  }
}

export default async function Page({ params }: Props) {
  return (
    <>
      <ImageModelDetails />
    </>
  );
}
