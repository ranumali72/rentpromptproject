"use client";
//import React from "react";
import Image from "next/image";
import React, { useEffect, useState } from 'react';
//import { PRODUCT_CATEGORIES } from "@/constants";
import { getPayloadClient } from "@/server/get-payload";
//import { GetServerSideProps } from 'next';
import BlogSidebar from "@/components/BlogSidebar";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { motion } from "framer-motion";
import { HeroHighlight, Highlight } from "@/components/ui/hero-highlight";
import { Badge } from "@/components/ui/badge";
import { notFound } from "next/navigation";
import axios from 'axios';
import { useParams } from 'react-router-dom';
import payload from 'payload';
import {Blog } from "@/server/payload-types";
import { Blogs } from "@/payload/collections/Blogs";

// {for server side fetching code} interface BlogProps {
//   blogs: [Blog];
// }

const blogs = [
  {
    id: "1",
    author: "Blake Lawit ",
    hash: "AI / ML",
    date: "March 28, 2023",
    title: "Revolutionize Your AI.",
    description:
    "Revolutionizing AI with prompt engineering is transforming the landscape of artificial intelligence, enhancing the accuracy and efficiency of AI models. Prompt engineering involves crafting precise and contextually relevant prompts that guide AI systems, such as large language models, to generate more accurate and desired outputs. This innovative approach optimizes the interaction between humans and AI, allowing for more nuanced and sophisticated responses. By refining prompts, we can unlock new potentials in AI applications, from natural language processing to complex decision-making tasks. As a result, prompt engineering is paving the way for more intelligent, reliable, and versatile AI systems, driving forward advancements in various fields and industries.",
    time: "15 mins",
    image: "/img/blog1.jpg",
    authorAvatar: "/img/two.jpg",
    designation: "Founder",
  },
  {
    id: "2",
    author: "Sarah Wight",
    hash: "development",
    date: "Nov 4, 2022",
    title: "AI - Boon or a bane.",
    description:
    "AI, often hailed as a revolutionary force, can be both a boon and a bane. As a boon, AI enhances productivity, improves decision-making, and enables innovations across various sectors, from healthcare to finance. It can process vast amounts of data quickly, identify patterns, and predict outcomes with remarkable accuracy, leading to significant advancements and efficiencies. However, as a bane, AI poses challenges such as job displacement, privacy concerns, and ethical dilemmas. The potential misuse of AI for malicious purposes and the inherent biases in AI algorithms can lead to unfair outcomes. Therefore, while AI holds immense promise, it requires careful management and ethical considerations to ensure it serves humanity positively. ",
     // "Though India still has much work to do, with a sustained focus on addressing existing bottlenecks and promoting innovation.",
    image: "/img/blog2.png",
    time: "25 mins",
    authorAvatar: "/img/two.jpg",
    designation: "Member", 
  },
  {
    id: "3",
    author: "Imani Dunbar",
    hash: "trending",
    date: "Nov 1, 2021",
    title: "Learn from Experts in Real Time.",
    description:
    "Learning from experts in real-time has become a game-changer in education and professional development. This approach leverages advanced technologies, such as live streaming, interactive webinars, and virtual reality, to provide immediate access to top-tier knowledge and skills. Real-time learning enables dynamic interaction between learners and experts, allowing for immediate feedback, personalized guidance, and the opportunity to engage in meaningful discussions. This immediacy and interactivity enhance the learning experience, making it more effective and engaging compared to traditional methods. Furthermore, real-time learning from experts can bridge geographical barriers, making high-quality education and mentorship accessible to a global audience, fostering continuous learning and professional growth. ",
    //"Enhance your learning experience with personalized guidance and interactive sessions by joining webinars and effective learning sources.",
    image: "/img/blog4.png",
    time: "45 mins",
    authorAvatar: "/img/two.jpg",
    designation: "Developer",
  },
  {
    id: "4",
    author: "Cheri Lucas Rowlands",
    hash: "case study",
    date: "March 1, 2023",
    title: "Accelerated Development ",
    description:
    "As IT continues to evolve and reshape our world, creating a more diverse and inclusive environment within the industry is imperative. Witty Works was built in 2018 to address this challenge. Starting as a consulting company advising organizations on becoming more diverse, Witty Works first helped them write job ads using inclusive language. To scale this effort, in 2019, they built a web app to assist users in writing inclusive job ads in English, French and German. They enlarged the scope rapidly with a writing assistant working as a browser extension that automatically fixes and explains potential bias in emails, Linkedin posts, job ads, etc. The aim was to offer a solution for internal and external communication that fosters a cultural change by providing micro-learning bites that explain the underlying bias of highlighted words and phrases. ",
    image: "/img/blog5.jpg",
    time: "45 mins",
    authorAvatar: "/img/two.jpg",
    designation: "Editor",
  },
  {
    id: "5",
    author: "Cheri Lucas Rowlands",
    hash: "research",
    date: "Nov 1, 2021",
    title: "The Falcon 2 Models ",
    description:
    "The first generation of Falcon models, featuring Falcon-40B and Falcon-180B, made a significant contribution to the open-source community, promoting the release of advanced LLMs with permissive licenses. More detailed information on the previous generation of Falcon models can be found in the RefinedWeb, Penedo et al., 2023 and The Falcon Series of Open Language Models, Almazrouei et al., 2023 papers, and the Falcon and Falcon-180B blog posts.The second generation of models is focused on increased usability and integrability, building a multi-modal ecosystem. We start this journey by releasing not only the base 11B LLM, but also the 11B VLM model that incorporates image understanding capabilities. The vision-language model, or VLM, will allow users to engage in chats about visual content using text. ",
    image: "/img/blog6.jpg",
    time: "45 mins",
    authorAvatar: "/img/two.jpg",
    designation: "Editor",  
  },
  {
    id: "6",
    author: "Cheri Lucas Rowlands",
    hash: "developent",
    date: "Nov 1, 2021",
    title: "Making ML-powered web games",
    description:
    "Creating ML-powered web games involves integrating machine learning algorithms into online games to enhance user experience, provide dynamic content, and enable intelligent interactions. This fusion allows games to learn from user behavior, adapt to different play styles, and offer personalized challenges. For instance, ML can be used to develop adaptive difficulty levels, generate unique game scenarios, or create realistic non-player characters (NPCs) that respond intelligently to players' actions. By leveraging the power of machine learning, developers can create more engaging and immersive gaming experiences that respond and evolve based on real-time data, providing a fresh and tailored experience for every player. ",
    image: "/img/blog7.png",
    time: "45 mins",
    authorAvatar: "/img/two.jpg",
    designation: "Editor",  
  },
];

const bgColors = [
  'bg-custom-bg4',// Background color for card 4
  'bg-custom-bg5',// Background color for card 5
  'bg-custom-bg6' ,  // Background color for card 6
  'bg-custom-bg1',   // Background color for card 1
  'bg-custom-bg2', // Background color for card 2
  'bg-custom-bg3',  // Background color for card 3
];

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
   
const App = () => {
{/* backend code */}
const [blogs, setBlogs] = useState<Blog[]>([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null); 

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await axios.get('http://localhost:3000/api/blogs');
        setBlogs(response.data.docs); // Assuming response.data.docs contains the array of blogs
        setLoading(false);
        
      } catch (err) {
        //setError(err.message);
        setLoading(false);
      }
    };
    fetchBlogs();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
   }

   const [blog] = blogs;
 
  //  const validUrls = blog.image
  //    .map(({ images }) => (typeof images === "string" ? images : images.url))
  //    .filter(Boolean) as string[];

  // const validUrls = blogs
  // .flatMap((blog) => blog.images.map(({ image }) => (typeof image === "string" ? image : image.url)))
  // .filter(Boolean) as string[];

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
          <BlogSidebar />
        </div>
        <div className="flex flex-col">
          <div>
            <h1 className="text-3xl font-bold text-indigo-200 mx-4 mt-4">
              {" "}
              Latest Blogs
            </h1>
            <hr className="border-2 border-cyan-500 my-4" />
          </div>

          <div className="grid grid-cols-1 gap-8 lg:mx-0 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 ">
          {blogs.map((blogContent, index) => (    
            <CardContainer className="inter-var"> 
             <CardBody>
              <article
                key={blogContent.id}
                className={`flex flex-col justify-between border border-white hover:border-violet-500 
                rounded-2xl md:max-w-xl sm:w-sm ${bgColors[index]}`}
              >
                    <CardItem>
                      <div className="justify-center aspect-h-10 overflow-hidden xl:aspect-h-10 relative">
                        {/* <img
                          src={blogContent.images}
                          alt=""
                          className="rounded-lg w-full h-44 px-8 pt-4"
                        /> 
                         <img url={validUrls} />    */}
                        </div>
                    </CardItem>
                    <CardItem>
                      <div className="flex flex-wrap py-2 px-8 mt-2 justify-between md:space-x-2 sm:justify-between">
                        <h1 className="text-sm text-indigo-800 font-bold">
                            {blogContent.status}
                        </h1>
                        <Badge>  {/* {blogContent.hash} */}  {blogContent.tags}</Badge>
                      </div>
                    </CardItem>
                    <CardItem>
                      <div className=" px-8">
                        <h2 className="font-bold text-lg md:text-sm lg:text-lg text-indigo-900 hover:underline">
                  {/*        {`${blogContent.title.substring(0, 50)}...`}                */}
                           {blogContent.title}
                        </h2>
                        <h2 className="font-normal text-sm text-indigo-600">
                         {`${blogContent.content.substring(0,150)}...`} 
                        </h2>
                      </div>
                    </CardItem>
                    <CardItem>
                    <div className="py-2 px-8">
                      <p className="text-indigo-900 text-sm font-semibold">
                        Reading time :  {/* {blogContent.time} */}  
                      </p>
                    </div>
                  </CardItem>
                    <CardItem>
                      <div className="relativ px-8 py-4 flex items-center gap-x-2">
                        {/* <img
                          src={blogContent.authorAvatar}
                          alt=""
                          className="h-10 w-10 rounded-full bg-gray-50"
                        /> */}
                        <div className="text-sm">
                          <p className="font-semibold text-indigo-800">
                            {blogContent.id}
                          </p>
                          <p className="text-indigo-800">{blogContent.id}</p>
                        </div>
                      </div>
                    </CardItem>
                  </article>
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



