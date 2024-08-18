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

<<<<<<< HEAD
export const metadata: Metadata =  { 
    title: {
      default:"RentPrompts-We're Rare",
      template: "%s | RentPrompts-We're Rare"
    },
    description: 'One Stop Marketplace for all your generatives',
    metadataBase: new URL('https://rentprompts.com'),
=======
const generateRandomColor = () => {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
>>>>>>> build
};

// export const metadata: Metadata = () =>  { 

//   return {
//     title: {
//       default:'RentPrompts',
//       template: "%s - RentPrompts"
//     },
//     description: 'One Stop Marketplace for all your generatives',
//     Images:"/png/Chroma_Glass_codetoform00004.png",
//     openGraph: {
//       images: [
//         {
//           url: "/png/Chroma_Glass_codetoform00004.png",
//         }
//       ] 
//     }
//   }
// };
export const metadata: Metadata = {
  title: {
    default: "RentPrompts - We’re RARE",
    template: "RentPrompts - %s",
  },
  metadataBase: new URL('https://rentprompts.com'),  
  alternates: {
    canonical: '/',
    languages: {
      'en-US': '/en-US',
      'de-DE': '/de-DE',
    },
  },
  description: "One Stop Marketplace for all your generatives",
  twitter:{
    card:"summary_large_image"
  },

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
