import React from "react";
import type { Metadata } from "next";
import { fetchModelBySlug, fetchModelBySlugForPage } from "@/services/models/modelServices";
import { generatePageMetadata } from "@/app/utils/metadataforslug";
import AudioModelDetails from "@/components/generate/audiomodelpage";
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
        title: "Audio Model Not Found",
        description: "Invalid or missing model slug.",
      };
    }

    const data = await fetchModelBySlug(params.slug);

    // API might fail silently → safe fallback
    const modelData = data?.data || null;

    return generatePageMetadata({
      data: modelData,
      type: "generate/audio",
      slug: params.slug,
    });
  } catch (err) {
    console.error("⚠️ generateMetadata error:", err);

    // absolute last fallback (never crashes)
    return {
      title: "Audio Model",
      description: "AI audio model details could not be loaded.",
    };
  }
}

import { permanentRedirect } from "next/navigation";

export default async function Page(props: Props) {
  const params = await props.params;
  const data = await fetchModelBySlugForPage(params?.slug);

  if (data?.needsRedirect && data?.canonicalSlug) {
    permanentRedirect(`/generate/audio/${data.canonicalSlug}`);
  }

  return (
    <>
      {data?.data && <ModelSchema model={data.data} type="audio" />}
      <AudioModelDetails initialModel={data?.data ?? null} />
    </>
  );
}
