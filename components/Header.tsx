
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
    <header className="sm:flex sm:justify-between pt-1 px-4 z-20 border-b border-b-mut mt-14 
     ">
      <Container>
        <div className=" px-4 sm:px-6 lg:px-8 flex h-16 z-20 items-center justify-between w-full fixed top-0 left-0 right-0 bg-white/10 p-2 backdrop-blur-xl dark:bg-[#0b14374d]">
        <div className="flex items-center ">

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
                    href="/explore"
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
                    href="/rent"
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
          
          <div className="relative flex w-96" >
    
  <input
    type="search"
    className="relative m-0 block flex-auto rounded border border-solid border-neutral-200 bg-transparent bg-clip-padding px-3 py-[0.25rem] text-base font-normal leading-[1.6] text-surface outline-none transition duration-200 ease-in-out placeholder:text-neutral-500 focus:z-[3] focus:border-primary focus:shadow-inset focus:outline-none motion-reduce:transition-none dark:border-white/10 dark:text-white dark:placeholder:text-neutral-200 dark:autofill:shadow-autofill dark:focus:border-primary"
    placeholder="Search"
    aria-label="Search"
    id="exampleFormControlInput2"
    aria-describedby="button-addon2" />
  <span
    className="flex items-center whitespace-nowrap px-3 py-[0.25rem] text-surface dark:border-neutral-400 dark:text-white [&>svg]:h-5 [&>svg]:w-5"
    id="button-addon2">
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      stroke-width="2"
      stroke="currentColor">
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
  </span>
</div>
          <div className="flex items-center">
            <SearchBar mainheader />
            <nav className="mx-2 items-center space-x-2 lg:space-x-4 hidden lg:block">
              <Button variant="ghost">
                <Link
                  href="/explore"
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
