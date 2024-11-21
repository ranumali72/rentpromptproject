"use client";

import ExampleWrapper from "./ExampleWrapper";
import { motion } from "framer-motion";
import Goo from "gooey-react";
import { useRef } from "react";
import Drag from "./DragElement";
import { Skeleton } from "../ui/skeleton";

export default function DragHomeWiget( {
  children,
}: {
  children?: React.ReactNode
}) {
  const constraintsRef = useRef(null);
  const traintsRef = useRef(null);
  return (
    <ExampleWrapper
    >
      <div
        ref={constraintsRef}
        className="w-full h-full flex items-center justify-center gap-8"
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
        <Drag className="p-10" constraintsRef={constraintsRef}>
        hi
        </Drag>
        <Drag className="h-fit" constraintsRef={constraintsRef}>
              yo
        </Drag>
        </motion.div>
      </div>
      
    </ExampleWrapper>
  );
}