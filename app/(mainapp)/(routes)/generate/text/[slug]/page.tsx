import React from "react";
import type { Metadata } from "next";
import ImageModelDetails from "@/components/generate/imagemodelpage";
import { fetchModelBySlug, fetchModelBySlugForPage } from "@/services/models/modelServices";
import { generatePageMetadata } from "@/app/utils/metadataforslug";
import ModelSchema from "@/components/seo/ModelSchema";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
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

import { permanentRedirect } from "next/navigation";

export default async function Page(props: Props) {
  const params = await props.params;
  const data = await fetchModelBySlugForPage(params?.slug);

  if (data?.needsRedirect && data?.canonicalSlug) {
    permanentRedirect(`/generate/text/${data.canonicalSlug}`);
  }

  return (
    <>
      {data?.data && <ModelSchema model={data.data} type="text" />}
      <ImageModelDetails initialModel={data?.data ?? null} />
    </>
  );
}
