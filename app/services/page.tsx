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

export const metadata: Metadata = {
  // title: "Services",
  title: {
    absolute: "Services",
  },
  description: "All Rentprompts services",
  openGraph: {
      images: [
        {
          url: "/png/Chroma_Glass_codetoform00005.png",
        }
      ] 
    }
};

export default function Services() {
  return (
    <>
      <Domainservices />
      <ServiceBanner />
      {/* below in counter */}
      <CunsultingServices />
      <OurPortfolio recentProject={true} />
      <WhyrentPromts />
      {/* <ExpandableBox/> */}

      <OurStrengths />
      <Counter />
      {/* <HowWeDid /> */}
      <WriteToUs />
    </>
  );
}

// export default Services;
