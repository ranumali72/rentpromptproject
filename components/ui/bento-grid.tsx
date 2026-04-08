"use client"
import { cn } from "@/lib/utils";
import GlareHover from "./GlareHover";
import Link from "next/link";
import Image from "next/image";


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
  titleClassName,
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
  titleClassName?: string;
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
          <Image
            src={backgroundImage}
            alt=""
            fill
            unoptimized
            sizes="100vw"
            className="w-full h-full object-cover opacity-40 blur-[2px]"
          />
          <div className="absolute inset-0 bg-black/20" />
        </div>
      )}
      {header}
      <div
        className={cn(
          "relative z-10 text-white group-hover/bento:translate-x-1 transition duration-200 flex flex-col w-full h-full",
          centered
            ? "items-center justify-center text-center"
            : "items-start justify-start text-left"
        )}
      >
        {icon}
        {bigNumber && (
          <div className="big-number text-4xl md:text-5xl font-bold leading-none">
            {bigNumber}
          </div>
        )}
        {(title || description) && (
          <div className="min-w-0">
            {title && (
              <div
                className={cn(
                  "font-sans font-bold mb-3 mt-1 text-base md:text-xl",
                  titleClassName
                )}
              >
                {title}
              </div>
            )}
            {description && (
              <div className="font-sans font-normal text-sm text-muted-foreground mb-4">
                {description}
              </div>
            )}
          </div>
        )}
        {footer}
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
