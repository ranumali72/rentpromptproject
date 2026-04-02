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

export const  BentoGridItem = ({
  bigNumber,
  className,
  title,
  description,
  header,
  icon,
  onClick,
  href,
}: {
  bigNumber?:string,
  className?: string;
  title?: string;
  description?: String;
  header?: React.ReactNode;
  icon?: React.ReactNode;
  onClick?: () => void;
  href?: string;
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
      className={cn(
        "row-span-1 rounded-xl group/bento hover:shadow-xl transition duration-200 shadow-input dark:shadow-none pl-4 pr-4 py-4 md:p-4 dark:bg-black dark:border-white/[0.2] bg-white border border-transparent gap-4 h-full",
        className
      )}
      onClick={handleClick}
    >
      {header}
      <div className="text-white group-hover/bento:translate-x-1 transition duration-200 flex flex-col items-center justify-center text-center w-full h-full">
        {icon}
        <div className="big-number text-4xl md:text-5xl font-bold leading-none">
          {bigNumber}
        </div>
        <div className="font-sans font-bold mb-1 mt-1 text-sm md:text-base">
          {title}
        </div>
        <div className="font-sans font-normal text-[10px] md:text-xs text-muted-foreground">
          {description} 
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
