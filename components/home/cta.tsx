"use client";

import React from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Github } from "lucide-react";
import { OssChip } from "./OssChips"
import SVGComponent from "./SvgComponent";
const FUICTAWithGithub = () => {
  return (
    <div>
      <div className="md:mt-14 mx-auto text-gray-400 md:px-8 relative py-20 flex flex-col justify-center items-center overflow-hidden">
       <SVGComponent />
      </div>
    </div>
  );
};

export default FUICTAWithGithub;
