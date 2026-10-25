import { assertRecordExists } from "@/lib/seo/assertRecordExists";

// Real 404 status for unknown slugs — see lib/seo/assertRecordExists.ts.
export default async function SlugLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await assertRecordExists(`/api/courses/public/${encodeURIComponent(slug)}`, { missingStatuses: [403, 404] });
  return children;
}
