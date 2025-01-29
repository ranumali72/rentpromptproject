import dynamic from "next/dynamic";
import Container from "@/components/ui/container";
import { Metadata } from "next";
import { Vortex } from "@/components/ui/vortex";
import Link from "next/link";
import fetchUser from "@/app/(mainapp)/marketplace/fetchUser";
import DynamicSquareBackground from "@/components/landingWiget";

const RentPageClient = dynamic(() => import("./components/RentPageClient"), {
  ssr: false,
  loading: () => <div>Loading...</div>,
});
const Loader = dynamic(() => import("@/components/Loader"), { ssr: false });

export const metadata: Metadata = process.env.SERVER_ENV === 'prod' 
 ? {
  title: "Explore Top Rental Gen AI Apps",
  description:
    "Explore the best rental Gen AI apps at RentPrompts, Featured text-to-text, text-image, text-audio Gen AI Apps.",
  alternates: {
    canonical: "/ai-apps",
  },
  keywords: [
    "Top rental AI apps",
    "Featured rental apps",
    "AI-driven rental services",
    "AI Apps marketplace",
    "Gen Gen AI Apps",
    "Text to Text Gen AI Apps",
    "Text to Image Gen AI Apps",
    "Affordable Gen AI Apps",
    "Affordable Text to Text Gen AI Apps",
    "Affordable Tex to Image Gen AI Apps",
    "Top Gen AI Platforms",
    "AI Rental Services",
    "AI-Powered Rental Marketplaces",
    "Cost-Effective Gen AI Apps",
    "Easy-to-Use Gen AI Apps",
    "Time-Saving AI Solutions",
    "Smart Gen AI Apps",
    "Latest AI Technology",
    "Innovative AI Solutions",
    "AI Apps for Businesses",
    "AI App Builder for Developers",
    "AI Marketplace for End Consumers",
    "AI Marketplace for Developers",
    "High-Performance AI Rental Apps",
    "Top-Rated AI Solutions",
    "Leading AI Services",
    "Featured AI Rental Apps",
    "RentPrompts AI Rental Services",
    "Find AI Rental Apps"
  ],
  openGraph: {
    title: "Explore Top Rental Gen AI Apps",
    description:
      "Explore the best rental AI apps at RentPrompts, Featured text-to-text, text-image, text-audio Gen AI Apps.",
    url: "/ai-apps",
    siteName: "RentPrompts",
    images: [
      {
        url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg",
        width: 1200,
        height: 630,
      },
    ],
  },
  verification: {
    google: "s_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo",
  },
} : null;

const RentPage = async () => {
  const fetchUserLazy = fetchUser();
  return (
    <>
    
    <Container>
    <div className="w-full mx-auto rounded-md overflow-hidden">
        <DynamicSquareBackground
        buttonHref="#"
        buttonHref1="https://rent-prompts-ai-xi.vercel.app/"
        buttonText=""
        buttonText1="CREATE AI APP"
        description="Explore ready-made curated AI apps made by expert AI engineers, save time and cost on creating content. Create and monetize AI Apps in seconds with no-code app builder and live preview."
        tag="AI APP Store"
        title="World's best AI App Store"
        image="https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/ai-apps.png"
        image1=""
        />
        </div>
      <Loader />
      <div>
        <RentPageClient user={await fetchUserLazy} />
      </div>
    </Container>
    </>
  );
};

export default RentPage;
