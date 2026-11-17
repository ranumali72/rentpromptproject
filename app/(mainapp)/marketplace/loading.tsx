import MarketplaceSkeleton from "@/components/MarketplaceSkeleton";
import ScrollToTopOnMount from "@/components/ScrollToTopOnMount";

function Loading() {
  return <MarketplaceSkeleton />;
}

export default function RouteLoading() {
  return (
    <>
      <ScrollToTopOnMount />
      <Loading />
    </>
  );
}
