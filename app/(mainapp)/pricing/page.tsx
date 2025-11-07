import { getPageMetadata } from "@/app/utils/getPageMetadata";
import PricingPage from "@/components/Price/pricingPage";

export async function generateMetadata() {
  return await getPageMetadata("pricing");
}

const Pricing: React.FC = () => {
  return (
    <>
      <PricingPage />
    </>
  );
};

export default Pricing;
