import { PageSkeleton } from "@/components/RouteSkeletons";
import ScrollToTopOnMount from "@/components/ScrollToTopOnMount";

function Loading() {
  return <PageSkeleton />;
}

export default function RouteLoading() {
  return (
    <>
      <ScrollToTopOnMount />
      <Loading />
    </>
  );
}
