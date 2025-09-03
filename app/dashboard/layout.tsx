import type { Metadata } from 'next'
import React from 'react'
import '../globals.css'
// import { Toaster } from 'sonner'
<<<<<<< HEAD
import { SidebarComponent } from '@/components/ui/Dsidebar'
import {Providers} from '@/components/Providers'
=======
import { SidebarComponent } from '@/components/ui/sidebar'
import { Providers } from '@/components/Providers'
>>>>>>> d2d9e7a92fd9c2bc1af17553cf5753216d87aa8e
import DashFooter from '@/components/ui/dashboard/dashFooter'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
<<<<<<< HEAD
      <div className='fixed h-screen w-full bg-dash no-scrollbar overflow-hidden' >
        <div
          className=
            "flex flex-col lg:flex-row w-full overflow-hidden"
        >

          <SidebarComponent/>
          <Providers>
            <div className="flex w-full h-[calc(100vh-64px)] lg:h-screen justify-between no-scrollbar flex-col overflow-y-auto overflow-x-hidden">
                <div>
                {children}
                </div>
              <DashFooter/>

            </div>
          </Providers>

          {/* <Toaster position="top-center" richColors /> */}
        </div>
=======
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
>>>>>>> d2d9e7a92fd9c2bc1af17553cf5753216d87aa8e
      </div>

      {/* <Toaster position="top-center" richColors /> */}
    </div>
  )
}
<<<<<<< HEAD

=======
>>>>>>> d2d9e7a92fd9c2bc1af17553cf5753216d87aa8e
