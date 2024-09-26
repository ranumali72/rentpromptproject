"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Blog, Media } from "@/server/payload-types";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import { Badge } from "@/components/ui/badge";
import axios from "axios";
import { Sparkles, Star } from "lucide-react";

const bgColors = [
  "bg-custom-bg4",
  "bg-custom-bg5",
  "bg-custom-bg6",
  "bg-custom-bg1",
  "bg-custom-bg2",
  "bg-custom-bg3",
];

const CommunityBlog = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await axios.get(`/api/blogs`);
        const filteredBlogs = response.data.docs.filter(blog => blog.isFeatured === true);
        setBlogs(filteredBlogs);
        setLoading(false);
      } catch (err) {
        // setError(err.message);
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);
  

  if (loading) {
    return <div className="text-center">Loading...</div>;
  }

  //------------------------------for image render---------------------------------------
  const renderImage = (image: string | Media | undefined) => {
    if (typeof image === "string") {
      return <img src={image ?? undefined} />;
    } else if (image && image.sizes && image.sizes.thumbnail) {
      return <img src={image.sizes.thumbnail.url ?? undefined} />;
    }
    return null;
  };

  return (
    <>
      <div className="w-11/12 mx-auto pb-24">
        <div className="flex items-center justify-between mb-10">
          <div className="text-white text-3xl md:text-4xl font-medium">
            Featured Blogs
          </div>
          <Link href={"/blog"}>
            <button className="bg-gradient-to-r from-indigo-400 to-cyan-400 hover:from-purple-500 hover:to-blue-600 text-white font-semibold py-2 px-4 rounded-full text-sm md:text-md">
              READ MORE →
            </button>
          </Link>
        </div>
        <div className="grid gap-4  md:max-w-4xl md:gap-6 sm:max-w-xl h-11/12 grid-cols-1 lg:max-w-none lg:grid-cols-4 md:grid-cols-2 sm:grid-cols-1">
          {blogs.slice(0, 4).map((blog, index) => (
            <CardContainer key={blog.id} className="inter-var">
              <CardBody>
                <article
                  className={`flex flex-col justify-between border border-white hover:border-violet-500 rounded-2xl md:max-w-xl sm:w-sm ${
                    bgColors[index % bgColors.length]
                  }`}
                >
                  <Link href={`/blog/slug?id=${blog.id}`}>
                  <CardItem>
                    <div className="flex flex-wrap px-6 py-4 justify-between md:space-x-2 sm:justify-between">
                      <h1 className="text-sm text-indigo-800 font-bold">
                        {" "}
                        {new Date(blog.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}{" "}
                      </h1>
                      <Badge className="bg-indigo-300 rounded-lg">
                        {blog.tags}{" "}
                      </Badge>
                      {blog.isFeatured === true && (
  <div className="absolute top-[-10px] -left-5 md:-left-7 w-auto px-2 z-20 text-sm font-bold text-indigo-700 rounded-xl flex justify-center items-center">
    <div className="relative bg-gradient-to-r from-indigo-400 to-cyan-400 text-white text-xs font-extrabold px-2 py-1 rounded-tl-lg rounded-br-lg shadow-lg overflow-hidden animate-pulse-glow">
      FEATURED
      <span className="absolute inset-0 bg-gradient-to-r from-transparent to-indigo-600 opacity-80 w-full h-full transform translate-x-full animate-slide-glow" />
    </div>
  </div>
)}
                    </div>
                  </CardItem>
                  <CardItem>
                    <div
                      className="relative w-full h-44 rounded-lg aspect-h-10 overflow-hidden flex flex-col justify-center
                          sm:justify-between px-6 xl:aspect-h-10"
                    >
                      {blog.images &&
                        blog.images.length > 0 &&
                        renderImage(blog.images[0].image)}
                    </div>
                  </CardItem>
                  <CardItem>
                    <div className="font-bold text-lg bg-transparent md:text-sm lg:text-lg text-indigo-900 px-6 mt-4">
                        {`${blog.title.substring(0, 25)}...`}
                    </div>
                  </CardItem>
                  <CardItem>
                    <div className="font-semibold px-6 text-indigo-400 py-2">
                      {/* </Button> */}
                      <h2 className="font-normal text-sm text-indigo-600">{`${blog.content.substring(
                        0,
                        130
                      )}...`}</h2>
                    </div>
                  </CardItem>
                  <CardItem>
                    <div className="py-4 text-right px-6">
                      <p className="text-indigo-900 text-sm font-bold">
                        Reading time: {blog.time} mins
                      </p>
                    </div>
                  </CardItem>
                  </Link>
                </article>
              </CardBody>
            </CardContainer>
          ))}
        </div>
      </div>
    </>
  );
};

export default CommunityBlog;
