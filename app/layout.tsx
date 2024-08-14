import "./globals.css";
import { ThemeProvider } from "next-themes";
import Header from "@/components/Header";
import type { Metadata } from "next";
import { Cabin } from "next/font/google";
import MainMenu from "@/components/MainMenu";
import Providers from "@/components/Providers";
const cabin = Cabin({ subsets: ["latin"] });
import { Toaster } from "sonner";
import Footer from "@/components/Footer";
import { usePathname } from "next/navigation";
import MetadataComponent from "@/components/MetadataComponent";
import SecondaryNav from "@/components/SecondaryNav";

export const metadata: Metadata =  { 
    title: {
      default:"RentPrompts-We're Rare",
      template: "%s | RentPrompts-We're Rare"
    },
    description: 'One Stop Marketplace for all your generatives',
    metadataBase: new URL('https://rentprompts.com'),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={cabin.className}>
        <Providers>
            <Header/>
            <SecondaryNav/>
            {/* <MainMenu sidebarnav={false}/> */}
            {children}
            <Footer/>  
        </Providers>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}
