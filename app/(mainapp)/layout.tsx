  import React from 'react'
  import '../globals.css'
  import Footer from '@/components/Footer'
  import { cookies } from 'next/headers'
  import { getServerSideUser } from '@/lib/payload-utils'

  export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const nextCookies = cookies();
    const response = await getServerSideUser(nextCookies);
    const { user } = response;

    return (
      <>
        {/* Just return children since sidebar and header are now in root layout */}
        {children}

        {/* Footer for mainapp pages */}
        <Footer />
      </>
    )
  }