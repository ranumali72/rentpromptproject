"use client";

import React from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import GithubSvg from "../../public/svg/githubs.svg";
import { Github } from "lucide-react";
import { OssChip } from "./OssChips"
const FUICTAWithGithub = () => {
  return (
    <div>
      <div className="md:mt-14 mx-auto text-gray-400 md:px-8 relative py-20 flex flex-col justify-center items-center overflow-hidden">
       
        hi
        <Image
              alt="Github logo"
              src={GithubSvg}
              className="mt-24 block"
        />
      </div>
    </div>
  );
};

export default FUICTAWithGithub;
