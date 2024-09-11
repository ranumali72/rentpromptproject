import coinImg from "../../../public/img/coin-png.png";
import Link from "next/link";
import React from "react";
import { MessageSquarePlus, Rocket, Dot } from "lucide-react";
import { Media, Purchase } from "@/server/payload-types";

const Blog = ({blogs, user}) => {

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
         <div className="flex gap-2 items-center">
            <Rocket className="w-5 h-5 sm:w-6 sm:h-6" />
            <div className="sm:text-3xl text-2xl font-medium">Blog</div>
          </div>
          {blogs?.length !== 0 ? (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 md:gap-y-10 lg:gap-x-8">
              {blogs.slice(0, 4).map((blog, index) => (
                <React.Fragment key={index}>
                  {blog.status === "approved" && (
                    <Link href="/blog" >
                      <div className="flex justify-start gap-6" key={index}>
                        <div className="bg-indigo-700 shadow-md rounded-xl p-3">
                          <div className="flex justify-between mb-2 mt-2">
                            <h1 className="text-sm text-white font-bold">
                              {" "}
                              {new Date(blog.createdAt).toLocaleDateString(
                                "en-US",
                                {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                }
                              )}{" "}
                            </h1>
                            <div className="bg-indigo-300 rounded-sm text-sm">
                              {blog.tags}{" "}
                            </div>
                          </div>
                          <div className="w-full mb-2">
                            {blog.images &&
                              blog.images.length > 0 &&
                              renderImage(blog.images[0].image)}
                          </div>
                          <div className="text-white text-xl flex  font-semibold mb-4">
                            {`${blog.title.substring(0, 25)}...`}
                          </div>

                          <h3 className="text-lg font-semibold text-white mb-2">
                            {`${blog.content.substring(0, 30)}...`}
                          </h3>
                        </div>
                      </div>
                    </Link>
                  )}
                </React.Fragment>
              ))}
            </div>
          ) : (
            "No Blogs yet."
          )}
       
          </>
    )
}

export default Blog;