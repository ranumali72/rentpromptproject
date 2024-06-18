"use client";
import { useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { cn } from "@/lib/utils";

export const ParallaxScroll = ({
  images,
  className,
}: {
  images: {img: string; prompt: string}[];
  className?: string;
}) => {
  const gridRef = useRef<any>(null);
  const { scrollYProgress } = useScroll({
    container: gridRef, // remove this if your container is not fixed height
    offset: ["start start", "end start"], // remove this if your container is not fixed height
  });

  const translateFirst = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const translateSecond = useTransform(scrollYProgress, [0, 1], [0, 200]);
  const translateThird = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const translateFourth = useTransform(scrollYProgress, [0, 1], [0, 200]);

  // const third = Math.ceil(images.length / 3);

  // const firstPart = images.slice(0, third);
  // const secondPart = images.slice(third, 2 * third);
  // const thirdPart = images.slice(2 * third);

  const third = Math.ceil(images.length / 4); // Calculate the size of each part

const firstPart = images.slice(0, third);
const secondPart = images.slice(third, 2 * third);
const thirdPart = images.slice(2 * third, 3 * third);
const fourthPart = images.slice(3 * third); // Slice the array for the fourth part

return (
  <div className={cn('h-[50rem] items-start overflow-y-auto w-full', className)} ref={gridRef}>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 items-start  max-w-full mx-auto gap-10 pt-5 pb-40 px-10">
      <div className="grid gap-10">
        {firstPart.map((el, idx) => (
          <motion.div style={{ y: translateFirst }} key={'grid-1' + idx} className="relative">
            <Image
              src={el.img}
              className="h-80 w-full object-cover object-center rounded-lg gap-10 !m-0 !p-0 transition-opacity duration-300 hover:opacity-100"
              height="400"
              width="400"
              alt="thumbnail"
            />
            <div className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center bg-black bg-opacity-75 transition-opacity duration-300 opacity-0 hover:opacity-100">
              <div className="text-white text-center">
                <h2 className="text-xl px-5 font-bold">{el.prompt}</h2>
                {/* <p className="text-sm">Description goes here...</p> */}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="grid gap-10">
        {secondPart.map((el, idx) => (
          <motion.div style={{ y: translateSecond }} key={'grid-1' + idx} className="relative">
            <Image
              src={el.img}
              className="h-80 w-full object-cover object-center rounded-lg gap-10 !m-0 !p-0 transition-opacity duration-300 hover:opacity-100"
              height="400"
              width="400"
              alt="thumbnail"
            />
            <div className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center bg-black bg-opacity-75 transition-opacity duration-300 opacity-0 hover:opacity-100">
              <div className="text-white text-center">
                <h2 className="text-xl px-5 font-bold">{el.prompt}</h2>
                {/* <p className="text-sm">Description goes here...</p> */}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="grid gap-10">
        {thirdPart.map((el, idx) => (
          <motion.div style={{ y: translateThird }} key={'grid-1' + idx} className="relative">
            <Image
              src={el.img}
              className="h-80 w-full object-cover object-center rounded-lg gap-10 !m-0 !p-0 transition-opacity duration-300 hover:opacity-100"
              height="400"
              width="400"
              alt="thumbnail"
            />
            <div className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center bg-black bg-opacity-75 transition-opacity duration-300 opacity-0 hover:opacity-100">
              <div className="text-white text-center">
                <h2 className="text-xl px-5 font-bold">{el.prompt}</h2>
                {/* <p className="text-sm">Description goes here...</p> */}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="grid gap-10">
        {fourthPart.map((el, idx) => (
          <motion.div style={{ y: translateFourth }} key={'grid-1' + idx} className="relative">
            <Image
              src={el.img}
              className="h-80 w-full object-cover object-center rounded-lg gap-10 !m-0 !p-0 transition-opacity duration-300 hover:opacity-100"
              height="400"
              width="400"
              alt="thumbnail"
            />
            <div className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center bg-black bg-opacity-75 transition-opacity duration-300 opacity-0 hover:opacity-100">
              <div className="text-white text-center">
                <h2 className="text-xl px-5 font-bold">{el.prompt}</h2>
                {/* <p className="text-sm">Description goes here...</p> */}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      {/* Render secondPart and thirdPart similarly */}
    </div>
  </div>
);
};