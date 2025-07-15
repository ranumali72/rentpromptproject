"use client";
import Link from "next/link";
import { Icons } from "@/components/Icons";
import { ChevronDown, Globe, LayoutDashboard, Menu, Search, X } from "lucide-react";
import SearchWrapper from "./SearchWrapper";
import UserBalance from "./UserBalance";
import { HiOutlineCpuChip } from "react-icons/hi2";

// ... (your existing array remains the same)

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AccountDropdown4 from "./ui/header/profilenav";
import { usePathname, useRouter } from "next/navigation";
import StaticUserBalance from "./ui/header/staticpricing";

interface User {
  id?: string;
  coinBalance?: number;
}

const Navbar = ({ user }: { user?: User }) => {
  const router = useRouter();
  const [showLayers, setShowLayers] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [aiStudioOpen, setAiStudioOpen] = useState(false);
  const aiStudioRef = useRef(null);

  const pathname = usePathname();

  // ... (your existing useEffect hooks)

  // ADDED BACK THE MISSING FUNCTIONS
  const handleMenuClick = () => {
    setMenuOpen(true);
    setSearchOpen(false);
  };
  
  const handleSearchClick = () => {
    setSearchOpen(true);
    setMenuOpen(false);
  };

  const toggleBodyScroll = () => {
    if (menuOpen || searchOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  };

  useEffect(() => {
    toggleBodyScroll();
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [menuOpen, searchOpen]);

  return (
<header className="fixed top-0 left-0 w-full z-50">
  {/* Main Navbar */}
  <div
    className={`${
      showLayers ? "md:py-4" : "md:py-3"
    } bg-default text-foreground border-b border-border z-50 relative transition-all duration-300 rounded-b-lg`}
  >
    <div className="container mx-auto flex items-center justify-between px-4 w-full">
      {/* Left: Logo */}
      <div className="flex items-center">
        <Link prefetch={true} href="/" className="betalogo">
          <Icons.betalogo
            className={`${showLayers ? "h-10" : "h-8"} font-bold transition-all duration-300 fill-primary w-auto`}
          />
        </Link>
      </div>

      {/* Right side: Search, Profile, Balance, AI Studio, Mobile Icons */}
<div className="flex items-center space-x-4">
  {/* Desktop Search (shorter, on right) */}
<div className="hidden md:block max-w-xs">
  <div className="relative w-full">
    <input
      type="text"
      placeholder="Search..."
      className="w-full px-4 py-2 rounded-lg bg-transparent border border-border text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
    />
    <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
  </div>
</div>


  {/* AI Studio moved here before profile+balance */}
  <div className="hidden md:block relative" ref={aiStudioRef}>
    <button
      onClick={() => setAiStudioOpen(!aiStudioOpen)}
      className="flex items-center bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-1.5 px-3 rounded-lg border border-border transition-colors"
    >
      AI Studio
      <ChevronDown className="ml-1 h-4 w-4" />
    </button>

    {aiStudioOpen && (
      <div className="absolute top-full left-0 mt-1 w-48 bg-card text-card-foreground rounded-lg shadow-lg z-50 border border-border">
        <Link
          href="https://rentprompts.ai"
          className="block px-4 py-2 hover:bg-muted"
          target="_blank"
          rel="noopener noreferrer"
        >
          RentPrompts AI
        </Link>
        <Link href="/ai-apps" className="block px-4 py-2 hover:bg-muted">
          AI Apps
        </Link>
      </div>
    )}
  </div>

  {/* Profile + Balance inside pill-style container */}
  <div className="flex items-center bg-secondary text-secondary-foreground rounded-full px-3 py-1.5 border border-border space-x-3">
    <div className="checkprofile">
      <AccountDropdown4 user={user} />
    </div>
    <div>
      {user?.id ? <UserBalance /> : <StaticUserBalance />}
    </div>
  </div>

  {/* Mobile Search Icon */}
  <div className="md:hidden">
    {!searchOpen ? (
      <Search
        className="text-2xl cursor-pointer text-foreground"
        onClick={handleSearchClick}
      />
    ) : (
      <X
        className="text-3xl cursor-pointer text-foreground"
        onClick={() => setSearchOpen(false)}
      />
    )}
  </div>

  {/* Mobile Menu Icon */}
  <div className="md:hidden">
    {!menuOpen ? (
      <Menu
        className="text-2xl cursor-pointer text-foreground"
        onClick={handleMenuClick}
      />
    ) : (
      <X
        className="text-3xl cursor-pointer text-foreground"
        onClick={() => setMenuOpen(false)}
      />
    )}
  </div>
</div>

    </div>
  </div>

  {/* Mobile Search Overlay */}
  <AnimatePresence>
    {searchOpen && (
      <motion.div
        initial={{ height: 0 }}
        animate={{ height: "100vh" }}
        exit={{ height: 0 }}
        transition={{ duration: 0.1 }}
        className={`fixed ${
          showLayers ? "md:top-[80px]" : "top-[60px]"
        } left-0 w-full bg-card text-card-foreground z-50`}
      >
        <div className="px-4 w-full mt-6">
          {/* Same updated search box */}
          <div className="relative flex items-center bg-[#0f0b1e] border border-[#1e1b2f] rounded-full px-4 py-1.5 text-sm text-muted-foreground">
            <Search className="mr-2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search Docs"
              className="bg-transparent focus:outline-none text-sm placeholder:text-muted-foreground w-full"
            />
            <kbd className="ml-3 text-xs text-white bg-[#1e1b2f] px-2 py-0.5 rounded-md border border-[#2a263d]">
              CTRL K
            </kbd>
          </div>
        </div>
      </motion.div>
    )}
  </AnimatePresence>

  {/* Mobile Menu Overlay */}
  <AnimatePresence>
    {menuOpen && (
      <motion.div
        initial={{ height: 0 }}
        animate={{ height: "100vh" }}
        exit={{ height: 0 }}
        transition={{ duration: 0.1 }}
        className={`fixed ${
          showLayers ? "md:top-[80px]" : "top-[60px]"
        } left-0 w-full bg-card text-card-foreground z-50 overflow-y-auto whitespace-nowrap no-scrollbar`}
      >
        <div className="flex justify-between items-center p-4 border-b border-border">
          <div className="bg-accent text-accent-foreground rounded-lg px-3 py-1.5 border border-border">
            {user?.id ? <UserBalance /> : <StaticUserBalance />}
          </div>
          <X
            className="text-3xl cursor-pointer text-foreground"
            onClick={() => setMenuOpen(false)}
          />
        </div>

        <ul className="text-lg space-y-6 px-4 py-6 mb-10">
          <li>
            <Link prefetch={true} href="/dashboard" className="flex gap-2 items-center hover:bg-muted rounded-lg px-3 py-2 transition-colors">
              <LayoutDashboard className="text-primary" />
              SELL
            </Link>
          </li>
          <li>
            <Link prefetch={true}
              href="/community/"
              onClick={() => setMenuOpen(false)}
              className="flex gap-2 items-center hover:bg-muted rounded-lg px-3 py-2 transition-colors"
            >
              <Icons.communtiy className="text-primary" />
              COMMUNITY
            </Link>
          </li>
          <li>
            <Link prefetch={true}
              href="/bounties"
              onClick={() => setMenuOpen(false)}
              className="flex gap-2 items-center hover:bg-muted rounded-lg px-3 py-2 transition-colors"
            >
              <Icons.bountyicon className="text-primary" />
              BOUNTY
            </Link>
          </li>
          <li>
            <Link
              href="https://rentprompts.ai"
              onClick={() => setMenuOpen(false)}
              className="flex gap-2 items-center hover:bg-muted rounded-lg px-3 py-2 transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <HiOutlineCpuChip className="w-6 h-6 text-primary" />
              <span className="bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--neo))] bg-clip-text text-transparent font-semibold">
                AI STUDIO
              </span>
            </Link>
          </li>
          <li>
            <Link prefetch={true}
              href="/ai-apps"
              onClick={() => setMenuOpen(false)}
              className="flex gap-2 items-center hover:bg-muted rounded-lg px-3 py-2 transition-colors"
            >
              <Icons.renticon className="text-primary" />
              <span className="bg-gradient-to-r from-[hsl(var(--accent))] to-[hsl(var(--destructive))] bg-clip-text text-transparent">
                AI APPS
              </span>
            </Link>
          </li>
        </ul>
      </motion.div>
    )}
  </AnimatePresence>
</header>

  );
};

export default Navbar;