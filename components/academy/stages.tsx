"use client";

import React from "react";
import { Badge } from "../ui/badge";
import Image from "next/image";
const stages = [
  {
    years: "0-2 Yrs",
    title: "of Exp",
    desc: "Stand out early by leveraging AI as your competitive edge.",
  },
  {
    years: "3-8 Yrs",
    title: "of Exp",
    desc: "Lead AI-driven projects and deliver impactful solutions.",
  },
  {
    years: "10+ Yrs",
    title: "of Exp",
    desc: "Manage AI teams and drive organizational transformation.",
  },
];

const StagesSection = () => (
  <>
    {/* <section className="w-full bg-transparent py-16 pb-12">
      <div className="max-w-[1400px] mx-auto px-6">

        <div className="subheading-large mb-2 tracking-wide uppercase text-muted-foreground">
          AI FOR EVERYONE
        </div>
        <h2 className="heading-2 mb-8 text-secondary-foreground">
          Who is Academy for?
        </h2>
        <div className="bg-card border-border border-[0.5px] text-card-foreground rounded-2xl md:rounded-3xl flex flex-row items-stretch justify-between p-0 min-h-[560px] relative overflow-hidden">

          <Image
            src="https://testassets.rentprompts.com/1760118944722-0199cf43-9630-776c-802f-b4162640d12a-71fb36264133.webp?2025-10-10T18%3A04%3A50.595Z"
            alt="Academy Stages Group"
            className="absolute contrast-125 brightness-[0.35] md:brightness-[1.25] left-0 top-0 w-full h-full object-cover z-[1] rounded-2xl md:rounded-3xl grayscale-[0.2]"
            fill
          />

          <div className="flex flex-col md:flex-row w-full z-[2] relative">
            {stages.map((stage, idx) => (
              <div
                key={stage.years}
                className={`flex-1 px-6 md:px-8 py-10 md:py-14 flex flex-col justify-end items-start min-h-[280px] md:min-h-[350px] backdrop-blur-[0.5px] relative ${idx < stages.length - 1 ? 'border-b md:border-b-0 md:border-r border-white/15' : ''
                  }`}
              >
                <h2 className="text-4xl md:text-4xl font-bold mb-2 " style={{ textShadow: '0 4px 6px rgba(0, 0, 0, 0.7)' }}>{stage.years}</h2>
                <p className="text-xl md:text-xl font-bold font-semibold text-secondary-foreground mb-4 md:mb-5 text-shadow-lg" style={{ textShadow: '0 4px 6px rgba(0, 0, 0, 0.7)' }}>{stage.title}</p>
                <p className="text-lg md:text-xl text-muted-foreground font-bold leading-relaxed text-shadow-lg" style={{ textShadow: '0 4px 6px rgba(0, 0, 0, 0.7)' }}>{stage.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section> */}
    <div className="hidden md:block ">
      <div className="w-full py-20">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="mb-8">
            <p className="text-base font-figtree font-medium text-white uppercase tracking-wide mb-2">
              AI FOR EVERYONE
            </p>
            <h2 className="text-[42px] font-medium font-mackinac text-white">
              Who is Academy for?
            </h2>
            <p className="text-base md:text-lg text-gray-300 leading-relaxed mt-4 max-w-3xl">
              Our academy offers structured prompt engineering courses and hands-on programs tailored to different experience levels, making it one of the most accessible platforms to learn AI for free and advance professionally.
            </p>
          </div>
          <div
            className="relative h-[560px] rounded-xl w-full border border-white/20"
            style={{
              backgroundImage:
                'url("https://testassets.rentprompts.com/download _25_webp - Upscaled-d6c3e7f2cdbe.webp")',
              backgroundSize: "cover",
              backgroundPosition: "center center",
            }}
          >
            <div className="flex flex-col md:flex-row h-full w-full z-[2] relative">
              {stages.map((stage, idx) => (
                <div
                  key={stage.years}
                  className={`flex-1 px-6 md:px-8 py-10 md:py-14 flex flex-col justify-end items-start min-h-[280px] md:min-h-[350px] backdrop-blur-[0.5px] relative ${
                    idx < stages.length - 1
                      ? "border-b md:border-b-0 md:border-r border-white/15"
                      : ""
                  }`}
                >
                  <h2
                    className="text-4xl md:text-4xl font-bold mb-2 "
                    style={{ textShadow: "0 4px 6px rgba(0, 0, 0, 0.7)" }}
                  >
                    {stage.years}
                  </h2>
                  <p
                    className="text-xl md:text-xl font-bold font-semibold text-secondary-foreground mb-4 md:mb-5 text-shadow-lg"
                    style={{ textShadow: "0 4px 6px rgba(0, 0, 0, 0.7)" }}
                  >
                    {stage.title}
                  </p>
                  <p
                    className="text-lg md:text-xl text-muted-foreground font-bold leading-relaxed text-shadow-lg"
                    style={{ textShadow: "0 4px 6px rgba(0, 0, 0, 0.7)" }}
                  >
                    {stage.desc}
                  </p>
                </div>
              ))}
            </div>
            {/* {stages.map((stage, index) => (
              <div key={index} className="absolute left-[5%] bottom-16 w-[30%] border-l border-b border-gray-700 p-6">
                <h3 className="text-[32px] font-medium text-white font-mackinac">
                  {stage.years}
                </h3>
                <p className="text-base font-medium text-white mt-1 font-figtree">
                  of Experience
                </p>
                <p className="text-base font-normal text-gray-300 mt-4 font-figtree">
                  Stand out early by leveraging AI as your competitive edge.
                </p>
              </div>
            ))}
            <div className="absolute left-1/2 bottom-16 transform -translate-x-1/2 w-[30%] border-l border-r border-b border-gray-700 p-6">
              <h3 className="text-[32px] font-medium text-white font-mackinac">
                3-9 Yrs
              </h3>
              <p className="text-base font-medium text-white mt-1 font-figtree">
                of Experience
              </p>
              <p className="text-base text-gray-300 mt-4 font-figtree font-normal">
                Lead AI-driven projects and deliver impactful solutions.
              </p>
            </div>
            <div className="absolute right-[5%] bottom-16 w-[30%] border-r border-b border-gray-700 p-6">
              <h3 className="text-[32px] font-medium text-white font-mackinac ">
                10+ Yrs
              </h3>
              <p className="text-base text-white mt-1 font-figtree font-medium">
                of Experience
              </p>
              <p className="text-base text-gray-300 mt-4 font-figtree font-normal">
                Manage AI teams and drive organizational transformation.
              </p>
            </div> */}
          </div>
        </div>
      </div>
    </div>

    <div className="block md:hidden lg:hidden">
      <section className="w-full py-8 block sm:hidden">
        <div className="w-[90%] mx-auto">
          <div className="mb-6">
            <p className="text-sm font-medium text-white uppercase tracking-wide mb-2">
              AI FOR EVERYONE
            </p>
            <h2 className="text-[30px] text-white font-mackinac font-normal">
              Who is Academy for?
            </h2>
          </div>
          <div
            className="w-full h-[280px] overflow-hidden flex flex-col justify-end p-6 mb-6 rounded-xl border border-white/20 relative"
            style={{
              backgroundImage:
                'url("https://testassets.rentprompts.com/download _25_webp - Upscaled-d6c3e7f2cdbe.webp")',
              backgroundSize: "auto",
              backgroundPosition: "center left",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent rounded-xl" />
            <div className="relative z-10">
              <h3 className="text-white text-2xl font-mackinac font-medium mb-1">
                0-2 Yrs
              </h3>
              <p className="text-white text-sm font-normal font-figtree mb-2">
                of Exp
              </p>
              <p className="text-[#FFFFFFCC] text-sm font-normal font-figtree">
                Stand out early by leveraging AI as your competitive edge. 
              </p>
            </div>
          </div>
          <div
            className="w-full h-[280px] overflow-hidden flex flex-col justify-end p-6 mb-6 rounded-xl border border-white/20 relative"
            style={{
              backgroundImage:
                'url("https://testassets.rentprompts.com/download _25_webp - Upscaled-d6c3e7f2cdbe.webp")',
              backgroundSize: "auto",
              backgroundPosition: "center center",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent rounded-xl" />
            <div className="relative z-10">
              <h3 className="text-white text-2xl font-mackinac font-medium mb-1">
                3-8 Yrs
              </h3>
              <p className="text-white text-sm font-normal font-figtree mb-2">
                of Exp
              </p>
              <p className="text-[#FFFFFFCC] text-sm font-normal font-figtree">
                Lead AI-driven projects and deliver impactful solutions.
              </p>
            </div>
          </div>
          <div
            className="w-full h-[280px] overflow-hidden flex flex-col justify-end p-6 mb-6 rounded-xl border border-white/20 relative"
            style={{
              backgroundImage:
                'url("https://testassets.rentprompts.com/download _25_webp - Upscaled-d6c3e7f2cdbe.webp")',
              backgroundSize: "auto",
              backgroundPosition: "center right",
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent rounded-xl" />
            <div className="relative z-10">
              <h3 className="text-white text-2xl font-mackinac font-medium mb-1">
                10+ Yrs
              </h3>
              <p className="text-white text-sm font-normal font-figtree mb-2">
                of Exp
              </p>
              <p className="text-[#FFFFFFCC] text-sm font-normal font-figtree">
                Manage AI teams and drive organizational transformation.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  </>
);

export default StagesSection;
