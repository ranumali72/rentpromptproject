import { Plus } from "lucide-react";

// The dashboard page wraps each card in the right link (internal Link, external <a>,
// or none when disabled), so the card itself must not be one: an <a> inside an <a> is
// invalid HTML and a hydration error.
export const DashboardCard = ({ items }) => {
  const { title, description, disabled } = items;
  return (
    <div
      className={`flex flex-row gap-2 justify-between items-center w-full p-4 rounded-lg border border-[hsl(var(--border))] relative overflow-hidden group shadow-lg  bg-dash-foreground transform transition duration-500 hover:scale-105 hover:shadow-xl backdrop-blur-sm h-full ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : "hover:scale-105 hover:shadow-[var(--shadow-xl)]"
      }`}
    >

      <div className="w-full">
        <h3 className="font-medium md:text-lg text-foreground group-hover:text-foreground relative z-10 duration-300 break-normal whitespace-normal">
          {title}
        </h3>
        <p className="text-[hsl(var(--muted-foreground))] pt-3 group-hover:text-[hsl(var(--primary-foreground)/0.8)] relative z-10 duration-300 break-normal whitespace-normal line-clamp-2 text-sm md:text-md">
          {description}
        </p>
      </div>
      <div className="">
        <Plus className="bg-primary text-primary-foreground hover:bg-primary/80 font-semibold h-12 w-12 p-2 rounded-full text-2xl text-[hsl(var(--primary-foreground))] group-hover:text-[hsl(var(--primary-foreground))] transition-colors relative z-10 duration-300" />
      </div>
    </div>
  );
};