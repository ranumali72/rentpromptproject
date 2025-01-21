// (explore)/explore/page.tsx

import RentPlace from "@/components/ui/rentplace";
import fetchUser from "./fetchUser";
import { Metadata } from "next";
import DynamicSquareBackground from "@/components/landingWiget";

export const metadata: Metadata =
  process.env.SERVER_ENV === "prod"
    ? {
        title: "RentPrompts Marketplace - Discover Insights on Generative AI",
        description:
          "Explore the latest Generative AI tools, AI innovations, trends on RentPrompt's Marketplace.",
        keywords: [
          "Generative AI Insights",
          "AI Innovations",
          "Exploring AI Tools",
          "Emerging AI Trends",
          "AI Marketplace Discoveries",
          "Creative AI Solutions",
          "AI-driven Technology",
          "Next-Gen AI Tools",
          "AI-powered Platforms",
        ],
        alternates: {
          canonical: `${process.env.PAYLOAD_PUBLIC_SITE_URL}/marketplace`,
        },
        openGraph: {
          title: "RentPrompts Marketplace - Discover Insights on Generative AI",
          description:
            "Stay updated with insights on Generative AI tools, marketplace trends, and AI innovations on RentPrompts.",
          url: `${process.env.PAYLOAD_PUBLIC_SITE_URL}/marketplace`,
          siteName: "RentPrompts",
          images: [
            {
              url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.png",
              alt: "RentPrompts Explore Banner",
              width: 1200,
              height: 630,
            },
          ],
        },
        twitter: {
          card: "summary_large_image",
          title: "RentPrompts Explore - Discover Insights on Generative AI",
          description:
            "Discover the latest insights and updates on AI tools, Generative AI, and marketplace trends.",
          images: [
            {
              url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.png",
              alt: "RentPrompts Twitter Banner",
            },
          ],
        },
        verification: {
          google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
        },
        robots: {
          index: true,
          follow: true,
        },
      }
    : null;

export default async function ExplorePage() {
  const user = await fetchUser();

  return (
    <>
      <div className="w-full mx-auto">
        <DynamicSquareBackground
          buttonHref="#"
          buttonHref1="#"
          buttonText=""
          buttonText1=""
          description="Search, buy, and utilize AI-generated digital assets, creative prompts, and innovative applications (Rapps) in our marketplace. Discover top-tier AI resources to enhance your projects effortlessly. Unlock the full potential of AI-driven solutions today!"
          tag="Expore"
          title="Explore AI-Generated Digital Assets, Prompts, and Applications (Rapps) Marketplace"
          image="https://media.istockphoto.com/id/1065043970/photo/young-woman-sitting-on-edge-looks-out-at-view.jpg?s=612x612&w=0&k=20&c=zXlF6EJwCHDAtEJ_kh8zs6PqliCKZA75F93ffAkJURY="
          image1="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRfrNwNS5KfQPYi3SqnXViCj5yC7RgxAz089A&s"
        />
      </div>
      <RentPlace user={user} />
    </>
  );
}
