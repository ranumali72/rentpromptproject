import { Plus } from "lucide-react";
import Link from "next/link";
import React from "react";

interface TopHeaderProps {
  title?: string;
  buttonName?: string; // Optional prop
  buttonLink?: string; // Optional prop
}

const TopHeader: React.FC<TopHeaderProps> = ({
  title,
  buttonName,
  buttonLink,
}) => {
  return (
    <nav className="sticky top-4 z-40 m-4 flex flex-row flex-wrap items-center justify-between rounded-xl bg-white/10 p-2 backdrop-blur-xl dark:bg-[#0b14374d] px-4">
      <div>
        <div className="h-6 w-[224px] pt-1">
          {title === "Dashboard" ? (
            <Link
              className="text-sm font-normal text-navy-700 hover:underline dark:text-white dark:hover:text-white"
              href="/dashboard"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                className="text-sm font-normal text-navy-700 hover:underline dark:text-white dark:hover:text-white"
                href="/dashboard"
              >
                Dashboard
              </Link>
              <span className="mx-1 cursor-default text-sm text-navy-700 hover:text-navy-700 dark:text-white">
                {" "}
                /{" "}
              </span>
              <Link
                className="text-sm font-normal capitalize text-navy-700 hover:underline dark:text-white dark:hover:text-white"
                href="#"
              >
                {title}
              </Link>
            </>
          )}
        </div>
        <p className="shrink text-[33px] capitalize text-navy-700 dark:text-white">
          <Link
            href="#"
            className="font-bold capitalize hover:text-navy-700 dark:hover:text-white"
          >
            {title}
          </Link>
        </p>
      </div>

      {/* Button */}
      {buttonName && buttonLink && (
        <Link href={buttonLink}>
          <span className="inline-block px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-md transition duration-300">
            {buttonName}
          </span>
        </Link>
      )}
    </nav>

  );
};

export default TopHeader;
