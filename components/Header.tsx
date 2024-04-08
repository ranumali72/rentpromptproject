
import Link from "next/link";
import { Icons } from "@/components/Icons";
import { useTheme } from "next-themes";
import Container from "@/components/ui/container";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Moon, ShoppingCart, Sun } from "lucide-react";
import NavIteams from "./NavItems";
import SearchBar from "./ui/searchbar";
import MainMenu from "./MainMenu";
import ProfileSidebar from "./ProfileSidebar";
import { spacelists } from "@/app/(profile)/data/spacelists";


const Header = () => {
  return (
    <header className="sm:flex sm:justify-between pt-2 px-4 z-10 border-b">
      <Container>
        <div className="relative px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between w-full">
          <div className="flex items-center">
            <Sheet>
              <SheetTrigger>
                <Menu className="h-6 lg:hidden w-6" />
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <Link href="/" className="flex">
                  <Icons.logo className="h-8 w-auto fill-primary" />
                  <h1 className="text-xl ml-2 italic font-semibold ">
                    RENTPROMPTS
                  </h1>
                </Link>
                {/* searcbar with button */}
                <div>
                  <SearchBar mainheader={false} />
                  {/* searcbar with button */}
                </div>
                <nav className="mt-4 mb-2">
                  <Link
                    href="/"
                    className="font-bold block hover:bg-secondary/80 rounded-md px-2 text-base py-2"
                  >
                    Explore
                  </Link>
                  <Link
                    href="/generate"
                    className="font-bold block hover:bg-secondary/80 rounded-md px-2 text-base py-2"
                  >
                    Generate
                  </Link>
                  <Link
                    href="/"
                    className="font-bold block hover:bg-secondary/80 rounded-md px-2 text-base py-2"
                  >
                    Rent
                  </Link>
                </nav>
                <div>
                  <h1 className="text-xl mt-4 mb-2 font-semibold ">
                    Product Type
                  </h1>
                  <MainMenu sidebarnav={true} />
                </div>
                <div>
                
                <div  >
                <h1 className="text-xl mt-4 mb-2 font-semibold ">
                    Profile
                  </h1>
               <ProfileSidebar  playlists={spacelists} className="bg-card "/>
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
          <div className="flex items-center">
            <SearchBar mainheader />
            <nav className="mx-2 items-center space-x-2 lg:space-x-4 hidden lg:block">
              <Button variant="ghost">
                <Link
                  href="/"
                  className="text-base hover:text-blue-500 font-medium transition-colors"
                >
                  Explore
                </Link>
              </Button>
              <Button variant="ghost">
                <Link
                  href="/generate"
                  className="text-base font-medium hover:text-blue-500 transition-colors"
                >
                  Generate
                </Link>
              </Button>
              <Button variant="ghost">
                <Link
                  href="/rent"
                  className="text-base hover:text-blue-500 font-medium transition-colors"
                >
                  Rent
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
