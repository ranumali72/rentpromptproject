"use client";
import React, { useState, useEffect, useRef } from "react";
import { IconArrowLeft, IconUserBolt, IconChevronDown, IconChevronRight, IconMenu2, IconX } from "@tabler/icons-react";
import { Box, Kanban, LayoutDashboard, LogOut, Slack, Users, BookOpen, Zap, ShoppingBag, MessageSquare, Sparkles, GraduationCap, FileText, Info, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Icons } from "../Icons";
import { toast } from "sonner";

import { Sidebar, SidebarBody, SidebarLink } from "../siderbar";
import { useUser } from "@/provider/User";
import { useAuth } from "@/app/hooks/use-auth";
import { useRouter } from "next/navigation";
import { FaHouseUser } from "react-icons/fa";

export function SidebarComponent() {
  const [open, setOpen] = useState(true); // Start with sidebar open
  const [getStartedOpen, setGetStartedOpen] = useState(true);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const user = useUser();
  const { signOut } = useAuth();
  const router = useRouter();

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

  // Get Started section - Main application pages
  const getStartedLinks = [
    {
      label: "Community",
      href: "/community",
      icon: (
        <MessageSquare className="text-sidebar-accent-foreground h-4 w-4 flex-shrink-0" />
      ),
    },
    {
      label: "Bounty",
      href: "/bounties",
      icon: (
        <Icons.bountyicon className="text-sidebar-accent-foreground h-4 w-4 flex-shrink-0" />
      ),
    },
    {
      label: "AI Apps",
      href: "/ai-apps",
      icon: (
        <Sparkles className="text-sidebar-accent-foreground h-4 w-4 flex-shrink-0" />
      ),
    },
    {
      label: "Marketplace",
      href: "/marketplace",
      icon: (
        <ShoppingBag className="text-sidebar-accent-foreground h-4 w-4 flex-shrink-0" />
      ),
    },
    {
      label: "Generate",
      href: "/generate",
      icon: (
        <Zap className="text-sidebar-accent-foreground h-4 w-4 flex-shrink-0" />
      ),
    },
    {
      label: "Academy",
      href: "/academy",
      icon: (
        <GraduationCap className="text-sidebar-accent-foreground h-4 w-4 flex-shrink-0" />
      ),
    },
    {
      label: "Blogs",
      href: "/blog",
      icon: (
        <FileText className="text-sidebar-accent-foreground h-4 w-4 flex-shrink-0" />
      ),
    },
    {
      label: "About Us",
      href: "/aboutus",
      icon: (
        <Info className="text-sidebar-accent-foreground h-4 w-4 flex-shrink-0" />
      ),
    },
  ];

  // Dashboard links (existing functionality)
  const dashboardLinks = [
    {
      label: "Home",
      href: "/",
      icon: (
        <FaHouseUser className="text-sidebar-primary h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: (
        <LayoutDashboard className="text-sidebar-primary h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "My Assets",
      href: "/dashboard/my-assets",
      icon: (
        <Icons.myassetsicon className="text-sidebar-primary h-5 w-5 flex-shrink-0" />
      ),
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
            {/* Logo and Toggle */}
            <div className="flex items-center justify-between px-3 py-4 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <Icons.logo
                  className="text-sidebar-primary h-8 w-8 flex-shrink-0"
                  fill="hsl(var(--sidebar-primary))"
                />
                {open && (
                  <div className="italic font-bold text-lg text-sidebar-foreground whitespace-nowrap overflow-hidden">
                    RENTPROMPTS
                  </div>
                )}
              </div>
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

            {/* Get Started Section */}
            <div className="mb-6">
              <button
                onClick={() => setGetStartedOpen(!getStartedOpen)}
                className="flex items-center justify-between w-full text-left py-3 px-3 text-sidebar-foreground hover:bg-sidebar-accent rounded-lg transition-all duration-200 group"
                title={!open ? "Get Started" : ""}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <BookOpen className="h-5 w-5 text-sidebar-primary flex-shrink-0" />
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
                  <div className="border-l-2 border-sidebar-border pl-4 space-y-1">
                    {getStartedLinks.map((link, idx) => (
                      <SidebarLink
                        key={`get-started-${idx}`}
                        link={link}
                        className="py-2 text-sm"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Dashboard Links */}
            <div className="pt-4 border-t border-sidebar-border">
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
          </div>
        </div>

        {/* Logout */}
        <div className="border-t border-sidebar-border pt-4">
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
