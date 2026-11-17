import { BountyCreateRouteSkeleton } from "@/components/ui/dashboard/routeSkeletons";
import ScrollToTopOnMount from "@/components/ScrollToTopOnMount";

function Loading() {
  return <BountyCreateRouteSkeleton />;
}

export default function RouteLoading() {
  return (
    <>
      <ScrollToTopOnMount />
      <Loading />
    </>
  );
}
