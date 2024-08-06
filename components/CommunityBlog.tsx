"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Blog, Media } from "@/server/payload-types";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import { Badge } from "@/components/ui/badge";
import axios from "axios";
import { Blogs } from "@/payload/collections/Blogs"
import payload from "payload";
import RichText from "@/components/RichText";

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
  const [error, setError] = useState<string | null>(null);
  const [filteredBlogs, setFilteredBlogs] = useState<any[]>([]);
  //const [selectedTags, setSelectedTags] = useState<Tags>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await axios.get( `/api/blogs`);
        setBlogs(response.data.docs);
        setFilteredBlogs(response.data.docs);
        setLoading(false);
      } catch (err) {
        // setError(err.message);
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  if (loading) {
    return <div className="text-center"></div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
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

  const handleSearch = (query: string) => {
    setSearchQuery(query.toLowerCase());
  };

  return (
    <>
      <div className="w-11/12 mx-auto pb-24">
        <div className="flex items-center justify-between mb-10">
          <div className="text-white text-3xl md:text-4xl font-medium">
            Blogs
          </div>
          <Link href={"/blog"}>
            <button className="bg-gradient-to-r from-indigo-400 to-cyan-400 hover:from-purple-500 hover:to-blue-600 text-white font-semibold py-2 px-4 rounded-full">
              READ MORE →
            </button>
          </Link>
        </div>
        <div className="grid gap-4 md:gap-0 md:max-w-4xl md:gap-6 sm:max-w-xl h-11/12 grid-cols-1 lg:max-w-none lg:grid-cols-4 md:grid-cols-2 sm:grid-cols-1">
        {filteredBlogs.slice(0,4).map((blog, index) => ( 
              <CardContainer key={blog.id} className="inter-var">
                <CardBody>
                    <article
                      className={`flex flex-col justify-between border border-white hover:border-violet-500 rounded-2xl md:max-w-xl sm:w-sm ${
                        bgColors[index % bgColors.length]
                      }`}
                    >
                      <CardItem>
                        <div className="flex flex-wrap px-6 py-4 justify-between md:space-x-2 sm:justify-between">
                          <h1 className="text-sm text-indigo-800 font-bold">
                            {" "}
                            {new Date(blog.createdAt).toLocaleDateString('en-US', {
                             year: 'numeric',
                             month: 'long',
                             day: 'numeric',
                            })}
                            {" "}
                          </h1>
                          <Badge className="bg-indigo-300 rounded-lg">
                            {blog.tags}{" "}
                          </Badge>
                        </div>
                      </CardItem>
                      <CardItem>
                        <div className="relative w-full h-44 rounded-lg aspect-h-10 overflow-hidden flex flex-col justify-center
                          sm:justify-between px-6 xl:aspect-h-10">
                          {blog.images &&
                            blog.images.length > 0 &&
                            renderImage(blog.images[0].image)}
                        </div>
                      </CardItem>
                      <CardItem>
                        <div className="font-bold text-lg bg-transparent md:text-sm lg:text-lg text-indigo-900 text-center underline mt-4">
                          {/* <Button className="font-bold text-lg bg-transparent md:text-sm lg:text-lg text-indigo-900 underline 
                          hover:text-black"> */}
                          <Link href={`/blog/slug?id=${blog.id}`}>
                            {/* {blog.title} */}
                            {`${blog.title.substring(
                            0,
                            30
                          )}...`}
                          </Link>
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
                            Reading time: {blog.time}{" "} mins
                          </p>
                        </div>
                      </CardItem>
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
