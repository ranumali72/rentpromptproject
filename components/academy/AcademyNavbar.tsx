"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Icons } from "@/components/Icons";
import { Wrench, GraduationCap, Star, BookOpen, Menu, X, ChevronDown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "../ui/button";

interface Workshop {
  id: string;
  title: string;
  slug?: string;
}

interface Course {
  id: string;
  title: string;
  slug?: string;
  isFree?: boolean;
  cost?: number;
  isFeatured?: boolean;
  status?: string;
}

export default function AcademyNavbar() {
  const [open, setOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [freeCourses, setFreeCourses] = useState<Course[]>([]);
  const [paidCourses, setPaidCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const pathname = usePathname();
  const isMainPage = pathname === '/ai-academy';
  const navRef = useRef<HTMLElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open && workshops.length === 0 && freeCourses.length === 0 && paidCourses.length === 0) {
      fetchMenuData();
    }
  }, [open]);

  // Close dropdown when clicking outside the entire navbar
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const clickedInsideNavbar = navRef.current?.contains(target);
      
      // Only close if clicked outside the entire navbar
      if (!clickedInsideNavbar) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open]);

  const fetchMenuData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel for better performance
      const [workshopsRes, freeCoursesRes, paidCoursesRes] = await Promise.all([
        // Fetch ONLY upcoming published workshops (not outdated)
        fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/workshops/public?status=published&upcoming=true&hasSpots=true&limit=2`),
        // Fetch free courses (isFree=true)
        fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public?isFree=true&limit=2`),
        // Fetch featured paid courses (featured=true, get more to filter)
        fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/courses/public?featured=true&limit=10`),
      ]);

      // Process workshops
      if (workshopsRes.ok) {
        const workshopsData = await workshopsRes.json();
        setWorkshops(workshopsData.data || []);
      }

      // Process free courses
      if (freeCoursesRes.ok) {
        const freeData = await freeCoursesRes.json();
        setFreeCourses(freeData.data || []);
      }

      // Process featured paid courses - filter out free courses and take only 2
      if (paidCoursesRes.ok) {
        const paidData = await paidCoursesRes.json();
        // Filter: featured=true AND isFree=false (paid only)
        const paid = (paidData.data || [])
          .filter((c: Course) => !c.isFree && c.cost > 0)
          .slice(0, 2); // Take only 2 paid courses
        setPaidCourses(paid);
      }
    } catch (error) {
      // console.error('Error fetching menu data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    
    <nav
      ref={navRef}
      onMouseLeave={() => setOpen(false)}
      className="fixed top-4 left-1/2 transform -translate-x-1/2
                 backdrop-blur-md rounded-[2.5rem] border border-border
                  px-6 py-4 z-50 
                 w-[1400px] max-w-[98%]"
    >
      <div className="flex items-center justify-between text-white font-medium w-full">
        
        {/* Logo */}
        <Link href="/ai-academy" className="flex items-center academylogo min-h-[40px]">
          <Icons.academylogo
            className="h-10 hidden md:block font-bold transition-all max-sm:h-7 duration-300 fill-primary w-auto mt-2"
          />
          <Icons.logo className="md:hidden h-8 w-auto text-[hsl(var(--foreground))] fill-[hsl(var(--foreground))]" />
        </Link>

        {/* Desktop Links */}

        {/* <div className="hidden lg:flex items-center gap-8">
          <Link href="#business" className="hover:text-secondary-foreground transition-colors">For Business</Link>
        </div> */}

        {/* Desktop Explore Dropdown */}
        <div className="hidden lg:flex gap-4 relative">
          <Link href={isMainPage ? "#business" : "/ai-academy#business"}>
                      <Button
                      variant="outline"
                      size="lg"
                        className="inline-flex items-center text-center justify-center gap-2 font-semibold transition-all duration-200 ease-in-out transform hover:-translate-y-1"
                      >
                        For Business
                        <span className="absolute inset-x-0 w-1/2 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
                      </Button>
                  </Link>
          <button
            ref={buttonRef}
            onClick={() => setOpen(!open)}
            onMouseEnter={() => setOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-5 rounded-full transition shrink-0 flex items-center gap-2"
          >
            Explore
            <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Mobile Hamburger Menu */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden p-2 hover:bg-accent rounded-lg transition-colors"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden mt-4 w-full rounded-xl bg-secondary p-4 space-y-3">
          <Link 
            href={isMainPage ? "#business" : "/ai-academy#business"} 
            className="block py-2 px-4 hover:bg-accent rounded-lg transition-colors"
            onClick={() => setMobileMenuOpen(false)}
          >
            For Business
            <span className="absolute inset-x-0 w-1/2 mx-auto -bottom-px bg-gradient-to-r from-transparent via-indigo-500 to-transparent h-px" />
          </Link>
          {/* <Link 
            href="/alumni" 
            className="block py-2 px-4 hover:bg-accent rounded-lg transition-colors"
            onClick={() => setMobileMenuOpen(false)}
          >
            Alumni
          </Link>
          <Link 
            href="/newsletter" 
            className="block py-2 px-4 hover:bg-accent rounded-lg transition-colors"
            onClick={() => setMobileMenuOpen(false)}
          >
            Newsletter
          </Link>
          <Link 
            href="/contact" 
            className="block py-2 px-4 hover:bg-accent rounded-lg transition-colors"
            onClick={() => setMobileMenuOpen(false)}
          >
            Contact Us
          </Link> */}
          <div className="space-y-2 pt-2 border-t border-border">
            <Link
              href={isMainPage ? "#courses" : "/ai-academy#courses"}
              className="flex items-center gap-2 py-2 px-4 hover:bg-accent rounded-lg transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              <BookOpen className="w-4 h-4" />
              Courses
            </Link>
            <Link
              href={isMainPage ? "#workshops" : "/ai-academy#workshops"}
              className="flex items-center gap-2 py-2 px-4 hover:bg-accent rounded-lg transition-colors"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Wrench className="w-4 h-4" />
              Workshops
            </Link>
          </div>
        </div>
      )}

      {/* Mega Menu Panel - Desktop Only */}
      {open && (
        <div 
          ref={dropdownRef}
          className="hidden lg:block mt-4 w-full rounded-xl bg-muted p-4 md:p-6"
        >
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {/* Skeleton for Recent Workshops */}
              <div className="p-4 rounded-xl border border-border bg-secondary space-y-3">
                <div className="flex items-center gap-2 mb-2">
                  <Skeleton className="w-5 h-5 rounded" />
                  <Skeleton className="h-5 w-32" />
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4 mb-4" />
                <div className="space-y-2">
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                </div>
              </div>

              {/* Skeleton for Free Courses */}
              <div className="p-4 rounded-xl border border-border bg-secondary space-y-3">
                <div className="flex items-center gap-2 mb-2">
                  <Skeleton className="w-5 h-5 rounded" />
                  <Skeleton className="h-5 w-28" />
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3 mb-4" />
                <div className="space-y-2">
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                </div>
              </div>

              {/* Skeleton for Featured Courses */}
              <div className="p-4 rounded-xl border border-border bg-secondary space-y-3">
                <div className="flex items-center gap-2 mb-2">
                  <Skeleton className="w-5 h-5 rounded" />
                  <Skeleton className="h-5 w-36" />
                </div>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5 mb-4" />
                <div className="space-y-2">
                  <Skeleton className="h-12 w-full rounded-lg" />
                  <Skeleton className="h-12 w-full rounded-lg" />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 text-white">
              
              {/* Column 1: Recent Workshops */}
              <div className="p-4 rounded-xl border border-border bg-secondary">
                <h3 className="text-lg font-semibold flex items-center gap-2 text-secondary-foreground mb-2">
                  <Wrench className="w-5 h-5" />
                  Recent Workshops
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Interactive AI sessions for hands-on mastery.
                </p>
                <div className="space-y-2">
                  {workshops.length > 0 ? (
                    workshops.map((workshop) => (
                      <Link
                        key={workshop.id}
                        href={`/ai-academy/workshop/${workshop.slug || workshop.id}`}
                        className="block w-full text-left bg-primary hover:bg-primary/90 text-primary-foreground p-3 rounded-lg transition-colors text-sm font-medium truncate"
                        onClick={() => setOpen(false)}
                        title={workshop.title}
                      >
                        {workshop.title}
                      </Link>
                    ))
                  ) : (
                    <div className="bg-accent/50 p-4 rounded-lg border border-border">
                      <p className="text-sm text-foreground mb-3">No workshops available right now</p>
                      <Link
                        href={isMainPage ? "#courses" : "/ai-academy#courses"}
                        className="block w-full text-center bg-primary hover:bg-primary/90 text-primary-foreground px-3 py-2 rounded-lg transition-colors text-sm font-medium"
                        onClick={() => setOpen(false)}
                      >
                        Explore Courses
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Column 2: Free Courses */}
              <div className="p-4 rounded-xl border border-border bg-secondary">
                <h3 className="text-lg font-semibold flex items-center gap-2 text-secondary-foreground mb-2">
                  <GraduationCap className="w-5 h-5" />
                  Free Courses
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Self-paced learning at no cost.
                </p>
                <div className="space-y-2">
                  {freeCourses.length > 0 ? (
                    freeCourses.slice(0, 2).map((course) => (
                      <Link
                        key={course.id}
                        href={`/ai-academy/course/${course.slug}`}
                        className="block w-full text-left bg-primary hover:bg-primary/90 text-primary-foreground p-3 rounded-lg transition-colors text-sm font-medium truncate"
                        onClick={() => setOpen(false)}
                        title={course.title}
                      >
                        {course.title}
                      </Link>
                    ))
                  ) : (
                    <div className="bg-accent/50 p-4 rounded-lg border border-border">
                      <p className="text-sm text-foreground mb-3">No free courses available</p>
                      <Link
                        href="/ai-academy"
                        className="block w-full text-center bg-primary hover:bg-primary/90 text-primary-foreground px-3 py-2 rounded-lg transition-colors text-sm font-medium"
                        onClick={() => setOpen(false)}
                      >
                        View All Courses
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Column 3: Featured Paid Courses */}
              <div className="p-4 rounded-xl border border-border bg-secondary">
                <h3 className="text-lg font-semibold flex items-center gap-2 text-secondary-foreground mb-2">
                  <Star className="w-5 h-5" />
                  Featured Courses
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Premium courses for advanced learning.
                </p>
                <div className="space-y-2">
                  {paidCourses.length > 0 ? (
                    paidCourses.slice(0, 2).map((course) => (
                      <Link
                        key={course.id}
                        href={`/ai-academy/course/${course.slug}`}
                        className="block w-full text-left bg-primary hover:bg-primary/90 text-primary-foreground p-3 rounded-lg transition-colors text-sm font-medium truncate"
                        onClick={() => setOpen(false)}
                        title={course.title}
                      >
                        {course.title}
                      </Link>
                    ))
                  ) : (
                    <div className="bg-accent/50 p-4 rounded-lg border border-border">
                      <p className="text-sm text-foreground mb-3">No featured courses available</p>
                      <Link
                        href="/ai-academy"
                        className="block w-full text-center bg-primary hover:bg-primary/90 text-primary-foreground px-3 py-2 rounded-lg transition-colors text-sm font-medium"
                        onClick={() => setOpen(false)}
                      >
                        Explore Academy
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </nav>
   
  );
}
