import Link from "next/link";
import React from "react";

interface TopHeaderProps {
  title: string;
  buttonName?: string; // Optional prop
  buttonLink?: string; // Optional prop
}

const TopHeader: React.FC<TopHeaderProps> = ({
  title,
  buttonName,
  buttonLink,
}) => {
  return (
    <>
    <div className="flex items-center justify-between my-6 px-8 w-[90%]  mx-auto">
      {/* Title */}
      <h1 className="text-4xl md:text-3xl font-bold text-white">
        {title}
      </h1>

      {/* Button */}
      {buttonName && buttonLink && (
        <Link href={buttonLink}>
          <span className="inline-block px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition duration-300">
            {buttonName}
          </span>   
        </Link>
      )}
      
    </div>
    <div className="border-t-2 border-white mx-auto"></div>
    </>
  );
};

export default TopHeader;
