import { getPayloadClient } from "@/server/get-payload";
import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = "https://rentprompts.com";

  const payload = await getPayloadClient();

  const blogs: any = await payload.find({
    collection: "blogs",
  });

  const getBlogsDetailsUrl = blogs?.docs?.map((blogs: any) => {
    return {
      // url: `http://localhost:3000/blog/slug?id=${blogs.id}`,

      url: `${url}/blog/slug?id=${blogs.id}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    };
  });

  const rapps: any = await payload.find({
    collection: "rapps",
    where: {
      private: {
        equals: false,
      },
    },
  });
  const getRappsDetailsUrl = rapps?.docs?.map((rapps: any) => {
    return {
      //   url: `http://localhost:3000/rent/${rapps.id}`,

      url: `${url}/rent/${rapps.id}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    };
  });
  return [
    {
      url: url,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 1,
    },
    {
      url: `${url}/services`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${url}/community`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${url}/blog`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${url}/bounties`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${url}/rent`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${url}/generate`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${url}/explore`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${url}/academy`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${url}/bounties`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${url}/pricing`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.5,
    },
    ...getBlogsDetailsUrl,
    ...getRappsDetailsUrl,
  ];
}
