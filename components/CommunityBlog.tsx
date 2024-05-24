"use client";

import { FollowerPointerCard } from "@/components/ui/following-pointer";
import Image from "next/image";
import Link from "next/link";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import { Badge } from "@/components/ui/badge";

const blogs = [
  {
    id: "1",
    slug: "amazing-tailwindcss-grid-layouts",
    author: "Blake Lawit ",
    hash: "AI",
    date: "March 28, 2023",
    time: "20 mins",
    title: "The future of AI and its Impact on jobs",
    description:
      "The future of AI holds the potential for even greater integration into daily life, with advancements in NLPs.",
    image: "/img/course1.jpg",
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
    title: "Doubling India's GDP by 2030",
    description:
      "Though India still has much work to do, with a sustained focus on addressing existing bottlenecks and promoting innovation.",
    image: "/img/three.jpg",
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
    title: "Learn from Experts in Real Time",
    description:
      "Enhance your learning experience with personalized guidance and interactive sessions by joining webinars and effective learning sources.",
    image: "/img/two.jpg",
    tag1: "current affairs",
    tag2: "News",
    authorAvatar: "/img/two.jpg",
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
      {/* <div className="w-11/12 mx-auto flex justify-between bg-indigo-800 text-white py-12">
        <h1 className="text-3xl md:text-4xl mx-auto text-white font-medium">
          Blogs
        </h1>

        <Link href={"/blog"}>
          <button className="bg-gradient-to-r from-indigo-400 to-cyan-400 hover:from-purple-500 hover:to-blue-600 text-white font-semibold py-2 px-4 rounded-full transition duration-300">
            READ MORE →
          </button>
        </Link>
      </div> */}
       <div className="bg-indigo-800 text-white flex items-center justify-between w-11/12 mx-auto pt-12">
      <div>
        <h1 className="text-3xl md:text-4xl mx-auto text-white font-medium">Blogs</h1>
      </div>
      
      <Link href={"/blog"}>
      <button className="bg-gradient-to-r from-indigo-400 to-cyan-400 hover:from-purple-500 hover:to-blue-600 text-white font-semibold py-2 px-4 rounded-full transition duration-300">
        READ MORE →
      </button></Link>
    </div>

      <div className="w-11/12 mx-auto grid gap-4 md:gap-0 md:max-w-4xl md:gap-6 sm:max-w-xl h-11/12 grid-cols-1 lg:max-w-none lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 mb-12">
        {blogs.map((blogContent, index) => (
          <div className="blogContent" key={index}>
            <CardContainer className="inter-var">
              <CardBody>
                <div className="relative border border-indigo-700 overflow-hidden rounded-2xl border-muted-foreground transition duration-200 group shadow-xl shadow-indigo-900 hover:shadow-black-300">
                  <CardItem>
                    <div className="px-8 py-2 mt-2 aspect-h-8 overflow-hidden xl:aspect-w-16 xl:aspect-h-8 relative">
                      <Image
                        src={blogContent.image}
                        alt=""
                        className="rounded-lg w-82 h-60"
                        width={400}
                        height={100}
                      />
                    </div>
                  </CardItem>

                  <CardItem>
                    <div className="flex flex-wrap py-2 px-8  space-x-4 justify-between">
                      <h1 className="text-sm text-indigo-200 font-bold">
                        {blogContent.date}
                      </h1>
                      <Badge>{blogContent.hash}</Badge>
                      {/* <h1 className="bg-indigo-600 justify-items-end text-indigo-200 font-bold text-sm rounded-lg px-2">
                            {" "}
                            {blogContent.hash}
                          </h1> */}
                    </div>
                  </CardItem>

                  <CardItem>
                    <div className="py-2 px-8">
                      <h2 className="font-bold text-lg text-white hover:underline cursor-pointer">
                        {blogContent.title.substring(0, 30) + "..."}
                      </h2>
                      <h2 className="font-normal text-sm text-indigo-300">
                        {blogContent.description.substring(0, 50) + "..."}
                      </h2>
                    </div>
                  </CardItem>

                  <CardItem>
                    <div className="py-2 px-8">
                      <p className="text-indigo-200 text-sm">
                        Reading time - {blogContent.time} read
                      </p>
                    </div>
                  </CardItem>

                  <CardItem>
                    <div className="flex flex-wrap py-2 px-8 space-x-4 mt-5">
                      <Image
                        className="h-10 w-10 rounded-full"
                        src={blogContent.authorAvatar}
                        alt={""}
                        width={10}
                        height={10}
                      />
                      <div className="text-sm leading-6 text-indigo-200">
                        <p className="font-semibold text-indigo-200">
                          {blogContent.author}{" "}
                        </p>
                        <p className="text-indigo-200">Founder</p>
                      </div>
                    </div>
                  </CardItem>
                </div>
              </CardBody>
            </CardContainer>
          </div>
        ))}
      </div>
    </>
  );
};

export default CommunityBlog;
