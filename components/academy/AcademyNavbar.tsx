"use client";

import Link from "next/link";
import { useState } from "react";
import { Icons } from "@/components/Icons"; // adjust path

export default function AcademyNavbar() {
  const [open, setOpen] = useState(false);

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
          <Icons.betalogo
            className="h-10 hidden md:block font-bold transition-all max-sm:h-7 duration-300 fill-primary w-auto mt-2"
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

        {/* Explore Courses Button */}
        <button
          onClick={() => setOpen(!open)}
          className="bg-primary hover:bg-secondary-foreground text-black font-semibold px-5 py-2 rounded-full transition shrink-0"
        >
          Explore
        </button>
      </div>

      {/* Mega Menu Panel */}
      {open && (
        <div className="mt-4 w-full rounded-xl bg-muted p-6">
          <div className="grid grid-cols-3 gap-6 text-white">
            
            {/* Column 1 */}
            <div className="p-4 rounded-xl border border-white-400 bg-secondary">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-secondary-foreground">
                🎓 Fellowships
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Deep-dive AI programs to master advanced skills and real projects.
              </p>
              <div className="space-y-2">
                <button className="w-full text-left bg-primary hover:bg-secondary-foreground p-2 rounded-lg">
                  AI Generalist Fellowship
                </button>
                <button className="w-full text-left bg-primary hover:bg-secondary-foreground p-2 rounded-lg">
                  AI Engineering Fellowship
                </button>
              </div>
            </div>

            {/* Column 2 */}
            <div className="p-4 rounded-xl border border-white-400 bg-secondary">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-secondary-foreground">
                🛠️ Workshops
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Interactive AI sessions for hands-on mastery and applications.
              </p>
              <div className="space-y-2">
                <button className="w-full text-left bg-primary hover:bg-secondary-foreground p-2 rounded-lg">
                  2 Day Gen-AI Mastermind
                </button>
                <button className="w-full text-left bg-primary hover:bg-secondary-foreground p-2 rounded-lg">
                  14 Day Gen-AI Bootcamp
                </button>
              </div>
            </div>

            {/* Column 3 */}
            <div className="p-4 rounded-xl border border-white-400 bg-secondary">
              <h3 className="text-lg font-semibold flex items-center gap-2 text-secondary-foreground">
                ⏱️ Self-Paced
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Learn AI fundamentals and tools at your own speed, anytime.
              </p>
              <div className="space-y-2">
                <button className="w-full text-left bg-primary hover:bg-secondary-foreground p-2 rounded-lg">
                  AI Accelerator - Live + Recorded
                </button>
                <button className="w-full text-left bg-primary hover:bg-secondary-foreground p-2 rounded-lg">
                  AI Tools Mastery
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
