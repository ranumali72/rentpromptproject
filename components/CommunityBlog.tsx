"use client";

import { Newspaper } from "lucide-react";
import { FollowerPointerCard } from "@/components/ui/following-pointer";
import Image from "next/image";

const blogs = [
  {
    id: "1",
    slug: "amazing-tailwindcss-grid-layouts",
    author: "Blake Lawit ",
    hash: "Artificial intelligence",
    date: "March 28, 2023",
    time: "20 mins",
    title: "The future of AI and its Impact on jobs and lifestyle",
    description:
      "The future of AI holds the potential for even greater integration into daily life, with advancements in NLPs.",
    image: "/img/one.jpg",
    tag1: "technology",
    tag2: "AI",
    authorAvatar: "/img/author.png",
  },
  {
    id: "2",
    slug: "amazing-tailwindcss-grid-layouts",
    author: "Sarah Wight",
    hash: "development",
    date: "Nov 4, 2022",
    time: "25 mins",
    title: "Doubling India's GDP by 2030 : Technology and development",
    description:
      "Though India still has much work to do, with a sustained focus on addressing existing bottlenecks and promoting innovation.",
    image: "/img/one.jpg",
    tag1: "tech",
    tag2: "2030",
    authorAvatar: "/img/author.png",
  },
  {
    id: "3",
    slug: "amazing-tailwindcss-grid-layouts",
    author: "Imani Dunbar",
    hash: "health",
    date: "Nov 1, 2021",
    time: "15 mins",
    title: "Are we prepared for inevitable global health crises?",
    description:
      "In the realm of health emergency preparedness, robust digital surveillance systems stand as crucial pillars and innovations.",
    image: "/img/one.jpg",
    tag1: "current affairs",
    tag2: "News",
    authorAvatar: "/img/author.png",
  },
];

const CommunityBlog = () => {
  const TitleComponent = ({
    title,
    avatar,
  }: {
    title: string;
    avatar: string;
  }) => (
    <div className="flex space-x-2 items-center">
      <Image
        src={avatar}
        height="20"
        width="20"
        alt="one"
        className="rounded-full border-2 border-white"
      />
      <p>{title}</p>
    </div>
  );
  return (
    <>
      <div className="bg-indigo-800 text-white flex items-center justify-between px-4 md:px-8 lg:px-12">
        <div className="flex items-center">
          <Newspaper size={36} />
          <h1 className="text-3xl font-bold">Blogs</h1>
        </div>
        <button className="bg-gradient-to-r from-indigo-400 to-cyan-400 hover:from-purple-500 hover:to-blue-600 text-white font-semibold py-2 px-4 rounded-full transition duration-300">
          READ MORE →
        </button>
      </div>

      <div className="mx-auto px-24 md:px-2xl grid max-w-4xl sm:max-w-xl grid-cols-1 sm:mt-16 lg:mx-0 lg:max-w-none lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1">
        {blogs.map((blogContent, index) => (
          <div className="blogContent" key={index}>
            <div className="px-6 h-full">
              <FollowerPointerCard
                title={
                  <TitleComponent
                    title={blogContent.author}
                    avatar={blogContent.authorAvatar}
                  />
                }
              >
                <div className="relative overflow-hidden rounded-2xl border-muted-foreground transition duration-200 group bg-gradient-to-br from indigo-600 to-indigo-700 shadow-xl shadow-indigo-900 hover:shadow-black-300">
                  <div className="px-8 w-84 aspect-h-10 overflow-hidden xl:aspect-w-16 xl:aspect-h-10 relative">
                    <img
                      src={blogContent.image}
                      alt=""
                      className="rounede-xl p-2"
                    />
                  </div>

                  <div className="flex flex-wrap py-2 px-4 mt-4 space-x-4">
                    <h1 className="text-sm text-indigo-200 font-bold">
                      {blogContent.date}
                    </h1>
                    <h1 className="bg-indigo-600 text-indigo-200 font-bold text-sm rounded-lg">
                      {" "}
                      {blogContent.hash}
                    </h1>
                  </div>

                  <div className="py-2 px-4">
                    <h2 className="font-bold text-lg text-white hover:underline">
                      {" "}
                      {blogContent.title}{" "}
                    </h2>
                    <h2 className="font-normal text-sm text-indigo-300">
                      {" "}
                      {blogContent.description}{" "}
                    </h2>
                  </div>

                  <div className="py-2 px-4">
                    <p className="text-indigo-200 text-sm">
                      Reading time - {blogContent.time} read
                    </p>
                  </div>

                  <div className="flex flex-wrap py-2 px-4 space-x-4 mt-5">
                    <img
                      src={blogContent.authorAvatar}
                      className="h-10 w-10 rounded-full"
                    ></img>
                    <div className="text-sm leading-6 text-indigo-200">
                      <p className="font-semibold text-indigo-200">
                        {blogContent.author}{" "}
                      </p>
                      <p className="text-indigo-200">Founder</p>
                    </div>
                  </div>
                </div>
              </FollowerPointerCard>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default CommunityBlog;
