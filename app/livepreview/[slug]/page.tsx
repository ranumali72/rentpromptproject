import { notFound } from "next/navigation";
import { fetchPage } from "../../api/live-preview/fetchPage";
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";
import { RappTemplate, ModelTemplate, BlogsTemplate } from "./page.client";
import { fetchRapp } from "@/app/api/live-preview/fetchRapp";

interface PageParams {
  params: { slug: string };
  searchParams: { id: string };
}

export default async function Page({
  params: { slug },
  searchParams: { id },
}: PageParams) {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  if (slug === "rapps") {
    const rapp = await fetchRapp(id);
    return <RappTemplate page={rapp} user={user} id={id} />;
  }

  const page = await fetchPage(slug, id);
  if (page === null) {
    return notFound();
  }
  if (slug === "models") return <ModelTemplate page={page} id={id} />;
  if (slug === "blogs") return <BlogsTemplate page={page} id={id} />;
}
