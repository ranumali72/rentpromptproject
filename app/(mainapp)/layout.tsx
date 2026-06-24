import React from 'react'
import '../globals.css'
import ConditionalFooter from '@/components/ConditionalFooter'

// NOTE: this layout previously did `await getServerSideUser()` but never used the
// result — a wasted, blocking meapi call on every main-app page. Removed so the
// layout renders instantly. User data is already client-sourced via UserContext.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Sidebar and header live in the root layout; just render children. */}
      {children}

      {/* Footer for mainapp pages (conditionally hidden for academy) */}
      <ConditionalFooter />
    </>
  )
}