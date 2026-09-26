export async function fetchSeoData(slug: string) {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/global-seo/seo?slug=${slug}&platform=com`,
      {
        method: "GET",
        next: { revalidate: 600 }, // 10 min, refreshed in the background; CMS edits show within that
      }
    );

    if (!res.ok) {
      // 404 means no SEO document is configured for this slug in the CMS; callers fall
      // back to their default metadata, so it is not an error.
      if (res.status !== 404) console.error(`Failed to fetch SEO data for slug: ${slug} (${res.status})`);
      return null;
    }

    const data = await res.json();
    const seoData = data?.seoData;
    const meta = seoData?.meta || {};
    return meta;
  } catch (error) {
    console.error(`⚠️ Error fetching SEO data for slug "${slug}":`, error);
    return null;
  }
}
