import { CreateAiAppRouteSkeleton } from "@/components/ui/dashboard/routeSkeletons";
import ScrollToTopOnMount from "@/components/ScrollToTopOnMount";

function Loading() {
  return <CreateAiAppRouteSkeleton />;
}

export default function RouteLoading() {
  return (
    <>
      <ScrollToTopOnMount />
      <Loading />
    </>
  );
}
