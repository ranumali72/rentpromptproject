import { notFound } from "next/navigation";
import { fetchPage } from "../../api/live-preview/fetchPage";
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";
import { RappTemplate, ModelTemplate, BlogsTemplate } from "./page.client";

interface PageParams {
  params: { slug: string };
  searchParams: { id: string };
}

export default async function Page({
  params: { slug },
  searchParams: { id },
}: PageParams) {
  const page = await fetchPage(slug, id);
  if (page === null) {
    return notFound();
  }
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  if (slug === "rapps") return <RappTemplate page={page} user={user} />;
  if (slug === "models") return <ModelTemplate page={page} id={id} />;
  if (slug === "blogs") return <BlogsTemplate page={page} id={id} />;
}
