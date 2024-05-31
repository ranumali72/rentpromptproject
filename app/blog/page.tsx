"use client";
import React from "react";
import Image from "next/image";
import { useState } from "react";
import Sidebar from "../blog/sidebar";
import { CardBody, CardContainer, CardItem } from "@/components/ui/3d-card";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { motion } from "framer-motion";
import { HeroHighlight, Highlight } from "@/components/ui/hero-highlight";
import { Badge } from "@/components/ui/badge";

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
    image: "/img/blog4.png",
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
    image: "/img/blog3.jpg",
    time: "45 mins",
    authorAvatar: "/img/two.jpg",
    designation: "Developer",
  },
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
        >
        </motion.div>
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
          <div>The #1 source for Updates</div>
          {" "}
          <Highlight className="text-indigo-800 dark:text-white">
            Read and Explore.
          </Highlight>
        </motion.h1>
      </AuroraBackground>

      <div className="container flex bg-indigo-800 lg:space-x-12 sm:space-x-2">
        <Sidebar />
        <div className="flex flex-col">

          {/*-----------------------------------navbar code(sm screen)----------------------------------*/}
          <nav className="block md:hidden p-4">
            <ul className="flex justify-around space-x-1">
              <li>
                <a href="#trending" className="bg-gradient-to-r from-indigo-400 to-cyan-400 font-bold text-indigo-900 hover:underline p-2">Trending</a>
              </li>
              <li>
                <a href="#latest" className="bg-gradient-to-r from-indigo-400 to-cyan-400 font-bold text-indigo-900 hover:underline p-2">Latest</a>
              </li>
              <li>
                <a href="#cs-it-industry" className="bg-gradient-to-r from-indigo-400 to-cyan-400 font-bold text-indigo-900 hover:underline p-2">IT Industry</a>
              </li>
              <li>
                <a href="#health" className="bg-gradient-to-r from-indigo-400 to-cyan-400 font-bold text-indigo-900 hover:underline p-2">Health</a>
              </li>
              <li>
                <a href="#health" className="bg-gradient-to-r from-indigo-400 to-cyan-400 font-bold text-indigo-900 hover:underline p-2">Business</a>
              </li>
            </ul>
          </nav>

          <div>
            <h1 className="text-3xl font-bold text-indigo-200 mx-4 mt-4"> Latest Blogs</h1>
            <hr className="border-2 border-cyan-500 my-4" />
          </div>

          <div className="grid grid-cols-1 gap-8 lg:mx-0 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 ">
            {blogs.map((blogContent) => (
            <CardContainer className="inter-var">
             <CardBody>
              <article
                key={blogContent.id}
                className="flex flex-col justify-between border border-indigo-600 rounded-2xl md:max-w-xl sm:w-sm"
              >
                    <CardItem>
                      <div className="justify-center aspect-h-10 overflow-hidden xl:aspect-h-10 relative">
                        <img
                          src={blogContent.image}
                          alt=""
                          className="rounded-lg w-full h-44 px-8 pt-4"
                        />
                      </div>
                    </CardItem>
                    <CardItem>
                      <div className="flex flex-wrap py-2 px-8 mt-2 justify-between md:space-x-2 sm:justify-between">
                        <h1 className="text-sm text-indigo-200 font-bold">
                          {blogContent.date}
                        </h1>
                        <Badge>{blogContent.hash}</Badge>
                      </div>
                    </CardItem>
                    <CardItem>
                      <div className="py-2 px-8">
                        <h2 className="font-bold text-lg md:text-sm lg:text-lg text-white hover:underline">
                  {/*        {`${blogContent.title.substring(0, 50)}...`}                */}
                              {blogContent.title}
                        </h2>
                        <h2 className="font-normal text-sm text-indigo-300">
                          {`${blogContent.description.substring(0,150)}...`}
                        </h2>
                      </div>
                    </CardItem>
                    <CardItem>
                    <div className="py-2 px-8">
                      <p className="text-indigo-200 text-sm">
                        Reading time : {blogContent.time}
                      </p>
                    </div>
                  </CardItem>
                    <CardItem>
                      <div className="relative px-8 py-4 flex items-center gap-x-2">
                        <img
                          src={blogContent.authorAvatar}
                          alt=""
                          className="h-10 w-10 rounded-full bg-gray-50"
                        />
                        <div className="text-sm">
                          <p className="font-semibold text-indigo-200">
                            {blogContent.author}
                          </p>
                          <p className="text-indigo-200">{blogContent.designation}</p>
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
