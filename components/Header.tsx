// All imports stay unchanged
"use client";
import Link from "next/link";
import { Icons } from "@/components/Icons";
import { Globe, LayoutDashboard, Menu, Search, X, Home, BarChart3, FolderOpen } from "lucide-react";
import SearchWrapper from "./SearchWrapper";
import UserBalance from "./UserBalance";
import { FaExternalLinkAlt } from 'react-icons/fa';
import { HiOutlineCpuChip } from "react-icons/hi2";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AccountDropdown4 from "./ui/header/profilenav";
import ShinnyButton from "./ui/ShinnyButton";
import { usePathname, useRouter } from "next/navigation";
import StaticUserBalance from "./ui/header/staticpricing";
import NavLoginButtonWrapper from "@/components/NavLoginButtonWrapper";

// Static data
const arr = [ /* unchanged routes list */ ];

const Navbar = ({ user }) => {
  const router = useRouter();
  const pathname = usePathname();

  const [showLayers, setShowLayers] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const coinBalance = user?.coinBalance ?? 0;

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/category?limit=0`);
        const data = await response.json();
        setCategories(data.docs);
      } catch (error) {
        console.error("Error fetching categories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Scroll-based navbar visibility
  const handleScroll = () => {
    if (typeof window !== "undefined") {
      const currentScrollY = window.scrollY;
      setShowLayers(currentScrollY < 60 || currentScrollY < lastScrollY);
      setLastScrollY(currentScrollY);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }
  }, [lastScrollY]);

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
<header className="fixed top-0 left-0 w-full z-50 bg-[hsl(var(--background))] backdrop-blur-md">
  <div
    className={`${
      showLayers ? "md:py-4 py-3" : "md:py-3 py-2"
    } px-2 sm:px-4 md:px-6
    bg-[hsl(var(--background))]/95 text-[hsl(var(--foreground))]
    border-b border-[hsl(var(--border))]
    relative transition-all duration-300
    rounded-b-[var(--radius)] w-full`}
  >





{/* Right side - Desktop & Mobile combined */}
<div className="flex items-center justify-between px-2 sm:px-4 w-full min-h-[56px] sm:min-h-[64px]">
  <div className="flex justify-between items-center w-full">
    {/* Left: Logo */}
    <Link href="/" className="flex items-center betalogo min-h-[40px] flex-shrink-0">

      <Icons.betalogo className={`${showLayers ? "h-8 sm:h-10" : "h-6 sm:h-8"} hidden md:block font-bold transition-all duration-300 fill-primary w-auto mt-2`} />
      <Icons.logo className="md:hidden h-6 sm:h-8 w-auto text-[hsl(var(--foreground))] fill-[hsl(var(--foreground))]" />


    </Link>

    {/* Right: Search + Menu on mobile, Search + AI Studio + Profile on desktop */}
    <div className="flex items-center gap-2 sm:gap-4">
      {/* Mobile Only */}
      <div className="flex items-center gap-3 lg:hidden">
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
              <Link href="https://rentprompts.ai" target="_blank" rel="noopener noreferrer" className="flex items-center z-10">
                <span className="z-10">AI Studio</span>
              </Link>
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent
                opacity-0 group-hover:opacity-100 transition-opacity duration-500
                blur-sm animate-shimmer pointer-events-none" />
            </button>
            <AccountDropdown4 user={user} />
          </div>
        ) : (
          <div className="min-w-[64px]">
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
      <div className="hidden lg:flex items-center gap-4">
        {!searchOpen ? (
          <Search className="text-2xl cursor-pointer searchanything" onClick={() => { setSearchOpen(true); setMenuOpen(false); }} />
        ) : (
          <X className="text-3xl cursor-pointer" onClick={() => setSearchOpen(false)} />
        )}

        {/* AI Studio Button */}
        <button className="hidden lg:flex items-center justify-center gap-2
          bg-gradient-to-r from-primary to-secondary text-primary-foreground
          font-semibold text-xs lg:text-sm px-2 lg:px-3 h-8 lg:h-9 rounded-[var(--radius)]
          border border-border transition-all duration-200 hover:brightness-110 relative overflow-hidden">
          <Link href="https://rentprompts.ai" target="_blank" rel="noopener noreferrer" className="flex items-center z-10">
            <span className="z-10">AI Studio</span>
          </Link>
          <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent
            opacity-0 group-hover:opacity-100 transition-opacity duration-500
            blur-sm animate-shimmer pointer-events-none" />
        </button>

        {/* Profile + Balance Pill */}
        <div className="flex items-center bg-white/10 px-2 lg:px-3 py-1 lg:py-1.5 rounded-full gap-1 lg:gap-2 backdrop-blur-md border border-white/20">
          <AccountDropdown4 user={user} />
          {user?.id ? <UserBalance user={user} /> : <StaticUserBalance />}
        </div>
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
          className={`fixed ${showLayers ? "md:top-[80px]" : "top-[60px]"} left-0 w-full bg-[hsl(var(--card))] text-[hsl(var(--foreground))] z-50 overflow-y-auto whitespace-nowrap no-scrollbar`}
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
              <li>
                <Link href="/dashboard/my-assets" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                  <FolderOpen />
                  MY ASSETS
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
                <Link href="/bounties" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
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
                <Link href="/academy" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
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
                <Link href="/aboutus" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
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
          className={`fixed ${showLayers ? "md:top-[80px]" : "top-[60px]"} left-0 w-full bg-[hsl(var(--card))] text-[hsl(var(--foreground))] z-50`}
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
