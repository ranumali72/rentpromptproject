"use client";
import { useLivePreview } from "@payloadcms/live-preview-react";
import { RenderModel, RenderRapp } from "../../../components/Render";
import { Model, Rapp } from "@/server/payload-types";

export const RappTemplate: React.FC<{
  page: Rapp | null | undefined;
  id: string;
}> = ({ page, id }) => {
  const { data } = useLivePreview({
    serverURL: process.env.NEXT_PUBLIC_SERVER_URL || "",
    depth: 2,
    initialData: page,
  });

  return (
    <main>
      <RenderRapp content={data} id={id} />
    </main>
  );
};

export const ModelTemplate: React.FC<{ page: Model | null | undefined }> = ({
  page,
}) => {
  const { data } = useLivePreview({
    serverURL: process.env.NEXT_PUBLIC_SERVER_URL || "",
    depth: 2,
    initialData: page,
  });

  return (
    <main>
      <RenderModel content={data} />
    </main>
  );
};
