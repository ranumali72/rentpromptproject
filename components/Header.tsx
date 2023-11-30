"use client"

import Link from "next/link";
import { useTheme } from "next-themes";
import Container from "./ui/container";
import { Button } from "./ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Moon, ShoppingCart, Sun } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
  

const Header = () => {
  const { theme, setTheme } = useTheme();
  
  return (
    <header className="sm:flex sm:justify-between py-3 px-4 z-10 border-b">
      <Container>
        <div className="relative px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between w-full">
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
                      className="block px-2 py-1 text-lg"
                    >
                      Rent
                    </Link>
                </nav>
              </SheetContent>
            </Sheet>
            <Link href="/" className="ml-4 lg:ml-0">
              <h1 className="text-xl italic font-semibold">RENTPROMPTS</h1>
            </Link>
          </div>
          <div className="flex items-center">
            <nav className="mx-6 items-center space-x-4 lg:space-x-6 hidden md:block">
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
            <Button
              variant="ghost"
              size="icon"
              className="mr-2"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="h-6 w-6" />
              <span className="sr-only">Shopping Cart</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Toggle Theme"
              className="mr-6"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              <Sun className="h-6 w-6 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-6 w-6 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle Theme</span>
            </Button>
            <Link href="/profile">
              <Avatar>
                <AvatarImage src="https://th.bing.com/th/id/OIP.XV86Zs9u6Z-B5Z93-ZNB6gD6D6?rs=1&pid=ImgDetMain" />
                <AvatarFallback>CN</AvatarFallback>
              </Avatar>
            </Link>
          </div>
        </div>
      </Container>
    </header>
  );
};

export default Header;