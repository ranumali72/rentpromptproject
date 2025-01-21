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

  const dummydata = [
    {
      "title": "Noteworthy technology acquisitions 2021",
      "description": "Here are the biggest enterprise technology acquisitions of 2021 so far, in reverse chronological order.",
      "imageUrl": "https://flowbite.com/docs/images/blog/image-1.jpg",
      "date": "January 20, 2025",
      "tags": ["Tech", "Acquisitions", "2021"],
      "readingTime": "5 min read",
      "link": "https://example.com/article-1",
      "documentationLink": "https://example.com/docs"
    },
    {
      "title": "Exploring the World of Quantum Computing",
      "description": "Quantum computing could revolutionize technology. Learn about its potential and current challenges.",
      "imageUrl": "https://flowbite.com/docs/images/blog/image-3.jpg",
      "date": "January 10, 2025",
      "tags": ["Quantum Computing", "Innovation", "Tech"],
      "readingTime": "6 min read",
      "link": "https://example.com/article-3",
      "documentationLink": "https://example.com/docs"
    },
    {
      "title": "The Future of AI: Trends to Watch",
      "description": "Artificial intelligence is evolving rapidly. Here are the trends you should keep an eye on in the coming years.",
      "imageUrl": "https://flowbite.com/docs/images/blog/image-2.jpg",
      "date": "January 15, 2025",
      "tags": ["AI", "Trends", "Future"],
      "readingTime": "7 min read",
      "link": "https://example.com/article-2",
      "documentationLink": "https://example.com/docs"
    },
    {
      "title": "Exploring the World of Quantum Computing",
      "description": "Quantum computing could revolutionize technology. Learn about its potential and current challenges.",
      "imageUrl": "https://flowbite.com/docs/images/blog/image-3.jpg",
      "date": "January 10, 2025",
      "tags": ["Quantum Computing", "Innovation", "Tech"],
      "readingTime": "6 min read",
      "link": "https://example.com/article-3",
      "documentationLink": "https://example.com/docs"
    }
  ]
  


const App = () => {
  return (
    <>
      <HeroSec />
      <Container>
        <BlogChild />
        {/* <div className="grid grid-cols-4 gap-4 justify-center">
        {dummydata.map((d) => (
          <div key={d.link} className="bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 shadow-lg rounded-lg mb-5">
            <a href={d.link} className="relative">
              <img
                className="rounded-t-lg"
                src={d.imageUrl}
                alt={d.title}
              />
              <p className="text-sm text-white absolute top-2 bg-indigo-600 w-fit px-2 py-1 right-2 rounded-lg">{d.date} · {d.readingTime}</p>
            </a>
            <div className="p-5">
              <a href={d.link}>
                <h5 className="text-gray-100 font-bold text-2xl tracking-tight mb-2">
                  {d.title}
                </h5>
              </a>
              <p className="font-normal text-gray-200 mb-3">{d.description}</p>
              <div className="flex flex-wrap gap-2 mb-3">
                {d.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="bg-gray-100 text-gray-800 text-xs font-medium px-2 py-1 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
        </div> */}
      </Container>
    </>
  );
};

export default App;
