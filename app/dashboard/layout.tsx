
import type { Metadata } from 'next'
import React from 'react'
import '../globals.css'
import { Toaster } from 'sonner'
import { SidebarComponent } from '@/components/ui/sidebar'
import Providers from '@/components/Providers'
import Footer from '@/components/Footer'
import DashNav from '@/components/ui/header/dashboardnav'


export default function DashboardLayout({ children }: { children: React.ReactNode }) {

  return (
      <div className='fixed h-screen w-full bg-[#0B1437] no-scrollbar overflow-hidden' >
        <div
          className=
            "flex flex-col lg:flex-row w-full flex-1"
        >

          <SidebarComponent/>
          <Providers>
            <div className="flex w-full h-[calc(100vh-64px)] lg:h-screen no-scrollbar flex-col overflow-y-auto whitespace-nowrap">
                <div>
                {children}
                </div>
              <Footer/>
            </div>
          </Providers>

          <Toaster position="top-center" richColors />
        </div>
      </div>
  )
}


