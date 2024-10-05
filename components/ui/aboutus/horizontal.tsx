"use client";
import React, { useEffect, useRef, useState } from "react";

interface GridItemProps {
  title: string;
  description: string;
  date: string;
  index: number;
}

const GridItem: React.FC<GridItemProps> = ({
  title,
  description,
  date,
  index,
}) => {
  return (
    <div className="flex-shrink-0 bg-card w-80 h-80 flex flex-col justify-between pt-4">
      {index % 2 !== 0 && (
        <div className="flex p-5 flex flex-col justify-start h-40 ">
          <p className="text-3xl font-semibold text-white">{date}</p>
        </div>
      )}
      <div
        className={`h-40 bg-gradient-to-br from-[#160c99] to-[#2921ad] p-5 ${index % 2 !== 0 ? "" : "rounded-t-lg"}`}
      >
      {/*   [#6366F1] */}
        <h3 className="text-base font-semibold text-white mb-2">{title}</h3>
        <p className="text-white text-sm">{description}</p>
      </div>
      {index % 2 === 0 && (
        <div className="flex p-5 flex flex-col justify-end h-40">
          <p className="text-3xl font-semibold text-white">{date}</p>
        </div>
      )}
    </div>
  );
};

const Grid: React.FC = () => {
  const data = [
    {
      title: "Product Development",
      description: "Laying the groundwork for our innovative product launch.",
      date: "May 2024",
    },
    {
      title: "Beta Testing & User Feedback",
      description: "Releasing the beta version for selected users to test and provide feedback.",
      date: "Sep 2024",
    },
    {
      title: "Customized Rapps & API Integrations",
      description: "Launching private Rapps tailored to specific needs with seamless API integrations.",
      date: "Dec 2024",
    },
    {
      title: "Chat Bots",
      description:
        "Offering chatbots that deliver immediate responses and support tailored to user inquiries.",
      date: "Mar 2025 ",
    },
    {
      title: "Share Rapp's with Team Members",
      description:
        "Comprehensive Corporate Plans/Advanced Enterprise Solutions for large-scale business needs.",
      date: "May 2025",
    },
  ];
  

  const repeatedData = [...Array(3)].flatMap(() => data); // Repeat the data 3 times

  const containerRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    let scrollInterval: NodeJS.Timeout;

    if (container && !isHovered) {
      scrollInterval = setInterval(() => {
        container.scrollBy({ left: 1, behavior: "smooth" });
      }, 10); // Adjust the speed of the scroll here
    }

    return () => clearInterval(scrollInterval);
  }, [isHovered]);

  return (
    <>
      <h3 className="text-3xl font-bold mb-8 text-center">Our Progress</h3>
      <div
        ref={containerRef}
        className="flex overflow-x-auto hide-scrollbar"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {repeatedData.map((item, index) => (
          <GridItem
            key={index}
            index={index}
            title={item.title}
            description={item.description}
            date={item.date}
          />
        ))}
      </div>
    </>
  );
};

export default Grid;
