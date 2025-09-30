import { Plus } from "lucide-react";
import Link from "next/link";

export const DashboardCard = ({ items }) => {
  const { title, description, Icon, href, disabled, target } = items;
  return (
    <Link
      prefetch={true}
      href={href}
      {...(target ? { target: target } : {})}
      className={`flex flex-row gap-2 justify-between items-center w-full p-4 rounded-lg border border-[hsl(var(--border))] relative overflow-hidden group shadow-lg  bg-dash-foreground transform transition duration-500 hover:scale-105 hover:shadow-xl backdrop-blur-sm h-full ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : "hover:scale-105 hover:shadow-[var(--shadow-xl)]"
      }`}
    >

      <div className="w-full">
        <h3 className="font-medium md:text-lg text-[hsl(var(--card-foreground))] group-hover:text-[hsl(var(--card-foreground))] relative z-10 duration-300 break-normal whitespace-normal">
          {title}
        </h3>
        <p className="text-[hsl(var(--muted-foreground))] pt-3 group-hover:text-[hsl(var(--primary-foreground)/0.8)] relative z-10 duration-300 break-normal whitespace-normal line-clamp-2 text-sm md:text-md">
          {description}
        </p>
      </div>
      <div className="">
        <Plus className="bg-gradient-to-r from-[hsl(var(--accent))] to-[hsl(var(--primary))] h-12 w-12 p-2 rounded-full text-2xl text-[hsl(var(--primary-foreground))] group-hover:text-[hsl(var(--primary-foreground))] transition-colors relative z-10 duration-300" />
      </div>
    </Link>
  );
};