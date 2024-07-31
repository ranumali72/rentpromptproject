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

export const metadata: Metadata = {
  title: "Services",
  description:
    "Discover the innovative Gen AI consulting and core platform services offered by Rentprompts. From 'Prompt as a Service' to 'AI Lab', we provide unique solutions to meet all your rental and AI needs. We are rare.",
};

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
