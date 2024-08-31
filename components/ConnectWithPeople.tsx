import {
  Newspaper,
  Trophy,
  GraduationCap,
  Award,
  MessagesSquare,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";

const links = [
  {
    name: "Bounties",
    icon: <Award />,
    description:
      "Explore rewarding opportunities and incentives through our diverse array of bounties.",
    href: "/bounties",
  },
  {
    name: "Blog",
    icon: <Newspaper />,
    description: "Exploring blogs with insights, tips, and inspiration.",
    href: "/blog",
  },
  {
    name: "Academy",
    icon: <GraduationCap />,
    description:
      "Empowering learners with comprehensive courses and expert guidance to unlock their full potential.",
    href: "/academy",
  },
  {
    name: "Events",
    icon: <Trophy />,
    description:
      "Join us for virtual and in-person events, hack nights, workshops and more.",
    href: "https://discord.gg/kPkYbzMvN3",
  },
  {
    name: "Discussion",
    icon: <MessagesSquare />,
    description:
      "Engage, share insights, and connect with a vibrant community of like-minded individuals on our discussion platform.",
    href: "https://discord.gg/kPkYbzMvN3",
  },
];

export const ConnectWithPeople = () => {
  return (
    <div className="pb-24 w-11/12 mx-auto">
      <h2 className="text-3xl md:text-4xl mx-auto text-white font-medium mb-10">
        Connect With Community
      </h2>
      {links.map((link, index) => {
        return (
          <div className="w-full" key={index}>
            <Link
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex md:items-center justify-between py-4 px-5 hover:bg-primary-foreground"
            >
              <div className="flex flex-col md:items-center md:flex-row gap-2 md:gap-5">
                <div className="flex gap-2 items-center text-md w-[130px]">
                  <div>{link.icon}</div>

                  <h3 className="font-semibold text-xl">{link.name}</h3>
                </div>
                <p className="text-base text-muted-foreground">
                  {link.description}
                </p>
              </div>
              <div>
                <ExternalLink />
              </div>
            </Link>
            <hr className="border-muted-foreground" />
          </div>
        );
      })}
    </div>
  );
};
