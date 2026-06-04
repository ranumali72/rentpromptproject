import Link from "next/link";
import { Mail, GraduationCap, ArrowUpRight } from "lucide-react";
import { FaDiscord, FaXTwitter } from "react-icons/fa6";

const CHANNELS = [
  {
    icon: <Mail className="h-5 w-5" />,
    title: "Email us",
    desc: "community@rentprompts.com",
    href: "mailto:community@rentprompts.com",
    external: false,
  },
  {
    icon: <FaDiscord className="h-5 w-5" />,
    title: "Discord community",
    desc: "Chat with builders & the team",
    href: "https://discord.gg/kPkYbzMvN3",
    external: true,
  },
  {
    icon: <FaXTwitter className="h-5 w-5" />,
    title: "Follow on X",
    desc: "@RentPrompts",
    href: "https://x.com/RentPrompts",
    external: true,
  },
  {
    icon: <GraduationCap className="h-5 w-5" />,
    title: "AI Academy",
    desc: "Guides & tutorials",
    href: "/ai-academy",
    external: true,
  },
];

export function ContactChannels() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 sm:px-6 pt-10 md:pt-14">
      <div className="grid grid-cols-2 gap-x-4 gap-y-4 lg:grid-cols-4 sm:gap-x-6 sm:gap-y-6">
        {CHANNELS.map((c) => (
          <Link
            key={c.title}
            href={c.href}
            target={c.external ? "_blank" : undefined}
            rel={c.external ? "noopener noreferrer" : undefined}
            className="group flex flex-col justify-between items-start p-4 md:p-5 rounded-2xl bg-secondary/15 hover:bg-secondary/25 border border-border/80 hover:border-indigo-500/50 transition-all duration-300 w-full min-h-[135px] md:min-h-[145px] shadow-sm hover:shadow-indigo-500/5 hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-2.5 md:gap-3 w-full">
              <span className="text-foreground shrink-0 p-2 rounded-xl bg-background/50 border border-border/40 transition-colors group-hover:text-indigo-400 group-hover:border-indigo-500/30">
                {c.icon}
              </span>
              <div className="text-foreground flex items-center gap-1 text-sm md:text-base font-semibold transition-colors group-hover:text-indigo-400 min-w-0">
                <span className="truncate">{c.title}</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100 shrink-0" />
              </div>
            </div>
            <p className="text-muted-foreground text-xs mt-3 break-all w-full line-clamp-2 leading-relaxed">
              {c.desc}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
