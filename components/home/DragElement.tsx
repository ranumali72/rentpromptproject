"use client";

import { cn } from "@/lib/utils";
import ExampleWrapper from "./ExampleWrapper";
import { motion } from "framer-motion";


export default function Drag({
  children = "", 
  constraintsRef,
  className 
}: {
  children?: React.ReactNode,
  constraintsRef?:any,
  className?: string
}) {
  return (
          <motion.span
            initial={{ opacity: 1, scale: 0.8 }}
            animate={{
              opacity: 0.8,
              transition: { delay: 0.25, duration: 0.1 },
              scale: 1,
            }}
            whileHover={{ scale: 1.05 }}
            whileDrag={{ scale: 1.25, transition: { duration:2 } }}
            key={Math.random()}
            className= {cn("items-center rounded-md w-auto bg-white px-10 py-6 text-sm text-green-400 cursor-pointer font-semibold", className)}
            drag
            dragConstraints={constraintsRef}
          >
            {children}
        </motion.span>
  );
}