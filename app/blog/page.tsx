"use client";
import React, { useEffect, useRef, useState } from 'react';
import Image from "next/image";
import { getPayloadClient } from "@/server/get-payload";
import { Blog, Media } from "@/server/payload-types";
import BlogSidebar from "@/components/BlogSidebar";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { motion } from 'framer-motion';
import { HeroHighlight, Highlight } from '@/components/ui/hero-highlight';
import { Badge } from "@/components/ui/badge";
import axios from 'axios';
import { Blogs } from '@/payload/collections/Blogs';
import SearchBar from '@/components/ui/searchbar';
import { Button } from '@/components/ui/button';
import {
  Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader,
  DrawerTitle, DrawerTrigger,
} from "@/components/ui/drawer"
import { twMerge } from "tailwind-merge";
import { TracingBeam } from "@/components/ui/tracing-beam";
import { any, string } from 'zod';
import payload from 'payload';


const bgColors = ['bg-custom-bg4', 'bg-custom-bg5', 'bg-custom-bg6', 'bg-custom-bg1', 'bg-custom-bg2', 'bg-custom-bg3'];

const App = () => {

  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filteredBlogs, setFilteredBlogs] = useState<Blog[]>([]);
  const [selectedTags, setSelectedTags] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedBlogId, setSelectedBlogId] = useState<string | null>(null);
  const [selectedBlogData, setSelectedBlogData] = useState<any>(null);
  const [paragraphs, setParagraphs] = useState<string[]>([]);

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await axios.get('http://localhost:3000/api/blogs');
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

  useEffect(() => {
    if (selectedTags === "All Blogs" || selectedTags === "") {
      setFilteredBlogs(blogs);
    } else {
      setFilteredBlogs(blogs.filter(blog => blog.tags.includes(selectedTags)));
    }
  }, [selectedTags, blogs]);

  const handleFilter = (Tags: string) => {
    setSelectedTags(Tags);
  };
 
  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  //------------------------------for image render---------------------------------------
  const renderImage = (image: string | Media | undefined) => {
    if (typeof image === 'string') {
      return <img src={image ?? undefined} />;
    } else if (image && image.sizes && image.sizes.thumbnail) {
      return <img src={image.sizes.thumbnail.url ?? undefined} />;
    }
    return null;
  };

  //-------------------------------Search filter function----------------------------------
  const handleSearch = (query: string) => {
    setSearchQuery(query.toLowerCase());
  };

 //-------------------------------Drawer function----------------------------------
const handleBlogTitleClick = async (blogId: string) => {
  try {
    const response = await axios.get(`http://localhost:3000/api/blogs/${blogId}`);
    setSelectedBlogData(response.data);

    if (selectedBlogData && selectedBlogData.content) {
      const splitContent = splitParagraph(selectedBlogData.content, 1500);
      setParagraphs(splitContent);
    }

  } catch (err) {
    console.error('Error fetching blog data:', err);
  }
};

//for spliting para 
  function splitParagraph(text: string, wordLimit: number): string[] {
    const words = text.split(' ');
    const paragraphs: string[] = [];
    let currentParagraph: string[] = [];

    words.forEach((word) => {
      if (currentParagraph.join(' ').length + word.length + 1 > wordLimit) {
        paragraphs.push(currentParagraph.join(' '));
        currentParagraph = [];
      }
      currentParagraph.push(word);
    });

    if (currentParagraph.length) {
      paragraphs.push(currentParagraph.join(' '));
    }

    return paragraphs;
  }



  return (
    <>
      {/*--------------------------------------------Hero section------------------------------------------*/}
      <AuroraBackground>
        <motion.div
          initial={{ opacity: 0.0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{
            delay: 0.3,
            duration: 0.8,
            ease: "easeInOut",
          }}
          className="relative flex flex-col gap-4 items-center justify-center px-4 w-full"
        ></motion.div>
         <motion.h1
          initial={{
            opacity: 0,
            y: 20,
          }}
          animate={{
            opacity: 1,
            y: [20, -5, 0],
          }}
          transition={{
            duration: 0.5,
            ease: [0.4, 0.0, 0.2, 1],
          }}
          className="text-2xl px-4 md:text-4xl lg:text-5xl font-bold text-white dark:text-white max-w-4xl leading-relaxed lg:leading-snug text-center "
        >
          <div>The #1 source for Updates</div>{" "}
          <Highlight className="text-indigo-800 dark:text-white">
            Read and Explore.
          </Highlight>
        </motion.h1>
      </AuroraBackground>

       <div className="container flex lg:space-x-12 sm:space-x-2">
         <div className="hidden lg:block">
           <BlogSidebar onFilterChange={handleFilter} />
         </div>
         <div className="flex flex-col">
           <div>
             {/* <h1 className="text-3xl font-bold text-indigo-200 mx-4 mt-4"> Read Blogs </h1>     */}
             <SearchBar mainheader={false} onSearch={handleSearch} />
             <hr className="border-2 border-cyan-500 my-4" />
           </div>
           <div className="grid grid-cols-1 gap-8 lg:mx-0 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 ">
             {filteredBlogs.map((blog, index) => (
              <CardContainer key={blog.id} className="inter-var">
                <CardBody>
                  <Drawer className="max-h-[calc(100vh-6rem)] py-4">
                    <article className={`flex flex-col justify-between border border-white hover:border-violet-500 rounded-2xl md:max-w-xl sm:w-sm ${bgColors[index % bgColors.length]}`}>
                      <CardItem>
                        <div className="flex flex-wrap px-6 pt-4 justify-between md:space-x-2 sm:justify-between">
                          <h1 className="text-sm text-indigo-800 font-bold">  {new Date(blog.publishDate).toLocaleDateString()}</h1>
                          <Badge className='bg-indigo-300 rounded-lg'>{blog.tags} </Badge>
                        </div>
                      </CardItem>
                      <CardItem>
                        <div className="justify-center aspect-h-10 overflow-hidden xl:aspect-h-10 relative rounded-lg w-full h-44
                        p-4 px-6 sm:justify-center">
                          {blog.images && blog.images.length > 0 && renderImage(blog.images[0].image)}
                        </div>
                       </CardItem>
                       <CardItem>
                         <div className="px-6 mt-4">
                           {/* <h2 className="font-bold text-lg md:text-sm lg:text-lg text-indigo-900 underline hover:text-black">{blog.title}</h2> */}
                           <DrawerTrigger asChild>
                            <Button
                           className="font-bold text-lg bg-transparent md:text-sm lg:text-lg text-indigo-900 underline hover:text-black"
                           onClick={() => handleBlogTitleClick(blog.id)}> 
                           {blog.title}
                         </Button>
                         </DrawerTrigger>
                          <h2 className="font-normal text-sm text-indigo-600">{`${blog.content.substring(0, 240)}...`}</h2>
                         </div>
                       </CardItem>
                       <CardItem>
                         <div className="py-4 text-right px-6">
                           <p className="text-indigo-900 text-sm font-bold">Reading time: {blog.time} </p>
                         </div>
                       </CardItem>
                       {/*---------------------------------------user profile section--------------------------
                    <CardItem>
                      <div className="relative px-8 py-4 flex items-center gap-x-2">
                         <Image src="" alt="" className="h-10 w-10 rounded-full bg-gray-50" />  
                        <div className="text-sm">
                          <p className="font-semibold text-indigo-800">{blog.id}</p>
                          <p className="text-indigo-800">{blog.updatedBy} </p>
                        </div>
                      </div>
                    </CardItem>
                    ------------------------------------------------------------------------------*/}
                    </article>


{/* ---------------------------------------------Drawer component----------------------------------------------    */} 
<DrawerContent className="h-4/5 overflow-hidden">
  <DrawerHeader className="h-full overflow-auto">
    <TracingBeam className="px-6">
      <div className="max-w-5xl mx-auto antialiased pt-4 relative h-full flex flex-col items-center shadow-lg shadow-cyan-500">
        {selectedBlogData && ( 
          <div className="w-full max-w-4xl flex flex-col">
          <p className="text-indigo-200 text-sm font-bold text-right px-20 mt-4">Posted on :  {new Date(selectedBlogData.publishDate).toLocaleDateString()} </p>
            <DrawerTitle>
              <p className="px-8 text-2xl mb-4 mt-4 text-center"> 
                {selectedBlogData.title}  
              </p>
            </DrawerTitle>
            <div className="w-full max-w-4xl flex flex-col items-center">
              <div className="px-20 overflow-hidden relative rounded-lg w-full mb-4">
                {blog.images && blog.images.length > 0 && blog.images[0].image !== null && typeof blog.images[0].image !== 'string' && (
                  <img
                    src={blog.images[0].image.url}  
                    alt="Blog"
                    className="w-full h-52 max-w-4xl"
                  />
                )}
              </div>
              <div className="text-justify text-center text-sm prose prose-sm dark:prose-invert w-full px-20 pb-8 max-w-4xl">
                {/* {selectedBlogData.content} */}
                <div>
      {paragraphs.map((para, index) => (
        <p key={index}>{para}</p>
      ))}
    </div>
              </div>
            </div>
          </div>
        )}
  </div>
    </TracingBeam>
  </DrawerHeader>
</DrawerContent>
</Drawer>                  
                </CardBody>
              </CardContainer>
            ))}
          </div>
        </div>
       </div>
     </>
   );
 };

 export default App;
