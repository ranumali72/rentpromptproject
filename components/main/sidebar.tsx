"use client";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { IconChevronDown, IconChevronRight } from "@tabler/icons-react";
import { LogOut, Trophy, Zap, ShoppingCart, Sparkles, GraduationCap, BookOpen, Users, Home, BarChart3, FolderOpen, CircleDollarSign, Tent} from "lucide-react";
import { toast } from "sonner";

import { Sidebar, SidebarBody, SidebarLink } from "../ui/siderbar";
import { useUser } from "@/provider/User";
import { useAuth } from "@/app/hooks/use-auth";
import { useRouter, usePathname } from "next/navigation";

export function SidebarComponent() {
  const [open, setOpen] = useState(true); // Start with sidebar open
  const [getStartedOpen, setGetStartedOpen] = useState(true);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const user = useUser();
  const { signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      const currentPath = window.location.pathname + window.location.search;
      await signOut();
      localStorage.removeItem('token');
      router.push(`/sign-in?from=${encodeURIComponent(currentPath)}`);
    } catch (error) {
      console.log('Logout error:', error);
    }
  };

  const toggleSidebar = () => {
    setOpen(!open);
  };

  // Get Started section - Main application pages
  const links = useMemo(() => [
    {
      label: "Community",
      href: "/community",
      icon: <Users className="h-4 w-4" />,
    },
    {
      label: "Bounty",
      href: "https://rentprompts.ai/bounties",
      icon: <Trophy className="h-4 w-4" />,
    },
    {
      label: "Marketplace",
      href: "/marketplace",
      icon: <ShoppingCart className="h-4 w-4" />,
    },
    {
      label: "Generate",
      href: "/generate",
      icon: <Sparkles className="h-4 w-4" />,
    },
    {
      label: "Academy",
      href: "/academy",
      icon: <GraduationCap className="h-4 w-4" />,
    },
    {
      label: "Blogs",
      href: "/blog",
      icon: <BookOpen className="h-4 w-4" />,
    },
    {
      label: "Pricing",
      href: "/pricing",
      icon: <CircleDollarSign className="h-4 w-4" />,
    },
    {
      label: "About",
      href: "/aboutus",
      icon: <Tent className="h-4 w-4" />,
    },
  ], []);


  // About Us - Single link (separate section)
  const studioLink = {
    label: (
      <span className="text-sm font-semibold whitespace-nowrap overflow-hidden">
        AI Studio
      </span>
    ),
    href: "https://rentprompts.ai",
    icon: <Zap className="h-4 w-4" />,
    target: "_blank", // This opens the link in a new tab
    rel: "noopener noreferrer", // Security best practice for new tabs
  };

  // Debug: Track pathname changes and active link
  useEffect(() => {
    const activeIndex = links.findIndex(link => pathname === link.href);
  }, [pathname, links]);

  // Add smart scroll handling
  useEffect(() => {
    const sidebarElement = sidebarRef.current;
    if (!sidebarElement) return;

    const handleScroll = (e: WheelEvent) => {
      const scrollableElement = sidebarElement.querySelector('.sidebar-content-scroll') as HTMLElement;

      if (scrollableElement) {
        const { scrollTop, scrollHeight, clientHeight } = scrollableElement;
        const deltaY = e.deltaY;

        // Check if we can scroll within the sidebar
        const canScrollDown = scrollTop + clientHeight < scrollHeight - 1;
        const canScrollUp = scrollTop > 1;

        // If we can scroll within sidebar, allow it and prevent page scroll
        if ((deltaY > 0 && canScrollDown) || (deltaY < 0 && canScrollUp)) {
          // Allow natural scrolling within sidebar
          e.stopPropagation();
          return;
        }

        // If we can't scroll within sidebar, prevent page scroll
        e.preventDefault();
        e.stopPropagation();
      } else {
        // No scrollable content, prevent page scroll
        e.preventDefault();
        e.stopPropagation();
      }
    };

    // Add event listener
    sidebarElement.addEventListener('wheel', handleScroll, { passive: false });

    return () => {
      sidebarElement.removeEventListener('wheel', handleScroll);
    };
  }, []);

  // Mobile-only: listen for custom logout from slim icon bar
  useEffect(() => {
    const handler = () => {
      handleLogout();
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('sidebar-mobile-logout', handler as EventListener);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('sidebar-mobile-logout', handler as EventListener);
      }
    };
  }, []);

  // Dashboard links (existing functionality)
  const dashboardLinks = [
    {
      label: "Home",
      href: "/",
      icon: <Home className="h-4 w-4" />,
    },
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: <BarChart3 className="h-4 w-4" />,
    },
    {
      label: "My Assets",
      href: "/dashboard/my-assets",
      icon: <FolderOpen className="h-4 w-4" />,
    },
  ];

  return (
    <div ref={sidebarRef}>
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="flex flex-col bg-transparent">
          {/* Centered Navigation Links */}
          <div className="flex flex-col justify-center items-center flex-1 min-h-0">
            <div className="flex flex-col gap-1 relative w-full max-w-[210px]">
              {/* Background border line */}
              <div className="absolute -left-1 top-0 w-0.5 bg-sidebar-border/30 h-full"></div>
              
              {/* Active/Hover indicator line */}
              <div
                className="absolute -left-1 w-0.5 bg-foreground drop-shadow-lg shadow-ring/50 transition-all duration-300 ease-out rounded-full z-20"
                style={{
                  height: '40px',
                  transform: `translateY(${(() => {
                    // Priority: hover state first, then active page
                    if (hoveredIndex !== null) {
                      return hoveredIndex * 44;
                    }
                    const activeIndex = links.findIndex(link => pathname === link.href);
                    return activeIndex >= 0 ? activeIndex * 44 : 0;
                  })()}px)`,
                  opacity: hoveredIndex !== null || links.some(link => pathname === link.href) ? 1 : 0,
                }}
              ></div>
              
              {/* Navigation Links */}
              {links.map((link, idx) => (
                <div 
                  key={idx}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <SidebarLink
                    link={link}
                    className={`py-2.5 text-sm relative z-10 transition-all duration-200 ${
                      pathname === link.href
                        ? 'text-secondary-foreground font-medium bg-sidebar-primary/10 rounded-md'
                        : 'text-sidebar-foreground hover:text-sidebar-primary'
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>
          
          {/* About Us Link - Fixed at bottom */}
          <div className="mt-auto pt-4 border-t border-sidebar-border/20">
            <SidebarLink
              link={studioLink}
              className="py-2.5 text-sm text-sidebar-foreground hover:text-sidebar-primary transition-colors duration-200"
            />
          </div>
        </SidebarBody>
      </Sidebar>
    </div>
  );
}