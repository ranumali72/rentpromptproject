
import React, { Suspense } from "react";
import Container from "@/components/ui/container";
import dynamic from "next/dynamic";
import { Metadata } from "next";
import BlogChild from "./components/BlogChild";

// Define component types to avoid TypeScript errors
type BlogChildProps = Record<string, never>;
type DynamicSquareBackgroundProps = {
  buttonHref: string;
  buttonHref1: string;
  buttonText: string;
  buttonText1: string;
  description: string;
  tag: string;
  title: string;
  image: string;
  image1: string;
};

// Dynamically import components to reduce initial bundle size
// const BlogChild = dynamic<BlogChildProps>(() => import("./components/BlogChild"), {
//   ssr: true,
//   // loading: () => <div className="h-64 w-full bg-gray-200 animate-pulse" />,
// });
const DynamicSquareBackground = dynamic<DynamicSquareBackgroundProps>(
  () => import("@/components/landingWiget"),
  {
    ssr: false,
    // loading: () => <div className="h-96 w-full bg-gray-200 animate-pulse" />,
  }
);

export const metadata: Metadata =
  process.env.SERVER_ENV === "prod"
    ? {
        title: {
          absolute: "Blogs - Insights on Generative AI | Rentprompts",
        },
        keywords: [
          "Generative AI Blogs",
          "AI Insights",
          "RentPrompts Blogs",
          "AI News",
          "AI Tools Reviews",
          "AI Marketplace Updates",
          "Generative AI Articles",
        ],
        alternates: {
          canonical: "/blogs",
        },
        description:
          "Explore our latest blogs on Generative AI, AI tools, marketplace updates, and more on RentPrompts.",
        openGraph: {
          title: "Blogs - Insights on Generative AI | Rentprompts",
          description:
            "Stay informed with our latest blogs on Generative AI tools, AI marketplace trends, and creative AI innovations.",
          url: "/blogs",
          siteName: "Rentprompts",
          images: [
            {
              url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp",
              alt: "RentPrompts Blog Banner",
            },
          ],
        },
        twitter: {
          card: "summary_large_image",
          title: "Blogs - Insights on Generative AI | Rentprompts",
          description:
            "Discover our latest insights and updates on AI tools and the Generative AI marketplace.",
          images:
            "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp",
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

const App = () => {
  return (
    <Container>
      <section className="w-full rounded-md overflow-hidden">
        <Suspense fallback={<div className="h-96 w-full bg-gray-200 animate-pulse" />}>
          <DynamicSquareBackground
            buttonHref="https://discord.gg/kPkYbzMvN3"
            buttonHref1="/dashboard/create/blog"
            buttonText="JOIN DISCORD"
            buttonText1="CREATE BLOG"
            description="Explore Blogs for expert insights on AI applications, prompt optimization, and the latest trends in Artificial Intelligence!"
            tag="Blogs"
            title="Learn, grow and share with RentPrompts Blog and Stay ahead in the AI revolution"
            image={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/generate_banner.webp`}
            image1=""
          />
        </Suspense>
      </section>
      <Suspense fallback={<div className="h-64 w-full bg-gray-200 animate-pulse" />}>
        <BlogChild />
      </Suspense>
    </Container>
  );
};

export default App;