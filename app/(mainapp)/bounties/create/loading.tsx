import { FormPageSkeleton } from "@/components/RouteSkeletons";
import ScrollToTopOnMount from "@/components/ScrollToTopOnMount";

function Loading() {
  return <FormPageSkeleton />;
}

export default function RouteLoading() {
  return (
    <>
      <ScrollToTopOnMount />
      <Loading />
    </>
  );
}
