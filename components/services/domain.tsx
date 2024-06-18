"use client";

import React, { useEffect, useState } from "react";
import { AiTools } from "../ui/aitoollist";

export function Domainservices() {
  return (
    <>
      <div className="rounded-md flex flex-col antialiased dark:bg-black dark:bg-grid-white/[0.05] items-center justify-center relative overflow-hidden">
        <AiTools
          items={testimonials}
          direction="right"
          speed="slow"
          infobox={true}
        />
      </div>
    </>
  );
}

const testimonials = [
  {
    name: "Dalle",
    img: "/img/aitoolimg/dall-e-logo.jpg",
  },
  {
    name: "Midjourney",
    img: "/img/aitoolimg/midjoy.png",
  },
  {
    name: "ChatGpt",
    img: "/img/aitoolimg/chat-gpt-logo.svg",
  },
  {
    name: "Stable Diffusion",
    img: "/img/aitoolimg/stable-diffusion-logo.png",
  },
  {
    name: "Gemini",
    img: "/img/aitoolimg/gemini.gif",
  },
  {
    name: "Leonardo",
    img: "/img/aitoolimg/leonardo-logo.svg",
  },
  {
    name: "ClaudeAi",
    img: "/img/aitoolimg/claude-logo.png",
  },
];
