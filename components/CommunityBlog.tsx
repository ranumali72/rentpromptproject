"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CardContainer } from "@/components/ui/3d-card";
//import placeholderImg from "@/public/png/blog-placeholder-img.png";
import Image from "next/image";
import GlobalCard from "@/app/card";
import { useRouter } from "next/navigation";

const CommunityBlog = () => {
  const [loading, setLoading] = useState(true);
  const [filteredBlogs, setFilteredBlogs] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/getFeaturedBlogs`, {
          headers: { "Content-Type": "application/json" },
          credentials: "include",
        });
        if (res.ok) {
          const { data } = await res.json();
          setFilteredBlogs(data);
        }
      } catch {}
      setLoading(false);
    };
    fetchBlogs();
  }, []);

  if (loading) {
    return <div className="text-center text-foreground">Loading...</div>;
  }

  return (
    <div className="w-11/12 mx-auto pb-12 md:pb-24">
      <div className="flex items-center justify-between mb-10">
        <h2 className="text-3xl md:text-4xl font-medium text-[hsl(var(--foreground))]">
          Featured Blogs
        </h2>
        <Link prefetch href="/blog">
          <button
            className="bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] 
             text-[hsl(var(--primary-foreground))] font-semibold 
             py-2 px-4 rounded-full text-sm md:text-md 
             transition-transform transform hover:scale-105 hover:brightness-110 shadow-md"
          >
            READ MORE →
          </button>
        </Link>
      </div>

      <div className="grid gap-4 md:gap-6  grid-cols-1  md:grid-cols-2 lg:grid-cols-4">
        {filteredBlogs.slice(0, 4).map((blog) => (
          <GlobalCard
            key={blog.id}
            id={blog.id}
            showCostInfo={false}
            name={blog.title}
            description={blog.content.substring(0, 250) + "..."}
            isBlog={true}
            images={
              blog.images?.[0]?.image?.sizes?.thumbnail?.url ||
              blog.images?.[0]?.image?.url 
              //||
              //placeholderImg
            }
            isFeatured={blog.isFeatured}
            href={`/blog/${blog.slug}`}
            createdAt={blog.createdAt}
            time={blog.time}
            tags={blog.tags?.split(",").map((tag) => tag.trim())}
            category={blog.tags?.split(",")[0]}
          />

        ))}
        {
          //           <CardContainer key={blog.id} className="h-full w-full">
          //             <Link href={`/blog/${blog.slug}`}>
          //               <div className="bg-card shadow-lg rounded-lg h-full w-full transition-transform duration-200 hover:scale-[1.02]">
          //                 <div className="relative w-full">
          //                   <Image
          //                     className="rounded-t-lg object-cover w-full aspect-video"
          //                     src={
          //                       blog.images?.[0]?.image?.sizes?.thumbnail?.url ||
          //                       blog.images?.[0]?.image?.url ||
          //                       placeholderImg
          //                     }
          //                     alt={blog.title}
          //                     width={400}
          //                     height={200}
          //                     loading="lazy"
          //                   />
          //                   {blog.isFeatured && (
          //                     <div className="absolute top-0 -left-2 z-20">
          //  <div className="relative bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] text-white text-xs font-extrabold px-2 py-1 rounded-tl-lg rounded-br-lg shadow-lg overflow-hidden animate-pulse-glow">
          //                         FEATURED
          //                         <span className="absolute inset-0 bg-gradient-to-r from-transparent to-white opacity-80 w-full h-full transform translate-x-full animate-slide-glow" />
          //                       </div>
          //                     </div>
          //                   )}
          //                   <p className="absolute top-2 right-2 bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))] text-xs px-2 py-1 rounded-lg">
          //                     {new Date(blog.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          //                     {" · "}{blog.time} mins
          //                   </p>
          //                 </div>
          //                 <div className="px-4 py-3 pb-16 flex flex-col justify-between h-full">
          //                   <h5 className="text-lg font-bold text-[hsl(var(--card-foreground))] line-clamp-2 capitalize mb-2">
          //                     {blog.title}
          //                   </h5>
          //                   <p className="text-sm text-[hsl(var(--muted-foreground))] line-clamp-3 mb-3">
          //                     {blog.content.substring(0, 155)}…
          //                   </p>
          //                   <div className="mt-auto flex flex-wrap gap-2">
          //                     {blog.tags.split(",").map((tag, i) => (
          //                       <span
          //                         key={i}
          //                         className="bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] text-xs font-medium px-2 py-1 rounded"
          //                       >
          //                         {tag.trim().charAt(0).toUpperCase() + tag.trim().slice(1)}
          //                       </span>
          //                     ))}
          //                   </div>
          //                 </div>
          //               </div>
          //             </Link>
          //           </CardContainer>
        }
      </div>
    </div>
  );
};

export default CommunityBlog;
