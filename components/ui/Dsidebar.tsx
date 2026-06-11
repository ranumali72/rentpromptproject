"use client";
import React, { useState } from "react";
import { IconArrowLeft, IconUserBolt } from "@tabler/icons-react";
import {
  BarChart3,
  Box,
  Home,
  Kanban,
  LayoutDashboard,
  LogOut,
  Slack,
  Trophy,
  Users,
  Sparkles,
} from "lucide-react";
import { Icons } from "../Icons";
import { toast } from "sonner";

import { Sidebar, SidebarBody, SidebarLink } from "./siderbar";
import { useUser } from "@/provider/User";
import { useAuth } from "@/app/hooks/use-auth";
import { useRouter } from "next/navigation";
import { FaHouseUser } from "react-icons/fa";
import { useSidebarStore } from "@/lib/store/sidebarStore";

export function SidebarComponent() {
  // const [open, setOpen] = useState(false);
  const { isOpen, setSidebar } = useSidebarStore();
  const user = useUser();
  const { signOut } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut();
    localStorage.removeItem("token");
    router.push("/");
  };
  const links = [
    {
      label: "HOME",
      href: "/",
      icon: (
        <Home className="text-white dark:text-neutral-200 h-6 w-6 sm:h-5 sm:w-5 flex-shrink-0" />
      ),
    },
    {
      label: "DASHBOARD",
      href: "/dashboard",
      icon: (
        <LayoutDashboard className="text-white dark:text-neutral-200 h-6 w-6 sm:h-5 sm:w-5 flex-shrink-0" />
      ),
    },
    {
      label: "ANALYTICS",
      href: "/dashboard/analytics",
      icon: (
        <BarChart3 className="text-white dark:text-neutral-200 h-6 w-6 sm:h-5 sm:w-5 flex-shrink-0" />
      ),
    },
    {
      label: "PRODUCTS",
      href: "/dashboard/products",
      icon: (
        <Kanban className="text-white dark:text-neutral-200 h-6 w-6 sm:h-5 sm:w-5 flex-shrink-0" />
      ),
    },
    {
      label: "AI APPS",
      href: "/dashboard/ai-app",
      icon: (
        <Sparkles className="text-white dark:text-neutral-200 h-6 w-6 sm:h-5 sm:w-5 flex-shrink-0" />
      ),
    },
    {
      label: "BLOGS",
      href: "/dashboard/blogs",
      icon: (
        <Icons.blogicon className="text-white dark:text-neutral-200 h-6 w-6 sm:h-5 sm:w-5 flex-shrink-0" />
      ),
    },
    {
      label: "BOUNTIES",
      href: "/dashboard/bounty",
      icon: (
        <Trophy className="text-white dark:text-neutral-200 h-6 w-6 sm:h-5 sm:w-5 flex-shrink-0" />
      ),
    },
    {
      label: "MY ASSETS",
      href: "/dashboard/my-assets",
      icon: (
        <Icons.myassetsicon className="text-white dark:text-neutral-200 h-6 w-6 sm:h-5 sm:w-5 flex-shrink-0" />
      ),
    },
    {
      label: "MARKETPLACE",
      href: "/marketplace",
      icon: (
        <Icons.exploreicon className="text-white dark:text-neutral-200 h-6 w-6 sm:h-5 sm:w-5 flex-shrink-0" />
      ),
    },

    
    // {
    //   label: "Logout",
    //   href: "/",
    //   icon: (
    //     <IconArrowLeft className="text-white dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
    //   ),
    // },
  ];

  return (
    <Sidebar open={isOpen} setOpen={setSidebar}>
      <SidebarBody className="justify-between gap-10 bg-dash-foreground">
        <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
          <div className="flex flex-col gap-2">
            <SidebarLink
              link={{
                label: (
                  <div className="italic font-semibold text-xl mb-2 ">
                    RENTPROMPTS
                  </div>
                ),
                href: "/",
                icon: (
                  <Icons.logo
                    className="text-white dark:text-neutral-200 h-7 w-7 flex-shrink-0 mb-2 "
                    fill="white"
                    height={28}
                    width={28}
                  />
                ),
              }}
            />
            {links.map((link, idx) => (
              <SidebarLink key={idx} link={link} />
            ))}
          </div>
        </div>
        <SidebarLink
          onLogoutClick={handleLogout}
          link={{
            label: "Logout",
            href: "/",
            icon: (
              <LogOut className="text-warning dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
            ),
          }}
        />
      </SidebarBody>
    </Sidebar>
  );
}
