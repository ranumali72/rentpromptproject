"use client"
import React, { useState, useEffect, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';
import Link from 'next/link';

const SecondaryNav: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(true);
  const prevScrollPosRef = useRef<number>(0);
  const controls = useAnimation();

  const handleScroll = () => {
    const currentScrollPos = window.pageYOffset;
    const isVisible = prevScrollPosRef.current > currentScrollPos || currentScrollPos < 10;

    // Update visibility state only if it has changed
    if (isVisible !== visible) {
      setVisible(isVisible);
    }

    // Update the previous scroll position reference without causing a re-render
    prevScrollPosRef.current = currentScrollPos;
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [visible]); // Only include `visible` to control state changes

  useEffect(() => {
    // Animate the visibility changes
    if (visible) {
      controls.start({ opacity: 1, y: 0 });
    } else {
      controls.start({ opacity: 0, y: -100 });
    }
  }, [visible, controls]);

  return (
    <motion.div
      className="hidden md:grid justify-self-center items-center fixed top-16 left-0 right-0 z-40"
      initial={{ opacity: 1, y: 0 }}
      animate={controls}
    >
      <nav className="flex justify-self-center gap-x-6 bg-black/[0.2] p-2 backdrop-blur-md rounded-full my-2 py-3 px-6 w-fit shadow-2xl">
        <Link className="px-3 py-2 inline-flex items-center text-sm text-white-500 shadow rounded-xl cursor-pointer hover:shadow-xl transition-shadow duration-300 ease-in-out bg-[#ffffff04] hover:bg-[#ffffff12]" href="/">
          Home
        </Link>
        <Link className="px-3 py-2 inline-flex items-center text-sm text-white-500 shadow rounded-xl cursor-pointer hover:shadow-xl transition-shadow duration-300 ease-in-out bg-[#ffffff04] hover:bg-[#ffffff12]" href="/ai-apps">
          AI Apps
        </Link>
        <Link className="px-3 py-2 inline-flex items-center text-sm text-white-500 bg-[#ffffff04] shadow rounded-xl cursor-pointer hover:shadow-xl transition-shadow duration-300 ease-in-out hover:bg-[#ffffff12]" href="/explore">
          Explore
        </Link>
        <Link className="px-3 py-2 inline-flex items-center text-sm text-white-500 shadow rounded-xl cursor-pointer hover:shadow-xl transition-shadow duration-300 ease-in-out bg-[#ffffff04] hover:bg-[#ffffff12]" href="/generate">
          Generate
        </Link>
        <Link className="px-3 py-2 inline-flex items-center text-sm text-white-500 shadow rounded-xl cursor-pointer hover:shadow-xl transition-shadow duration-300 ease-in-out bg-[#ffffff04] hover:bg-[#ffffff12]" href="/bounties">
          Bounty
        </Link>
        <Link className="px-3 py-2 inline-flex items-center text-sm text-white-500 shadow rounded-xl cursor-pointer hover:shadow-xl transition-shadow duration-300 ease-in-out bg-[#ffffff04] hover:bg-[#ffffff12]" href="/blog">
          Blogs
        </Link>
        <Link className="px-3 py-2 inline-flex items-center text-sm text-white-500 shadow rounded-xl cursor-pointer hover:shadow-lg transition-shadow duration-300 ease-in-out bg-[#ffffff04] hover:bg-[#ffffff12]" href="/academy">
          Academy
        </Link>
        <Link className="px-3 py-2 inline-flex items-center text-sm text-white-500 shadow rounded-xl cursor-pointer hover:shadow-xl transition-shadow duration-300 ease-in-out bg-[#ffffff04] hover:bg-[#ffffff12]" href="/aboutus">
          About Us
        </Link>
      </nav>
    </motion.div>
  );
};

export default SecondaryNav;
