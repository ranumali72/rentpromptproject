"use client";

import { usePathname } from "next/navigation";
import { SidebarComponent } from "@/components/ui/sidebar";

export default function ConditionalSidebar() {
  const pathname = usePathname();

  // Hide global sidebar on dashboard routes
  if (pathname?.startsWith("/dashboard")) return null;

  return <SidebarComponent />;
}

