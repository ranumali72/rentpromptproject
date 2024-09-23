import React from "react";
import Container from "@/components/ui/container";
import PricingTabs from "@/components/PricingTabs";

const Pricing: React.FC = () => {
  return (
    <>
      <Container>
        <div>
          <h2 className="text-5xl font-bold text-center my-12 md:mt-24">
            Pricing
          </h2>
        </div>

        <PricingTabs />
      </Container>
    </>
  );
};

export default Pricing;
