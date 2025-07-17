// components/ui/dashboard/DataCardsWrapper.tsx
import dynamic from "next/dynamic";

const DataCards = dynamic(() => import("./dataCards"), {
  ssr: false, // Important for hydration error
});

const DataCardsWrapper = ({ userId }: { userId: string }) => {
  return <DataCards userId={userId} />;
};

export default DataCardsWrapper;
