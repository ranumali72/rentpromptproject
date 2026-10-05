import type { Metadata } from "next";
import React from "react";
import "../globals.css";
// import { Toaster } from 'sonner'
import { SidebarComponent } from "@/components/ui/Dsidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='fixed inset-x-0 top-[var(--rp-announcement-h,0px)] h-[calc(100vh-var(--rp-announcement-h,0px))] w-full bg-dash no-scrollbar overflow-hidden' >
        <div
          className=
            "flex flex-col lg:flex-row w-full overflow-hidden overflow-x: hidden;"
        >

          <SidebarComponent/>
          <div id="dashboard-scroll-container" className="relative flex w-full h-[calc(100vh-64px-var(--rp-announcement-h,0px))] lg:h-[calc(100vh-var(--rp-announcement-h,0px))] justify-between no-scrollbar flex-col overflow-y-auto whitespace-nowrap">
              <div>
              {children}
              </div>
          </div>

          {/* <Toaster position="top-center" richColors /> */}
        </div>
      </div>
  );
}
