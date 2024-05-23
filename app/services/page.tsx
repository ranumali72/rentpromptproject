import ServiceBanner from "@/components/services/banner";
import Counter from "@/components/services/counter";
import Steps from "@/components/services/counter";
import { Domainservices } from "@/components/services/domain";
import ServicesandDomain from "@/components/services/services&domain";
import HowWeDid from "@/components/services/step";
// import { SignupFormDemo } from "@/components/services/writetous";
import WriteToUs from "@/components/services/writetous";
import { Metadata } from "next";

export const metadata: Metadata = {
  // title: "Services",
  title: {
    absolute:"Services",
  },

  description: "All Service",
};

export default function Services() {
  return (
    <>
      <Domainservices />
      <ServiceBanner />
      <Counter />
      <ServicesandDomain />
      {/* <HowWeDid /> */}
      <WriteToUs />
    </>
  );
}

// export default Services;
