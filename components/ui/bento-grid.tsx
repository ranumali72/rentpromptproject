"use client"
import { cn } from "@/lib/utils";
import GlareHover from "./GlareHover";
import Link from "next/link";


export const BentoGrid = ({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "grid md:auto-rows-[18rem] grid-cols-1 md:grid-cols-3 gap-4 max-w-7xl mx-auto ",
        className
      )}
    >
      {children}
    </div>
  );
};

export const BentoGridItem = ({
  bigNumber,
  className,
  title,
  description,
  header,
  icon,
  onClick,
  href,
  footer,
  centered = true,
  backgroundImage,
  style,
}: {
  bigNumber?: string;
  className?: string;
  title?: string;
  description?: React.ReactNode;
  header?: React.ReactNode;
  icon?: React.ReactNode;
  onClick?: () => void;
  href?: string;
  footer?: React.ReactNode;
  centered?: boolean;
  backgroundImage?: string;
  style?: React.CSSProperties;
}) => {
  const handleClick = () => {
    if (onClick) {
      onClick();
    }
  };

  const content = (
    <GlareHover
      glareOpacity={0.15}
      glareAngle={-30}
      glareSize={300}
      transitionDuration={800}
      background="bg-background"
      style={style}
      className={cn(
        "row-span-1 rounded-xl group/bento hover:shadow-xl transition duration-200 shadow-input dark:shadow-none pl-4 pr-4 py-8 md:p-8 dark:bg-black dark:border-white/[0.1] bg-white border border-transparent gap-4 h-full",
        className
      )}
      onClick={handleClick}
    >
      {backgroundImage && (
        <div className="absolute inset-0 z-0">
          <img
            src={backgroundImage}
            alt=""
            className="w-full h-full object-cover opacity-40 blur-[2px]"
          />
          <div className="absolute inset-0 bg-black/20" />
        </div>
      )}
      {header}
      <div className="text-white group-hover/bento:translate-x-2 transition duration-200 justify-self-start self-start text-left w-full">
        {icon}
        <div className="big-number text-6xl md:text-7xl font-bold leading-none">
         {bigNumber}
        </div>
        <div className="font-sans font-bold mb-2 mt-2">
        {title?.substring(0, 30) + "..."}
        </div>
        <div className="font-sans font-normal text-xs ">
        {description?.substring(0, 100) + "..."} 
        </div>     
      </div>
    </GlareHover>
  );

  return href ? (
    <Link href={href} className="block h-full">
      {content}
    </Link>
  ) : (
    content
  );
};
