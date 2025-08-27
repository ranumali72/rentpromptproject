import type { Metadata } from 'next'
import React from 'react'
import '../globals.css'
// import { Toaster } from 'sonner'
import { SidebarComponent } from '@/components/ui/sidebar'
import { Providers } from '@/components/Providers'
import DashFooter from '@/components/ui/dashboard/dashFooter'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-screen w-full bg-background no-scrollbar overflow-hidden">
      <div className="flex h-full">
        
        {/* Sidebar (fixed width) */}
        {/* <SidebarComponent /> */}

        {/* Main content */}
        <Providers>
          <div className="flex flex-col flex-1 h-full overflow-y-auto">
            <div className="flex-1">{children}</div>
            <DashFooter />
          </div>
        </Providers>
      </div>

      {/* <Toaster position="top-center" richColors /> */}
    </div>
  )
}
