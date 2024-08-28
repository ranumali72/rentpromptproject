import RentProduct from "@/components/RentProducts";
import DropdownCategory from "@/components/ui/dropdownCategory";
import FilterSearch from "@/components/ui/filterSearch";
import { rentCardData } from "@/constants";
import RentListing from "@/components/ui/rentListing";
import { getPayloadClient } from "@/server/get-payload";
import { Rapp } from "@/server/payload-types";
import { TQueryValidator } from "@/lib/validators/query-validator";
import RentReel from "@/components/RentReel";
import Container from "@/components/ui/container";
import Loader from "@/components/Loader";
import { Metadata } from "next";
import RentPageClient from "./components/RentPageClient";
import { Vortex } from "@/components/ui/vortex";
import Link from "next/link";
import fetchUser from "@/app/(explore)/explore/fetchUser";
const categories = [
  { id: 0, name: "Image Generation", url: "#" },
  { id: 1, name: "Video Generation", url: "#" },
  { id: 2, name: "Music Generation", url: "#" },
  { id: 3, name: "3D Generation", url: "#" },
];


export const metadata: Metadata = {
  title: "Explore Top Rental Gen AI Apps",
  description:
    "Explore the best rental apps at RentPrompts, including top latest to featured Selling. we have it all.",
    alternates: {
      canonical: '/rent',
    },
    openGraph: {
    images: [
      {
        url: "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg",
      },
    ],
  },
  verification: {
    google: 's_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo',
  },
};
const RentPage =async () => {
  const user = await fetchUser();
  return (
    <Container>
      <Loader />
      <div>
        <div className="w-[calc(100%)] mx-auto rounded-md h-[20rem] md:h-[24rem] overflow-hidden">
          <Vortex
            backgroundColor="black"
            className="flex items-center flex-col justify-center px-4 md:px-10 h-full"
          >
            <h2 className="text-white text-4xl md:text-6xl md:mt-10 font-bold text-center">
              Rent your Generative Spaces
            </h2>
            <p className="text-white text-lg md:text-2xl max-w-xl mt-6 text-center">
              Create and monetize AI apps with ease 
            </p>
            <p className="text-white text-lg md:text-2xl max-w-xl mt-6 text-center"> 
            No coding required !</p>
            <div className="flex flex-row items-center gap-4 mt-6">
              <button className="text-sm font-extrabold text-primary-muted md:block bg-white border border-transparent text-indigo-600 rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-3 px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none">
                <Link href="/explore">Explore</Link>
              </button>
              <button className="text-sm font-extrabold text-primary-muted md:block bg-gradient-to-br from-indigo-600 to-indigo-700 border border-transparent text-white rounded z-10 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-white py-3 px-6 dark:focus:ring-offset-gray-800 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-gray-500/20 focus:scale-[1.02] focus:opacity-[0.85] focus:shadow-none active:scale-100 active:opacity-[0.85] active:shadow-none disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none">
                <Link href="/sell">Rent Now</Link>
              </button>
            </div>
          </Vortex>
        </div>
        <RentPageClient user={user}/>
      </div>
    </Container>
  );
};

export default RentPage;
