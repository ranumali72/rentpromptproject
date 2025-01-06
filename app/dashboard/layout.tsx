
import type { Metadata } from 'next'
import React from 'react'
import '../globals.css'
import { Toaster } from 'sonner'
import { SidebarComponent } from '@/components/ui/sidebar'
import Providers from '@/components/Providers'
import Footer from '@/components/Footer'


export default function DashboardLayout({ children }: { children: React.ReactNode }) {

  return (
      <div className='h-screen overflow-hidden' >
        <div
          className=
            "flex flex-col lg:flex-row w-full flex-1 h-full overflow-hidden"
        >

          <SidebarComponent/>
          <Providers>
            <div className="flex-1 h-screen flex-col overflow-y-auto whitespace-nowrap">

              <main >
                {children}
              </main>
              <Footer/>
            
            </div>
          </Providers>

          <Toaster position="top-center" richColors />
        </div>
      </div>
  )
}


