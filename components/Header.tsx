// All imports stay unchanged
"use client";
import Link from "next/link";
import { Icons } from "@/components/Icons";
import { Globe, LayoutDashboard, Menu, Search, X } from "lucide-react";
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
        const response = await fetch("/api/category?limit=0");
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
<header className="fixed top-0 left-0 w-full z-50">
<div
  className={`${
    showLayers ? "md:py-4" : "md:py-3"
  } bg-[hsl(var(--background)/1)] text-[hsl(var(--foreground))] border-b border-[hsl(var(--border))] 
  z-50 relative transition-all duration-300 rounded-b-[var(--radius)]`}
>





    <div className="container mx-auto flex justify-between items-center px-4 w-full">
      {/* Left side - Logo + mobile menu */}
      <div className="flex items-center gap-3">
        {!menuOpen ? (
          <Menu className="md:hidden text-2xl cursor-pointer" onClick={() => setMenuOpen(true)} />
        ) : (
          <X className="md:hidden text-3xl cursor-pointer" onClick={() => setMenuOpen(false)} />
        )}

        <Link href="/" className="flex items-center betalogo">
          <Icons.betalogo className={`${showLayers ? "h-10" : "h-8"} hidden md:block font-bold transition-all max-sm:h-7 duration-300 fill-primary w-auto mt-2`} />
          <Icons.logo className="md:hidden h-8 w-auto fill-primary" />
        </Link>
      </div>

      {/* Right side - Search, AI Studio, Profile+Balance */}
      <div className="flex items-center gap-4">
        {!searchOpen ? (
          <Search className="text-2xl cursor-pointer searchanything" onClick={() => { setSearchOpen(true); setMenuOpen(false); }} />
        ) : (
          <X className="text-3xl cursor-pointer" onClick={() => setSearchOpen(false)} />
        )}

<button className="hidden sm:flex items-center justify-center gap-2
  bg-gradient-to-r from-primary to-secondary text-primary-foreground
  font-semibold text-sm px-3 h-9 rounded-[var(--radius)]
  border border-border transition-all duration-200 hover:brightness-110 relative overflow-hidden">
  
  <Link href="https://rentprompts.ai" target="_blank" rel="noopener noreferrer" className="flex items-center z-10">
    <span className="z-10">AI Studio</span>
  </Link>

  {/* Optional shimmer (toned down) */}
  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent 
    opacity-0 group-hover:opacity-100 transition-opacity duration-500 
    blur-sm animate-shimmer pointer-events-none" />
</button>




        {/* Profile + Balance pill */}
        <div className="flex items-center bg-white/10 px-3 py-1.5 rounded-full gap-2 backdrop-blur-md border border-white/20">
          <AccountDropdown4 user={user} />
          {user?.id ? <UserBalance user={user} /> : <StaticUserBalance />}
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
            {/* unchanged menu links */}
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
