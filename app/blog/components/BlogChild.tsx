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
import { debounce } from "lodash";
import Image from "next/image";
import placeholderImg from "@/public/png/blog-placeholder-img.png"
import dynamic from "next/dynamic";

const bgColors = [
  "bg-custom-bg4",
  "bg-custom-bg5",
  "bg-custom-bg6",
  "bg-custom-bg1",
  "bg-custom-bg2",
  "bg-custom-bg3",
];

const BlogSidebar = dynamic(() => import("@/components/BlogSidebar"), { ssr: false });
const SearchBar = dynamic(() => import("@/components/ui/searchbar"), { ssr: false });


type Tags =
  | "research"
  | "casestudy"
  | "learning"
  | "development"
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
        const response = await axios.get(`/api/blogs?limit=25`);
        setBlogs(response.data.docs);
        // console.log("response ", response.data.docs);
        setFilteredBlogs(response.data.docs);
        setLoading(false);
      } catch (err) {
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  // useEffect(() => {
  //   if (selectedTags === "All Blogs" || selectedTags === "") {
  //     setFilteredBlogs(blogs);
  //   } else {
  //     setFilteredBlogs(
  //       blogs.filter((blog) => blog.tags.includes(selectedTags))
  //     );
  //   }
  // }, [selectedTags, blogs]);

  // useEffect(() => {
  //   const filtered = blogs.filter(
  //     (blog) =>
  //       blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
  //       blog.content.toLowerCase().includes(searchQuery.toLowerCase())
  //   );
  //   setFilteredBlogs(filtered);
  // }, [searchQuery, blogs]);

  useEffect(() => {
    const filtered = selectedTags === "All Blogs" || selectedTags === ""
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
      return <Image src={image ?? placeholderImg} alt="Blog Image" layout="fill" objectFit="cover" loading="lazy" />;
    } else if (image && image.sizes && image.sizes.thumbnail) {
      // return <img src={image.sizes.thumbnail.url ?? undefined} />;
      return <Image src={image.sizes.thumbnail.url ?? placeholderImg} alt="Blog Thumbnail" layout="fill" objectFit="cover" loading="lazy" />;
    }
    return null;
  };

  // const handleSearch = (query: string) => {
  //   setSearchQuery(query.toLowerCase());
  // };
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
    <div className="container md:flex lg:space-x-12 sm:space-x-2">
      <div className="mt-3 hidden md:block">
        <BlogSidebar onFilterChange={handleFilter} />
      </div>
      <div className="w-full">
        <div className="flex flex-row gap-2">
          <div className="w-full md:w-[50%]">
            <SearchBar mainheader={false} onSearch={handleSearch} />
          </div>
          <div className="">
            <BlogSidebar onFilterChange={handleFilter} className="md:hidden" />
          </div>
        </div>

        <hr className=" my-4" />

        {filteredBlogs.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 lg:mx-0 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 ">
            {filteredBlogs.map((blog, index) => (
              <CardContainer key={blog.id} className="inter-var">
                <Link href={`/blog/${(blog as any)?.slug}`}>
                  <CardBody>
                    <article
                      className={`flex flex-col justify-between border border-white hover:border-violet-500 rounded-2xl md:max-w-xl sm:w-sm ${
                        bgColors[index % bgColors.length]
                      }`}
                    >
                      <CardItem>
                        <div className="flex flex-wrap px-6 py-4 justify-between md:space-x-2 sm:justify-between">
                          <h5 className="text-sm text-indigo-800 font-bold">
                            {new Date(blog.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              }
                            )}
                          </h5>
                          <Badge className=" bg-indigo-300 rounded-lg">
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
                        <div className="font-bold text-lg bg-transparent md:text-sm lg:text-lg text-indigo-900 underline mt-4 px-6">
                          {`${blog.title.substring(0, 30)}...`}
                        </div>
                      </CardItem>
                      <CardItem>
                        <div className="font-semibold px-6 text-indigo-400 py-2">
                          <ReactMarkdown className="font-normal text-sm text-indigo-600">
                            {`${blog.content.substring(0, 155)}...`}
                            {/* </h2> */}
                          </ReactMarkdown>
                        </div>
                      </CardItem>
                      <CardItem>
                        <div className="py-4 text-right px-6">
                          <p className="text-indigo-900 text-sm font-bold">
                            Reading time: {blog.time} mins
                          </p>
                        </div>
                      </CardItem>
                    </article>
                  </CardBody>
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
