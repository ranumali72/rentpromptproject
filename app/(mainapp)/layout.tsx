
import type { Metadata } from 'next'
import React from 'react'
import '../globals.css'
import { Toaster } from 'sonner'
import { SidebarComponent } from '@/components/ui/sidebar'
import Providers from '@/components/Providers'
import HeaderItems from '@/components/ui/header/headeritems'
import Footer from '@/components/Footer'
import { cookies } from 'next/headers'
import { getServerSideUser } from '@/lib/payload-utils'


export default async function DashboardLayout({ children }: { children: React.ReactNode }) {

    const nextCookies = cookies();
      const { user } = await getServerSideUser(nextCookies);

  return (
    <div >
    <Providers>
      {/* <Header nextCookies={nextCookies}/>
      <SecondaryNav /> */}
      <HeaderItems user={user} />
      {/* <MainMenu sidebarnav={false}/> */}
      <div className="md:pt-[calc(60px+40px)]">
      {children}
      </div>
      <Footer />
    </Providers>
    <Toaster position="top-center" richColors />
  </div>
  )
}


