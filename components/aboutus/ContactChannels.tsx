import Link from "next/link";
import { Mail, GraduationCap, ArrowUpRight } from "lucide-react";
import { FaDiscord, FaXTwitter } from "react-icons/fa6";

const CHANNELS = [
  {
    icon: <Mail className="h-5 w-5" />,
    title: "Email us",
    href: "mailto:support@rentprompts.com",
    external: false,
    isProtocolLink: true,
  },
  {
    icon: <FaDiscord className="h-5 w-5" />,
    title: "Discord",
    href: "https://discord.gg/kPkYbzMvN3",
    external: true,
  },
  {
    icon: <FaXTwitter className="h-5 w-5" />,
    title: "Follow on X",
    href: "https://x.com/RentPrompts",
    external: true,
  },
  {
    icon: <GraduationCap className="h-5 w-5" />,
    title: "AI Academy",
    href: "/ai-academy",
    external: true,
  },
];

export function ContactChannels() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 sm:px-6 pt-10 md:pt-14">
      <div className="grid grid-cols-2 gap-x-4 gap-y-4 lg:grid-cols-4 sm:gap-x-6 sm:gap-y-6">
        {CHANNELS.map((c) => {
          const content = (
            <>
              <div className="flex items-center gap-2.5 md:gap-3 min-w-0">
                <span className="text-foreground shrink-0 p-1.5 rounded-lg bg-background/50 border border-border/40 transition-colors group-hover:text-indigo-400 group-hover:border-indigo-500/30">
                  {c.icon}
                </span>
                <span className="text-foreground text-xs min-[375px]:text-sm md:text-base font-semibold transition-colors group-hover:text-indigo-400 truncate">
                  {c.title}
                </span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 group-hover:text-indigo-400 shrink-0 ml-1.5" />
            </>
          );
          const className =
            "group flex items-center justify-between p-3.5 rounded-xl bg-secondary/15 hover:bg-secondary/25 border border-border/80 hover:border-indigo-500/50 transition-all duration-300 w-full shadow-sm hover:shadow-indigo-500/5 hover:-translate-y-0.5";

          // mailto/tel links aren't app routes — a plain anchor lets the
          // browser handle the protocol directly instead of going through
          // next/link's client-side navigation.
          if (c.isProtocolLink) {
            return (
              <a key={c.title} href={c.href} className={className}>
                {content}
              </a>
            );
          }

          return (
            <Link
              key={c.title}
              href={c.href}
              target={c.external ? "_blank" : undefined}
              rel={c.external ? "noopener noreferrer" : undefined}
              className={className}
            >
              {content}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
