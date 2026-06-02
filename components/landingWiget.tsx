"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import { Heading, Subheading } from "./ui/typography";
import { Badge } from "./ui/badge";
import { useEffect, useState } from "react";

export default function DynamicSquareBackground({
  className,
  title,
  tag,
  description,
  buttonText,
  buttonText1,
  buttonHref,
  buttonHref1,
  onButtonClick1,
  image,
  image1,
}: Readonly<{
  title: string;
  tag: string;
  description: string;
  buttonText: string;
  buttonText1: string;
  buttonHref: string;
  buttonHref1: string;
  onButtonClick1?: () => void;
  image: string;
  image1: string;
  className?: string;
}>) {
  return (
    <>
      <style>
        {`
        @keyframes tiles {
          0%, 40%, 80% {
            opacity: 0;
          }
          20%, 60% {
            opacity: 1;
          }
        }
      `}
      </style>
      <div
        className={`relative flex w-full flex-col justify-center gap-8 overflow-hidden rounded-xl  md:px-12 mt-20 min-h-[16rem] shadow-sm h-full bg-card/20 backdrop-blur-sm ${
          className ?? "px-3"
        }`}
      >
        <DecorativeTilesBackground />
        <div className="flex items-center z-20 py-6 h-full">
          <div className="z-20 w-full md:w-1/2 h-full items-center px-0 sm:px-10 md:px-0">
            <div className="space-y-2 sm:px-4 md:px-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Heading
                  level={1}
                  variant="default"
                  className="text-secondary-foreground text-left ml-0"
                >
                  {title}
                </Heading>
                <Badge
                  variant="tech"
                  className="uppercase tracking-tight border-[1px] border-border/90 py-1 text-muted-foreground text-center"
                >
                  {tag}
                </Badge>
              </div>
              <Subheading
                variant="muted"
                className="text-muted-foreground break-words whitespace-normal w-full"
              >
                {description}
              </Subheading>
            </div>
            <div className="flex gap-3 mt-6 sm:px-4 md:px-0">
              {buttonText && (
                <Link prefetch={true} className="z-20" href={buttonHref}>
                  <Button
                    variant="default"
                    size="default"
                    className="h-10 px-4 py-2"
                  >
                    {buttonText}
                  </Button>
                </Link>
              )}
              {buttonText1 && (
                onButtonClick1 ? (
                  <Button
                    variant="secondary"
                    size="default"
                    className="h-10 px-4 py-2 z-20"
                    onClick={onButtonClick1}
                  >
                    {buttonText1}
                  </Button>
                ) : (
                  <Link
                    prefetch={true}
                    className="z-20"
                    href={buttonHref1}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button
                      variant="secondary"
                      size="default"
                      className="h-10 px-4 py-2"
                    >
                      {buttonText1}
                    </Button>
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
        <div className="absolute w-full h-full items-center z-0">
          {/* First Image */}
          {/* {image && (
            <img
              src={image}
              alt="widget image"
              className="object-cover w-full h-full object-center"
              loading="lazy"
            />
          )} */}

          {/* Second Image */}
          {/* {image1 && (
              <div className="absolute top-16 right-10 lg:right-32 h-52 w-40 hidden md:block">
                <img src={image1} alt="" className="object-fill" />
              </div>
            )} */}
        </div>
      </div>
    </>
  );
}

const DecorativeTilesBackground = () => {
  const rows = 20;
  const columns = 150;
  const animationDuration = 14; // seconds

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 flex select-none flex-wrap"
    >
      {Array.from({ length: rows }).map((_, rowIndex) => {
        return (
          <div
            className="flex h-[16px] w-full border-muted-foreground/10 border-b border-dashed"
            // biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
            key={`line-${rowIndex}`}
          >
            {Array.from({ length: columns }).map((_, colIndex) => {
              const delay = Math.random() * animationDuration;

              return (
                <div
                  className="relative h-[16px] w-[15px] border-muted-foreground/10 border-r border-dashed"
                  // biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
                  key={`tile-${colIndex}`}
                >
                  <div
                    className=" inset-0 h-[16px] w-[15px] bg-dash/15 backdrop-blur-4 dark:bg-muted-foreground/15"
                    style={{
                      opacity: 0, // Start with opacity 0
                      animationName: "tiles",
                      animationIterationCount: "infinite",
                      animationTimingFunction: "ease",
                      animationDelay: `${delay}s`,
                      animationDuration: `${animationDuration}s`,
                    }}
                  />
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
