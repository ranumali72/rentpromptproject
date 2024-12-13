"use client";

import { ReactLenis } from "lenis/dist/lenis-react";
import { useTransform, motion, useScroll, MotionValue } from "framer-motion";
import { useRef } from "react";
import Image from "next/image";
import AnimatedDiv from "./AnimatedDiv";
import GetStarted from "../GetStarted";
import { Button } from "../ui/button";
import Link from "next/link";
import { FeatureBg, FeatureWidget } from "./featuredWiget";
import { Illustration } from "../ui/glowing-stars";
import Bot from "./Bot";
import { ChevronsRight } from "lucide-react";
import RotateText from "./rotatetext";
import ButtonRotatingBackgroundGradient from "./moderngradiant";

const projects = [
  {
    title: "Explore The MarketPlace",
    description: "Browse top quality, AI Apps and Assets",
    src: "rock.jpg",
    link: "./Generate.png",
    color: "bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500",
  },
  {
    title: "Generate Anything Few Mins",
    description:
      "A new way to generate Assets, encourages rapid experimentation, fast-feedbacks, and easy comparison of models.",
    src: "tree.jpg",
    link: "https://images.unsplash.com/photo-1605106250963-ffda6d2a4b32?w=500&auto=format&fit=crop&q=60",
    color: "bg-gradient-to-br from-blue-400 via-teal-500 to-green-500",
  },
  {
    title: "Monetize your AI Apps and Prompts",
    description: "Create, share and Earn",
    src: "water.jpg",
    link: "https://images.unsplash.com/photo-1605106901227-991bd663255c?w=500&auto=format&fit=crop",
    color: "bg-gradient-to-br from-purple-400 via-pink-500 to-red-500",
  },
  {
    title: "Bounties Bring your Ideas to Life",
    description:
      "Imagine a place where you describe your problem and get a tailor solution built for you",
    src: "house.jpg",
    link: "https://images.unsplash.com/photo-1605106715994-18d3fecffb98?w=500&auto=format&fit=crop&q=60",
    color: "bg-gradient-to-tl from-green-400 via-blue-500 to-purple-500",
  },
  {
    title: "Scale On Rentprompts",
    description: "More powerful and accessible than Anything",
    src: "cactus.jpg",
    link: "https://images.unsplash.com/photo-1506792006437-256b665541e2?w=500&auto=format&fit=crop",
    color: "bg-gradient-to-br from-indigo-900 via-purple-700 to-pink-700",
  },
];
export default function Wiget(): JSX.Element {
  const container = useRef(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start start", "end end"],
  });
  return (
    <ReactLenis root>
      <main className="bg-transparent" ref={container}>
        <>
          <section className="text-white h-[70vh] w-full bg-transparent grid place-content-center ">
            <div className="absolute -z-10 bottom-0 left-0 right-0 top-0 bg-[linear-gradient(to_right,#808BF7_1px,transparent_1px),linear-gradient(to_bottom,#808BF7_1px,transparent_1px)] bg-[size:54px_54px] [mask-image:radial-gradient(ellipse_50%_10%_at_50%_0%,#000_70%,transparent_100%)]"></div>

            <div className="flex flex-col items-center justify-center mt-48 md:pl-10 ">
              <ButtonRotatingBackgroundGradient>
                Turn Ideas into Revenue by Bridging AI-Human Collaboration
              </ButtonRotatingBackgroundGradient>
              <div className="relative text-4xl">
                <div className="absolute -left-28 -top-12 flex -rotate-45">
                  <div className=" motion-preset-stretch motion-duration-2000">
                  <Image
                  src="./img/coin-png.png"
                  width={64}
                  height={64}
                  alt="Coin"
                  />
                  </div>
                </div>
                <div className="absolute -top-2 -right-24 rotate-12 motion-preset-spin motion-duration-2000">
                <Image
                  src="./img/aitoolimg/chat-gpt-logo.svg"
                  width={48}
                  height={48}
                  alt="open ai"
                  />
                </div>

                <div className="absolute text-2xl motion-preset-pulse-sm rotate-12 motion-duration-2000 -right-24 top-1/2 -translate-y-1/2  ">
                 no-code
                </div>

                <div className="absolute bottom-20 -left-32 -rotate-12 motion-opacity-loop-50 motion-duration-[1s]">
                 LoRAs
                </div>
                <div className="select-none ">
                  <h1 className="mt-6 mb-16 text-2xl text-gray-200">
                    The Next-Gen AI platform for{" "}
                    <RotateText
                      words={[
                        "AI Enthusiasts",
                        "Developers",
                        "Businesses",
                        "Creators",
                        "Communities",
                      ]}
                    />
                    to efficiently Create, Explore, and Monetize AI.
                  </h1>
                </div>
              </div>
              <AnimatedDiv>
                <h2 className="text-5xl text-center font-bold sm:text-6xl md:leading-[78px] text-primary">
                  From Anything
                </h2>
              </AnimatedDiv>
              <h2 className="mt-2 text-2xl leading-8 text-gray-300 dark:text-gray-400">
                To
              </h2>
              <div className="mt-4 flex justify-center lg:block items-center gap-x-6">
                <GetStarted />
                <Link href="/community">
                  <Button
                    size="sm"
                    className=" py-7 motion-preset-seesaw text-sm lg:text-xl font-extrabold text-primary-muted bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none"
                  >
                    Learn more →
                  </Button>
                </Link>
              </div>
              <h2 className="text-6xl pt-12 text-center font-bold sm:text-8xl md:leading-[78px] text-primary sm:text-5xl">
                Everything
              </h2>
            </div>
          </section>
        </>

        <section className="text-white w-full md:px-16 ">
          {projects.map((project, i) => {
            const targetScale = 1 - (projects.length - i) * 0.05;
            return (
              <Card
                key={`p_${i}`}
                i={i}
                url={project?.link}
                src={project?.src}
                title={project?.title}
                color={project?.color}
                description={project?.description}
                progress={scrollYProgress}
                range={[i * 0.25, 1]}
                targetScale={targetScale}
              />
            );
          })}
        </section>

        {/* <div className="absolute top-10 -z-10 left-0 right-0 md:top-32 w-full">
            <Illustration mouseEnter={false} />
        </div> */}

        {/* <footer className='group bg-slate-950 '>
          <h1 className='text-[16vw]  translate-y-20 leading-[100%] uppercase font-semibold text-center bg-gradient-to-r from-gray-400 to-gray-800 bg-clip-text text-transparent transition-all ease-linear'>
            ui-layout
          </h1>
          <div className='bg-black h-40 relative z-10 grid place-content-center text-2xl rounded-tr-full rounded-tl-full'></div>
        </footer> */}
      </main>
    </ReactLenis>
  );
}
interface CardProps {
  i: number;
  title: string;
  description: string;
  src: string;
  url: string;
  color: string;
  progress: MotionValue<number>;
  range: [number, number];
  targetScale: number;
}
export const Card: React.FC<CardProps> = ({
  i,
  title,
  description,
  src,
  url,
  color,
  progress,
  range,
  targetScale,
}) => {
  const container = useRef(null);
  const { scrollYProgress } = useScroll({
    target: container,
    offset: ["start end", "start start"],
  });

  const imageScale = useTransform(scrollYProgress, [0, 1], [2, 1]);
  const scale = useTransform(progress, range, [1, targetScale]);

  return (
    <div
      ref={container}
      className="h-screen w-full flex items-center justify-center sticky top-0 w-full"
    >
      <motion.div
        style={{
          scale,
          top: `calc(-2vh + ${i * 25}px)`,
        }}
        className={`flex flex-col relative -top-[25%] w-full rounded-md origin-top`}
      >
        <FeatureWidget>
          <h2 className="text-2xl text-center font-semibold mt-4">{title}</h2>
          <div
            className={`flex z-40 flex-col justify-center items-center`}
          >
            <div
              className={`relative w-[95%] h-full rounded-lg overflow-hidden `}
            >
              <section
                className="relative"
                style={{
                  aspectRatio: "1213/667",
                  backgroundColor: "tomato",
                  maskImage:
                    "url(\"data:image/svg+xml,%3Csvg width='221' height='122' viewBox='0 0 221 122' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fillRule='evenodd' clipRule='evenodd' d='M183 4C183 1.79086 184.791 0 187 0H217C219.209 0 221 1.79086 221 4V14V28V99C221 101.209 219.209 103 217 103H182C179.791 103 178 104.791 178 107V118C178 120.209 176.209 122 174 122H28C25.7909 122 24 120.209 24 118V103V94V46C24 43.7909 22.2091 42 20 42H4C1.79086 42 0 40.2091 0 38V18C0 15.7909 1.79086 14 4 14H24H43H179C181.209 14 183 12.2091 183 10V4Z' fill='%23D9D9D9'/%3E%3C/svg%3E%0A\")",
                  WebkitMaskImage:
                    "url(\"data:image/svg+xml,%3Csvg width='221' height='122' viewBox='0 0 221 122' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath fillRule='evenodd' clipRule='evenodd' d='M183 4C183 1.79086 184.791 0 187 0H217C219.209 0 221 1.79086 221 4V14V28V99C221 101.209 219.209 103 217 103H182C179.791 103 178 104.791 178 107V118C178 120.209 176.209 122 174 122H28C25.7909 122 24 120.209 24 118V103V94V46C24 43.7909 22.2091 42 20 42H4C1.79086 42 0 40.2091 0 38V18C0 15.7909 1.79086 14 4 14H24H43H179C181.209 14 183 12.2091 183 10V4Z' fill='%23D9D9D9'/%3E%3C/svg%3E%0A\")",
                  maskRepeat: "no-repeat",
                  WebkitMaskRepeat: "no-repeat",
                  maskSize: "contain",
                  WebkitMaskSize: "contain",
                }}
              >
                <motion.div
                  className={`w-full h-full relative`}
                  style={{ scale: imageScale }}
                >
                  <Image fill src={url} alt="image" className="object-cover " />
                </motion.div>
                
              </section>
                      <h3 className="text-xl text-right ">
                        {description}
                      </h3>
                      <a
                        href="#"
                        className=" text-base text-blue-200 font-normal py-2 justify-end group-hover:opacity-100 opacity-0 translate-y-2 group-hover:translate-y-0 pt-2 flex gap-1  transition-all duration-300  "
                      >
                        Explore More
                        <span>
                          <ChevronsRight />
                        </span>
                      </a>
            </div>
          </div>
          <FeatureBg className={color} />
        </FeatureWidget>
      </motion.div>
    </div>
  );
};


