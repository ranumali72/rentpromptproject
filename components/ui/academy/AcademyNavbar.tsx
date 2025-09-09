"use client";

import Link from "next/link";
import { Icons } from "@/components/Icons"; // adjust import if needed

export default function AcademyNavbar() {
  return (
    <nav
      className="fixed top-6 left-1/2 transform -translate-x-1/2
                 bg-muted backdrop-blur-md border border-gray-800
                 rounded-2xl px-6 py-4 z-50 
                 w-[1180px] max-w-[90%]"
    >
      <div className="flex items-center justify-between text-white font-medium w-full">
        
        {/* Logo */}
        <Link href="/" className="flex items-center betalogo min-h-[40px]">
          <Icons.academylogo
            className={`${
              true ? "h-10" : "h-8"
            } hidden md:block font-bold transition-all max-sm:h-7 duration-300 fill-primary w-auto mt-2`}
          />
          <Icons.logo className="md:hidden h-8 w-auto text-[hsl(var(--foreground))] fill-[hsl(var(--foreground))]" />
        </Link>

        {/* Links */}
        <div className="flex items-center gap-8">
          <Link href="/business" className="hover:text-secondary-foreground">For Business</Link>
          <Link href="/alumni" className="hover:text-secondary-foreground">Alumni</Link>
          <Link href="/newsletter" className="hover:text-secondary-foreground">Newsletter</Link>
          <Link href="/contact" className="hover:text-secondary-foreground">Contact Us</Link>
        </div>

        {/* CTA Button */}
        <a
          href="#courses"
          className="bg-primary hover:bg-secondary-foreground text-black font-semibold px-5 py-2 rounded-full transition shrink-0"
        >
          Explore Courses
        </a>
      </div>
    </nav>
  );
}