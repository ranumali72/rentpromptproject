import Link from "next/link";
import { Icons } from "@/components/Icons";
import Container from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import coin from "../public/img/coin-png.png";
import { cookies } from "next/headers";
import { PlusIcon } from "@radix-ui/react-icons";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ChevronRight, Menu } from "lucide-react";
import NavIteams from "./NavItems";
import ProfileSidebar from "./ProfileSidebar";
import BlogSidebar from "./BlogSidebar";
import { spacelists } from "@/app/(profile)/data/spacelists";
import SearchWrapper from "./SearchWrapper";
import Image from "next/image";
import { getServerSideUser } from "../lib/payload-utils";
import AnimatedGradientText from "./ui/animated-gradient-text";
import { cn } from "@/lib/utils";
const arr = [
  { name: "bounties", path: "/bounties" },
  { name: "events", path: "/events" },
  { name: "termsandcondition", path: "/termsandconditions" },
  { name: "purchases", path: "/purchases" },
  { name: "community", path: "/community" },
  { name: "promptthons", path: "/community" },
  { name: "explore", path: "/explore" },
  { name: "generate", path: "/generate" },
  { name: "3d", path: "/expore?type=threed" },
  { name: "threed", path: "/expore?type=threed" },
  { name: "code", path: "/expore?type=text" },
  { name: "llms", path: "/expore?type=text" },
  { name: "text", path: "/expore?type=text" },
  { name: "images", path: "/expore?type=image" },
  { name: "music", path: "/expore?type=music" },
  { name: "videos", path: "/expore?type=video" },
  { name: "profile", path: "/profile" },
  { name: "dashboard", path: "/sell" },
  { name: "recentprojects", path: "/rent" },
  { name: "rent", path: "/rent" },
  { name: "rentspace", path: "/rent" },
  { name: "spaces", path: "/generate" },
  { name: "academy", path: "/academy" },
  { name: "blogs", path: "/blog" },
  { name: "pricing", path: "/pricing" },
  { name: "services", path: "/services" },
  { name: "home", path: "/" },
  { name: "contact", path: "/services" },
  { name: "privacy policy", path: "/privacypolicy" },
  { name: "refund policy", path: "/refundpolicy" },
  { name: "image generation", path: "/generate/imgen" },
  { name: "discussion", path: "/community" },
];

const Header = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  let coinbalance = user?.coinBalance ?? 0;
  return (
    <header className="sm:flex sm:justify-between pt-1 px-4 z-50 border-b border-b-mut mt-14">
      <div className="px-4 sm:px-6 lg:px-8 flex h-16 z-50 items-center justify-between w-full fixed top-0 left-0 right-0 bg-black/[0.4] p-2 backdrop-blur-md">
        <Container>
          <div className="flex flex-row justify-between">
            <div className="flex items-center">
              <Sheet>
                <SheetTrigger>
                  <Menu className="h-6 lg:hidden w-6" />
                </SheetTrigger>
                <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                  <SheetClose asChild>
                    <Link href="/" className="flex">
                      <Icons.betalogo className="h-8 w-auto fill-primary" />
                      {/* <h1 className="text-xl ml-2 italic font-semibold">
                        RENTPROMPTS
                      </h1> */}
                    </Link>
                  </SheetClose>
                  <div className="mt-4">
                    <SearchWrapper suggestions={arr} />
                  </div>
                  <nav className="mt-4 mb-2">
                    <SheetClose asChild>
                      <Link
                        href="/community"
                        className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
                      >
                        <Icons.communtiy />
                        Community
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        href="/services"
                        className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
                      >
                        <Icons.serviceicon />
                        Services
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        href="/explore"
                        className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
                      >
                        <Icons.exploreicon />
                        Explore
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        href="/generate"
                        className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
                      >
                        <Icons.generateicon />
                        Generate
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        href="/rent"
                        className="font-bold hover:bg-secondary/80  rounded-md text-base py-2 px-4 flex flex-row gap-4"
                      >
                        <Icons.renticon />
                        Rent
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        href="/pricing"
                        className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
                      >
                        <Icons.pricingicon />
                        Pricing
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        href="/bounties"
                        className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
                      >
                        <Icons.bountyicon />
                        Bounty
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        href="/blog"
                        className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
                      >
                        <Icons.blogicon />
                        Blog
                      </Link>
                    </SheetClose>
                    <SheetClose asChild>
                      <Link
                        href="/academy"
                        className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
                      >
                        <Icons.academyicon />
                        Academy
                      </Link>
                    </SheetClose>
                  </nav>
                  <div>
                    <ProfileSidebar
                      playlists={spacelists}
                      className="bg-card"
                    />
                    {/* <BlogSidebar className="bg-card" /> */}
                  </div>
                </SheetContent>
              </Sheet>
              <Link href="/" className="flex ml-4 md:mx-6 lg:ml-0">
                <Icons.betalogo className="hidden lg:block h-8 w-auto fill-primary" />
                <Icons.logo className="lg:hidden h-8 w-auto fill-primary" />
                {/* <h1 className="text-xl ml-2 italic font-semibold hidden lg:block">
                  RENTPROMPTS
                </h1> */}
              </Link>
            </div>
            <div className="hidden md:block w-full justify-center mx-6 max-w-96">
              <SearchWrapper suggestions={arr} />
            </div>
            <div className="flex items-center">
              <nav className="items-center gap-1 lg:gap-1 hidden lg:flex">
                <Link
                  href="/community/"
                  className="text-base focus:text-muted-foreground font-medium transition-colors"
                >
                  <Button variant="ghost">Community</Button>
                </Link>
                <Link
                  href="/services"
                  className="text-base focus:text-muted-foreground font-medium transition-colors"
                >
                  <Button variant="ghost">Services</Button>
                </Link>

                <Link
                  href="/pricing"
                  className="text-base focus:text-muted-foreground font-medium transition-colors"
                >
                  <Button variant="ghost">pricing</Button>
                </Link>
                {/* <Link href="/pricing">
                  <div className="z-10 flex min-h-64 items-center justify-center">
                    <AnimatedGradientText>
                      <Image
                        src={coin.src}
                        width={24}
                        height={24}
                        alt="Coin"
                        className="h-4 w-4"
                      />{" "}
                      <hr className="mx-2 h-3 w-px shrink-0 bg-indigo-300" />{" "}
                      <span
                        className={cn(
                          // `inline animate-gradient text-sm bg-gradient-to-r from-[#ffffff] via-[#ffffff] to-[#ffffff] bg-[length:var(--bg-size)_100%] bg-clip-text text-transparent`
                          "inline animate-gradient text-xs text-white"
                        )}
                      >
                        {coinbalance}
                      </span>
                      <ChevronRight className="ml-1 size-3 transition-transform duration-300 ease-in-out group-hover:translate-x-0.5" />
                    </AnimatedGradientText>
                  </div>
                </Link> */}
              </nav>
              <NavIteams />
            </div>
          </div>
        </Container>
      </div>
    </header>
  );
};

export default Header;
