import React from "react";
import type { Metadata } from "next";
import { fetchModelBySlug, fetchModelBySlugForPage } from "@/services/models/modelServices";
import { generatePageMetadata } from "@/app/utils/metadataforslug";
import AudioModelDetails from "@/components/generate/audiomodelpage";
import VideoModelDetails from "@/components/generate/videomodelpage";
import ModelSchema from "@/components/seo/ModelSchema";

export const dynamic = "force-dynamic"; // adjust as needed: 'force-static' | 'force-dynamic'

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  try {
    if (!params?.slug) {
      return {
        title: "Video Model Not Found",
        description: "Invalid or missing video model slug.",
      };
    }
    const data = await fetchModelBySlug(params.slug);
    const modelData = data?.data || null;
    return generatePageMetadata({
      data: modelData,
      type: "generate/video",
      slug: params.slug,
    });
  } catch (err) {
    console.error("⚠️ generateMetadata error (video):", err);
    return {
      title: "Video Model",
      description: "AI video model details could not be loaded.",
    };
  }
}

import { permanentRedirect } from "next/navigation";

export default async function Page(props: Props) {
  const params = await props.params;
  const data = await fetchModelBySlugForPage(params?.slug);

  if (data?.needsRedirect && data?.canonicalSlug) {
    permanentRedirect(`/generate/video/${data.canonicalSlug}`);
  }

  return (
    <>
      {data?.data && <ModelSchema model={data.data} type="video" />}
      <VideoModelDetails initialModel={data?.data ?? null} />
    </>
  );
}
