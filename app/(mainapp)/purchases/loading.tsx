import { PurchasesSkeleton } from "@/components/RouteSkeletons";
import ScrollToTopOnMount from "@/components/ScrollToTopOnMount";

export default function Loading() {
  return (
    <>
      <ScrollToTopOnMount />
      <PurchasesSkeleton />
    </>
  );
}
