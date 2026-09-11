"use client";
import Link from "next/link";
import { Icons } from "@/components/Icons";
import { Globe, Menu, Search, X, Home, BarChart3, FolderOpen, CircleDollarSign, Gamepad2, Trophy, LifeBuoy, Briefcase } from "lucide-react";
import SearchWrapper from "../SearchWrapper";
import { HiOutlineCpuChip } from "react-icons/hi2";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AccountDropdown4 from "./header/profilenav";
import { isFullViewportRoute } from "@/lib/fullViewportRoutes";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import NavLoginButtonWrapper from "./NavLoginButtonWrapper";
import { Button } from "../ui/button";
import { NotificationProvider } from "@/app/context/NotificationContext";
import NotificationBell from "../notification/NotificationBell";
import { useUser } from "@/app/context/UserContext";

const PHRASES = [
  "How do developers earn from Bounties?",
  "Where should creators start selling?",
  "How do I learn with AI Academy?",
  "Which section is best for prompt packs?",
  "How can businesses use AI Apps?",
  "Where can I find automation apps?",
  "How do I publish an AI app?",
  "Where do I manage payouts and assets?",
  "What is the best beginner path here?",
  "How do creators grow with blogs?",
  "Where can I find project work?",
  "How do I compare models here?",
];

// Tunable cadence: type a phrase out, hold it so it's readable, delete it,
// pause briefly on empty, then move on to the next phrase.
const TYPING_SPEED_MS = 130;
const DELETING_SPEED_MS = 45;
const PAUSE_AFTER_TYPED_MS = 1800;
const PAUSE_AFTER_DELETED_MS = 500;

const TypingPlaceholder = () => {
  const [state, setState] = useState({
    text: "",
    isDeleting: false,
    phraseIndex: 0
  });
  const spanRef = React.useRef<HTMLSpanElement>(null);

  // Re-runs after every state change, each time computing and scheduling the
  // ONE next transition. Every phase (typing/holding/deleting/pausing) goes
  // through this same path, so no branch can silently fail to re-arm the loop.
  useEffect(() => {
    const { text, isDeleting, phraseIndex } = state;
    const currentPhrase = PHRASES[phraseIndex];

    let delay: number;
    let nextState: typeof state;

    if (!isDeleting && text === currentPhrase) {
      delay = PAUSE_AFTER_TYPED_MS;
      nextState = { ...state, isDeleting: true };
    } else if (isDeleting && text === "") {
      delay = PAUSE_AFTER_DELETED_MS;
      nextState = {
        text: "",
        isDeleting: false,
        phraseIndex: (phraseIndex + 1) % PHRASES.length
      };
    } else {
      delay = isDeleting ? DELETING_SPEED_MS : TYPING_SPEED_MS;
      nextState = {
        ...state,
        text: isDeleting
          ? currentPhrase.slice(0, text.length - 1)
          : currentPhrase.slice(0, text.length + 1)
      };
    }

    const timeout = setTimeout(() => setState(nextState), delay);
    return () => clearTimeout(timeout);
  }, [state]);

  useEffect(() => {
    if (spanRef.current && spanRef.current.parentElement) {
      const parent = spanRef.current.parentElement;
      parent.scrollLeft = parent.scrollWidth;
    }
  }, [state.text]);

  return (
    <span ref={spanRef} className="text-[#a1a1aa] text-sm max-sm:text-xs font-semibold whitespace-nowrap">
      {state.text}
      <span className="animate-pulse ml-0.5 text-[#a1a1aa]">|</span>
    </span>
  );
};

const ShortcutHint = () => {
  const [os, setOs] = useState<{ symbol: string; text: string }>({ symbol: "Ctrl", text: "K" });

  useEffect(() => {
    const isMac = typeof window !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent);
    if (isMac) {
      setOs({ symbol: "⌘", text: "K" });
    }
  }, []);

  return (
    <div className="hidden sm:flex items-center gap-1 bg-[#1a1a1c] border border-white/5 rounded px-1.5 py-0.5 h-6 shrink-0 ml-1">
      <span className="text-[10px] text-[#71717a] font-medium tracking-tight">
        {os.symbol} {os.text}
      </span>
    </div>
  );
};

const Navbar = ({ user: serverUser }) => {
  const router = useRouter();
  const pathname = usePathname();
  // Compact header: these routes give the rest of the viewport to a single pane,
  // so the taller multi-row variant would overlap it.
  const isAiChat = isFullViewportRoute(pathname);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchParams = useSearchParams();
  const [searchOpen, setSearchOpen] = useState(false);

  // On product / ai-app detail pages a page-specific sticky sub-navbar appears
  // on scroll at `top-0` (desktop). The main nav (higher stacking context) used
  // to cover it. Hide the main nav once the user scrolls past the same threshold
  // the sub-navbar uses (scrollY > 60) so the sub-navbar becomes visible. Only on
  // these detail pages; only on desktop (md+) — on mobile the sub-navbar is a
  // bottom bar, so there is no overlap to resolve.
  const isDetailPage = /^\/(product|ai-apps)\/[^/]+/.test(pathname);
  const [hideOnScroll, setHideOnScroll] = useState(false);

  useEffect(() => {
    if (!isDetailPage) {
      setHideOnScroll(false);
      return;
    }
    const handleScroll = () => setHideOnScroll(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isDetailPage]);

  // Use context user directly. It is seeded with serverUser during SSR, and updates reactively.
  const { user } = useUser();

  // Handle URL-driven search trigger
  useEffect(() => {
    const q = searchParams.get('agent-search');
    if (q) {
      setSearchOpen(true);
      setMenuOpen(false);
    }
  }, [searchParams]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024 && menuOpen) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [menuOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Guard: some synthetic/IME events may have undefined e.key
      if (!e.key) return;

      // 1. Check for Cmd+K (Mac) or Ctrl+K (Other)
      const isK = e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey);
      // 2. Check for "/" if not typing in an input
      const isSlash = e.key === '/' && 
        document.activeElement?.tagName !== 'INPUT' && 
        document.activeElement?.tagName !== 'TEXTAREA';

      if (isK || isSlash) {
        e.preventDefault();
        setSearchOpen(true);
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSearchOpen, setMenuOpen]);

  // Prevent background scroll on overlays
  useEffect(() => {
    if (menuOpen || searchOpen) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
      document.documentElement.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
      document.documentElement.style.overflow = "auto";
    };
  }, [menuOpen, searchOpen]);

  // Navigate on category click
  const handleCategoryClick = (category) => {
    router.push(`/marketplace?category=${category.value}`);
  };

  // Animation variants
  const overlayVariants = {
    initial: { opacity: 0, y: -20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  return (
    <header className={`fixed top-0 left-0 w-full transition-all duration-300 ${searchOpen ? "z-[100]" : "z-50 bg-transparent backdrop-blur-md"} ${hideOnScroll && !searchOpen && !menuOpen ? "md:-translate-y-full md:pointer-events-none" : ""}`}>
      <div
        className="px-4 sm:px-4 md:px-4
    relative transition-all duration-300
    w-full"
      >
        {/* Right side - Desktop & Mobile combined */}
        <div className="flex items-center justify-between w-full min-h-[56px] sm:min-h-[64px]">
          <div className="flex justify-between items-center w-full">
            {/* Left: Logo */}
            <Link href="/" aria-label="RentPrompts — Home" className="flex items-center betalogo min-h-[40px] flex-shrink-0">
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
                    <div 
                      onClick={() => { setSearchOpen(true); setMenuOpen(false); }} 
                      className="flex items-center h-11 border border-input bg-background rounded-md px-3 cursor-pointer hover:bg-accent hover:text-accent-foreground transition-all w-40 min-w-40 sm:w-40 sm:min-w-48 overflow-hidden"
                    >
                      <Search className="h-4 w-4 text-[#a1a1aa] shrink-0" />
                      <div className="flex-1 overflow-x-auto no-scrollbar whitespace-nowrap ml-2">
                        <TypingPlaceholder />
                      </div>
                    </div>
                  ) : null
                )}

                {user?.id ? (
                  <div className="flex items-center gap-3">
                    <Link href="/dashboard">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-10 px-3 text-xs font-semibold"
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
                    <div 
                      onClick={() => { setSearchOpen(true); setMenuOpen(false); }} 
                      className="hidden lg:flex items-center border border-input bg-background rounded-md h-11 px-4 cursor-pointer hover:bg-accent hover:text-accent-foreground transition-all mr-6 w-80 min-w-80 overflow-hidden"
                    >
                      <Search className="h-5 w-5 text-[#a1a1aa] shrink-0" />
                      <div className="flex-1 overflow-x-auto no-scrollbar whitespace-nowrap ml-1">
                        <TypingPlaceholder />
                      </div>
                      <ShortcutHint />
                    </div>
                  ) : null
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
              className={`fixed top-[60px] left-0 w-full h-[calc(100dvh-60px)] bg-[hsl(var(--card))] text-[hsl(var(--foreground))] z-50 overflow-y-auto whitespace-nowrap no-scrollbar`}
            >
              <ul className="text-lg space-y-6 px-4 py-6 mb-10">
                {/* Home - Always visible */}
                <li>
                  <Link href="/" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Home className="w-6 h-6" />
                    HOME
                  </Link>
                </li>

                {/* Dashboard - Only for logged-in users */}
                {user?.id && (
                  <li>
                    <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                      <BarChart3 className="w-6 h-6" />
                      DASHBOARD
                    </Link>
                  </li>
                )}

                  {/* Community - Always visible */}
                <li>
                  <Link href="/community" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Icons.communtiy className="w-6 h-6" />
                    COMMUNITY
                  </Link>
                </li>

                {/* Generate - Always visible */}
                <li>
                  <Link href="/generate" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Icons.generateicon className="w-6 h-6" />
                    GENERATE
                  </Link>
                </li>
                      {/* AI Games - Always visible */}
                <li>
                  <Link href="/ai-games" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Gamepad2 className="w-6 h-6" />
                    AI GAMES
                  </Link>
                </li>
                {/* Marketplace - Always visible */}
                <li>
                  <Link href="/marketplace" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Icons.exploreicon className="w-6 h-6" />
                    MARKETPLACE
                  </Link>
                </li>

                {/* Bounties - Always visible */}
                <li>
                  <Link href="/bounties" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Trophy className="h-6 w-6" />
                    BOUNTIES
                  </Link>
                </li>

                {/* Community - Always visible */}
                {/* <li>
                  <Link href="/community" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Icons.communtiy className="w-6 h-6" />
                    COMMUNITY
                  </Link>
                </li> */}

               {/* AI Games - Always visible */}
                {/* <li>
                  <Link href="/ai-games" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Gamepad2 className="w-6 h-6" />
                    AI GAMES
                  </Link>
                </li> */}
                {/* Academy - Always visible */}
                <li>
                  <Link
                    href="/ai-academy"
                    onClick={() => setMenuOpen(false)}
                    className="flex gap-2 items-center"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Icons.academyicon className="w-6 h-6" />
                    ACADEMY
                  </Link>
                </li>

                {/* My Assets - Only for logged-in users */}
                {user?.id && (
                  <li>
                    <Link href="/dashboard/my-assets" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                      <FolderOpen className="w-6 h-6" />
                      MY ASSETS
                    </Link>
                  </li>
                )}
                    {/* Blogs - Always visible */}
                <li>
                  <Link href="/blog" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <Icons.blogicon className="w-6 h-6" />
                    BLOGS
                  </Link>
                </li>
                {/* Pricing - Always visible */}
                <li>
                  <Link href="/pricing" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <CircleDollarSign className="w-6 h-6" />
                    PRICING
                  </Link>
                </li>



                {/* Support - Always visible */}
                <li>
                  <Link href="/contact-us" onClick={() => setMenuOpen(false)} className="flex gap-2 items-center">
                    <LifeBuoy className="w-6 h-6" />
                    SUPPORT
                  </Link>
                </li>

                {/* Business Page - Always visible */}
                <li>
                  <Link
                    href="/business"
                    onClick={() => setMenuOpen(false)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex gap-2 items-center"
                  >
                    <Briefcase className="w-6 h-6" />
                    BUSINESS
                  </Link>
                </li>

               
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
      {/* Search Overlay - Moved outside inner div to be top-flush on mobile */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            variants={overlayVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-0 h-screen z-[110] pointer-events-auto"
          >
            {/* Backdrop Layer */}
            <div 
              className="absolute inset-0 bg-black/80"
              style={{ backdropFilter: 'blur(40px)', WebkitBackdropFilter: 'blur(40px)' }}
              onClick={() => setSearchOpen(false)}
            />

            {/* Content Layer */}
            <div 
              className="relative w-full flex justify-center pointer-events-none lg:mt-6 mt-0"
            >
              <div className="w-full flex justify-center md:w-1/2 lg:max-w-[763px] max-md:max-w-none pointer-events-auto">
                <SearchWrapper onClose={() => setSearchOpen(false)} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>

  );
};
export default Navbar;