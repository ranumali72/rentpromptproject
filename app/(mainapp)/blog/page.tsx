import React from "react";
import Container from "@/components/ui/container";
import BlogChild from "./components/BlogChild";
import HeroSec from "./components/HeroSec";
import { Metadata } from "next";

export const metadata: Metadata = process.env.SERVER_ENV === 'prod' 
  ? { 
      title: {
        absolute: "RentPrompts Blogs - Insights on Generative AI",
      },
      keywords: [
        "Generative AI Blogs", 
        "AI Insights", 
        "RentPrompts Blogs", 
        "AI News", 
        "AI Tools Reviews", 
        "AI Marketplace Updates", 
        "Generative AI Articles"
      ],
      alternates: {
        canonical: "/blogs",
      },
      description: "Explore our latest blogs on Generative AI, AI tools, marketplace updates, and more on RentPrompts.",
      openGraph: {
        title: "RentPrompts Blogs - Insights on Generative AI",
        description: "Stay informed with our latest blogs on Generative AI tools, AI marketplace trends, and creative AI innovations.",
        url: "/blogs",
        siteName: "RentPrompts",
        images: [
          {
            url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.png",
            alt: "RentPrompts Blog Banner",
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: "RentPrompts Blogs - Insights on Generative AI",
        description: "Discover our latest insights and updates on AI tools and the Generative AI marketplace.",
        images:"https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.png",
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
    <>
      <HeroSec />
      <Container>
        <BlogChild />
      </Container>
    </>
  );
};

export default App;
