"use client";
import Link from "next/link";
import { Icons } from "@/components/Icons";
import { Globe, Menu, Search, X, Home, BarChart3, FolderOpen, CircleDollarSign, Gamepad2 } from "lucide-react";
import SearchWrapper from "../SearchWrapper";
import { HiOutlineCpuChip } from "react-icons/hi2";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AccountDropdown4 from "./header/profilenav";
import { usePathname, useRouter } from "next/navigation";
import NavLoginButtonWrapper from "./NavLoginButtonWrapper";
import { Button } from "../ui/button";
import { NotificationProvider } from "@/app/context/NotificationContext";
import NotificationBell from "../notification/NotificationBell";

const Navbar = ({ user }) => {
  const router = useRouter();
  const pathname = usePathname();
  const isAiChat = pathname.startsWith("/generate/ai-chat");
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024 && menuOpen) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [menuOpen]);

  // Prevent background scroll on overlays
  useEffect(() => {
    if (menuOpen || searchOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [menuOpen, searchOpen]);

  // Navigate on category click
  const handleCategoryClick = (category) => {
    router.push(`/marketplace?category=${category.value}`);
  };

  // Animation variants
  const overlayVariants = {
    initial: { height: 0 },
    animate: { height: "100vh" },
    exit: { height: 0 },
  };

  return (
    <header className="fixed top-0 left-0 w-full z-50 bg-transparent opacity backdrop-blur-md">
      <div
        className="py-2 px-4 sm:px-4 md:px-4
    relative transition-all duration-300
    w-full"
      >
        {/* Right side - Desktop & Mobile combined */}
        <div className="flex items-center justify-between w-full min-h-[56px] sm:min-h-[64px]">
          <div className="flex justify-between items-center w-full">
            {/* Left: Logo */}
            <Link href="/" className="flex items-center betalogo min-h-[40px] flex-shrink-0">
              {isAiChat ? (
                <Icons.logo className="h-8 w-auto text-[hsl(var(--foreground))] fill-[hsl(var(--foreground))]" />
              ) : (
                <>
                  <Icons.betalogo className={`h-8 hidden md:block font-bold transition-all duration-300 fill-primary w-auto mt-2`} />
                  <Icons.logo className="md:hidden h-8 w-auto text-[hsl(var(--foreground))] fill-[hsl(var(--foreground))]" />
                </>
              )}
            </Link>
            {/* Right: Search + Menu on mobile, Search + AI Studio + Profile on desktop */}
            <div className="flex items-center">
              {/* Mobile Only */}
              <div className="flex items-center gap-2 lg:hidden">
                {!isAiChat && (
                  !searchOpen ? (
                    <Search className="text-2xl cursor-pointer searchanything" onClick={() => { setSearchOpen(true); setMenuOpen(false); }} />
                  ) : (
                    <X className="text-3xl cursor-pointer" onClick={() => setSearchOpen(false)} />
                  )
                )}

                {user?.id ? (
                  <div className="flex items-center gap-3">
                    <Link href="/dashboard">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 text-xs font-semibold"
                      >
                        Sell
                      </Button>
                    </Link>
                    <AccountDropdown4 user={user} />
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <NavLoginButtonWrapper />
                  </div>
                )}

                {!menuOpen ? (
                  <Menu className="text-2xl cursor-pointer" onClick={() => setMenuOpen(true)} />
                ) : (
                  <X className="text-3xl cursor-pointer" onClick={() => setMenuOpen(false)} />
                )}
              </div>

              {/* Desktop Only */}
              <div className="hidden lg:flex items-center">
                {!isAiChat && (
                  !searchOpen ? (
                    <Search className="text-2xl cursor-pointer searchanything mr-4" onClick={() => { setSearchOpen(true); setMenuOpen(false); }} />
                  ) : (
                    <X className="text-3xl cursor-pointer mr-4" onClick={() => setSearchOpen(false)} />
                  )
                )}

                {user?.id ? (
                  <NotificationProvider>
                    <div className="mr-4">
                      <NotificationBell />
                    </div>
                  </NotificationProvider>
                ) : null}

                <Link href="/dashboard" className="mr-4">
                  <Button variant="outline" size="lg" >
                    Sell
                  </Button>
                </Link>

                <AccountDropdown4 user={user} />
              </div>
            </div>
          </div>
        </div>
        {/* Mobile Menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              variants={overlayVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.1 }}
              className={`fixed "top-[60px]" left-0 w-full bg-[hsl(var(--card))] text-[hsl(var(--foreground))] z-50 overflow-y-auto whitespace-nowrap no-scrollbar`}
            >
              <ul className="text-lg space-y-6 px-4 py-6 mb-10">
                {/* Home - Always visible */}
                <li>
                  <Link href="/" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Home />
                    HOME
                  </Link>
                </li>

                {/* Dashboard - Only for logged-in users */}
                {user?.id && (
                  <li>
                    <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                      <BarChart3 />
                      DASHBOARD
                    </Link>
                  </li>
                )}

                {/* My Assets - Only for logged-in users */}
                {user?.id && (
                  <li>
                    <Link href="/dashboard/my-assets" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                      <FolderOpen />
                      MY ASSETS
                    </Link>
                  </li>
                )}

                {/* Marketplace - Always visible */}
                <li>
                  <Link href="/marketplace" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Icons.exploreicon />
                    MARKETPLACE
                  </Link>
                </li>

                {/* Generate - Always visible */}
                <li>
                  <Link href="/generate" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Icons.generateicon />
                    GENERATE
                  </Link>
                </li>

                {/* Community - Always visible */}
                <li>
                  <Link href="/community" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Icons.communtiy />
                    COMMUNITY
                  </Link>
                </li>

 {/* AI Games - Always visible */}
                <li>
                  <Link href="/ai-games" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Gamepad2 className="h-4 w-4" />
                    AI GAMES
                  </Link>
                </li>
                {/* Academy - Always visible */}
                <li>
                  <Link
                    href="/ai-academy"
                    onClick={() => setMenuOpen(false)}
                    className="flex gap-2 items-center"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icons.academyicon />
                    ACADEMY
                  </Link>
                </li>

                {/* Pricing - Always visible */}
                <li>
                  <Link href="/pricing" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <CircleDollarSign />
                    PRICING
                  </Link>
                </li>

                {/* Blogs - Always visible */}
                <li>
                  <Link href="/blog" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Icons.blogicon />
                    BLOGS
                  </Link>
                </li>

                {/* About Us - Always visible */}
                <li>
                  <Link href="/aboutus" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Globe />
                    ABOUT US
                  </Link>
                </li>

                {/* AI Studio - Always visible */}
                <li>
                  <Link
                    href="https://rentprompts.ai"
                    onClick={() => setMenuOpen(false)}
                    className="flex gap-2 items-center"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <HiOutlineCpuChip className="w-6 h-6" />
                    AI STUDIO
                  </Link>
                </li>

               
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search Overlay */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              variants={overlayVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.1 }}
              className={`fixed top-[60px] left-0 w-full bg-[hsl(var(--card))] text-[hsl(var(--foreground))] z-50`}
            >
              <div className="px-4 w-full justify-self-center mt-6 md:w-1/2 max-md:max-w-96">
                <SearchWrapper />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>

  );
};
export default Navbar;
