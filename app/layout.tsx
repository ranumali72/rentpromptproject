
import "./globals.css";
import { ThemeProvider } from "next-themes";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import { Cabin } from "next/font/google";
import MainMenu from "@/components/MainMenu";
import Providers from "@/components/Providers";
const cabin = Cabin({ subsets: ['latin'] })
import { Toaster } from "sonner";
import Footer from "@/components/Footer";

export const metadata: Metadata = () =>  { 

  return {
    title: {
      default:'RentPrompts',
      template: "%s - RentPrompts"
    },
    description: 'One Stop Marketplace for all your generatives',
    Image: "/png/Chroma_Glass_codetoform00004.png",
    openGraph: {
      images: [
        {
          url: "/png/Chroma_Glass_codetoform00004.png",
        }
      ] 
    }
  }
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={cabin.className}>
        <Providers>
            <Header/>
            {/* <MainMenu sidebarnav={false}/> */}
            {children}
            <Footer/>  
        </Providers>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  )
}
