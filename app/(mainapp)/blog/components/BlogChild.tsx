"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Media } from "@/server/payload-types";
// import BlogSidebar from "@/components/BlogSidebar";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import { Badge } from "@/components/ui/badge";
// import SearchBar from "@/components/ui/searchbar";
import { Icons } from "@/components/Icons";
import ReactMarkdown from "react-markdown";
import axios from "axios";
import { debounce, isUndefined } from "lodash";
import Image from "next/image";
import placeholderImg from "@/public/png/blog-placeholder-img.png";
import dynamic from "next/dynamic";

const bgColors = [
  "bg-custom-bg4",
  "bg-custom-bg5",
  "bg-custom-bg6",
  "bg-custom-bg1",
  "bg-custom-bg2",
  "bg-custom-bg3",
];

// const BlogSidebar = dynamic(() => import("@/components/BlogSidebar"), { ssr: false });
const BlogSidebar = dynamic(() => import("@/components/BlogSidebar"), {
  ssr: false,
  loading: () => <p>Loading...</p>,
});
const SearchBar = dynamic(() => import("@/components/ui/searchbar"), {
  ssr: false,
});

type Tags =
  | "Research"
  | "Casestudy"
  | "Learning"
  | "Development"
  | "All Blogs"
  | "";

const BlogChild = () => {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filteredBlogs, setFilteredBlogs] = useState<any[]>([]);
  const [selectedTags, setSelectedTags] = useState<Tags>("");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    const fetchBlogs = async () => {
      try {

        const response = await fetch(`/api/blogs/getAllBlogs`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
          },
          credentials: "include",
        });
        if (response.ok) {
          const AllBlogs = await response.json();
          setBlogs(AllBlogs.data);
          setFilteredBlogs(AllBlogs.data);
          setLoading(false);
        }

      } catch (err) {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  useEffect(() => {
    const filtered =
      selectedTags === "All Blogs" || selectedTags === ""
        ? blogs
        : blogs.filter((blog) => blog.tags.includes(selectedTags));
    setFilteredBlogs(filtered);
  }, [selectedTags, blogs]);

  const handleFilter = (Tags: Tags) => {
    setSelectedTags(Tags);
  };

  if (loading) {
    return (
      <div className="fixed flex inset-0 items-center justify-center bg-black/[0.2] p-2 backdrop-blur-md z-50 ">
        <Icons.logo className="w-[15%] md:w-[10%] lg:w-[5%] fill-white animate-pulse" />
      </div>
    );
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  //------------------------------for image render---------------------------------------
  const renderImage = (image: string | Media | undefined) => {
    if (typeof image === "string") {
      // return <img src={image ?? undefined} />;
      return (
        <Image
          src={image ?? placeholderImg}
          alt="Blog Image"
          layout="fill"
          objectFit="cover"
          loading="lazy"
          className="px-6"
        />
      );
    } else if (image && image.sizes && image.sizes.thumbnail) {
      // return <img src={image.sizes.thumbnail.url ?? undefined} />;
      return (
        <Image
          src={image.sizes.thumbnail.url ?? placeholderImg}
          alt="Blog Thumbnail"
          layout="fill"
          objectFit="cover"
          loading="lazy"
          className="px-6"
          quality={75}
        />
      );
    }
    return null;
  };

  const handleSearch = debounce((query: string) => {
    const lowerCaseQuery = query.toLowerCase();
    const filtered = blogs.filter(
      (blog) =>
        blog.title.toLowerCase().includes(lowerCaseQuery) ||
        blog.content.toLowerCase().includes(lowerCaseQuery)
    );
    setFilteredBlogs(filtered);
  }, 300);

  return (
    <div className=" px-4 md:flex lg:space-x-12 sm:space-x-2">
      <div className="mt-3 hidden md:block">
        <BlogSidebar onFilterChange={handleFilter} />
      </div>
      <div className="">
        <div className="flex flex-row gap-2">
          <div className="w-full md:w-[50%]">
            <SearchBar mainheader={false} onSearch={handleSearch} />
          </div>
          <div className="">
            <BlogSidebar onFilterChange={handleFilter} className="md:hidden" />
          </div>
        </div>

        <hr className="max-md:hidden block my-4" />

        {filteredBlogs.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 lg:mx-0 xl:grid-cols-4 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 h-fit w-full">
            {filteredBlogs.map((blog, index) => (
              <CardContainer key={blog.id} className="inter-var h-full w-full">
                <Link
                  href={`/blog/${(blog as any)?.slug}`}
                  className="h-full w-full"
                >
                  <div className="bg-gradient-to-br from-indigo-950 via-indigo-900 to-indigo-950 shadow-lg rounded-lg h-full w-full">
                    <div className="relative w-full">
                      <Image
                        className="rounded-t-lg object-cover w-full aspect-video md:aspect-3/2"
                        src={
                          blog.images && blog.images.length > 0
                            ? (typeof blog.images[0].image === "string"
                                ? blog.images[0].image
                                : blog.images[0].image?.sizes?.thumbnail
                                    ?.url) || placeholderImg
                            : placeholderImg
                        }
                        alt={blog.title}
                        width={400}
                        height={200}
                        objectFit="cover"
                        loading="lazy"
                      />
                      {blog?.isFeatured === true && (
                        <div className="absolute top-0 -left-2 w-auto px-2 z-20 text-sm font-bold text-indigo-700 rounded-xl flex justify-center items-center">
                          <div className="relative bg-gradient-to-r from-amber-500 to-pink-500 text-white text-xs font-extrabold px-2 py-1 rounded-tl-lg rounded-br-lg shadow-lg overflow-hidden animate-pulse-glow">
                            FEATURED
                            <span className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-80 w-full h-full transform translate-x-full animate-slide-glow" />
                          </div>
                        </div>
                      )}
                      <p className="text-xs text-white absolute top-2 bg-indigo-600 w-fit px-2 py-1 right-2 rounded-lg">
                        {new Date(blog.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}{" "}
                        · {blog.time} mins
                      </p>
                    </div>
                    <div className="p-3 mb-6 flex flex-col justify-between">
                      <div>
                        <h5 className="text-gray-100 font-bold text-lg tracking-tight mb-2 break-words whitespace-normal line-clamp-2">
                          {blog.title}
                        </h5>
                        <p className="font-normal text-xs text-gray-200 mb-3 line-clamp-3">
                          {blog.content.substring(0, 155)}...
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 absolute bottom-3">
                        {blog.tags.split(",").map((tag, index) => (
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
                </Link>
              </CardContainer>
            ))}
          </div>
        ) : (
          <div className="text-center py-24">Blog not found</div>
        )}
      </div>
    </div>
  );
};

export default BlogChild;
