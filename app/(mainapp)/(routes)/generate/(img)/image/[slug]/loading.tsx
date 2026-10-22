import ModelPageSkeleton from "@/components/ui/ModelPageSkeleton";
import ScrollToTopOnMount from "@/components/ScrollToTopOnMount";

function Loading() {
  return <ModelPageSkeleton />;
}

export default function RouteLoading() {
  return (
    <>
      <ScrollToTopOnMount />
      <Loading />
    </>
  );
}
