import Link from "next/link";
import { Icons } from "@/components/Icons";
import Container from "@/components/ui/container";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Menu, ChevronRight } from "lucide-react";
import NavIteams from "./NavItems";
import MainMenu from "./MainMenu";
import ProfileSidebar from "./ProfileSidebar";
import BlogSidebar from "./BlogSidebar";
import { spacelists } from "@/app/(profile)/data/spacelists";
import SearchWrapper from "./SearchWrapper";
import coinImage from "../public/img/coin-png.png";
import { getServerSideUser } from "@/lib/payload-utils";
import { cookies } from "next/headers";
import { getPayloadClient } from "@/server/get-payload";

const arr = [
  { name: "bounties", path: "/bounties" },
  { name: "events", path: "/events" },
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
  { name: "privacy policy", path: "/" },
  { name: "refund policy", path: "/" },
  { name: "image generation", path: "/generate/imgen" },
  { name: "discussion", path: "/community" },

];
const Header = async () => {
  const nextCookies = cookies();
  const { user } = await getServerSideUser(nextCookies);
  const payload = await getPayloadClient();

  return (
    <header
      className="sm:flex sm:justify-between pt-1 px-4 z-20 border-b border-b-mut mt-14 
     "
    >
      <Container>
        <div className="px-4 sm:px-6 lg:px-8 flex h-16 z-50 items-center justify-between w-full fixed top-0 left-0 right-0 bg-black/[0.4] p-2 backdrop-blur-md">
          <div className="flex items-center">
            <Sheet>
              <SheetTrigger>
                <Menu className="h-6 lg:hidden w-6" />
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <SheetClose asChild>
                  <Link href="/" className="flex">
                    <Icons.logo className="h-8 w-auto fill-primary" />
                    <h1 className="text-xl ml-2 italic font-semibold ">
                      RENTPROMPTS
                    </h1>
                  </Link>
                </SheetClose>
                {/* searcbar with button */}
                {/* <SearchBar mainheader={false}} /> */}
                <div className="mt-4">
                  {/* <SearchBar mainheader onSearch={handleSearch} /> */}
                  <SearchWrapper suggestions={arr} />
                </div>
                {/* searcbar with button */}
                <nav className="mt-4 mb-2">
                  <SheetClose asChild>
                    <Link
                      href="/community"
                      className="font-bold block rounded-md text-base py-2"
                    >
                      Community
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link
                      href="/explore"
                      className="font-bold block  rounded-md text-base py-2"
                    >
                      Explore
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link
                      href="/generate"
                      className="font-bold block hover:bg-secondary/80 rounded-md text-base py-2"
                    >
                      Generate
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link
                      href="/rent"
                      className="font-bold block hover:bg-secondary/80 rounded-md text-base py-2"
                    >
                      Rent
                    </Link>
                  </SheetClose>
                  <SheetClose asChild>
                    <Link
                      href="/pricing"
                      className="font-bold block hover:bg-secondary/80 rounded-md text-base py-2"
                    >
                      Pricing
                    </Link>
                  </SheetClose>
                </nav>
                <div>
                  <h1 className="text-xl mt-4 mb-2 font-semibold ">
                    Product Type
                  </h1>
                  <MainMenu sidebarnav={true} />
                </div>
                <div>
                  <div>
                    <ProfileSidebar
                      playlists={spacelists}
                      className="bg-card "
                    />
                    <BlogSidebar className="bg-card " />
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <Link href="/" className="flex ml-4 lg:ml-0">
              <Icons.logo className="h-8 w-auto fill-primary" />
              <h1 className="text-xl ml-2 italic font-semibold  hidden lg:block">
                RENTPROMPTS
              </h1>
            </Link>
          </div>

          <div className="hidden md:block mx-6">
            {/* <SearchBar mainheader onSearch={handleSearch} /> */}
            <SearchWrapper suggestions={arr} />
          </div>
          <div className="flex items-center">
            <nav className=" items-center gap-1 lg:gap-1 hidden lg:flex pr-2">
              <Button variant="ghost">
                <Link
                  href="/community/"
                  className="text-base focus:text-muted-foreground font-medium transition-colors"
                >
                  Community
                </Link>
              </Button>
              <Button variant="ghost">
                <Link
                  href="/services"
                  className="text-base focus:text-muted-foreground font-medium transition-colors"
                >
                  Services
                </Link>
              </Button>
              <Button variant="ghost">
                <Link
                  href="/explore"
                  className="text-base font-medium focus:text-muted-foreground transition-colors"
                >
                  Explore
                </Link>
              </Button>
              <Button variant="ghost">
                <Link
                  href="/generate"
                  className="text-base font-medium focus:text-muted-foreground transition-colors"
                >
                  Generate
                </Link>
              </Button>
              <Button variant="ghost">
                <Link
                  href="/rent"
                  className="text-base focus:text-muted-foreground font-medium transition-colors"
                >
                  Rent
                </Link>
              </Button>
              <Button variant="ghost">
                <Link
                  href="/pricing"
                  className="text-base focus:text-muted-foreground font-medium transition-colors flex items-center"
                >
                  Pricing 
                  {/* <div className="flex items-center">
                  <img
                    src={coinImage.src}
                    alt="Coin"
                    className="w-7 h-8"
                  />
                  {user?.coinBalance}
                  </div> */}
                  {/* <ChevronRight /> */}
                </Link>
              </Button>
            </nav>
            <NavIteams />
          </div>
        </div>
      </Container>
    </header>
  );
};

export default Header;
