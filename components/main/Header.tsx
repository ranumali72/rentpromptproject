
// All imports stay unchanged
"use client";
import Link from "next/link";
import { Icons } from "@/components/Icons";
import { Globe, LayoutDashboard, Menu, Search, X, Home, BarChart3, FolderOpen, BellRing } from "lucide-react";
import SearchWrapper from "../SearchWrapper";
import UserBalance from "../UserBalance";
import { FaExternalLinkAlt } from 'react-icons/fa';
import { HiOutlineCpuChip } from "react-icons/hi2";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AccountDropdown4 from "./header/profilenav";
import { usePathname, useRouter } from "next/navigation";
import StaticUserBalance from "./header/staticpricing";
import NavLoginButtonWrapper from "./NavLoginButtonWrapper";
import { Button } from "../ui/button";
import NavSignUpButton from "./NavSignUpButton";
import NavSignUpButtonWrapper from "./NavSignUpButtonWrapper";
import { NotificationProvider } from "@/app/context/NotificationContext";
import NotificationBell from "../notification/NotificationBell";

// Static data
const arr = [ /* unchanged routes list */ ];

const Navbar = ({ user }) => {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const coinBalance = user?.coinBalance ?? 0;

  // Fetch categories
  // useEffect(() => {
  //   const fetchCategories = async () => {
  //     try {
  //       const response = await fetch("/api/category?limit=0");
  //       const data = await response.json();
  //       setCategories(data.docs);
  //     } catch (error) {
  //       console.error("Error fetching categories:", error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchCategories();
  // }, []);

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
      <Icons.betalogo className={`h-8 hidden md:block font-bold transition-all duration-300 fill-primary w-auto mt-2`} />
      <Icons.logo className="md:hidden h-8 w-auto text-[hsl(var(--foreground))] fill-[hsl(var(--foreground))]" />
    </Link>
    {/* Right: Search + Menu on mobile, Search + AI Studio + Profile on desktop */}
    <div className="flex items-center">
      {/* Mobile Only */}
      <div className="flex items-center gap-2 lg:hidden">
        {!searchOpen ? (
          <Search className="text-2xl cursor-pointer searchanything" onClick={() => { setSearchOpen(true); setMenuOpen(false); }} />
        ) : (
          <X className="text-3xl cursor-pointer" onClick={() => setSearchOpen(false)} />
        )}

        {user?.id ? (
          <div className="flex items-center gap-2">
            <button className="flex items-center justify-center gap-1
              bg-gradient-to-r from-primary to-secondary text-primary-foreground
              font-semibold text-xs px-2 h-8 rounded-[var(--radius)]
              border border-border transition-all duration-200 hover:brightness-110 relative overflow-hidden">
              <Link href="/dashboard" className="flex items-center z-10">
                <span className="z-10">Sell</span>
              </Link>
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent
                opacity-0 group-hover:opacity-100 transition-opacity duration-500
                blur-sm animate-shimmer pointer-events-none" />
            </button>
            <AccountDropdown4 user={user} />
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <NavLoginButtonWrapper />
            {pathname !== "/" && <NavSignUpButtonWrapper />}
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
        {!searchOpen ? (
          <Search className="text-2xl cursor-pointer searchanything mr-4" onClick={() => { setSearchOpen(true); setMenuOpen(false); }} />
        ) : (
          <X className="text-3xl cursor-pointer mr-4" onClick={() => setSearchOpen(false)} />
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

        {pathname === "/sign-in" && !user?.id && (
          <div className="mr-4">
            <NavSignUpButton />
          </div>
        )}
        
        <AccountDropdown4 user={user} />
 
        {/* <button className="hidden lg:flex items-center justify-center gap-2
          bg-gradient-to-r from-primary to-ring text-primary-foreground
          font-semibold text-xs lg:text-sm px-2 lg:px-3 h-8 lg:h-9 rounded-[var(--radius)]
          border border-border transition-all duration-200 hover:brightness-110 relative overflow-hidden">
          <Link href="/dashboard" className="flex items-center z-10">
            <span className="z-10">Sell</span>
          </Link>
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent
            opacity-0 group-hover:opacity-100 transition-opacity duration-500
            blur-sm animate-shimmer pointer-events-none" />
        </button> */}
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
              {/* First Navbar Options: Consolidated with Sidebar items */}

              {/* Dashboard group */}
              <li>
                <Link href="/" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                  <Home />
                  HOME
                </Link>
              </li>
              <li>
                <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                  <BarChart3 />
                  DASHBOARD
                </Link>
              </li>
             

              {/* Get Started group from sidebar */}
              <li>
                <Link href="/community/" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                  <Icons.communtiy />
                  COMMUNITY
                </Link>
              </li>
              <li>
              <Link href="https://rentprompts.ai/bounties" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center" target="_blank" rel="noopener noreferrer">
                  <Icons.bountyicon />
                  BOUNTY
                </Link>
              </li>
              <li>
                <Link href="/marketplace" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                  <Icons.exploreicon />
                  <span className="bg-gradient-to-r from-amber-500 to-pink-500 bg-clip-text text-transparent">MARKETPLACE</span>
                </Link>
              </li>
              <li>
                <Link href="/generate" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                  <Icons.generateicon />
                  <span className="bg-gradient-to-r from-amber-500 to-pink-500 bg-clip-text text-transparent">GENERATE</span>
                </Link>
              </li>
              <li>
                <Link href="/ai-academy" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                  <Icons.academyicon />
                  ACADEMY
                </Link>
              </li>
              <li>
                <Link href="/blog" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                  <Icons.blogicon />
                  BLOGS
                </Link>
              </li>
               <li>
                <Link href="/dashboard/my-assets" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                  <FolderOpen />
                  MY ASSETS
                </Link>
              </li>
              <li>
                <Link href="/notifications" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                 <BellRing  />
                  NOTIFICATION
                </Link>
              </li>
              <li>
                <Link href="/aboutus#write-to-us" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                  <Globe />
                  ABOUT US
                </Link>
              </li>

              {/* External */}
              <li>
                <Link
                  href="https://rentprompts.ai"
                  onClick={() => setMenuOpen(false)}
                  className="flex gap-2 items-center"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <HiOutlineCpuChip className="w-6 h-6 text-white" />
                  <span className="bg-gradient-to-r from-[#5C27FE] to-[#AE48FF] bg-clip-text text-transparent font-semibold">AI STUDIO</span>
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