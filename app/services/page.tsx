import ServiceBanner from "@/components/services/banner";
import Counter from "@/components/services/counter";
import CunsultingServices from "@/components/services/consultingservices";
import { Domainservices } from "@/components/services/domain";
import ExpandableBox from "@/components/services/expandbox";
import { OurPortfolio } from "@/components/services/ourportfolio";
import OurStrengths from "@/components/services/ourstrenght";
import WhyrentPromts from "@/components/services/whyrentpromts";
// import { SignupFormDemo } from "@/components/services/writetous";
import WriteToUs from "@/components/services/writetous";
import { Metadata } from "next";
import Loader from "@/components/Loader";
import Container from "@/components/ui/container";

  export const metadata: Metadata = process.env.SERVER_ENV === 'prod' 
  ? {
    title: "Services - Prompt as a Service",
    description:"Discover the innovative Gen AI through Rental services offering 'Prompt as a Service' to Unqic 'AI Labs' Offer by Rentprompts.",
    alternates: {
      canonical: '/services',
    },
    keywords: [
      "Gen AI services",
      "Prompt as a Service",
      "AI prompt rental",
      "AI Labs",
      "AI solutions",
      "AI tools",
      "Unqic AI Labs",
      "Rentprompts",
      "innovative AI services",
      "AI rental services"
    ],
    openGraph: {
      images: [
        {
          url:"https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095915.jpg" ,
        },
      ],
    },
    verification: {
      google: 's_neV4ms92S8ZM-27si9kwUBcBMpnK_q9mPCH_CyHzo',
    },
  } : null;

export default function Services() {
  return (
    <>
    <Loader />
      <Container>
      <ServiceBanner />
      <Domainservices />
      {/* below in counter */}
      <CunsultingServices />
      <OurPortfolio recentProject={true} />
      <WhyrentPromts />
      {/* <ExpandableBox/> */}
      <OurStrengths />
      <Counter />
      {/* <HowWeDid /> */}
      <div id="write-to-us">
      <WriteToUs />
      </div>
      </Container>
    </>
  );
}

// export default Services;
