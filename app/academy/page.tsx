import { cn } from "@/lib/utils";
import React from "react";
import { BackgroundGradientAnimation } from "@/components/ui/background-gradient-animation";
import { FlipWords } from "@/components/ui/flip-words";
import { NavigationMenuLink } from "@/components/ui/navigation-menu";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import AcademyCoursesModals from "@/components/AcademyCoursesModals";
import { cookies } from "next/headers";
import { getServerSideUser } from "../../lib/payload-utils";

const words = ["Better", "Strong", "Advance", "Modern"];

const ListItem = React.forwardRef<
  React.ElementRef<"a">,
  React.ComponentPropsWithoutRef<"a">
>(({ className, title, children, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <a
          ref={ref}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            className
          )}
          {...props}
        >
          <div className="text-sm font-medium leading-none">{title}</div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
            {children}
          </p>
        </a>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = "ListItem";

const AcademyPage = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);

  return (
    <>
      <Container>
        <Loader />
        <BackgroundGradientAnimation>
          <div className="absolute mt-32 inset-0 items-center justify-center font-bold px-4 pointer-events-none text-3xl text-center md:text-4xl lg:text-7xl">
            <div className="sm:text-5xl text-weight lg:text-6xl mx-auto font-normal text-white dark:text-neutral-400">
              Learn & Become
              <FlipWords words={words} /> <br />
            </div>
            <h1 className="text-xl md:text-3xl py-4 text-cyan-300 md:w-10/12 mx-auto">
              Explore the possibilities and start learning today!
            </h1>
          </div>
        </BackgroundGradientAnimation>

        <AcademyCoursesModals user={user} />
      </Container>
    </>
  );
};

export default AcademyPage;
