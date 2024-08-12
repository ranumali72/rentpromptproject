import { notFound } from "next/navigation";
import { fetchPage } from "../../api/live-preview/fetchPage";
import { RappTemplate, ModelTemplate , BlogsTemplate} from "./page.client";
// import { fetchPages } from '../_api/fetchPages'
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

  if (slug === 'rapps') return <RappTemplate page={page} id={id} />
  if (slug === 'models') return <ModelTemplate page={page} id={id} />
  if (slug === 'blogs') return <BlogsTemplate page={page} id={id} />

}

// export async function generateStaticParams() {
//   const pages = await fetchPages()
//   return pages.map(({ slug }) =>
//     slug !== 'home'
//       ? {
//           slug,
//         }
//       : {},
//   )
// }
