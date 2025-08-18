"use client";
import React, { useState, useEffect, useRef, useMemo } from "react";
import { IconChevronDown, IconChevronRight } from "@tabler/icons-react";
import { LogOut, PanelLeftClose, PanelLeftOpen, Trophy, Zap, ShoppingCart, Sparkles, GraduationCap, BookOpen, Info, Users, Home, BarChart3, FolderOpen } from "lucide-react";
import { toast } from "sonner";

import { Sidebar, SidebarBody, SidebarLink } from "../siderbar";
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
  const getStartedLinks = useMemo(() => [
    {
      label: "Community",
      href: "/community",
      icon: <Users className="h-4 w-4" />,
    },
    {
      label: "Bounty",
      href: "/bounties",
      icon: <Trophy className="h-4 w-4" />,
    },
    {
      label: "AI Apps",
      href: "/ai-apps",
      icon: <Zap className="h-4 w-4" />,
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
  ], []);

  // About Us - Single link (separate section)
  const aboutUsLink = {
    label: (
      <span className="text-sm font-semibold whitespace-nowrap overflow-hidden">
        About Us
      </span>
    ),
    href: "/aboutus",
    icon: <Info className="h-4 w-4" />,
  };

  // Debug: Track pathname changes and active link
  useEffect(() => {
    const activeIndex = getStartedLinks.findIndex(link => pathname === link.href);
    console.log('Current pathname:', pathname);
    console.log('Active index in Get Started:', activeIndex);
    console.log('Get Started links:', getStartedLinks.map(link => link.href));
  }, [pathname, getStartedLinks]);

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
        <SidebarBody
          className="justify-between gap-6 bg-sidebar"
        >
        <div
          className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden no-scrollbar sidebar-content-scroll"
        >
          <div className="flex flex-col gap-1">
            {/* Toggle Button Only */}
            <div className="flex items-center justify-end px-3 py-4 mb-4">
              <button
                onClick={toggleSidebar}
                className="p-2 rounded-lg hover:bg-sidebar-accent transition-colors hidden lg:flex flex-shrink-0"
              >
                {open ? (
                  <PanelLeftClose className="h-4 w-4 text-sidebar-accent-foreground" />
                ) : (
                  <PanelLeftOpen className="h-4 w-4 text-sidebar-accent-foreground" />
                )}
              </button>
            </div>

            {/* Get Started Section (hidden on mobile) */}
            <div className="mb-6 hidden lg:block">
              <button
                onClick={() => setGetStartedOpen(!getStartedOpen)}
                className="flex items-center justify-between w-full text-left py-3 px-3 text-sidebar-foreground hover:bg-sidebar-accent rounded-lg transition-all duration-200 group"
                title={!open ? "Get Started" : ""}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {open && (
                    <span className="text-sm font-semibold whitespace-nowrap overflow-hidden">Get Started</span>
                  )}
                </div>
                {open && (
                  getStartedOpen ? (
                    <IconChevronDown className="h-4 w-4 text-sidebar-primary transition-transform duration-200 flex-shrink-0" />
                  ) : (
                    <IconChevronRight className="h-4 w-4 text-sidebar-primary transition-transform duration-200 flex-shrink-0" />
                  )
                )}
              </button>

              {getStartedOpen && open && (
                <div className="mt-2 space-y-1 pl-3">
                  <div
                    className="relative pl-4 space-y-1"
                    onMouseLeave={() => setHoveredIndex(null)}
                  >
                    {/* Background line */}
                    <div className="absolute left-0 top-0 w-0.5 bg-sidebar-border/30 h-full"></div>

                    {/* Single white indicator line for both active and hover states */}
                    <div
                      className="absolute left-0 w-0.5 transition-all duration-200 ease-out rounded-full z-20"
                      style={{
                        height: '36px',
                        backgroundColor: '#ffffff !important',
                        transform: `translateY(${(() => {
                          // Priority: hover state first, then active page
                          if (hoveredIndex !== null) {
                            return hoveredIndex * 44;
                          }
                          const activeIndex = getStartedLinks.findIndex(link => pathname === link.href);
                          return activeIndex >= 0 ? activeIndex * 44 : 0;
                        })()}px)`,
                        opacity: hoveredIndex !== null || getStartedLinks.some(link => pathname === link.href) ? 1 : 0,
                        boxShadow: '0 0 4px rgba(255, 255, 255, 0.5)'
                      }}
                    ></div>

                    {getStartedLinks.map((link, idx) => (
                      <div
                        key={`get-started-${idx}`}
                        className="relative"
                        onMouseEnter={() => setHoveredIndex(idx)}
                      >
                        <SidebarLink
                          link={link}
                          className={`py-2.5 text-sm relative z-10 transition-all duration-200 ${
                            pathname === link.href
                              ? 'text-sidebar-primary font-medium bg-sidebar-primary/10 rounded-md'
                              : 'text-sidebar-foreground hover:text-sidebar-primary'
                          }`}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Dashboard Links (hidden on mobile) - temporarily disabled */}
            {/*
            <div className="pt-4 mb-6 hidden lg:block">
              {open && (
                <div className="text-xs font-semibold text-sidebar-accent-foreground mb-3 px-3 uppercase tracking-wider">
                  Dashboard
                </div>
              )}
              <div className="space-y-1">
                {dashboardLinks.map((link, idx) => (
                  <SidebarLink key={`dashboard-${idx}`} link={link} />
                ))}
              </div>
            </div>
            */}

            {/* About Us Section - Single Link (hidden on mobile) */}
            <div className="mb-6 hidden lg:block">
              <SidebarLink
                link={aboutUsLink}
                className={`py-2.5 text-sm relative z-10 transition-all duration-200 ${
                  pathname === aboutUsLink.href
                    ? 'text-sidebar-primary font-medium bg-sidebar-primary/10 rounded-md'
                    : 'text-sidebar-foreground hover:text-sidebar-primary'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Logout */}
        <div className="pt-4">
          <SidebarLink
            onLogoutClick={handleLogout}
            link={{
              label: "Logout",
              href: "/",
              icon: (
                <LogOut className="text-destructive h-5 w-5 flex-shrink-0" />
              ),
            }}
            className="hover:bg-destructive/10"
          />
        </div>
      </SidebarBody>
    </Sidebar>
    </div>
  );
}
