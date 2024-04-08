"use client";

import { Pencil, PencilIcon } from "lucide-react";
import { AiTools } from "../aitoollist";

const InfoBox = () => {
  const data = [
    {
      name: "Education",
      institution: "Stanford University",
    },
    {
      name: "Work Experience",
      institution: "Google",
    },
    {
      name: "Skills",
      institution: "JavaScript, React, Node.js",
    },
    {
      name: "Projects",
      institution: "E-commerce Website",
    },
  ];

  return (
    <>
      {/* Cards */}
      <div className="grid grid-cols-2 gap-4 ">
        {data.map((item, index) => (
          <div 
          key={index}
          className="flex justify-between rounded-2xl bg-clip-border px-3 py-4 shadow-shadow-500 dark:!bg-navy-700 dark:shadow-none transition ease-in-out delay-150 hover:border-slate-400 hover:-translate-y-1 hover:scale-100 duration-300 bg-[#FFFFFF0F]"
          
          >
            <div
              className="flex flex-col items-start justify-center "
            >
              <p className="text-sm text-navy-700 dark:text-white font-semibold">
                {item.name}
              </p>
              <p className="text-base font-medium text-slate-400">
                {item.institution}
              </p>
            </div>
            <PencilIcon className="w-4"/>
            </div>
    
        ))}
      </div>
      {/* <div className="h-[10rem] rounded-md flex flex-col antialiased dark:bg-black dark:bg-grid-white/[0.05] items-center justify-center relative overflow-hidden">
      <AiTools items={data} direction="right" speed="slow" infobox={true} />
    </div> */}
    </>
  );
};
export default InfoBox;
