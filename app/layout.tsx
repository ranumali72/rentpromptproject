"use client"

import "./globals.css";
import { ThemeProvider } from "next-themes";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import { Cabin } from "next/font/google";

const cabin = Cabin({ subsets: ['latin'] })

// export const metadata: Metadata = {
//   title: 'RentPrompts',
//   description: 'One place for all your generatives',
//  }

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={cabin.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Header/>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
