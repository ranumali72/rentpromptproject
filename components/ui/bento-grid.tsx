import { cn } from "@/lib/utils";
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
        "grid md:auto-rows-[18rem] gap-4 max-w-7xl mx-auto ",
        className
      )}
    >
      {children}
    </div>
  );
};

export const BentoGridItem = ({
  className,
  title,
  description,
  header,
  icon,
}: {
  className?: string;
  title?: string | React.ReactNode;
  description?: string | React.ReactNode;
  header: string;
  icon?: React.ReactNode;
}) => {
  return (
    <div
      className={cn(
        "row-span-1 rounded-xl group/bento hover:shadow-xl transition duration-200 shadow-input dark:shadow-none p-4 dark:bg-black dark:border-white/[0.2] border border-transparent justify-between flex flex-col space-y-4",
        className
      )}
    >
      <div className="flex flex-1 w-full h-full min-h-[6rem] rounded-xl bg-gradient-to-br from-neutral-200 dark:from-neutral-900 dark:to-neutral-800 to-neutral-100">
        <Image
          width="0"
          height="0"
          sizes="100vw"
          src={header}
          alt=""
          className="w-full h-full object-cover rounded-xl"
        />
      </div>

      {/* {header} */}
      <div className="group-hover/bento:translate-x-2 transition duration-200">
        {icon}
        <div className="text-sm text-navy-700 dark:text-white font-semibold mb-2 mt-2 ">
          {title}
        </div>
        <div className="text-base font-medium text-slate-400 ">
          {description}
        </div>
      </div>
    </div>
  );
};
