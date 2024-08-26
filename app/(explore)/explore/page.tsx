// (explore)/explore/page.tsx

import RentPlace from "@/components/ui/rentplace";
import fetchUser from "./fetchUser";

export default async function ExplorePage() {
  const user = await fetchUser();

  return <RentPlace user={user} />;
}
