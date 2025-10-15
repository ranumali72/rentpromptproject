import type { Metadata } from "next";
import React from "react";
import "../globals.css";
// import { Toaster } from 'sonner'
import { Providers } from "@/components/Providers";
import DashFooter from "@/components/ui/dashboard/dashFooter";
import { SidebarComponent } from "@/components/ui/Dsidebar";
import { SidebarProvider } from "@/components/ui/siderbar";
import TopHeader from "@/components/ui/topheader";
import { cookies } from "next/headers";
import { getServerSideUser } from "@/lib/payload-utils";
import { useAutoCloseSidebar } from "@/lib/store/sidebarStore";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-screen w-full bg-background flex">
      <div className="flex h-full w-full">
        <SidebarComponent />

        {/* Main content */}
        <Providers>
          <div className="flex flex-col h-screen w-full">
            <div className="flex-1 overflow-y-auto no-scrollbar">
              {children}
            </div>
            <DashFooter />
          </div>
        </Providers>
      </div>

      {/* <Toaster position="top-center" richColors /> */}
    </div>
  );
}
