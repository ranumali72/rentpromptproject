import DetailPageSkeleton from "@/components/DetailPageSkeleton";
import ScrollToTopOnMount from "@/components/ScrollToTopOnMount";

function Loading() {
  return <DetailPageSkeleton variant="ai-app" />;
}

export default function RouteLoading() {
  return (
    <>
      <ScrollToTopOnMount />
      <Loading />
    </>
  );
}
