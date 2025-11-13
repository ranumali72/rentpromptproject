import React from "react";
import type { Metadata } from "next";
import { fetchModelBySlug } from "@/services/models/modelServices";
import { generatePageMetadata } from "@/app/utils/metadataforslug";
import AudioModelDetails from "@/components/generate/audiomodelpage";
import VideoModelDetails from "@/components/generate/videomodelpage";

export const dynamic = "force-dynamic"; // adjust as needed: 'force-static' | 'force-dynamic'

type Props = {
  params: { slug: string };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await fetchModelBySlug(params?.slug);
  const modelData = data?.data;
  return generatePageMetadata({
    data: modelData,
    type: "/generate/video",
    slug: params?.slug,
  });
}

export default async function Page({ params }: Props) {
  return (
    <>
      <VideoModelDetails />

    </>
  );
}
