import dynamic from "next/dynamic";
import Container from "@/components/ui/container";
import { Metadata } from "next";
import { Vortex } from "@/components/ui/vortex";
import Link from "next/link";
import fetchUser from "@/app/(mainapp)/explore/fetchUser";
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
    <Container>
      <Loader />
      <div>
      
        <div className="w-11/12 mx-auto rounded-md overflow-hidden">
        <DynamicSquareBackground
        buttonHref="#"
        buttonHref1="#"
        buttonText="Rent Now"
        buttonText1=""
        description="Create and monetize AI apps with ease"
        tag="Alpha"
        title="AI Apps"
        image=""
        image1=""
        />
          {/* <Vortex
        <div className="w-full mx-auto rounded-md h-[20rem] md:h-[24rem] overflow-hidden"
        style={{ minHeight: "24rem" }}
        >
          <Vortex
            backgroundColor="black"
            className="flex items-center flex-col justify-center px-4 md:px-10 h-full"
          >
            <h1 className="text-white text-4xl md:text-6xl md:mt-10 font-bold text-center">
              Rent your Generative Spaces
            </h1>
            <p className="text-white text-lg md:text-2xl max-w-xl mt-6 text-center">
              Create and monetize AI apps with ease
            </p>
            <p className="text-white text-lg md:text-2xl max-w-xl mt-6 text-center">
              No coding required !
            </p>
            <div className="flex items-center gap-4 mt-6">
              <Link href="/explore">
                <button className="text-sm font-extrabold text-primary-muted md:block bg-white border border-transparent text-indigo-600 rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 py-3 px-6 transition-all hover:scale-[1.02] hover:shadow-lg">
                  Explore
                </button>
              </Link>
              <Link href="/sell/collections/rapps"  target="_blank">
                <button className="text-sm font-extrabold text-white md:block bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 py-3 px-6 transition-all hover:scale-[1.02] hover:shadow-lg">
                  Rent Now
                </button>
              </Link>
            </div>
          </Vortex> */}
        </div>
        <RentPageClient user={await fetchUserLazy} />
      </div>
    </Container>
  );
};

export default RentPage;
