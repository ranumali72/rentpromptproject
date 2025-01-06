"use client"
import Link from "next/link";
import { Icons } from "@/components/Icons";
import Container from "@/components/ui/container";
import { Button } from "@/components/ui/button";

// import { cookies } from "next/headers";

import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ChevronRight, Menu, Search, X } from "lucide-react";
import NavIteams from "./NavItems";
import ProfileSidebar from "./ProfileSidebar";
import BlogSidebar from "./BlogSidebar";
import { spacelists } from "@/app/(mainapp)/(profile)/data/spacelists";
import SearchWrapper from "./SearchWrapper";

import { getServerSideUser } from "../lib/payload-utils";

import UserBalance from "./UserBalance";
const arr = [
  { name: "bounties", path: "/bounties" },
  { name: "bounty term & cond.", path: "/bountytandc" },
  // { name: "events", path: "/events" },
  { name: "terms and conditions", path: "/termsandconditions" },
  { name: "purchases", path: "/purchases" },
  { name: "community", path: "/community" },
  { name: "promptthons", path: "/community" },
  { name: "explore", path: "/explore" },
  { name: "generate", path: "/generate" },
  { name: "3d", path: "/explore" },
  { name: "threed", path: "/explore" },
  { name: "code", path: "/explore" },
  { name: "llms", path: "/explore" },
  { name: "text", path: "/explore" },
  { name: "images", path: "/explore" },
  { name: "music", path: "/explore" },
  { name: "videos", path: "/explore" },
  { name: "profile", path: "/profile" },
  { name: "dashboard", path: "/sell" },
  { name: "ai-apps", path: "/ai-apps" },
  { name: "rentspace", path: "/ai-apps" },
  { name: "spaces", path: "/generate" },
  { name: "academy", path: "/academy" },
  { name: "blogs", path: "/blog" },
  { name: "pricing", path: "/pricing" },
  { name: "services", path: "/services" },
  { name: "home", path: "/" },
  { name: "contact", path: "/services" },
  { name: "privacy policy", path: "/privacypolicy" },
  { name: "refund policy", path: "/refundpolicy" },
  { name: "image generation", path: "/generate/imgen" },
  { name: "discussion", path: "/community" },
  { name: "payout", path: "/payout" },
];

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AccountDropdown4 from "./ui/header/profilenav";
import Image from "next/image";

const Navbar = (user) => {
  const [showLayers, setShowLayers] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hoveredButton, setHoveredButton] = useState(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [tags, setTags] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/category?limit=9');
        const data = await response.json();
        setCategories(data.docs);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching categories:', error);
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await fetch('/api/tags');
        const data = await response.json();
        setTags(data.docs);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching categories:', error);
        setLoading(false);
      }
    };

    fetchTags();
  }, []);

  const handleScroll = () => {
    if (typeof window !== "undefined") {
      const currentScrollY = window.scrollY;
  
      // Check if the current scroll position is less than 60px
      if (currentScrollY < 60) {
        setShowLayers(true);
      } else {
        // Compare with the last scroll position to determine show/hide
        setShowLayers(currentScrollY < lastScrollY);
      }
  
      setLastScrollY(currentScrollY);
    }
  };
  
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.addEventListener("scroll", handleScroll);
      return () => {
        window.removeEventListener("scroll", handleScroll);
      };
    }
  }, [lastScrollY]);

  const handleMenuClick = () => {
    setMenuOpen(true);
    setSearchOpen(false); // Close search if open
  };
  const handleSearchClick = () => {
    setSearchOpen(true);
    setMenuOpen(false); // Close menu if open
  };

  const overlayVariants = {
    initial: { height: 0 },
    animate: { height: "100vh" }, // Expand to full screen
    exit: { height: 0 }, // Collapse back
  };
  const dropVariants = {
    initial: { height: 0 },
    animate: { height: "50vh" }, // Expand to full screen
    exit: { height: 0 }, // Collapse back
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
      document.body.style.overflow = "auto"; // Reset on cleanup
    };
  }, [menuOpen, searchOpen]);

  return (
    <header className="fixed top-0 left-0 w-full z-50">
      {/* Main Navbar */}
      <div
        className={`${
          showLayers ? "md:py-6" : "md:py-4"
        } bg-indigo-800 py-4 text-white border-b border-gray-800 z-50 relative transition-all duration-300`}
      >
        <div className="container mx-auto flex justify-between items-center px-4">
          <div className="flex flex-row gap-1 items-center">
            {/* Menu Icon / Close X */}
          {!menuOpen && (
            <Menu
              className="text-2xl cursor-pointer"
              onClick={handleMenuClick}
            />
          )}
          {menuOpen && (
            <X
              className="text-3xl cursor-pointer"
              onClick={() => setMenuOpen(false)}
            />
          )}
          <div className="flex bg-white/[0.2] pl-1 pr-2 rounded-xl py-1">
          <div className="flex -rotate-45">
                        <div className=" motion-preset-stretch motion-duration-2000">
                        <Image
                        src="./img/coin-png.png"
                        width={24}
                        height={24}
                        alt="Coin"
                        />
                        </div>
                      </div>
                      <h1>99</h1>
          </div>
          </div>

            <Link href="/" className="flex md:mx-6 lg:ml-0">
                <Icons.betalogo className={`${
              showLayers ? "h-10" : "h-8"
            } font-bold transition-all max-sm:h-6 duration-300 fill-primary w-auto`} />
            {/* <Icons.betalogo className={`${
              showLayers ? "h-10" : "h-8"
            } hidden md:block font-bold transition-all max-sm:h-7 duration-300 fill-primary w-auto`} />
                             <Icons.logo className="md:hidden h-8 w-auto fill-primary" /> */}
              </Link>

          {/* Search Icon / Close X */}
          
          <div className="flex justify-end items-center">
          {/* <div>
          {user?.id ? (
                  <>
                    <Link
                      href="/pricing"
                      className="text-sm focus:text-muted-foreground font-medium transition-colors"
                    >
                      <button>Pricing</button>
                    </Link>
                    <UserBalance user={user}/>
                  </>
                ) : (
                  <Link
                    href="/pricing"
                    className="text-sm focus:text-muted-foreground font-medium transition-colors"
                  >
                    <button>Pricing</button>
                  </Link>
                )}
          </div> */}
          <div>
          {!searchOpen && (
            <Search
              className="text-2xl cursor-pointer text-white"
              onClick={handleSearchClick}
            />
          )}
          {searchOpen && (
            <X
              className="text-3xl cursor-pointer"
              onClick={() => setSearchOpen(false)}
            />
          )}
          </div>
          <AccountDropdown4/>
          {/* <NavIteams user={user}/> */}
          </div>
        </div>
      </div>

      {/* Animated second layer */}
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: showLayers ? 0 : -80 }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
        className="hidden md:block bg-indigo-800 text-white py-2 z-40 w-full border-b border-gray-800 border-opacity-70"
      >
        <div className="container mx-auto flex justify-around">
          <nav className="flex gap-3">
            <Link
              href="/community/"
              className="text-sm font-bold hover:text-muted-foreground transition-colors"
            >
              <button>COMMUNITY</button>
            </Link>
            <Link
              href="/aboutus"
              className="text-sm font-bold hover:text-muted-foreground transition-colors"
            >
              <button>ABOUT US</button>
            </Link>
            <Link
              href="/ai-apps"
              className="text-sm font-bold hover:text-muted-foreground transition-colors"
            >
              <button>AI APPS</button>
            </Link>
            <Link
              href="/explore"
              className="text-sm font-bold hover:text-muted-foreground transition-colors"
            >
              <button>EXPLORE</button>
            </Link>
            <Link
              href="/generate"
              className="text-sm font-bold hover:text-muted-foreground transition-colors"
            >
              <button className="bg-gradient-to-r from-amber-500 to-pink-500 bg-clip-text text-transparent">GENERATE</button>
            </Link>
            <Link
              href="/bounties"
              className="text-sm font-bold hover:text-muted-foreground transition-colors"
            >
              <button>BOUNTY</button>
            </Link>
            <Link
              href="/blog"
              className="text-sm font-bold hover:text-muted-foreground transition-colors"
            >
              <button>BLOGS</button>
            </Link>
            <Link
              href="/academy"
              className="text-sm font-bold hover:text-muted-foreground transition-colors"
            >
              <button>ACADEMY</button>
            </Link>
          </nav>
        </div>
      </motion.div>

      {/* Animated third layer */}
<motion.div
  initial={{ y: 0 }}
  animate={{ y: showLayers ? 0 : -160 }}
  transition={{ duration: 0.4, ease: "easeInOut" }}
  className="hidden md:block bg-indigo-800 text-white border-b border-gray-800 border-opacity-40 z-40 w-full relative"
>
  <div className="container mx-auto flex justify-around w-full">
    <div className="flex gap-3">
      {/* Categories Dropdown */}
      <div
        className="py-2"
        onMouseEnter={() => setHoveredButton(1)}
        onMouseLeave={() => setHoveredButton(null)}
      >
        <button className="text-sm font-bold hover:text-muted-foreground transition-colors">
          CATEGORIES
        </button>
        {hoveredButton === 1 && (
          <motion.div
            variants={dropVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2 }}
            className="absolute left-0 w-screen h-[50vh] bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-md p-4"
            style={{ top: "100%" }}
          >
            <div className="w-1/2 flex flex-col justify-center items-center">
              {categories?.map((category) => (
                <a
                  key={category.id}
                  href="#0"
                  className="flex w-2/6 items-center justify-between px-4 py-2 text-sm font-medium text-dark hover:bg-black/[0.1] dark:text-white dark:hover:bg-white/5 rounded-lg"
                >
                  {category.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Tags Dropdown */}
      <div
        className="py-2"
        onMouseEnter={() => setHoveredButton(2)}
        onMouseLeave={() => setHoveredButton(null)}
      >
        <button className="text-sm font-bold hover:text-muted-foreground transition-colors">
          TAGS
        </button>
        {hoveredButton === 2 && (
          <motion.div
            variants={dropVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2 }}
            className="absolute left-0 w-screen h-[50vh] bg-gradient-to-r from-pink-500 to-purple-500 text-white shadow-md p-4"
            style={{ top: "100%" }}
          >
            <div className="w-1/2 flex flex-col justify-center items-center">
              {tags?.map((tag) => (
                <a
                  key={tag.id}
                  href="#0"
                  className="flex w-2/6 items-center justify-between px-4 py-2 text-sm font-medium text-dark hover:bg-black/[0.1] dark:text-white dark:hover:bg-white/5 rounded-lg"
                >
                  {tag.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  </div>
</motion.div>


      {/* Fullscreen Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            variants={overlayVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.1 }}
            className={`fixed ${
              showLayers ? "md:top-[80px]" : "top-[60px]"
            } left-0 w-full bg-gray-900 text-white z-50`}
          >
            <ul className="text-lg space-y-6">
              <li>Quick Link 1</li>
              <li>Quick Link 2</li>
              <li>Quick Link 3</li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            variants={overlayVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.1 }}
            className={`fixed ${
              showLayers ? "md:top-[80px]" : "top-[60px]"
            } left-0 w-full bg-gray-900 text-white z-50`}
          >
            <div className="px-4 w-full justify-self-center mt-6 md:w-1/2 max-md:max-w-96">
             <SearchWrapper suggestions={arr} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;









// const Header = async ({user}) => {
//   // const nextCookies = cookies();
//   // const { user } = await getServerSideUser(nextCookies);
//   let coinBalance = user?.coinBalance ?? 0;

//   return (
//     <header className="sm:flex sm:justify-between pt-1 px-4 z-50 border-b border-b-mut mt-14">
//       <div className="px-4 sm:px-6 lg:px-8 flex h-16 z-50 items-center justify-between w-full fixed top-0 left-0 right-0 bg-black/[0.4] p-2 backdrop-blur-md">
//         <Container>
//           <div className="flex flex-row justify-between">
//             <div className="flex items-center">
//               <Sheet>
//                 <SheetTrigger>
//                   <Menu className="h-6 lg:hidden w-6" />
//                 </SheetTrigger>
//                 <SheetContent side="left" className="w-[300px] sm:w-[400px]">
//                   <SheetClose asChild>
//                     <Link href="/" className="flex">
//                       <Icons.betalogo className="h-8 w-auto fill-primary" />
//                       {/* <h1 className="text-xl ml-2 italic font-semibold">
//                         RENTPROMPTS
//                       </h1> */}
//                     </Link>
//                   </SheetClose>
//                   <div className="mt-4">
//                     <SearchWrapper suggestions={arr} />
//                   </div>
//                   <nav className="mt-4 mb-2">
//                     <SheetClose asChild>
//                       <Link
//                         href="/community"
//                         className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
//                       >
//                         <Icons.communtiy />
//                         Community
//                       </Link>
//                     </SheetClose>
//                     <SheetClose asChild>
//                       <Link
//                         href="/services"
//                         className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
//                       >
//                         <Icons.serviceicon />
//                         Services
//                       </Link>
//                     </SheetClose>
//                     <SheetClose asChild>
//                       <Link
//                         href="/explore"
//                         className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
//                       >
//                         <Icons.exploreicon />
//                         Explore
//                       </Link>
//                     </SheetClose>
//                     <SheetClose asChild>
//                       <Link
//                         href="/generate"
//                         className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
//                       >
//                         <Icons.generateicon />
//                         Generate
//                       </Link>
//                     </SheetClose>
//                     <SheetClose asChild>
//                       <Link
//                         href="/ai-apps"
//                         className="font-bold hover:bg-secondary/80  rounded-md text-base py-2 px-4 flex flex-row gap-4"
//                       >
//                         <Icons.renticon />
//                         AI-Apps
//                       </Link>
//                     </SheetClose>
//                     <SheetClose asChild>
//                       <Link
//                         href="/pricing"
//                         className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
//                       >
//                         <Icons.pricingicon />
//                         Pricing
//                       </Link>
//                     </SheetClose>
//                     <SheetClose asChild>
//                       <Link
//                         href="/bounties"
//                         className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
//                       >
//                         <Icons.bountyicon />
//                         Bounty
//                       </Link>
//                     </SheetClose>
//                     <SheetClose asChild>
//                       <Link
//                         href="/blog"
//                         className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
//                       >
//                         <Icons.blogicon />
//                         Blog
//                       </Link>
//                     </SheetClose>
//                     <SheetClose asChild>
//                       <Link
//                         href="/academy"
//                         className="font-bold hover:bg-secondary/80 rounded-md text-base py-2 px-4 flex flex-row gap-4"
//                       >
//                         <Icons.academyicon />
//                         Academy
//                       </Link>
//                     </SheetClose>
//                   </nav>
//                   <div>
//                     <ProfileSidebar
//                       playlists={spacelists}
//                       className="bg-card"
//                     />
//                     {/* <BlogSidebar className="bg-card" /> */}
//                   </div>
//                 </SheetContent>
//               </Sheet>
//               <Link href="/" className="flex ml-4 md:mx-6 lg:ml-0">
//                 <Icons.betalogo className="hidden lg:block h-8 w-auto fill-primary" />
//                 <Icons.logo className="lg:hidden h-8 w-auto fill-primary" />
//                 {/* <h1 className="text-xl ml-2 italic font-semibold hidden lg:block">
//                   RENTPROMPTS
//                 </h1> */}
//               </Link>
//             </div>
//             <div className="hidden md:block w-full justify-center mx-6 max-w-96">
//               <SearchWrapper suggestions={arr} />
//             </div>
//             <div className="flex items-center">
//               <nav className="items-center gap-1 lg:gap-1 hidden lg:flex">
//                 <Link
//                   href="/community/"
//                   className="text-base focus:text-muted-foreground font-medium transition-colors"
//                 >
//                   <Button variant="ghost">Community</Button>
//                 </Link>
//                 <Link
//                   href="/services"
//                   className="text-base focus:text-muted-foreground font-medium transition-colors"
//                 >
//                   <Button variant="ghost">Services</Button>
//                 </Link>
//                 {user?.id ? (
//                   <>
//                     <Link
//                       href="/pricing"
//                       className="text-base focus:text-muted-foreground font-medium transition-colors"
//                     >
//                       <Button variant="ghost">Pricing</Button>
//                     </Link>
//                     {/* <UserBalance user={user}/> */}
//                   </>
//                 ) : (
//                   <Link
//                     href="/pricing"
//                     className="text-base focus:text-muted-foreground font-medium transition-colors"
//                   >
//                     <Button variant="ghost">Pricing</Button>
//                   </Link>
//                 )}
//               </nav>
//               <NavIteams user={user}/>
//               {user?.id && <UserBalance user={user} />}
//             </div>
//           </div>
//         </Container>
//       </div>
//     </header>
//   );
// };

// export default Header;
