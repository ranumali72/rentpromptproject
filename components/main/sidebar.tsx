"use client";
import React, { useState, useEffect, useMemo } from "react";
import {
  Trophy,
  Zap,
  ShoppingCart,
  Sparkles,
  GraduationCap,
  BookOpen,
  Users,
  CircleDollarSign,
  Tent,
  PanelLeftClose,
  PanelLeftOpen,
  PanelLeft,
  PanelRight,
} from "lucide-react";

import { Sidebar, SidebarBody, SidebarLink } from "../ui/siderbar";
import { useUser } from "@/provider/User";
import { useAuth } from "@/app/hooks/use-auth";
import { useRouter, usePathname } from "next/navigation";

export function SidebarComponent() {
  const [open, setOpen] = useState(true);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const user = useUser();
  const { signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      const currentPath = window.location.pathname + window.location.search;
      await signOut();
      localStorage.removeItem("token");
      router.push(`/sign-in?from=${encodeURIComponent(currentPath)}`);
    } catch (error) {
      console.log("Logout error:", error);
    }
  };

  const toggleSidebar = () => setOpen((prev) => !prev);

  const links = useMemo(
    () => [
      {
        label: "Community",
        href: "/community",
        icon: <Users className="h-4 w-4" />,
      },
      // {
      //   label: "Bounty",
      //   href: "https://rentprompts.ai/bounties",
      //   icon: <Trophy className="h-4 w-4" />,
      // },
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
        href: "/ai-academy",
        icon: <GraduationCap className="h-4 w-4" />,
        target: "_blank",
        rel: "noopener noreferrer",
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
    ],
    [],
  );

  const studioLink = {
    label: (
      <span className="text-sm font-semibold whitespace-nowrap overflow-hidden">
        AI Studio
      </span>
    ),
    href: "https://rentprompts.ai",
    icon: <Zap className="h-4 w-4" />,
    target: "_blank",
    rel: "noopener noreferrer",
  };

  useEffect(() => {
    document.documentElement.style.setProperty("--sidebar-width", open ? "170px" : "0px");
  }, [open]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "b") {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, []);

  return (
    <>
      {/* ✅ Sidebar (fixed and no page scroll) */}
      <div
        className={`fixed top-[70px] left-0 h-[calc(100vh-70px)] transition-all duration-300 z-40 ${open ? "w-[170px] bg-sidebar/80 backdrop-blur-sm" : "w-0"
          } overflow-hidden`}
      >
        {open && (
          <Sidebar open={open} setOpen={setOpen}>
            <SidebarBody className="flex flex-col h-full bg-sidebar/80 backdrop-blur-sm">
              {/* Scrollable links */}
              <div className="flex-1 overflow-y-scroll [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] mt-24 md:mt-32 lg:mt-24 px-2">
                <div className="flex flex-col gap-1 relative w-full max-w-[210px] mx-auto">
                  {/* Hover line indicator */}
                  <div
                    className="absolute -left-1 w-0.5 bg-foreground transition-all duration-300 ease-out rounded-full z-20"
                    style={{
                      height: "40px",
                      transform: `translateY(${hoveredIndex !== null
                          ? hoveredIndex * 44
                          : links.findIndex((l) => pathname === l.href) * 44
                        }px)`,
                      opacity:
                        hoveredIndex !== null ||
                          links.some((l) => pathname === l.href)
                          ? 1
                          : 0,
                    }}
                  ></div>

                  {links.map((link, idx) => (
                    <div
                      key={idx}
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onMouseLeave={() => setHoveredIndex(null)}
                    >
                      <SidebarLink
                        link={link}
                        className={`py-2.5 text-sm relative z-10 transition-all duration-200 ${pathname === link.href
                            ? "text-secondary-foreground font-medium bg-sidebar-primary/10 rounded-md"
                            : "text-sidebar-foreground hover:text-sidebar-primary"
                          }`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Fixed AI Studio Button — always visible */}
              <div className="flex-shrink-0 border-t border-sidebar-border/20 bg-sidebar/90 backdrop-blur-sm px-3.5 py-1 mt-16">
                <SidebarLink
                  link={studioLink}
                  className="py-2 text-sm text-sidebar-foreground hover:text-sidebar-primary transition-colors duration-200"
                />
              </div>
            </SidebarBody>
          </Sidebar>
        )}
      </div>

      {/* ✅ Floating Toggle Button */}
      {!pathname?.startsWith("/onboarding") &&
        !pathname?.startsWith("/generate/image-arena") &&
        !pathname?.startsWith("/generate/text-arena") && (
          <button
            onClick={toggleSidebar}
            data-sidebar="trigger"
            className="fixed top-[100px] left-4 z-[60] flex items-center justify-center 
          bg-background text-muted-foreground hover:text-foreground 
          rounded-full shadow-md w-6 h-6 transition-all duration-200"
            aria-label="Toggle sidebar"
            title={`${open ? "Close" : "Open"} sidebar `}
          >
            {open ? (
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4"
              >
                <path
                  d="M21.9707 15V9C21.9707 4 19.9707 2 14.9707 2H8.9707C3.9707 2 1.9707 4 1.9707 9V15C1.9707 20 3.9707 22 8.9707 22H14.9707C19.9707 22 21.9707 20 21.9707 15Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  opacity="1"
                  d="M7.9707 2V22"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            ) : (
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4"
              >
                <path
                  d="M21.9707 15V9C21.9707 4 19.9707 2 14.9707 2H8.9707C3.9707 2 1.9707 4 1.9707 9V15C1.9707 20 3.9707 22 8.9707 22H14.9707C19.9707 22 21.9707 20 21.9707 15Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  opacity="1"
                  d="M7.9707 2V22"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
        )}

      {/* ✅ Page Content */}
      <div
        className={`transition-all duration-300 ${open ? "ml-[180px]" : "ml-0"
          }`}
        style={{ marginTop: "70px" }}
      >
        {/* your main content here */}
      </div>
    </>
  );
}
