import React from 'react'
import '../globals.css'
import ConditionalFooter from '@/components/ConditionalFooter'
import PageFrame from '@/components/main/PageFrame'

// NOTE: this layout previously did `await getServerSideUser()` but never used the
// result — a wasted, blocking meapi call on every main-app page. Removed so the
// layout renders instantly. User data is already client-sourced via UserContext.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Sidebar and header live in the root layout. PageFrame keeps the footer out of the
          first screen while a page loads (see its header comment). */}
      <PageFrame>{children}</PageFrame>

      {/* Footer for mainapp pages (conditionally hidden for academy) */}
      <ConditionalFooter />
    </>
  )
}