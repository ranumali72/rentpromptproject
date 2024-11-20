"use client";

import ExampleWrapper from "./ExampleWrapper";
import { motion } from "framer-motion";
import Goo from "gooey-react";
import { useRef } from "react";

export default function Drag() {
  const constraintsRef = useRef(null);
  return (
    <ExampleWrapper
    >
      <div
        ref={constraintsRef}
        className="w-full h-full flex items-center justify-center gap-2"
      >
        <svg
        xmlns="http://www.w3.org/2000/svg"
        version="1.1"
        className="absolute"
      >
        <defs>
          <filter id="goo">
            <feGaussianBlur
              in="SourceGraphic"
              stdDeviation="12"
              result="blur"
            />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>
        <motion.div
        style={{
          filter: "url(#goo)",
        }}
        layout
        className="flex"
      >
        {["Good", "Morning", "Sunshine"].map((text, i) => (

          <motion.span
            initial={{ opacity: 1, scale: 0.8 }}
            animate={{
              opacity: 1,
              transition: { delay: i * 0.25, duration: 0.5 },
              scale: 1,
            }}
            whileHover={{ scale: 1.05 }}
            whileDrag={{ scale: 1.5, transition: { duration:2 } }}
            key={text.toLocaleLowerCase().replaceAll(" ", "-")}
            className="items-center rounded-md w-auto h-auto bg-white px-10 py-6 text-sm text-green-400 cursor-pointer font-semibold"
            drag
            dragConstraints={constraintsRef}
          >
            {text}
          </motion.span>
        ))}
        </motion.div>
      </div>
    </ExampleWrapper>
  );
}