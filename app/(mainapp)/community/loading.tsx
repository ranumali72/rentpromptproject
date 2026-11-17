import { ListPageSkeleton } from "@/components/RouteSkeletons";
import ScrollToTopOnMount from "@/components/ScrollToTopOnMount";

function Loading() {
  return <ListPageSkeleton />;
}

export default function RouteLoading() {
  return (
    <>
      <ScrollToTopOnMount />
      <Loading />
    </>
  );
}
