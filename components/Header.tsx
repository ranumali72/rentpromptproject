
import Link from "next/link";
import { Icons } from '@/components/Icons'
import { useTheme } from "next-themes";
import Container from "@/components/ui/container";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Moon, ShoppingCart, Sun } from "lucide-react";
import NavIteams from "./NavItems";

const Header = () => {
  
  return (
    <header className="sm:flex sm:justify-between pt-1 px-4 z-20 border-b border-b-mut mt-14 
     ">
      <Container>
        <div className=" px-4 sm:px-6 lg:px-8 flex h-16 z-20 items-center justify-between w-full fixed top-0 left-0 right-0 bg-black/[0.4] p-2 backdrop-blur-md dark:bg-black/[0.6]">
          <div className="flex items-center">
            <Sheet>
              <SheetTrigger>
                <Menu className="h-6 md:hidden w-6" />
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                <nav className="flex flex-col gap-4">
                    <Link
                      href="/"
                      className="block hover:text-blue-500 px-2 py-1 text-lg"
                    >
                      Explore
                    </Link>
                    <Link
                      href="/generate"
                      className="block px-2 py-1 text-lg"
                    >
                      Generate
                    </Link>
                    <Link
                      href="/"
                      className="block px-2 py-1 text-lg "
                    >
                      Rent
                    </Link>
                </nav>
              </SheetContent>
            </Sheet>
            <Link href="/" className="flex ml-4 lg:ml-0">
              <Icons.logo className='h-8 w-auto fill-primary' />
              <h1 className="text-xl ml-2 italic font-semibold  hidden md:block" >RENTPROMPTS</h1>
            </Link>
          </div>
          <div className="flex items-center">
            <nav className="mx-2 items-center space-x-2 lg:space-x-4 hidden md:block">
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