import Link from "next/link";

export const DashboardCard = ({ title, description, Icon, href, disabled }) => {
    return (
      <Link
        href={href}
        className={`w-full p-4 rounded-lg relative overflow-hidden group shadow-lg  bg-gradient-to-br from-black/[0.3] via-black/[0.1] to-black/[0.4] transform transition duration-500 hover:scale-105 hover:shadow-xl backdrop-blur-sm  before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:border before:border-transparent before:[background:linear-gradient(to_right,theme(colors.indigo.800),theme(colors.indigo.700),theme(colors.indigo.800))_border-box] before:[mask-composite:exclude_!important] before:[mask:linear-gradient(white_0_0)_padding-box,_linear-gradient(white_0_0)] h-full ${disabled
          ? "opacity-50 cursor-not-allowed"
          : "hover:scale-105 hover:shadow-xl"
  }`}
      >
        {/* <Icon className="mb-2 text-2xl text-white group-hover:text-white transition-colors relative z-10 duration-300" /> */}
        <h3 className="font-medium md:text-lg text-white group-hover:text-white relative z-10 duration-300 break-normal whitespace-normal">
          {title}
        </h3>
        <p className="text-slate-400 pt-3 group-hover:text-violet-200 relative z-10 duration-300 break-normal whitespace-normal line-clamp-2 text-sm md:text-md">
          {description}
        </p>
      </Link>
    );
  };